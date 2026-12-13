"""Wire models. Pydantic is the source of the contract; JSON is camelCase (AR5)."""

from typing import Literal

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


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
