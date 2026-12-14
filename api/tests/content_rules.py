"""Rules that tie content/ to docs/kilder.md (AR9). Used by test_content.py.

Each rule returns problems as plain sentences, so a failing test lists every
problem at once. Later stories add rules for course, quiz and safety content.
"""

import re
from collections.abc import Sequence
from dataclasses import dataclass
from pathlib import Path

from app.core.content import Source

KILDER_MD = Path(__file__).resolve().parents[2] / "docs" / "kilder.md"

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
