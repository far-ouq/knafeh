# Herdr Clear 0.1.0 visual audit

The palette is unchanged. Keep [the optional status settings](status-labels.toml) separate so a theme install does not silently replace an existing sidebar layout.

| File | SHA-256 |
| --- | --- |
| knafeh-clear.toml | `8b06a3509e23f1046dd7c6b41308c6670aa921683091b3cf8e9f1f08a0f61769` |
| status-labels.toml | `86b42132f7e5fe3075323bb49e5ee857316839212c0d0ffa33ce5ec1b74a54a1` |

## Native evidence

Standalone Herdr 0.9.5 in Ghostty 1.3.1 with Knafeh on Ubuntu 24.04.5 under WSL. Separate network-disabled test sessions, disposable profiles and a private Xvfb display. Each 1164 × 613 image uses synthetic `report-agent` events, `ui.status_indicators = "symbols"` and text labels. These show Herdr rendering the events, not detection of live agents.

| Capture | What to check |
| --- | --- |
| [Left](images/left.png) | Working on active row, blocked on sidebar |
| [Right](images/right.png) | Blocked on active row, working on sidebar |
| [Idle, focused](images/idle.png) | Idle on active row |
| [Idle, unfocused](images/idle-other.png) | Idle on sidebar |
| [Navigate](images/nav.png) | Selected workspace and navigation bar |

## What controls each color

Samples use zero-based coordinates from the top left. In the left and right frames, the pane borders at (266,100) and (716,100) swap #FFB859 and #EFE7D5. The first review could not see that distinction at reduced scale. Both outlines contrast well with charcoal, but they differ from one another by only 1.39:1. Do not rely on hue alone. The active row differs from the sidebar by 1.26:1. In Navigate, (200,50) changes from #34312D to #5C4A31, 1.92:1 against the sidebar. These ratios describe adjacent fills, not text legibility.

Calculated text contrast from native foreground and background values:

| State | Foreground | Active #34312D | Sidebar #21201E |
| --- | --- | ---: | ---: |
| Working | #FFD27C | 9.09:1 | 11.44:1 |
| Blocked | #FFA992 | 6.99:1 | 8.79:1 |
| Idle | #BBDC99 | 8.51:1 | 10.71:1 |

Diagnostic colors were confined to separate trials:

- Changing Ghostty ANSI 7 to cyan changed the inactive border and agent names, not the active border or state labels. Do not dim ANSI white globally to change one border.
- Changing the host background to #163449 changed the pane interior at (500,300), not the tab strip at (500,10). Changing Herdr panel_bg to #743712 changed the strip, not the interior.
- Changing Herdr blue to #08FD89 produced no matching pixels in the split or navigation views. The 138 cobalt pixels remained. The blue override parses, but no Herdr UI use of it was verified.
- Changing the accent changed the active outline. Changing yellow, red and green changed the corresponding working, blocked and idle labels and symbols. The labels remain distinct without color.

Fable 5.2 via OpenCode and OpenRouter reviewed the VS Code and Ghostty references, theme and original split views. It recommended keeping the palette and requested stronger focus and state evidence. The second review accepted the five new views for a guide with explicit host, contrast, synthetic-event and installation disclosures.
