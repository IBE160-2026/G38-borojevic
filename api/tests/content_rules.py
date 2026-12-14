"""Rules that tie content/ to docs/kilder.md (AR9). Used by test_content.py.

Each rule returns problems as plain sentences, so a failing test lists every
problem at once. Later stories add rules for course, quiz and safety content.
"""

import re
from collections.abc import Collection, Sequence
from dataclasses import dataclass
from pathlib import Path

from app.core.content import Source

DOCS = Path(__file__).resolve().parents[2] / "docs"
KILDER_MD = DOCS / "kilder.md"
KURSPLAN_MD = DOCS / "kursplan.md"

# --- voice: words the app never uses -----------------------------------------

# Whole words, with inflections. "Felleklar" and "utrygt" are fine.
FORBIDDEN = [
    r"\bsertifikat\w*",
    r"\bgodkjen\w*",
    r"\bklar(?:e|t)?\b",
    r"\bklarert\b",
    r"\b(?:trygg|trygge|trygt)\b",
    r"\bok å felle\b",
]


def normalise(text: str) -> str:
    """One space for any whitespace run, so a phrase may wrap across lines."""
    return re.sub(r"\s+", " ", text).casefold()


def forbidden_words(text: str) -> list[str]:
    normal = normalise(text)
    return [pattern for pattern in FORBIDDEN if re.search(pattern, normal)]


_LINK = re.compile(r"\[([^\]]+)\]\(([^)\s]+)\)")
_DATE = re.compile(r"\d{4}(-\d{2}-\d{2})?")
_ADDED = re.compile(r"\s*\(lagt til [^)]*\)\s*$")


@dataclass(frozen=True)
class KilderRow:
    """One row of a source table in docs/kilder.md."""

    code: str
    group: str
    cells: dict[str, str]
    links: list[tuple[str, str]]
    text: str

    @property
    def kilde_text(self) -> str:
        """The Kilde cell with markdown links replaced by their text."""
        return _LINK.sub(r"\1", self.cells.get("Kilde", ""))


def _cells(line: str) -> list[str]:
    return [cell.strip() for cell in line.strip().strip("|").split("|")]


def parse_kilder(path: Path = KILDER_MD) -> list[KilderRow]:
    """Rows of the tables under "## Kildeliste", in document order."""
    rows: list[KilderRow] = []
    in_list = False
    group = ""
    headers: list[str] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("## "):
            in_list = line.strip() == "## Kildeliste"
            continue
        if not in_list:
            continue
        if line.startswith("### "):
            group = _ADDED.sub("", line[4:].strip())
            headers = []
            continue
        if not line.startswith("|"):
            continue
        cells = _cells(line)
        if cells[0] == "Kode":
            headers = cells
        elif not all(re.fullmatch(r":?-+:?", cell) for cell in cells):
            rows.append(
                KilderRow(
                    code=cells[0],
                    group=group,
                    cells=dict(zip(headers, cells, strict=True)),
                    links=_LINK.findall(line),
                    text=line,
                )
            )
    return rows


def _has_words(text: str, part: str) -> bool:
    """`part` occurs in `text` on word boundaries, case-insensitive."""
    pattern = rf"(?<!\w){re.escape(part)}(?!\w)"
    return re.search(pattern, text, flags=re.IGNORECASE) is not None


def _entry_problems(source: Source, row: KilderRow) -> list[str]:
    problems: list[str] = []
    sid = source.id

    if not row.links:
        problems.append(f"{sid}: its kilder.md row has no link")
    elif source.url != row.links[0][1]:
        problems.append(f"{sid}: url is not the first link in its kilder.md row")

    if source.group != row.group:
        problems.append(
            f"{sid}: group {source.group!r} is not the kilder.md heading {row.group!r}"
        )

    if "Utgiver" in row.cells:
        if row.links and source.title != row.links[0][0]:
            problems.append(f"{sid}: title is not the link text in kilder.md")
        if source.publisher != row.cells["Utgiver"]:
            problems.append(f"{sid}: publisher is not the Utgiver cell in kilder.md")
    else:
        kilde = row.kilde_text
        if not _has_words(kilde, source.title):
            problems.append(f"{sid}: title is not part of the Kilde cell")
        if not _has_words(kilde, source.publisher):
            problems.append(f"{sid}: publisher is not part of the Kilde cell")
        if source.title.casefold().startswith(source.publisher.casefold()):
            problems.append(f"{sid}: title still starts with the publisher")

    if "Dato" in row.cells:
        dato = row.cells["Dato"]
        if _DATE.fullmatch(dato):
            if source.date != dato:
                problems.append(f"{sid}: date {source.date} is not {dato}")
        elif dato.startswith("uten dato"):
            if source.date is not None:
                problems.append(f"{sid}: date must be null (kilder.md: {dato!r})")
        else:
            problems.append(f"{sid}: kilder.md Dato cell {dato!r} is not understood")
    elif source.date is not None and not re.search(
        rf"(?<!\w){re.escape(source.date)}(?!\d)", row.text
    ):
        problems.append(f"{sid}: date {source.date} is not in its kilder.md row")

    return problems


def source_problems(sources: Sequence[Source], rows: Sequence[KilderRow]) -> list[str]:
    """Every way sources.json differs from the kilder.md source tables."""
    problems: list[str] = []
    by_code = {row.code: row for row in rows}
    seen: list[str] = []

    for source in sources:
        if source.id in seen:
            problems.append(f"{source.id} appears more than once in sources.json")
            continue
        seen.append(source.id)
        row = by_code.get(source.id)
        if row is None:
            problems.append(f"{source.id} is not a code in kilder.md")
            continue
        problems.extend(_entry_problems(source, row))

    for row in rows:
        if row.code not in seen:
            problems.append(f"{row.code} has no entry in sources.json")

    listed = [sid for sid in seen if sid in by_code]
    expected = [row.code for row in rows if row.code in seen]
    for got, want in zip(listed, expected, strict=True):
        if got != want:
            problems.append(
                f"order differs from kilder.md: {got} comes where {want} is expected"
            )
            break

    return problems


# --- docs/kursplan.md (Story 2.1) --------------------------------------------

DISTANCES = ("Figur", "Kart", "Nærbilde")
MIN_STEPS, MAX_STEPS = 10, 14

_STEP_ID = re.compile(r"step-[a-z0-9]+(?:-[a-z0-9]+)*")
_RING = re.compile(r"^### Ring (\d+) · (.*)$")
_FIELD = re.compile(r"^- \*\*(.+?):\*\*\s*(.*)$")
_SUB = re.compile(r"^\s+- (.*)$")
_TICKED = re.compile(r"`([^`]+)`")
_KEY_VALUE = re.compile(r"^`([^`]+)`:\s*(.*)$")
_CITED = re.compile(r"\(([^()]+)\)\s*$")
# A claim may cite the PRD or its addendum next to its kilder.md codes.
_PLAN_REF = re.compile(r"(?:PRD|addendum)\b.*")
# "3 m" and "40 m" in any spacing, but not "1,3 m", "13 m" or "3 cm" (NFR5).
_THREE_M = re.compile(r"(?<![\d,.])3\s*(?:m|meter)\b")
_FORTY_M = re.compile(r"(?<![\d,.])40\s*(?:m|meter)\b")
# The Course never says a felling is legal, permitted or forbidden (FR-4).
# Plan only: about.md keeps using FORBIDDEN alone.
_LEGAL_WORDS = [r"\b(?:u)?lovlig\w*", r"\btillat\w*", r"\bforbud\w*"]

# Field label in kursplan.md -> PlanStep attribute.
_FIELDS = {
    "id": "id",
    "Tema (FR-1)": "topics",
    "Nøkkelverdier": "key_values",
    "sourceIds": "source_ids",
    "Avstand": "distance",
    "Illustrasjon": "illustration",
    "Tekstalternativ (idé)": "alt",
    "Innhold": "content",
}


@dataclass(frozen=True)
class KeyValue:
    value: str
    caption: str


@dataclass(frozen=True)
class PlanStep:
    """One "### Ring N · Title" block under "## Kursstegene"."""

    order: int
    title: str
    id: str = ""
    topics: tuple[str, ...] = ()
    key_values: tuple[KeyValue, ...] = ()
    source_ids: tuple[str, ...] = ()
    distance: str = ""
    illustration: str = ""
    alt: str = ""
    content: tuple[str, ...] = ()

    @property
    def where(self) -> str:
        return self.id or f"ring {self.order}"


@dataclass(frozen=True)
class Kursplan:
    steps: tuple[PlanStep, ...]
    # (Punkt, step ids) for each row of "## Dekningstabell", in order.
    coverage: tuple[tuple[str, tuple[str, ...]], ...] = ()
    # Lines under "## Kursstegene" the parser could not place, as sentences.
    unparsed: tuple[str, ...] = ()


def _set_field(step: dict[str, object], name: str, value: str) -> None:
    if name == "id":
        step["id"] = value.strip().strip("`")
    elif name == "topics":
        step["topics"] = tuple(t.strip() for t in value.split(";") if t.strip())
    elif name == "source_ids":
        step["source_ids"] = tuple(_TICKED.findall(value))
    elif name in ("key_values", "content"):
        step[name] = ()
    else:
        step[name] = value.strip()


def _add_sub(step: dict[str, object], name: str, text: str) -> None:
    text = text.strip()
    if name == "content":
        step["content"] = (*step["content"], text)
    elif name == "key_values":
        match = _KEY_VALUE.match(text)
        kv = (
            KeyValue(match[1].strip(), match[2].strip())
            if match
            else KeyValue("", text)
        )
        step["key_values"] = (*step["key_values"], kv)


def parse_kursplan(path: Path = KURSPLAN_MD) -> Kursplan:
    """The steps under "## Kursstegene" and the rows of "## Dekningstabell"."""
    steps: list[PlanStep] = []
    coverage: list[tuple[str, tuple[str, ...]]] = []
    unparsed: list[str] = []
    section = ""
    current: dict[str, object] | None = None
    label: str | None = None
    seen: set[str] = set()

    def close() -> None:
        if current is not None:
            steps.append(PlanStep(**current))

    lines = path.read_text(encoding="utf-8").splitlines()
    for number, line in enumerate(lines, start=1):
        if line.startswith("## "):
            close()
            current, label = None, None
            section = line[3:].strip()
            continue

        if section == "Dekningstabell":
            if not line.startswith("|"):
                continue
            cells = _cells(line)
            if cells[0] == "Punkt" or all(re.fullmatch(r":?-+:?", c) for c in cells):
                continue
            ids = tuple(_TICKED.findall(cells[1])) if len(cells) > 1 else ()
            coverage.append((cells[0], ids))
            continue

        if section != "Kursstegene":
            continue
        ring = _RING.match(line)
        if ring:
            close()
            current = {"order": int(ring[1]), "title": ring[2].strip()}
            label, seen = None, set()
            continue
        if line.startswith("### "):
            close()
            current, label = None, None
            unparsed.append(
                f"line {number}: heading {line!r} is not '### Ring N · Title'"
            )
            continue
        if current is None or not line.strip():
            continue

        where = f"line {number} (ring {current['order']})"
        found = _FIELD.match(line)
        sub = _SUB.match(line)
        if found:
            label = found[1]
            name = _FIELDS.get(label)
            if name is None:
                unparsed.append(f"{where}: unknown field {label!r}")
            elif label in seen:
                unparsed.append(f"{where}: field {label!r} appears twice")
            else:
                seen.add(label)
                _set_field(current, name, found[2])
        elif sub:
            name = _FIELDS.get(label or "")
            if name in ("key_values", "content"):
                _add_sub(current, name, sub[1])
            else:
                unparsed.append(
                    f"{where}: sub-bullet under {label!r}, which takes no list"
                )
        else:
            unparsed.append(f"{where}: line is not a field or a sub-bullet")

    close()
    return Kursplan(
        steps=tuple(steps), coverage=tuple(coverage), unparsed=tuple(unparsed)
    )


def _course_fields(step: PlanStep) -> list[tuple[str, str, str]]:
    """(field name, text, text that must name Elvia if it gives 40 m)."""
    fields = [("title", step.title, step.title)]
    for i, kv in enumerate(step.key_values, start=1):
        fields.append((f"key value {i}", kv.value, kv.caption))
        fields.append((f"key value {i} caption", kv.caption, kv.caption))
    fields.append(("illustration", step.illustration, step.illustration))
    fields.append(("alt idea", step.alt, step.alt))
    for i, text in enumerate(step.content, start=1):
        fields.append((f"content line {i}", text, text))
    return fields


def _voice_problems(step: PlanStep) -> list[str]:
    problems: list[str] = []
    for name, text, context in _course_fields(step):
        for pattern in forbidden_words(text):
            problems.append(f"{step.where}: {name} uses a forbidden word ({pattern})")
        for pattern in _LEGAL_WORDS:
            if re.search(pattern, normalise(text)):
                problems.append(
                    f"{step.where}: {name} uses a legal word ({pattern}) (FR-4)"
                )
        if "!" in text:
            problems.append(f"{step.where}: {name} has an exclamation mark")
        if _THREE_M.search(text):
            problems.append(f"{step.where}: {name} gives a 3 m distance (NFR5)")
        if _FORTY_M.search(text) and "elvia" not in context.casefold():
            problems.append(f"{step.where}: {name} gives 40 m without Elvia (NFR5)")
    return problems


def _content_problems(step: PlanStep, codes: Collection[str]) -> list[str]:
    where = step.where
    if not step.content:
        return [f"{where}: has no content"]
    problems: list[str] = []
    cited: set[str] = set()
    for i, text in enumerate(step.content, start=1):
        found = _CITED.search(text)
        if not found:
            problems.append(f"{where}: content line {i} does not end with its sources")
            continue
        for token in (t.strip() for t in found[1].split(",")):
            if token in codes:
                cited.add(token)
                if token not in step.source_ids:
                    problems.append(
                        f"{where}: content line {i} cites {token}, "
                        "which is not in its sourceIds"
                    )
            elif not _PLAN_REF.fullmatch(token):
                problems.append(
                    f"{where}: content line {i} cites {token!r}, "
                    "which is not a kilder.md code"
                )
    for sid in step.source_ids:
        if sid in codes and sid not in cited:
            problems.append(f"{where}: sourceId {sid} is not cited in its content")
    return problems


def _step_problems(
    step: PlanStep,
    before: PlanStep | None,
    codes: Collection[str],
    topics: Collection[str],
) -> list[str]:
    where = step.where
    problems: list[str] = []

    if not _STEP_ID.fullmatch(step.id):
        problems.append(f"ring {step.order}: id {step.id!r} is not step-<slug>")
    if not step.title.strip():
        problems.append(f"{where}: title is empty")

    if not step.topics:
        problems.append(f"{where}: has no FR-1 topic")
    for topic in step.topics:
        if topic not in topics:
            problems.append(f"{where}: {topic!r} is not an FR-1 topic")

    count = len(step.key_values)
    if not 1 <= count <= 3:
        problems.append(f"{where}: has {count} key values; it must have 1–3")
    for i, kv in enumerate(step.key_values, start=1):
        if not kv.value or not kv.caption:
            problems.append(f"{where}: key value {i} needs a value and a caption")

    if not step.source_ids:
        problems.append(f"{where}: has no sourceIds")
    for sid in step.source_ids:
        if sid not in codes:
            problems.append(f"{where}: source {sid} is not a code in kilder.md")

    if step.distance not in DISTANCES:
        problems.append(
            f"{where}: distance {step.distance!r} is not Figur, Kart or Nærbilde"
        )
    elif before is not None and before.distance == step.distance:
        problems.append(f"{where}: same distance as the ring before ({step.distance})")

    if not step.illustration.strip():
        problems.append(f"{where}: has no illustration line")
    if not step.alt.strip():
        problems.append(f"{where}: has no text alternative idea")

    return problems + _content_problems(step, codes) + _voice_problems(step)


def _coverage_problems(
    plan: Kursplan, required: Sequence[str], topics: Collection[str]
) -> list[str]:
    problems: list[str] = []
    by_id = {step.id: step for step in plan.steps}
    labels = [label for label, _ in plan.coverage]

    for label in dict.fromkeys(labels):
        if labels.count(label) > 1:
            problems.append(f"coverage: {label!r} has more than one row")
    for label in required:
        if label not in labels:
            problems.append(f"coverage: {label!r} has no row")

    for label, ids in plan.coverage:
        if label not in required:
            problems.append(f"coverage: {label!r} is not a required item")
        if not ids:
            problems.append(f"coverage: {label!r} points to no step")
        topic = label.removeprefix("Tema: ")
        for sid in ids:
            step = by_id.get(sid)
            if step is None:
                problems.append(
                    f"coverage: {label!r} points to {sid}, which is not a step"
                )
            elif topic in topics and topic not in step.topics:
                problems.append(
                    f"coverage: {label!r} points to {sid}, whose Tema leaves it out"
                )
    return problems


def kursplan_problems(
    plan: Kursplan,
    codes: Collection[str],
    required: Sequence[str],
    topics: Collection[str],
) -> list[str]:
    """Every way docs/kursplan.md breaks the plan rules of Story 2.1."""
    problems: list[str] = list(plan.unparsed)
    steps = plan.steps

    if not MIN_STEPS <= len(steps) <= MAX_STEPS:
        problems.append(
            f"the plan has {len(steps)} steps; it must have {MIN_STEPS}–{MAX_STEPS}"
        )
    orders = [step.order for step in steps]
    if orders != list(range(1, len(steps) + 1)):
        problems.append(f"ring order {orders} is not contiguous from 1")
    ids = [step.id for step in steps]
    for sid in dict.fromkeys(ids):
        if ids.count(sid) > 1:
            problems.append(f"id {sid} is used by more than one step")

    for i, step in enumerate(steps):
        before = steps[i - 1] if i else None
        problems += _step_problems(step, before, codes, topics)

    return problems + _coverage_problems(plan, required, topics)
