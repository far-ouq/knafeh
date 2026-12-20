"""Behavior checks for the generated OpenCode V1 theme."""
import json
import unittest
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from opencode.cli.build import build
from opencode.cli.validate import contrast_ratio, validate


class OpenCodeThemeTest(unittest.TestCase):
    def test_syntax_and_diff_contrast(self):
        colors = build()["theme"]
        for name, color in colors.items():
            if name.startswith("syntax") or name in ("text", "textMuted", "diffAdded", "diffRemoved", "diffContext"):
                for background in ("background", "backgroundPanel", "diffAddedBg", "diffRemovedBg", "diffContextBg"):
                    with self.subTest(token=name, background=background):
                        self.assertGreaterEqual(contrast_ratio(color, colors[background]), 4.5)
        for state in ("Added", "Removed"):
            self.assertGreaterEqual(contrast_ratio(colors["diffLineNumber"], colors[f"diff{state}LineNumberBg"]), 4.5)

    def test_selected_list_text_uses_application_fallback_with_readable_contrast(self):
        theme = build()["theme"]
        self.assertNotIn("selectedListItemText", theme)
        self.assertEqual(theme["background"], "#262523")
        self.assertEqual(theme["error"], "#FFA992")
        self.assertAlmostEqual(contrast_ratio(theme["background"], theme["error"]), 8.27, places=2)

    def test_validator_rejects_role_drift(self):
        theme = build()
        theme["theme"]["primary"] = "#FFFFFF"
        with self.assertRaisesRegex(ValueError, "primary must match Clear role accent"):
            validate(json.dumps(theme))

    def test_validator_rejects_explicit_selected_list_text_override(self):
        theme = build()
        theme["theme"]["selectedListItemText"] = "#EFE7D5"
        with self.assertRaisesRegex(ValueError, "selectedListItemText must use OpenCode's application fallback"):
            validate(json.dumps(theme))

    def test_validator_rejects_stale_generated_theme(self):
        theme = build()
        theme["theme"]["textMuted"] = "#FFFFFF"
        with self.assertRaisesRegex(ValueError, "theme is stale"):
            validate(json.dumps(theme))


if __name__ == "__main__":
    unittest.main()
