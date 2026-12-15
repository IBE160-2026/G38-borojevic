"""POST /api/field-helper/check: the fixed safety pipeline (AD-5, AD-6, AD-7).

Order: validate, saw pre-check, rules on the form alone, adapter, merge, rules,
Hard Stop and diameter-first, guard. Thresholds live only in safety/rules.py.
"""

from fastapi import APIRouter, Depends

from app.advisor.demo import DemoAdapter
from app.advisor.openrouter import OpenRouterAdapter
from app.advisor.port import AdvisorPort
from app.core.content import HardStopCode, WarningCode
from app.core.errors import ApiError, ErrorCode
from app.core.settings import get_settings
from app.safety.facts import Facts, merge
from app.safety.guard import guard
from app.safety.postprocess import apply_safety
from app.safety.precheck import precheck
from app.safety.rules import evaluate, hard_stops
from app.schemas import CheckRequest, CheckResponse, ErrorResponse

router = APIRouter()

# The AI-written text fields of CheckResponse. A pytest fails when a text field
# is added to CheckResponse and not listed here (AD-6).
GUARDED_FIELDS = ("reply", "questions", "plan_recap", "photo_observations")


def get_advisor() -> AdvisorPort:
    """The adapter for the mode chosen at startup (AD-9)."""
    return DemoAdapter() if get_settings().mode == "demo" else OpenRouterAdapter()


def _stopped(facts: Facts, codes: list[HardStopCode]) -> CheckResponse:
    """A Hard Stop answer: no AI text and no Warnings."""
    return CheckResponse(
        reply="",
        questions=[],
        plan_recap=[],
        photo_observations=[],
        facts=facts,
        warnings=[],
        hard_stops=codes,
    )


@router.post(
    "/api/field-helper/check",
    responses={
        400: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
        413: {"model": ErrorResponse},
        415: {"model": ErrorResponse},
        502: {"model": ErrorResponse},
    },
)
async def check(
    request: CheckRequest,
    advisor: AdvisorPort = Depends(get_advisor),  # noqa: B008
) -> CheckResponse:
    if len(request.images) > 1:
        raise ApiError(400, ErrorCode.TOO_MANY_IMAGES, "Send ett bilde, ikke flere.")

    known = request.known_facts
    if precheck(request.plan_text) is not None:
        known = known.model_copy(update={"sawRunning": True})
    form_stops = hard_stops(known)
    if form_stops:
        return _stopped(known, form_stops)

    # After the stops: a Hard Stop never needs the adapter, so it never fails on it.
    advisor.check_request(request)

    answer = await advisor.advise(request)
    merged = merge(known, answer.facts)
    codes = evaluate(merged)
    outcome = apply_safety(
        codes,
        answer.reply,
        answer.questions,
        answer.plan_recap,
        answer.photo_observations,
        merged,
    )

    stops = [c for c in outcome.codes if isinstance(c, HardStopCode)]
    if stops:
        return _stopped(merged, stops)

    response = CheckResponse(
        reply=outcome.reply,
        questions=outcome.questions,
        plan_recap=outcome.planRecap,
        photo_observations=outcome.photoObservations,
        facts=merged,
        warnings=[c for c in outcome.codes if isinstance(c, WarningCode)],
        hard_stops=[],
    )
    texts: list[str] = []
    for name in GUARDED_FIELDS:
        value = getattr(response, name)
        texts.extend([value] if isinstance(value, str) else value)
    if guard(texts):
        raise ApiError(
            502, ErrorCode.UNSAFE_REPLY, "Felthjelperen svarte ikke. Prøv igjen."
        )
    return response
