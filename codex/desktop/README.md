# Knafeh for Codex desktop (beta)

**Beta: native import is untested.** Importing can replace your font and theme settings. The separate CLI theme has its own installation instructions.

`knafeh-codex-desktop-0.1.0.share.txt` is a Codex desktop theme share string. It uses the installed Codex `26.1212.4238.0` share format: `codex-theme-v1:` followed by JSON with `codeThemeId`, `theme`, and `variant`. `generate.mjs` reproduces the candidate deterministically from `palette.json`.

## Import and update

In Codex desktop, open **Settings → Appearance**. In the dark theme controls, choose **Copy dark theme** first and save the complete existing share string so you can restore the prior appearance. Then choose **Import dark theme** and paste the candidate's complete one-line share string. The inspected Windows code checks the format and selected variant. We did not exercise this control in the app. To update, import the replacement string in the same controls. To restore, import the saved dark theme string. Test these steps in a clean profile first. This candidate was not imported into the local app.

## What this changes

The proposed share string specifies the charcoal surface, cream ink, amber accent, pistachio additions, ember removals, wheat skill color, contrast 50, non-opaque windows, and UI font. It selects the built-in `codex` code theme. Codex desktop's share format cannot define per-token syntax colors. Conversation text, selected text, code, tool activity, and inherited states remain controlled by the app's built-in code theme and UI. Import replaces the whole theme object. This candidate sets code and content font overrides to null and the UI font to `system-ui`. It can therefore change all three font settings when imported. It does not preserve existing font or syntax-theme choices. Use only in a clean profile, or save the existing theme string first.

## Local verification

The installed bundle was read from `webview.asar` in Codex for Windows `26.1212.4238.0`, on Windows 11 Pro `10.0.22631`. UI code labels the controls **Import {variant} theme** and **Copy {variant} theme**. The bundle parser requires the `codex-theme-v1:` prefix and a JSON object with `codeThemeId`, `theme`, and matching `variant`. The theme schema requires `accent`, `ink`, and `surface` hex colors, `opaqueWindows` boolean, integer `contrast` from 0 through 100, `fonts` with nullable code/content overrides and a UI font string, and `semanticColors` hex colors for `diffAdded`, `diffRemoved`, and `skill`. Optional `accentSource` accepts `chatgpt` or `custom`.

Run the offline source-palette and candidate checks:

```sh
node codex/desktop/validate.mjs
```

To reproduce the exact import string:

```sh
node codex/desktop/generate.mjs > codex/desktop/knafeh-codex-desktop-0.1.0.share.txt
```

## Verification limits

The offline check validates the import string shape, schema controls, invalid prefixes, variants, missing fields and out-of-range values, deterministic generation, and color mappings against the repository palette. Native acceptance, appearance, screenshots, measurements, install, update and restore were not tested.

The share string SHA-256 is `5a68c735b8b7869b34f16ad19621e4de0fe6f54df564aecf3b3a466e0c7d7726`. This is an artifact digest, not a Codex package digest.
