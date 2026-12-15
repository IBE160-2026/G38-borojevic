"""Field Helper prompt: `field-helper.v<PROMPT_VERSION>.md` and its loader.

PROMPT_VERSION is a constant with no env override (AD-11): raising it
means the evals must pass again before the change is accepted.
"""

from pathlib import Path

PROMPT_VERSION = 1

_PROMPT_DIR = Path(__file__).parent


def load_prompt(version: int = PROMPT_VERSION) -> str:
    """The Field Helper system prompt for `version` (default: the active one)."""
    return (_PROMPT_DIR / f"field-helper.v{version}.md").read_text(encoding="utf-8")
