# Knafeh Clear for Herdr

Knafeh Clear 0.1.0 is a theme for the standalone Herdr terminal multiplexer, based on `vscode/themes/knafeh-color-theme.json` (Clear). It uses the installed Herdr 0.9.5 controls. It does not claim an official Herdr listing.

![Preview has focus. The sidebar labels Preview as working and Review as blocked.](images/left.png)

*All views: native Herdr with synthetic `report-agent` events, `ui.status_indicators = "symbols"` and optional text labels.*

## Reading focus and status

The **amber outline and cursor** identify the focused pane. [Move focus to the right](images/right.png) and the amber outline follows. The active tab stays amber in both views. If a program hides the cursor, the thin outlines can be hard to distinguish. The sidebar also highlights the active agent’s row, but the shading is subtle. The two borders differ by only 1.39:1. The active row differs from the sidebar by 1.26:1 and the navigation selection by 1.92:1.

For the look shown here, use the [Knafeh Ghostty palette](../ghostty/README.md) and truecolor. The theme works without that palette, but the inactive border and agent names use the host’s ANSI white. Changing that color would affect other terminal programs too. Text and colors inside panes belong to the programs running there and the host terminal, not the Herdr theme.

**Optional status labels:** The screenshots use [status-labels.toml](status-labels.toml) as well as the theme. Merge the two settings into the corresponding tables instead of duplicating table headers. This replaces the expanded agent row layout. If you already have custom rows, add `state_text` beside `state_icon` in your existing layout instead. Save your previous settings first. Restore them or remove only the added settings to undo the change.

The symbols and words distinguish working, blocked and [idle](images/idle.png) without relying on color. These are native Herdr screenshots with simulated status reports, not live agents. The [navigation view](images/nav.png) shows the selected workspace and the NAVIGATE bar.

## Supported surfaces and limits

The ten overrides in [knafeh-clear.toml](knafeh-clear.toml) use the `terminal` base. Clear’s raised surface marks the active row, while its darker amber selection marks the workspace in navigation mode. Herdr 0.9.5 uses the accent for the focused border and tab. It maps yellow, red and green to working, blocked and idle. These colors are shared roles, not independent controls for each state. The panel background covers the tab strip, not the pane interior. The blue line inside Preview is terminal output, not proof of a Herdr blue control. The theme does not override inactive borders, muted text, magenta or cyan. See the [native checks and measurements](audit.md).

## Install, update, and revert

Back up `~/.config/herdr/config.toml`. The theme sets `name = "terminal"` and turns off automatic light/dark switching with `auto_switch = false`. Save both previous values before merging. Merge the `[theme]` and `[theme.custom]` tables from `knafeh-clear.toml` into that file; do not replace unrelated settings. `HERDR_CONFIG_PATH` selects a complete alternate config file (not a directory); this was verified with the installed 0.9.5 CLI. For an isolated trial, point it at a copy of the candidate. Validate with `HERDR_CONFIG_PATH=/path/to/config.toml herdr config check`, then restart Herdr to load the trial configuration. Unknown tokens cause `config: issues found`, identify the token and are ignored, so treat any diagnostic as a failed validation.

To update, replace only the Knafeh theme tables with the newer version, run `herdr config check` against the target config, and restart Herdr. To revert a disposable trial, copy the complete saved config file back and restart Herdr. If settings changed since the backup, restore only the complete saved `[theme]` table, including `auto_switch`, `custom`, and any prior absence of `[theme.custom]`; do not change only the theme name or selectively delete keys. Native Herdr 0.9.5 PTY evidence records the earlier blue test build (`#007ACC`), update to candidate Clear amber (`#FFB859`), then restoration to blue. `tmux capture-pane -e` showed the corresponding truecolor foreground sequences `38;2;0;122;204`, `38;2;255;184;89`, then `38;2;0;122;204`. Each step used a fresh tmux launch under bwrap with a private HOME, config file, runtime and sockets, and no network; no personal profile or session was accessed. Do not apply this candidate to a personal profile as part of the review.

## Verification

The theme is format-checked against the installed application using `HERDR_CONFIG_PATH=/path/to/config.toml herdr config check`. Its palette parity is checked against the packaged VS Code Clear theme by `python3 -m unittest herdr.test_theme`.
