# Knafeh Clear for OpenCode Desktop

Version **0.2.1**. Tested on OpenCode Desktop 2.6.5 stable for Linux x64, in a disposable Ubuntu 24.04.5 LTS environment with a private X display and networking disabled. No account, personal workspace or terminal configuration was used. Install the plugin manually. It is not bundled with OpenCode.

![Knafeh Clear selected in Appearance, with keyboard focus on the theme selector. The Palette test sidebar item is a separate QA fixture, not part of the theme plugin.](images/focus.png)

**Dark** is the intended Clear appearance. **System** can select Light. Light is a reduced fallback: functions and types can look alike, as can numbers and keywords. Both modes were tested in Appearance and a synthetic TypeScript diff, not across the entire application.

## Install, update and restore

1. Record your current **Theme** and **Color scheme** under **Settings → Appearance**. Fully quit Desktop, including the background process.
2. Compare the SHA-256 of both files with the tested digests below. On the tested Linux stable build, create `~/.local/share/rune-opencode.stable/plugins/knafeh/`. If it already exists, stop and back it up outside the plugins directory. Copy only [plugin.toml](plugin.toml) and [init.js](init.js) into it. Do not copy the QA fixture or put these files in the CLI configuration.
3. Launch Desktop. The tested prompt named `Knafeh 0.2.1` and said `UI and read-only access only — no privileged system capabilities requested`. Enable it only if the prompt matches; otherwise decline and remove the directory. Select **Knafeh Clear** under **Settings → Appearance → Theme** and choose **Dark**. Fully quit and reopen to check persistence.
4. To update, quit, move the old directory outside the plugins directory and install the new pair together. Review the fresh trust prompt. If needed, select the theme again.
5. To undo, restore both original Appearance choices, fully quit Desktop, move the Knafeh directory outside the plugins directory and reopen. If removal leaves the old theme selected or gives an error, restore the plugin directory and select the built-in theme first, quit, remove it, then reopen. To roll back an update, fully quit, move the current directory out first, restore the saved pair, reopen, and select the saved theme version if needed. Trust-record cleanup after removal was not checked.

The [desktop plugin loader](https://github.com/anomalyco/opencode-rune/blob/015fd9139798e77a7f8a1de9cf5e7d4be256acb8/crates/opencode-plugin-spec/docs/writing.md) distinguishes installed plugins from one-launch development folders. The [theme API](https://github.com/anomalyco/opencode-rune/blob/015fd9139798e77a7f8a1de9cf5e7d4be256acb8/crates/opencode-plugin-spec/docs/api.md#themespec) requires light and dark variants and supports token overrides alongside the direct palette in contract 1.15. Other releases, OS paths and channels are untested. The plugin does not change fonts or install a terminal theme.

## Native verification

The installed test build used the same ID, version 0.1.9, the name Knafeh Trial and Sky in place of Amber. It was synthetic, not a previous release. Desktop prompted for both builds. After replacing the trial and enabling 0.2.0, the new name appeared. Knafeh Clear and Dark survived a full restart. Restoring OpenCode and System and moving the plugin out persisted after relaunch without development flags.

The final 0.2.1 build also retained Light and Knafeh Clear after a restart without the fixture. Removing the selected plugin before changing settings fell back to OpenCode and kept Light. After removing 0.2.1, restoring the saved 0.2.0 pair and then upgrading to 0.2.1 prompted again for each version. The Dark selection survived the upgrade. Normal removal and restart restored OpenCode and System.

![Native TypeScript and unified diff using only synthetic data](images/code-and-diff.png)

For the code scene only, launch the desktop executable with `--plugin-dir /absolute/path/to/qa/fixture` in a disposable profile, then open **Settings → Palette test**. The loader runs this folder without a trust prompt, so use only this inspected fixture in a throwaway profile. It renders in-memory TypeScript and a unified diff using native widgets. The theme itself was loaded from the installed directory, not the fixture. The focus screenshot also includes the fixture's Settings navigation row.

OpenCode generates its own shades. In 0.2.1 dark mode, explicit overrides restore Rose types, Wheat numbers and muted Clear comments. Keywords remain Cobalt. Functions still appear amber, not Sky. A Sky `syntax-property` override did not recolor the sample calls, so it was omitted. We did not identify a separate function token in the tested theme definitions. The `syntax-constant` override was verified on numbers only. Dark comments use the VS Code Clear Comments token. Light overrides are local adaptations for the measured cream panel, not new shared palette colors. The selected sidebar row is a subtle neutral tint. The app draws the focus ring, line markers and changed spans. The two diff line fills measure just 1.005:1 against one another in both modes. In this unified view the left number column marks removals and the right marks additions. Unlike the CLI, this view has no per-line plus or minus signs. The luminance comparison does not simulate individual color-vision differences.

Dark screenshot samples at 100% zoom, using the brightest glyph pixel and most frequent background in each sample region, with sRGB relative luminance. These describe this rendering, not a minimum contrast guarantee. In particular the inline edits have little margin.

| Sample | Foreground / background | Ratio |
| --- | --- | ---: |
| Theme name | #EFE7D5 / #31302C | 10.73:1 |
| Focus ring | #F5B767 / #31302C | 7.46:1 |
| Selected navigation text | #EFE7D5 / #44433F | 8.05:1 |
| Comment | #C7C0B1 / #31302C | 7.30:1 |
| Keyword | #ADBEFF / #31302C | 7.29:1 |
| Removed / added line text | #EFE7D5 / #423933, #3A3C33 | 9.15:1, 9.10:1 |
| Removed / added inline text | #F2F8EB / #9A6353, #F5FAF1 / #64794E | 4.53:1, 4.52:1 |

The inline figures use the brightest glyph pixel in each sample, not the full glyph-body color. They are an upper-bound sample and do **not** establish that inline text meets 4.5:1. Surface ratios use screenshot samples, not input colors. For example, the code surface measured #31302C rather than the supplied Kohl #262523.

### Light mode and secondary measurements

In [Light Appearance](images/light-focus.png) and [Light code and diff](images/light-code-and-diff.png), the first pass measured 2.93:1 for focus and 4.32:1 for comments. The light overrides use a darker amber ring and warm charcoal comment text. The following values compare the most contrasting pixel with the median of all non-background pixels including anti-aliased edges. Neither statistic is an accessibility certification. The inline text in both modes remains unverified at 4.5:1. The app generates inline text and highlight colors independently of the main text.

| Sample | Light foreground / background | Light peak / median | Dark peak / median |
| --- | --- | ---: | ---: |
| Theme name | #262523 / #E9E0CB | 11.66 / 3.40 | 10.73 / 5.06 |
| Focus ring | #925500 / #E9E0CB | 4.54 / 4.54 | 7.46 / 7.46 |
| Navigation text | #262523 / #D9CFB9 | 9.90 / 2.24 | 8.05 / 3.11 |
| Comment | #574F43 / #E9E0CB | 6.14 / 2.25 | 7.30 / 3.26 |
| Keyword | #53609A / #E9E0CB | 4.56 / 2.14 | 7.29 / 3.46 |
| Removed line | #262523 / #E5D8C3 | 10.90 / 1.92 | 9.15 / 2.66 |
| Added line | #262523 / #E1DAC3 | 10.95 / 1.93 | 9.10 / 2.67 |
| Removed word | #435B25 / #D8C5B2 | 4.54 / 1.60 | 4.53 / 2.30 |
| Added word | #435C26 / #CECAB1 | 4.54 / 1.86 | 4.52 / 2.37 |

Run `python3 opencode/desktop/qa/measure.py` with Pillow to reproduce these samples from the four PNGs.

## Reproduce the checks

Run from the repository root. The generated 0.1.0 JSON is a **design reference only**, not an import file or a measurement of Desktop.

```sh
node --test opencode/desktop/test-plugin.mjs
node build.mjs --check
node opencode/desktop/validate.mjs opencode/desktop/knafeh-opencode-desktop-reference-0.1.0.json
node opencode/desktop/generate-reference.mjs | cmp - opencode/desktop/knafeh-opencode-desktop-reference-0.1.0.json
sha256sum opencode/desktop/plugin.toml opencode/desktop/init.js
```

Tested SHA-256 digests:

- Linux x64 Desktop 2.6.5 Debian package (matched release digest): `560b1c5be8e11e9564a8a824bd5def0e96f0cec218bbd4b1e8203055ade458a0`
- `plugin.toml`: `aeb31040c9dd6acb662dcdba1b990f3a0d49456c3f74efc212516967ef5bc642`
- `init.js`: `5d1a1ebbfaa2ef7b01d430e337c89a5fe66e5309b437c53a275e305d2072d057`
