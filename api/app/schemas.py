"""Wire models. Pydantic is the source of the contract; JSON is camelCase (AR5)."""

from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

from app.core.content import HardStopCode, WarningCode
from app.safety.facts import Facts

# The plan is "skriv kort": a cap keeps a pasted wall of text from reaching the
# AI. web sets the same maxLength on the field (#25).
PLAN_TEXT_MAX_LENGTH = 2000


class CamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class HealthResponse(CamelModel):
    status: Literal["ok"]


class StatusResponse(CamelModel):
    mode: Literal["demo", "live"]
    prompt_version: int
    model: str | None


class ErrorBody(CamelModel):
    code: str
    message: str


class ErrorResponse(CamelModel):
    error: ErrorBody


class JpegImage(CamelModel):
    """One photo: raw JPEG bytes as base64, no data-URL prefix (AD-7)."""

    data_base64: str


class CheckRequest(CamelModel):
    """One Field Helper check. `images` is 0-1; the route enforces it (AD-7, AD-8)."""

    session_id: UUID
    scenario_id: str | None
    plan_text: Annotated[str, Field(max_length=PLAN_TEXT_MAX_LENGTH)]
    images: list[JpegImage]
    known_facts: Facts


class CheckResponse(CamelModel):
    """The answer. Every AI-written text field here must pass the guard (AD-6)."""

    reply: str
    questions: list[str]
    plan_recap: list[str]
    photo_observations: list[str]
    facts: Facts
    warnings: list[WarningCode]
    hard_stops: list[HardStopCode]
