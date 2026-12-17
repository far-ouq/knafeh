# Palette review, 2026-12-17

All three trials used the same five samples: TypeScript, Python, Rust, CSS and Markdown. The first comparison used VS Code TextMate grammars. The second check used the actual VS Code 1.151.0 Linux desktop app in an isolated profile, with Clear loaded under the name Knafeh.

| Measured contrast | Blend | Neutral | Clear |
| --- | ---: | ---: | ---: |
| Body text on editor | 12.44:1 | 12.46:1 | 12.44:1 |
| Muted text on editor | 6.25:1 | 6.25:1 | 8.46:1 |
| Lowest syntax contrast on selection | 4.15:1 | 4.17:1 | 4.58:1 |
| Raw ANSI black on terminal | 2.03:1 | 2.02:1 | 4.67:1 |

Syntax measurements cover 19 TextMate rules and 18 semantic mappings. The original 12 interface checks passed for all three, but did not cover every token on a selection or the 16 ANSI colors. The terminal can adjust colors, so the table uses the values in the theme file rather than sampled pixels.

## Desktop observations

- VS Code's token inspector resolved the TypeScript function declaration to cyan `#8BDFF0` against `#262523`, a contrast ratio of 10.14:1.
- The selected line retained its syntax colors. A multi-line documentation comment stayed distinct from the cream body text.
- Both normal and bright ANSI rows were legible in the integrated terminal.
- The side-by-side diff showed the edits clearly at word level. Whole-line red and green fills were subtle.

This run used the Linux desktop build and sample files. It did not test Windows font rendering, a packaged Marketplace install or prolonged daily use.

## Packaged review, 1.0.0

The local VSIX installed in a fresh, isolated VS Code 1.151.0 Linux profile. The installed theme matched the generated Clear file byte for byte. The workbench reported charcoal `#262523`, cream `#EFE7D5` and amber-brown selection `#5C4A31`. The TypeScript token inspector identified `cutTray` as a function and applied cyan `#8BDFF0`. The selected assignment retained green strings.

The [TypeScript](../vscode/images/typescript.png) and [CSS and terminal](../vscode/images/terminal.png) screenshots came from VS Code with JetBrains Mono. We also inspected Python, Rust, Markdown and a side-by-side diff. The diff's word highlights and gutter signs distinguish changes without relying on the subtle line fills. Keep Clear unchanged.

The build checked 12 interface pairs, 37 syntax rules on three backgrounds and 16 ANSI colors. These are specific contrast checks, not an accessibility certification. This pass did not test a live Marketplace page, Windows rendering or an upgrade from a previous public release.

## Multilingual review

The [Arabic](../vscode/docs/ar.md) and [Ukrainian](../vscode/docs/uk.md) guides show code in their own languages. Captures from the installed multilingual package matched the original samples byte for byte in the same trusted test workspace. Arabic comments and strings used DejaVu Sans as a fallback for JetBrains Mono. VS Code can outline non-ASCII text in Restricted Mode. The extension does not change that setting.

We checked all nine language choices in the local Marketplace and repository previews at widths of 320, 390, 820 and 1320 pixels. Arabic prose runs right to left and shell commands run left to right. The release build pins all eight guide links and four images to its source revision. These rendering checks do not replace native-speaker review.
