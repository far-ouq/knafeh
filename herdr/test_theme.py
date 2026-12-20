"""Public-CLI validation for the Knafeh Clear Herdr candidate."""
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import tomllib
import unittest

HERDR = Path(os.environ.get("HERDR_BIN") or shutil.which("herdr") or "herdr")
CANDIDATE = Path(__file__).with_name("knafeh-clear.toml")
PALETTE = CANDIDATE.parents[1] / "vscode" / "themes" / "knafeh-color-theme.json"
ROLES = CANDIDATE.parents[1] / "palette.json"


class HerdrThemeConfigTest(unittest.TestCase):
    def run_config_check(self, config):
        env = {"PATH": os.environ.get("PATH", "/usr/bin:/bin"),
               "HOME": str(config.parent),
               "XDG_CONFIG_HOME": str(config.parent / ".config"),
               "XDG_DATA_HOME": str(config.parent / ".local/share"),
               "XDG_STATE_HOME": str(config.parent / ".local/state"),
               "XDG_RUNTIME_DIR": str(config.parent / "runtime"),
               "HERDR_CONFIG_PATH": str(config)}
        return subprocess.run([str(HERDR), "config", "check"],
                              env=env, capture_output=True, text=True)

    def test_installed_herdr_accepts_candidate_without_diagnostics(self):
        with tempfile.TemporaryDirectory(prefix="knafeh-herdr-theme-") as profile:
            config = Path(profile) / "config.toml"
            config.write_bytes(CANDIDATE.read_bytes())
            result = self.run_config_check(config)
        self.assertEqual(result.returncode, 0, result.stderr + result.stdout)
        self.assertEqual(result.stdout.strip(), "config: ok")

    def test_optional_status_labels_with_theme(self):
        labels = CANDIDATE.with_name("status-labels.toml").read_text()
        combined = CANDIDATE.read_text() + "\n" + labels
        ui = tomllib.loads(combined)["ui"]
        self.assertEqual(ui["status_indicators"], "symbols")
        self.assertIn(["state_icon", "state_text"], ui["sidebar"]["agents"]["rows"])
        with tempfile.TemporaryDirectory() as profile:
            config = Path(profile) / "config.toml"
            config.write_text(combined)
            result = self.run_config_check(config)
        self.assertEqual(result.returncode, 0, result.stderr + result.stdout)
        self.assertEqual(result.stdout.strip(), "config: ok")

    def test_agent_text_contrast_on_both_rows(self):
        colors = tomllib.loads(CANDIDATE.read_text())["theme"]["custom"]

        def luminance(role):
            channels = [n / 255 for n in bytes.fromhex(colors[role][1:])]
            return sum(w * (v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4)
                       for w, v in zip((0.2126, 0.7152, 0.0722), channels))

        for fg in ("yellow", "red", "green", "text"):
            for bg in ("active_row_bg", "sidebar_bg"):
                with self.subTest(fg=fg, bg=bg):
                    self.assertGreaterEqual((luminance(fg) + .05) / (luminance(bg) + .05), 4.5)

    def test_installed_herdr_rejects_unsupported_custom_token(self):
        with tempfile.TemporaryDirectory(prefix="knafeh-herdr-theme-") as profile:
            config = Path(profile) / "invalid.toml"
            config.write_text('[theme.custom]\nnot_a_real_token = "#000000"\n')
            result = self.run_config_check(config)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("unknown config key theme.custom.not_a_real_token", result.stdout)

    def test_candidate_colors_derive_from_clear_palette(self):
        import json
        config = tomllib.loads(CANDIDATE.read_text())
        reference = json.loads(PALETTE.read_text())
        clear = reference["colors"]
        palette_reference = json.loads(ROLES.read_text())
        palette = palette_reference["palette"]
        roles = palette_reference["roles"]
        custom = config["theme"]["custom"]
        self.assertEqual(custom["sidebar_bg"], clear["sideBar.background"])
        self.assertEqual(custom["panel_bg"], clear["editor.background"])
        self.assertEqual(custom["selection_bg"], clear["editor.selectionBackground"])
        self.assertEqual(custom["active_row_bg"], clear["input.background"])
        self.assertEqual(custom["text"], clear["foreground"])
        self.assertEqual(custom["accent"], palette[roles["accent"]])
        self.assertEqual(custom["red"], clear["terminal.ansiRed"])
        self.assertEqual(custom["green"], clear["terminal.ansiGreen"])
        self.assertEqual(custom["yellow"], clear["terminal.ansiYellow"])
        self.assertEqual(custom["blue"], palette[roles["keyword"]])


if __name__ == "__main__":
    unittest.main()
