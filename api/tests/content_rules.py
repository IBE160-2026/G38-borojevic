"""Rules that tie content/ to docs/kilder.md (AR9). Used by test_content.py.

Each rule returns problems as plain sentences, so a failing test lists every
problem at once. Later stories add rules for quiz and safety content.
"""

import os
import re
from collections.abc import Collection, Sequence
from dataclasses import dataclass
from pathlib import Path
from xml.etree import ElementTree

from app.core.content import CourseStep, Question, QuestionBank, Source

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


def _text_problems(where: str, name: str, text: str, context: str) -> list[str]:
    """Voice rules for one course text. `context` must name Elvia for 40 m."""
    problems: list[str] = []
    for pattern in forbidden_words(text):
        problems.append(f"{where}: {name} uses a forbidden word ({pattern})")
    for pattern in _LEGAL_WORDS:
        if re.search(pattern, normalise(text)):
            problems.append(f"{where}: {name} uses a legal word ({pattern}) (FR-4)")
    if "!" in text:
        problems.append(f"{where}: {name} has an exclamation mark")
    if _THREE_M.search(text):
        problems.append(f"{where}: {name} gives a 3 m distance (NFR5)")
    if _FORTY_M.search(text) and "elvia" not in context.casefold():
        problems.append(f"{where}: {name} gives 40 m without Elvia (NFR5)")
    return problems


def _voice_problems(step: PlanStep) -> list[str]:
    problems: list[str] = []
    for name, text, context in _course_fields(step):
        problems += _text_problems(step.where, name, text, context)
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


# --- content/course/*.md and its illustrations (Story 2.2) -------------------

# DESIGN.md colors an illustration may use. The safety colors (signal,
# signal-tint, signal-text, stop) are left out on purpose.
ILLUSTRATION_COLORS = {
    "#f6f1e4",  # ground
    "#fcf9f1",  # surface
    "#2b2118",  # ink
    "#5a4636",  # ink-secondary
    "#4f6b3a",  # moss
    "#34482a",  # moss-deep
    "#c9d6a3",  # meadow
    "#afc385",  # meadow-deep
    "#f1dca6",  # path-sand
    "#e2a93b",  # ochre
    "#6b4a2f",  # bark
    "#a57c55",  # bark-light
    "#e7be96",  # skin
}
_NO_COLOR = {"none", "transparent"}

_COLOR_PROPS = r"(?:fill|stroke|stop-color|flood-color|lighting-color|color)"
_COLOR_ATTR = re.compile(
    rf"(?<![\w-]){_COLOR_PROPS}\s*=\s*(?:\"([^\"]*)\"|'([^']*)')", re.IGNORECASE
)
_COLOR_CSS = re.compile(rf"(?<![\w-]){_COLOR_PROPS}\s*:\s*([^;\"'}}]+)", re.IGNORECASE)
_STYLE_ATTR = re.compile(r"\sstyle\s*=\s*(?:\"([^\"]*)\"|'([^']*)')", re.IGNORECASE)
_STYLE_TAG = re.compile(r"<style\b[^>]*>(.*?)</style>", re.IGNORECASE | re.DOTALL)
_RGB = re.compile(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,[^)]*)?\)")

# (what, pattern) for things a still, flat illustration never has.
_SVG_BANNED = [
    ("a gradient", re.compile(r"<(?:linear|radial)Gradient\b", re.IGNORECASE)),
    ("animation", re.compile(r"<(?:animate\w*|set)\b", re.IGNORECASE)),
    ("a script", re.compile(r"<script\b", re.IGNORECASE)),
    (
        "CSS animation",
        re.compile(
            r"@keyframes|\b(?:animation|transition)(?:-[a-z-]+)?\s*:", re.IGNORECASE
        ),
    ),
    ("a raster image", re.compile(r"<image\b|data:image/", re.IGNORECASE)),
    ("an event handler", re.compile(r"\son[a-z]+\s*=", re.IGNORECASE)),
    ("a javascript: URL", re.compile(r"javascript\s*:", re.IGNORECASE)),
    ("a foreignObject", re.compile(r"<foreignObject\b", re.IGNORECASE)),
    ("a filter effect", re.compile(r"<(?:filter|fe[a-z]+)\b", re.IGNORECASE)),
    (
        "an external href",
        re.compile(r"\s(?:xlink:)?href\s*=\s*[\"'](?!#)", re.IGNORECASE),
    ),
]


def _hex_color(value: str) -> str | None:
    """'#ABC', '#aabbcc' or 'rgb(…)' as '#aabbcc'; None for anything else."""
    value = value.strip().casefold()
    if re.fullmatch(r"#[0-9a-f]{3}", value):
        return "#" + "".join(c * 2 for c in value[1:])
    if re.fullmatch(r"#[0-9a-f]{6}", value):
        return value
    rgb = _RGB.fullmatch(value)
    if rgb:
        return "#" + "".join(f"{min(int(n), 255):02x}" for n in rgb.groups())
    return None


def _svg_colors(text: str) -> list[str]:
    colors = [a or b for a, b in _COLOR_ATTR.findall(text)]
    css = [a or b for a, b in _STYLE_ATTR.findall(text)] + _STYLE_TAG.findall(text)
    for block in css:
        colors += _COLOR_CSS.findall(block)
    return [c.strip() for c in colors]


def svg_problems(text: str) -> list[str]:
    """Every way an illustration breaks the DESIGN.md illustration style."""
    problems = [f"has {what}" for what, pattern in _SVG_BANNED if pattern.search(text)]
    # The regexes above read text; a browser needs well-formed XML with an
    # <svg> root, or the step shows a broken image.
    try:
        root = ElementTree.fromstring(text)
    except ElementTree.ParseError as error:
        problems.append(f"is not well-formed XML ({error})")
    else:
        if root.tag != "{http://www.w3.org/2000/svg}svg":
            problems.append(f"has root {root.tag!r}, not an SVG <svg> element")
    for color in dict.fromkeys(_svg_colors(text)):
        if color.casefold() in _NO_COLOR:
            continue
        hex_color = _hex_color(color)
        if hex_color is None or hex_color not in ILLUSTRATION_COLORS:
            problems.append(f"color {color!r} is not in the illustration palette")
    return problems


# ASCII only, like the web zod regex: "images/bjørk.svg" would stop the build.
_ILLUSTRATION = re.compile(
    r"images/(?:[A-Za-z0-9_-][A-Za-z0-9._-]*/)*[A-Za-z0-9_-]+\.svg"
)
# "(SK)", "(SK, FK)", "(SK; FK)", "(SK og FK)" or "(HQ, PRD FR-4)": a plan
# citation left in the body.
_PARENS = re.compile(r"\(([^()]+)\)")
_CITE_SPLIT = re.compile(r"\s*(?:[,;]|\bog\b)\s*")

# (what, pattern) for Markdown the course body never uses. CourseStep renders
# only paragraphs, strong, em and lists, and flattens anything else silently.
_BODY_MARKDOWN = [
    ("a heading", re.compile(r"^ {0,3}#{1,6}(?:\s|$)|^ {0,3}=+\s*$", re.MULTILINE)),
    ("an image", re.compile(r"!\[")),
    (
        "a link",
        re.compile(r"\[[^\]]*\]\s*[(\[]|<[a-z][a-z0-9+.-]*:[^>\s]*>", re.IGNORECASE),
    ),
    ("an HTML tag", re.compile(r"</?[A-Za-z][A-Za-z0-9-]*(?:\s[^>]*)?/?>")),
    ("code", re.compile(r"`|^(?: {4}|\t)\S", re.MULTILINE)),
    ("a block quote", re.compile(r"^ {0,3}>", re.MULTILINE)),
    ("a rule", re.compile(r"^ {0,3}(?:[-*_][ \t]*){3,}$", re.MULTILINE)),
    ("a table", re.compile(r"^\s*\|.*\|\s*$", re.MULTILINE)),
]


def _body_markdown(body: str) -> list[str]:
    return [what for what, pattern in _BODY_MARKDOWN if pattern.search(body)]


def _exact_path(content_dir: Path, path: str) -> bool:
    """`path` exists with exactly this spelling, also on a case-insensitive disk."""
    current = content_dir
    for part in path.split("/"):
        if not current.is_dir() or part not in os.listdir(current):
            return False
        current = current / part
    return current.is_file()


def _cited_codes(body: str, codes: Collection[str]) -> list[str]:
    found: list[str] = []
    for group in _PARENS.findall(body):
        tokens = [t for t in _CITE_SPLIT.split(group.strip()) if t]
        if any(t in codes for t in tokens) and all(
            t in codes or _PLAN_REF.fullmatch(t) for t in tokens
        ):
            found.append(f"({group})")
    return found


def _illustration_problems(step: CourseStep, content_dir: Path) -> list[str]:
    where = f"{step.slug}.md"
    path = step.illustration
    if not _ILLUSTRATION.fullmatch(path):
        return [f"{where}: illustration {path!r} is not an .svg path under images/"]
    file = content_dir / path
    # A case-insensitive disk (macOS) finds images/Verneutstyr.svg too; the
    # Linux build would not, so the spelling must match the directory listing.
    if not _exact_path(content_dir, path):
        return [f"{where}: illustration {path} does not exist in content/"]
    text = file.read_text(encoding="utf-8")
    return [f"{where}: {path}: {problem}" for problem in svg_problems(text)]


def _plan_problems(step: CourseStep, plan: Kursplan) -> list[str]:
    where = f"{step.slug}.md"
    planned = next((p for p in plan.steps if p.id == step.id), None)
    if planned is None:
        return [f"{where}: id {step.id} is not a step in kursplan.md"]
    problems: list[str] = []
    if step.order != planned.order:
        problems.append(
            f"{where}: order {step.order} is not ring {planned.order} in kursplan.md"
        )
    if step.title != planned.title:
        problems.append(
            f"{where}: title {step.title!r} is not {planned.title!r} from kursplan.md"
        )
    values = [kv.value for kv in step.keyValues]
    planned_values = [kv.value for kv in planned.key_values]
    if values != planned_values:
        problems.append(
            f"{where}: keyValues values {values} are not {planned_values} "
            "from kursplan.md"
        )
    captions = [kv.caption for kv in step.keyValues]
    planned_captions = [kv.caption for kv in planned.key_values]
    if captions != planned_captions:
        problems.append(
            f"{where}: keyValues captions {captions} are not {planned_captions} "
            "from kursplan.md"
        )
    # Order matters: the step page lists its sources in sourceIds order. A
    # repeated id is reported by its own rule, so it is dropped here.
    if list(dict.fromkeys(step.sourceIds)) != list(planned.source_ids):
        problems.append(
            f"{where}: sourceIds {list(step.sourceIds)} are not "
            f"{list(planned.source_ids)} (set and order) from kursplan.md"
        )
    return problems


def _course_step_problems(
    step: CourseStep, codes: Collection[str], content_dir: Path, plan: Kursplan
) -> list[str]:
    where = f"{step.slug}.md"
    problems: list[str] = []

    if not _STEP_ID.fullmatch(step.id) or step.id != f"step-{step.slug}":
        problems.append(f"{where}: id {step.id!r} is not step-{step.slug}")

    if not step.sourceIds:
        problems.append(f"{where}: has no sourceIds")
    for sid in step.sourceIds:
        if sid not in codes:
            problems.append(f"{where}: source {sid} is not a code in kilder.md")
    for sid in dict.fromkeys(step.sourceIds):
        if step.sourceIds.count(sid) > 1:
            problems.append(f"{where}: sourceId {sid} is listed more than once")

    if not step.illustrationAlt.strip():
        problems.append(f"{where}: illustrationAlt is empty")
    problems += _illustration_problems(step, content_dir)

    count = len(step.keyValues)
    if not 1 <= count <= 3:
        problems.append(f"{where}: has {count} key values; it must have 1–3")
    for i, kv in enumerate(step.keyValues, start=1):
        if not _has_words(step.body, kv.value):
            problems.append(f"{where}: key value {i} {kv.value!r} is not in the body")

    if not step.body.strip():
        problems.append(f"{where}: the body is empty")
    for cited in _cited_codes(step.body, codes):
        problems.append(f"{where}: the body cites {cited}; leave codes out")
    for what in _body_markdown(step.body):
        problems.append(
            f"{where}: the body has {what}; only paragraphs, bold, italics "
            "and lists are shown"
        )

    texts = [
        ("title", step.title, step.title),
        ("illustrationAlt", step.illustrationAlt, step.illustrationAlt),
    ]
    for i, kv in enumerate(step.keyValues, start=1):
        texts.append((f"key value {i}", kv.value, kv.caption))
        texts.append((f"key value {i} caption", kv.caption, kv.caption))
    texts.append(("body", step.body, step.body))
    for name, text, context in texts:
        problems += _text_problems(where, name, text, context)

    return problems + _plan_problems(step, plan)


def course_problems(
    steps: Sequence[CourseStep],
    codes: Collection[str],
    content_dir: Path,
    plan: Kursplan,
) -> list[str]:
    """Every way content/course/*.md breaks the course rules of Story 2.2."""
    if not steps:
        return ["content/course has no course files"]
    problems: list[str] = []

    orders = sorted(step.order for step in steps)
    if orders != list(range(1, len(steps) + 1)):
        problems.append(
            f"course order {orders} is not 1..{len(steps)} with no gap or duplicate"
        )
    ids = [step.id for step in steps]
    for sid in dict.fromkeys(ids):
        if ids.count(sid) > 1:
            problems.append(f"id {sid} is used by more than one course file")

    for step in steps:
        problems += _course_step_problems(step, codes, content_dir, plan)
    return problems


# --- content/quiz/question-bank.json (Story 3.1) ------------------------------

QUESTION_ID = re.compile(r"q-[a-z0-9]+(?:-[a-z0-9]+)*-\d{3}")
BANK_SIZE = (40, 60)
MIN_QUESTIONS_PER_STEP = 2


def _question_text(question: Question) -> list[tuple[str, str]]:
    texts = [("stem", question.stem), ("explanation", question.explanation)]
    texts += [(f"option {option.id}", option.text) for option in question.options]
    return texts


def _question_problems(
    question: Question,
    codes: Collection[str],
    step_sources: dict[str, list[str]],
) -> list[str]:
    where = f"question {question.id}"
    problems: list[str] = []

    if not QUESTION_ID.fullmatch(question.id):
        problems.append(f"{where}: id does not match q-<slug>-NNN")

    option_ids = [option.id for option in question.options]
    for oid in dict.fromkeys(option_ids):
        if option_ids.count(oid) > 1:
            problems.append(f"{where}: option id {oid!r} is used twice")
    texts = [normalise(option.text) for option in question.options]
    if len(set(texts)) != len(texts):
        problems.append(f"{where}: two options have the same text")

    if question.type == "multiple-choice":
        if isinstance(question.correct, list):
            problems.append(f"{where}: multiple choice needs one option id as correct")
        elif question.correct not in option_ids:
            problems.append(
                f"{where}: correct {question.correct!r} is not an option id"
            )
        if not 3 <= len(question.options) <= 4:
            problems.append(f"{where}: multiple choice needs 3-4 options")
    else:
        if not isinstance(question.correct, list):
            problems.append(f"{where}: order needs a list of option ids as correct")
        elif sorted(question.correct) != sorted(option_ids):
            problems.append(
                f"{where}: correct {question.correct} is not a full permutation "
                f"of the option ids {option_ids}"
            )
        if not 3 <= len(question.options) <= 6:
            problems.append(f"{where}: order needs 3-6 items")

    for sid in question.sourceIds:
        if sid not in codes:
            problems.append(f"{where}: source {sid} is not a code in kilder.md")
    if not question.sourceIds:
        problems.append(f"{where}: has no sourceIds")
    if len(set(question.sourceIds)) != len(question.sourceIds):
        problems.append(f"{where}: a sourceId is listed twice")

    if not question.stepIds:
        problems.append(f"{where}: has no stepIds")
    for step_id in question.stepIds:
        if step_id not in step_sources:
            problems.append(f"{where}: step {step_id} is not a course step")
    known_steps = [s for s in question.stepIds if s in step_sources]
    allowed = {code for s in known_steps for code in step_sources[s]}
    for sid in question.sourceIds:
        if sid in codes and known_steps and sid not in allowed:
            problems.append(f"{where}: source {sid} is not a source of its steps")

    whole = normalise(" ".join(text for _, text in _question_text(question)))
    for name, text in _question_text(question):
        if not text.strip():
            problems.append(f"{where}: {name} is empty")
        for pattern in forbidden_words(text):
            problems.append(f"{where}: {name} uses a forbidden word ({pattern})")
        if "!" in text:
            problems.append(f"{where}: {name} has an exclamation mark")
        if _THREE_M.search(text):
            problems.append(f"{where}: {name} gives the 3 m distance (NFR5)")
        if _FORTY_M.search(text) and "elvia" not in whole:
            problems.append(f"{where}: {name} gives 40 m without Elvia (NFR5)")
    return problems


def question_bank_problems(
    bank: QuestionBank,
    codes: Collection[str],
    step_sources: dict[str, list[str]],
) -> list[str]:
    """Every way the Question Bank breaks the rules of Story 3.1 (AR9)."""
    problems: list[str] = []
    questions = bank.questions

    low, high = BANK_SIZE
    if not low <= len(questions) <= high:
        problems.append(
            f"the bank has {len(questions)} questions; it must have {low}-{high}"
        )
    types = {question.type for question in questions}
    if types != {"multiple-choice", "order"}:
        problems.append(f"the bank has the types {sorted(types)}; it needs both")

    ids = [question.id for question in questions]
    for qid in dict.fromkeys(ids):
        if ids.count(qid) > 1:
            problems.append(f"id {qid} is used by more than one question")

    stems = [normalise(question.stem) for question in questions]
    for stem in dict.fromkeys(stems):
        if stems.count(stem) > 1:
            problems.append(f"two questions have the same stem: {stem!r}")

    for question in questions:
        problems += _question_problems(question, codes, step_sources)

    for step_id in step_sources:
        count = sum(step_id in question.stepIds for question in questions)
        if count < MIN_QUESTIONS_PER_STEP:
            problems.append(
                f"step {step_id} has {count} questions; it needs at least "
                f"{MIN_QUESTIONS_PER_STEP}"
            )
    return problems


def question_coverage(
    bank: QuestionBank, step_ids: Sequence[str]
) -> dict[str, tuple[int, int]]:
    """Per step: (multiple-choice count, order count), for docs/kursplan.md."""
    return {
        step_id: (
            sum(
                q.type == "multiple-choice" and step_id in q.stepIds
                for q in bank.questions
            ),
            sum(q.type == "order" and step_id in q.stepIds for q in bank.questions),
        )
        for step_id in step_ids
    }
