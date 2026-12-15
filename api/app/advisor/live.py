"""Placeholder for the live adapter. Epic 5 replaces it with OpenRouter."""

from app.advisor.port import AdvisorResponse
from app.core.errors import ApiError, ErrorCode
from app.schemas import CheckRequest


class LiveAdapter:
    def check_request(self, request: CheckRequest) -> None:
        return None

    async def advise(self, request: CheckRequest) -> AdvisorResponse:
        raise ApiError(
            502, ErrorCode.UPSTREAM_ERROR, "Felthjelperen er ikke koblet til ennå."
        )
