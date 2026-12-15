"""The demo adapter (AD-9): replays content/test-scenarios/<id>/demo.json.

demo.json is `{ scenarioId, response: { facts, reply, questions, planRecap,
photoObservations } }`. It stores facts, never codes.
"""

import re
from pathlib import Path

from pydantic import ConfigDict

from app.advisor.port import AdvisorResponse
from app.core.content import CONTENT_DIR
from app.core.errors import ApiError, ErrorCode
from app.schemas import CamelModel, CheckRequest

_SCENARIO_ID = re.compile(r"ts-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*")


class DemoFile(CamelModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    scenario_id: str
    response: AdvisorResponse


def demo_path(scenario_id: str, content_dir: Path = CONTENT_DIR) -> Path:
    return content_dir / "test-scenarios" / scenario_id / "demo.json"


def load_demo(scenario_id: str, content_dir: Path = CONTENT_DIR) -> DemoFile:
    """Parse one demo.json; raises pydantic.ValidationError on bad content."""
    return DemoFile.model_validate_json(
        demo_path(scenario_id, content_dir).read_text(encoding="utf-8")
    )


class DemoAdapter:
    def __init__(self, content_dir: Path = CONTENT_DIR) -> None:
        self._content_dir = content_dir

    def check_request(self, request: CheckRequest) -> None:
        """A demo check needs a `scenarioId` that names an existing scenario."""
        scenario_id = request.scenario_id
        if (
            scenario_id is None
            or not _SCENARIO_ID.fullmatch(scenario_id)
            or not demo_path(scenario_id, self._content_dir).is_file()
        ):
            raise ApiError(
                422, ErrorCode.VALIDATION_FAILED, "Ukjent testscenario i demomodus."
            )

    async def advise(self, request: CheckRequest) -> AdvisorResponse:
        self.check_request(request)
        assert request.scenario_id is not None
        return load_demo(request.scenario_id, self._content_dir).response
