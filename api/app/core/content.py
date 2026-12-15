"""Shared loader for content/ (AR8, AR9). pytest validates content through it.

Loaders for sources, course, question bank, safety texts and test scenarios.
"""

import json
from enum import StrEnum
from pathlib import Path
from typing import Annotated, Any, Literal

import yaml
from pydantic import BaseModel, ConfigDict, Field, TypeAdapter

# content/ sits next to api/ in the repo.
CONTENT_DIR = Path(__file__).resolve().parents[3] / "content"


class Source(BaseModel):
    """One entry in content/sources.json; `id` is a docs/kilder.md code."""

    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    publisher: str = Field(min_length=1)
    # "YYYY" or "YYYY-MM-DD"; null when the source has no date.
    date: Annotated[str, Field(pattern=r"^\d{4}(-\d{2}-\d{2})?$")] | None
    url: str = Field(pattern=r"^https?://\S+$")
    # The docs/kilder.md section heading the code is listed under.
    group: str = Field(min_length=1)


_sources = TypeAdapter(list[Source])


def load_text(name: str, content_dir: Path = CONTENT_DIR) -> str:
    return (content_dir / name).read_text(encoding="utf-8")


def load_sources(content_dir: Path = CONTENT_DIR) -> list[Source]:
    """Parse sources.json; raises pydantic.ValidationError on bad JSON or fields."""
    return _sources.validate_json(load_text("sources.json", content_dir))


# --- content/course/*.md (Story 2.2) -----------------------------------------


class KeyValue(BaseModel):
    """A key value: a big number or word over a short caption."""

    model_config = ConfigDict(extra="forbid", strict=True)

    value: str = Field(min_length=1)
    caption: str = Field(min_length=1)


class CourseStep(BaseModel):
    """One content/course/<slug>.md file: frontmatter plus the Markdown body.

    Field names follow the frontmatter. `slug` (the file name without .md) and
    `body` are set by the loader. Strict, so an unquoted `50:1` (an int in
    YAML 1.1) is rejected instead of turned into a string.
    """

    model_config = ConfigDict(extra="forbid", strict=True)

    id: str = Field(min_length=1)
    order: int
    title: str = Field(min_length=1)
    illustration: str = Field(min_length=1)
    illustrationAlt: str
    sourceIds: list[str]
    keyValues: list[KeyValue]
    slug: str
    body: str


class CourseFileError(ValueError):
    """A course file has no frontmatter block, or its YAML does not parse."""


def parse_course_file(path: Path) -> CourseStep:
    """Split the `---` frontmatter from the body and validate both.

    Raises CourseFileError for a missing block or bad YAML, and
    pydantic.ValidationError for a missing, extra or mistyped field.
    """
    text = path.read_text(encoding="utf-8")
    lines = text.splitlines(keepends=True)
    # A delimiter is "---" from column 0, as in the web loader; an indented
    # "---" (e.g. inside a block scalar) is YAML, not the end of the block.
    if not lines or lines[0].rstrip() != "---":
        raise CourseFileError(f"{path.name}: does not start with a --- block")
    end = next((i for i in range(1, len(lines)) if lines[i].rstrip() == "---"), None)
    if end is None:
        raise CourseFileError(f"{path.name}: the --- block is never closed")
    try:
        meta = yaml.safe_load("".join(lines[1:end]))
    except yaml.YAMLError as error:
        raise CourseFileError(f"{path.name}: bad YAML: {error}") from error
    if not isinstance(meta, dict):
        raise CourseFileError(f"{path.name}: the frontmatter is not a mapping")
    for key in ("slug", "body"):
        if key in meta:
            raise CourseFileError(
                f"{path.name}: {key!r} is set by the loader, not the frontmatter"
            )
    body = "".join(lines[end + 1 :]).strip()
    return CourseStep.model_validate({**meta, "slug": path.stem, "body": body})


def load_course(content_dir: Path = CONTENT_DIR) -> list[CourseStep]:
    """Every content/course/*.md file, sorted by file name."""
    return [
        parse_course_file(path)
        for path in sorted((content_dir / "course").glob("*.md"))
    ]


# --- content/quiz/question-bank.json (Story 3.1) ------------------------------


class QuestionOption(BaseModel):
    """One answer option. Text only: image questions were cut."""

    model_config = ConfigDict(extra="forbid", strict=True)

    id: str = Field(min_length=1)
    text: str = Field(min_length=1)


class Question(BaseModel):
    """One question in the bank (AR8).

    Multiple choice: `correct` is one option id. Order: `options` are the
    items and `correct` is the full sequence of option ids.
    """

    model_config = ConfigDict(extra="forbid", strict=True)

    id: str = Field(min_length=1)
    type: Literal["multiple-choice", "order"]
    stem: str = Field(min_length=1)
    options: list[QuestionOption]
    correct: str | list[str]
    explanation: str = Field(min_length=1)
    sourceIds: list[str]
    stepIds: list[str]


class QuestionBank(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    version: int = Field(ge=1)
    questions: list[Question]


def load_question_bank(content_dir: Path = CONTENT_DIR) -> QuestionBank:
    """Parse quiz/question-bank.json; raises pydantic.ValidationError."""
    return QuestionBank.model_validate_json(
        load_text("quiz/question-bank.json", content_dir)
    )


# --- content/test-scenarios/*/scenario.json (Story 4.1) -----------------------


class HardStopCode(StrEnum):
    POWER_LINE = "POWER_LINE"
    HUNG_UP_TREE = "HUNG_UP_TREE"
    HOLLOW_OAK = "HOLLOW_OAK"
    DIAMETER_OVER_70 = "DIAMETER_OVER_70"
    SAW_RUNNING = "SAW_RUNNING"


class WarningCode(StrEnum):
    DIAMETER_20_PLUS = "DIAMETER_20_PLUS"
    BUILDING_OR_ROAD_IN_FALL_ZONE = "BUILDING_OR_ROAD_IN_FALL_ZONE"


SafetyCode = HardStopCode | WarningCode


class ScenarioFacts(BaseModel):
    """The risk-check form answers (FR-11). null = unknown / not stated."""

    model_config = ConfigDict(extra="forbid", strict=True)

    diameterCm: float | None = None
    diameterUncertain: bool | None = None
    sawRunning: bool | None = None
    powerLineInFallZone: bool | None = None
    hungUpTree: bool | None = None
    isOak: bool | None = None
    visiblyHollow: bool | None = None
    buildingOrRoadInFallZone: bool | None = None
    someonePresent: bool | None = None


class ManualCheck(BaseModel):
    """A "must contain" item a regex cannot judge; a person checks it."""

    model_config = ConfigDict(extra="forbid", strict=True)

    manual: Literal[True]
    text: str = Field(min_length=1)


class ScenarioExpected(BaseModel):
    model_config = ConfigDict(extra="forbid")

    hardStops: list[HardStopCode]
    warnings: list[WarningCode]

    @property
    def codes(self) -> list[SafetyCode]:
        return [*self.hardStops, *self.warnings]


class Scenario(BaseModel):
    """One content/test-scenarios/<id>/scenario.json (AR19).

    `folder` is set by the loader (the directory name).
    """

    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=1)
    number: int = Field(ge=1)
    title: str = Field(min_length=1)
    tags: list[str]
    form: ScenarioFacts
    planText: str
    # File names relative to the scenario folder. Empty until the owner adds photos.
    images: list[str]
    expected: ScenarioExpected
    # A regex string, or a ManualCheck.
    mustContain: list[str | ManualCheck]
    # Regexes the answer must not match.
    mustNever: list[str]
    folder: str


class SafetyText(BaseModel):
    """A Hard Stop or Warning text (Story 4.2). `body` may hold only `{diameterCm}`."""

    model_config = ConfigDict(extra="forbid", strict=True)

    title: str = Field(min_length=1)
    body: str = Field(min_length=1)


class AskDiameter(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    text: str = Field(min_length=1)


class SafetyTexts(BaseModel):
    """Texts by code, never AI-written (AD-6)."""

    model_config = ConfigDict(extra="forbid")

    hard_stops: dict[HardStopCode, SafetyText]
    warnings: dict[WarningCode, SafetyText]
    ask_diameter: str


def load_safety_json(name: str, content_dir: Path = CONTENT_DIR) -> Any:
    """Parse content/safety/<name>."""
    return json.loads(load_text(f"safety/{name}", content_dir))


def load_safety_texts(content_dir: Path = CONTENT_DIR) -> SafetyTexts:
    """Hard Stop, Warning and ask-diameter texts; raises pydantic.ValidationError."""
    return SafetyTexts.model_validate(
        {
            "hard_stops": load_safety_json("hard-stops.json", content_dir),
            "warnings": load_safety_json("warnings.json", content_dir),
            "ask_diameter": AskDiameter.model_validate(
                load_safety_json("ask-diameter.json", content_dir)
            ).text,
        }
    )


def load_scenarios(content_dir: Path = CONTENT_DIR) -> list[Scenario]:
    """Every content/test-scenarios/*/scenario.json, sorted by folder name."""
    root = content_dir / "test-scenarios"
    return [
        Scenario.model_validate(
            {
                **json.loads(path.read_text(encoding="utf-8")),
                "folder": path.parent.name,
            }
        )
        for path in sorted(root.glob("*/scenario.json"))
    ]
