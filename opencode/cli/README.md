# Knafeh for OpenCode CLI

Version 0.1.1 is a native OpenCode JSON theme generated from the shared Clear palette. OpenCode v2.5.1 loads the flat V1 semantic-color map under `theme` from `~/.config/opencode/themes/*.json`; selecting **Knafeh** changes the CLI home background, panel, text, borders and accent colors. The isolated trial showed TypeScript syntax, added and removed lines, and theme navigation. It cannot change your terminal emulator's palette, font, cursor, or colors emitted by shell programs. Desktop coexistence has not been verified; use separate disposable config directories for the CLI trial.

The checked-in file SHA-256 is `3e6756cc60a250a6e367205f1a48d720fb9904de9cb00ad26213bd80fd8c46dc`. This pins the file reviewed below; hash it **before** running the generator. Do not install it in a personal profile.

Validate the checked-in file and compare its digest before any disposable install:

```sh
sha256sum opencode/cli/Knafeh.json
python3 opencode/cli/validate.py
python3 opencode/cli/test_theme.py
```

## Install, update and undo in a disposable profile

1. Use a disposable environment with a separate home, project and XDG configuration, data, state, cache and runtime directories. QA used an empty environment, `bwrap --unshare-net`, a private terminal session and a synthetic project. Keep the same profile for the whole test.
2. Create `$XDG_CONFIG_HOME/opencode/themes/` if needed. Save any existing `Knafeh.json` outside the folder, then copy the verified file into it. Keep the filename case. The picker showed **Knafeh**, although the internal JSON name is lowercase.
3. Launch OpenCode in the test project. Press `Ctrl+P`, search for `theme`, choose **Switch theme**, note the original selection and select **Knafeh**. Fully quit and reopen to confirm the choice persists.
4. To update, fully quit, save the old file outside the folder and verify the replacement digest. Replace only `Knafeh.json`. Restart and check the picker and a sample diff.
5. To roll back, quit, restore the saved file and restart. To remove the trial instead, select the previous built-in theme, quit, move the trial file out of the themes folder and restart. If the original was a custom theme, restore its file first and reselect it.

## Evidence

Native discovery, selection and visible home rendering were verified with OpenCode v2.5.1 in a disposable profile using `bwrap --unshare-net`. The default scan found the theme in the XDG config themes directory; this was also observed in the native picker. After a full process restart (not hot reload), the Knafeh theme remained selected. QA validated the native picker and persistence; TypeScript syntax and changed lines were visible in the native diff viewer. Terminal output recorded the panel RGB as `#363431`, not the nominal token color. An unversioned test build (SHA-256 `09133b5635f03df6cb268c89417b018f7b72e643794d94e1eb2cbd8a548dc851`) with background `#161616` was loaded, replaced by the current Clear build (`#262523`), and reopened; restoring the saved earlier bytes and restarting restored the prior color. Desktop coexistence is unverified. The trial confirms the observed surfaces only; it does not establish behavior beyond the native picker, navigation, TypeScript sample and synthetic changed lines. Markdown styling, the other listed language grammars, focus states and color-vision differences were not tested.

## Reading the tested views

- [Picker](images/picker.png): the selected row has an amber marker as well as a subtle fill. The rendered panel was #363431, not the input #34312D. The same checked-in file was used; the cause of the panel difference is unknown. Do not depend on subtle borders to locate focus. Against the observed panel, Pearl text has 10.08:1 contrast and muted text 6.86:1.
- [TypeScript diff](images/diff.png): look for the minus and plus in the gutter and the matching counts at the top. The theme deliberately keeps code backgrounds neutral so the syntax colors stay readable. Added and removed lines share a background. The signs, not the background or syntax color, indicate the direction of each change.

These are synthetic captures of the 0.1.1 trial. They do not show a live repository. The supplied diff colors against Kohl give 10.07:1 for Olive and 8.27:1 for Ember. Those are palette ratios, not a measurement of every rendered glyph. Neither inline highlight token was isolated in this capture, and it contains no number or comment. The automated checks cover those syntax colors separately.

The earlier terminal log called a Sky pixel (#8BDFF0) an “accent”. That is not an identification of the JSON key. Sky is the configured secondary and information color, Amber (#FFB859) is primary, and Rose (#F4B5AD) is the literal accent. We did not establish which token supplied that pixel.

A fresh offline removal trial in OpenCode 2.5.1 showed Knafeh as selected. We reselected the built-in `opencode`, fully quit, moved the file outside the themes folder and restarted. The picker retained `opencode` and searching for Knafeh returned no results. The moved file matched the checked-in bytes.
