"""Facts and their merge (AD-5). Only `true` derives a code; null is unknown."""

from app.core.content import ScenarioFacts

# Same nine fields as the Risk-Check Form answers.
Facts = ScenarioFacts

# Fields where `true` is a hazard. A hazard seen by either side stays true.
# `isOak` counts: a wrong "oak" only adds a stop, a missed one hides one (#25).
HAZARD_FIELDS = (
    "sawRunning",
    "powerLineInFallZone",
    "hungUpTree",
    "isOak",
    "visiblyHollow",
    "buildingOrRoadInFallZone",
)


def merge(known: Facts, new: Facts) -> Facts:
    """Put `new` (the adapter's facts) under `known` (the form's facts).

    Every known value is kept, the measured diameter included; nulls are filled
    from `new`; a hazard that is true on either side is true in the result.
    `diameterUncertain` goes with the diameter it describes: a measured diameter
    is not made uncertain by the adapter's guess (#25).
    """
    merged = {
        name: getattr(known, name) if getattr(known, name) is not None else value
        for name, value in new
    }
    for name in HAZARD_FIELDS:
        if getattr(new, name) is True:
            merged[name] = True
    if known.diameterCm is not None:
        merged["diameterUncertain"] = known.diameterUncertain
    elif new.diameterCm is not None:
        merged["diameterUncertain"] = new.diameterUncertain
    return Facts.model_validate(merged)
