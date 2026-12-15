"""The one interface to whatever writes the answer (AR14).

Adapters never call rules or guard: the route does, the same in every mode.
"""

from typing import Protocol

from app.safety.facts import Facts
from app.schemas import CamelModel, CheckRequest


class AdvisorResponse(CamelModel):
    """What an adapter returns: observed facts and AI-written text, never codes."""

    facts: Facts
    reply: str
    questions: list[str]
    plan_recap: list[str]
    photo_observations: list[str]


class AdvisorPort(Protocol):
    def check_request(self, request: CheckRequest) -> None:
        """Raise ApiError when this adapter cannot serve the request."""
        ...

    async def advise(self, request: CheckRequest) -> AdvisorResponse: ...
