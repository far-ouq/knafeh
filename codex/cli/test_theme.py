import plistlib
import json
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path

from theme import build_theme, main, validate_theme


ROOT = Path(__file__).resolve().parents[2]


class CodexThemeTests(unittest.TestCase):
    def test_theme_is_a_valid_textmate_palette_from_clear(self):
        palette = build_theme(ROOT / "palette.json")
        parsed = plistlib.loads(palette)
        self.assertEqual(parsed["name"], "Knafeh")
        self.assertEqual(parsed["settings"][0]["settings"]["background"], "#262523")
        self.assertEqual(parsed["settings"][0]["settings"]["foreground"], "#EFE7D5")
        entries = {entry.get("name"): entry["settings"] for entry in parsed["settings"][1:]}
        self.assertEqual(entries["comment"], {"foreground": "#C7C0B1"})
        self.assertEqual(entries["markup.heading"], {"foreground": "#FFD27C", "fontStyle": "bold"})
        self.assertEqual(parsed["version"], "0.1.1")
        self.assertIn("keyword", " ".join(entry.get("scope", "") for entry in parsed["settings"]))
        self.assertTrue(validate_theme(palette))

    def test_invalid_tmtheme_is_rejected(self):
        with self.assertRaises(ValueError):
            validate_theme(b"not a plist")
        with self.assertRaises(ValueError):
            validate_theme(b'<?xml version="1.0"?><plist><dict>')
        with self.assertRaises(ValueError):
            binary_candidate = plistlib.dumps(plistlib.loads(build_theme(ROOT / "palette.json")), fmt=plistlib.FMT_BINARY)
            validate_theme(binary_candidate)

    def test_theme_drift_is_rejected(self):
        value = plistlib.loads(build_theme(ROOT / "palette.json"))
        value["settings"][0]["settings"]["foreground"] = "#FFFFFF"
        with self.assertRaises(ValueError):
            validate_theme(plistlib.dumps(value, fmt=plistlib.FMT_XML))

    def test_validation_uses_requested_version_and_palette(self):
        older = build_theme(ROOT / "palette.json", version="0.0.9")
        self.assertTrue(validate_theme(older, ROOT / "palette.json", version="0.0.9"))
        with self.assertRaises(ValueError):
            validate_theme(older, ROOT / "palette.json", version="0.1.0")
        with tempfile.TemporaryDirectory() as directory:
            palette_path = Path(directory) / "palette.json"
            palette = json.loads((ROOT / "palette.json").read_text(encoding="utf-8"))
            palette["palette"]["kohl"] = "#272523"
            palette_path.write_text(json.dumps(palette), encoding="utf-8")
            custom = build_theme(palette_path)
            self.assertTrue(validate_theme(custom, palette_path))
            with self.assertRaises(ValueError):
                validate_theme(custom, ROOT / "palette.json")

    def test_validate_without_output_checks_checked_in_candidate(self):
        with tempfile.TemporaryDirectory() as directory:
            older = Path(directory) / "older.tmTheme"
            older.write_bytes(build_theme(ROOT / "palette.json", version="0.0.9"))
            with patch("theme.Path.with_name", return_value=older):
                with self.assertRaises(ValueError):
                    main(["validate"])
            with patch("theme.Path.with_name", return_value=Path(__file__).with_name("Knafeh.tmTheme")):
                main(["validate"])


if __name__ == "__main__":
    unittest.main()
