# Terminal evidence review

This directory describes how to verify native terminal evidence for Knafeh ports. Keep source-token checks separate from pixels observed in a named application build. Use isolated profiles and synthetic prompts; never alter a user's normal profile for evidence capture.

## Rebuild and validation

From the repository root, run `node build.mjs --check`. This validates generated port artifacts, ANSI mappings and existing VS Code contrast rules. It does not establish that a terminal renders those values as expected. Record the candidate commit and SHA-256 of each reviewed artifact.

For Ghostty, follow `ghostty/README.md` in a temporary HOME/XDG config and isolated display. Record exact Ghostty and OS versions, package provenance, config-validation result, install/update/restore observations and screenshots. Include normal and bright ANSI rows, prompt, error, cursor and a real selection. Do not infer another renderer's result.

For Windows Terminal, follow `windows-terminal/README.md` with a disposable portable profile/settings file. Record app and OS versions, scheme hash, original and restored settings hashes, and actual UI screenshots for ANSI rows, prompt, error, cursor and selection. Keep the normal user settings untouched.

## Measurements and evidence limits

Calculate source-token WCAG contrast from the emitted colors, and label it as a calculation. For native screenshots, record sampled regions, pixel counts and sampled colors; state the capture build and method. Do not call a screenshot sample a full accessibility audit. Compare each port with VS Code Clear and explain each intentional mapping or opacity difference. Include an unmodified VS Code reference capture where available.

A local evidence packet is preparation only. It must identify missing proof and must not imply that a design review occurred. Keep screenshots synthetic and remove personal names, paths, account data and unrelated windows before sharing.
