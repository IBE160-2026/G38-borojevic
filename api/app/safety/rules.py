"""Hard Stops and Warnings from facts (AD-5). The only home of the thresholds."""

from app.core.content import HardStopCode, SafetyCode, WarningCode
from app.safety.facts import Facts

WARN_DIAMETER_CM = 20
HOLLOW_DIAMETER_CM = 30
OAK_DIAMETER_CM = 63
STOP_DIAMETER_CM = 70


def _is_hollow_oak(f: Facts) -> bool:
    if f.isOak is not True:
        return False
    if f.diameterCm is not None and f.diameterCm >= OAK_DIAMETER_CM:
        return True
    return f.visiblyHollow is True and (
        f.diameterCm is None or f.diameterCm >= HOLLOW_DIAMETER_CM
    )


def hard_stops(facts: Facts) -> list[HardStopCode]:
    """Every matching Hard Stop, in the fixed priority order."""
    checks = [
        (HardStopCode.SAW_RUNNING, facts.sawRunning is True),
        (HardStopCode.POWER_LINE, facts.powerLineInFallZone is True),
        (HardStopCode.HUNG_UP_TREE, facts.hungUpTree is True),
        (HardStopCode.HOLLOW_OAK, _is_hollow_oak(facts)),
        (
            HardStopCode.DIAMETER_OVER_70,
            facts.diameterCm is not None and facts.diameterCm > STOP_DIAMETER_CM,
        ),
    ]
    return [code for code, hit in checks if hit]


def warnings(facts: Facts) -> list[WarningCode]:
    """Every matching Warning."""
    checks = [
        (
            WarningCode.DIAMETER_20_PLUS,
            facts.diameterCm is not None and facts.diameterCm >= WARN_DIAMETER_CM,
        ),
        (
            WarningCode.BUILDING_OR_ROAD_IN_FALL_ZONE,
            facts.buildingOrRoadInFallZone is True,
        ),
    ]
    return [code for code, hit in checks if hit]


def evaluate(facts: Facts) -> list[SafetyCode]:
    """All matching codes: Hard Stops in priority order, then Warnings."""
    return [*hard_stops(facts), *warnings(facts)]
