"""AR27 (DRY) in api: one text normalizer, one OpenRouter factory, one guard.

ESLint and tests/feature-boundaries.test.ts hold the rule in web; this scan
holds it in api (#25).
"""

import re
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "app"

# (what, pattern, the one file allowed to match it)
SINGLE_HOMES = [
    (
        "unicodedata",
        re.compile(r"^\s*(import|from)\s+unicodedata\b", re.MULTILINE),
        "core/text.py",
    ),
    (
        "the OpenRouter provider or model",
        re.compile(r"\bpydantic_ai\.(models|providers)\.openrouter\b"),
        "ai/openrouter.py",
    ),
    ("a guard function", re.compile(r"^def guard\(", re.MULTILINE), "safety/guard.py"),
    (
        "a normalize function",
        re.compile(r"^def normalize\(", re.MULTILINE),
        "core/text.py",
    ),
    ("a merge of facts", re.compile(r"^def merge\(", re.MULTILINE), "safety/facts.py"),
]


def homes(pattern: re.Pattern[str]) -> list[str]:
    return sorted(
        path.relative_to(APP).as_posix()
        for path in APP.rglob("*.py")
        if pattern.search(path.read_text(encoding="utf-8"))
    )


def test_shared_code_has_one_home() -> None:
    for what, pattern, home in SINGLE_HOMES:
        assert homes(pattern) == [home], f"{what} belongs only in app/{home}"


def test_the_scan_would_catch_a_copy() -> None:
    _, pattern, _ = SINGLE_HOMES[0]
    assert pattern.search("x = 1\nimport unicodedata\n")
    _, pattern, _ = SINGLE_HOMES[1]
    assert pattern.search("from pydantic_ai.providers.openrouter import X")
