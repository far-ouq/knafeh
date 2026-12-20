"""Validate the checked-in OpenCode theme against the shared Clear palette."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from opencode.cli.build import build

THEME = Path(__file__).with_name("Knafeh.json")


def validate(content=None):
    palette = json.loads((ROOT / "palette.json").read_text())
    content = content if content is not None else THEME.read_text()
    theme = json.loads(content)
    if not isinstance(theme.get("theme"), dict):
        raise ValueError("theme must contain a flat semantic color map")
    colors = theme["theme"]
    if "selectedListItemText" in colors:
        raise ValueError("selectedListItemText must use OpenCode's application fallback")
    expected = {
        "primary": "accent", "secondary": "function", "accent": "type",
        "background": "background", "text": "foreground", "border": "raisedSurface",
        "success": "diffAdded", "error": "error", "warning": "warning",
        "info": "function", "syntaxKeyword": "keyword", "syntaxFunction": "function",
        "syntaxVariable": "foreground", "syntaxString": "string", "syntaxNumber": "number",
        "syntaxType": "type", "syntaxOperator": "foreground", "syntaxPunctuation": "foreground", "diffAdded": "diffAdded",
        "diffRemoved": "diffRemoved",
    }
    for key, role in expected.items():
        value = palette["palette"][palette["roles"][role]]
        if colors.get(key) != value:
            raise ValueError(f"{key} must match Clear role {role}: expected {value}")
    for key, value in colors.items():
        if not re.fullmatch(r"#[0-9A-Fa-f]{6}", value):
            raise ValueError(f"{key} is not a six-digit hex color")
    if theme != build():
        raise ValueError("theme is stale or differs from the generated Clear palette")
    error_background = palette["palette"][palette["roles"]["error"]]
    if contrast_ratio(colors["background"], error_background) < 4.5:
        raise ValueError("application-fallback list text must retain 4.5:1 contrast on error background")
    return True


def contrast_ratio(foreground, background):
    def luminance(color):
        channels = [int(color[index:index + 2], 16) / 255 for index in (1, 3, 5)]
        linear = [channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4 for channel in channels]
        return sum(weight * channel for weight, channel in zip((0.2126, 0.7152, 0.0722), linear))
    light, dark = sorted((luminance(foreground), luminance(background)), reverse=True)
    return (light + 0.05) / (dark + 0.05)


if __name__ == "__main__":
    validate()
    print("Valid Knafeh OpenCode theme")
