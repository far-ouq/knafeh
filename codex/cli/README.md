# Knafeh for Codex CLI

This port applies the Clear palette to syntax colors rendered by Codex CLI. The tested artifact is `Knafeh.tmTheme`, a TextMate XML property list discovered from `$CODEX_HOME/themes/*.tmTheme` by Codex CLI 0.178.0. It does not change terminal colors, the Codex interface chrome, or colors assigned by a terminal host. Contrast and token scopes differ from VS Code because Codex CLI uses its own syntax renderer.

The checked-in theme is version 0.1.1. It is generated from the repository's `palette.json` and can be checked without installing it:

```sh
trial_dir="$(mktemp -d)"
python3 codex/cli/theme.py build --version 0.1.1 --output "$trial_dir/Knafeh.tmTheme"
python3 codex/cli/theme.py validate
cmp codex/cli/Knafeh.tmTheme "$trial_dir/Knafeh.tmTheme"
```

## Isolated install, update, and restore

Use a disposable `CODEX_HOME`, not a personal profile. The examples use synthetic Markdown and code. The comment color is Clear's pearl blended 80% over kohl (`#C7C0B1`) for muted readability; version 0.1.0 used ash (`#958D80`). Headings use bold wheat (`#FFD27C`). These TextMate scopes color source comments and Markdown/fenced-code headings; the CLI controls inline code and the terminal controls shell output. The repository diff view is unverified.

```sh
export CODEX_HOME="$(mktemp -d)"
mkdir -p "$CODEX_HOME/themes"
trial_dir="$(mktemp -d)"
cp codex/cli/Knafeh.tmTheme "$CODEX_HOME/themes/Knafeh.tmTheme"
```

Start Codex CLI with that `CODEX_HOME`, enter `/theme`, and select **Knafeh** in the native syntax theme picker. Fully close and reopen Codex CLI with the same `CODEX_HOME`, then enter `/theme` again to confirm the selection persisted. Inspect source comments and Markdown/fenced-code headings.

For an update rehearsal, use fresh disposable paths. Create a synthetic version 0.1.0 baseline outside the themes directory. This self-contained step does not rely on a checked-out historical file:

```sh
python3 - "$trial_dir/Knafeh.baseline.tmTheme" <<'PY'
import plistlib
from pathlib import Path
import sys
source = plistlib.loads(Path('codex/cli/Knafeh.tmTheme').read_bytes())
source['version'] = '0.1.0'
for entry in source['settings']:
    if entry.get('name') == 'comment':
        entry['settings'] = {'foreground': '#958D80', 'fontStyle': 'italic'}
    if entry.get('name') == 'markup.heading':
        entry['settings']['foreground'] = '#FFB859'
Path(sys.argv[1]).write_bytes(plistlib.dumps(source, fmt=plistlib.FMT_XML, sort_keys=False))
PY
cp "$trial_dir/Knafeh.baseline.tmTheme" "$CODEX_HOME/themes/Knafeh.tmTheme"
```

Start Codex CLI with this `CODEX_HOME`, choose **Knafeh** using `/theme`, inspect the italic ash-colored source comment and amber heading, then fully close the CLI. Update the installed file:

```sh
python3 codex/cli/theme.py build --version 0.1.1 --output "$trial_dir/Knafeh.updated.tmTheme"
cp "$trial_dir/Knafeh.updated.tmTheme" "$CODEX_HOME/themes/Knafeh.tmTheme"
```

Fully reopen Codex CLI using the same `CODEX_HOME`, open `/theme`, confirm Knafeh, and inspect the visibly lighter comment and wheat heading. Then restore the saved earlier file and fully reopen once more:

```sh
cp "$trial_dir/Knafeh.baseline.tmTheme" "$CODEX_HOME/themes/Knafeh.tmTheme"
cmp "$trial_dir/Knafeh.baseline.tmTheme" "$CODEX_HOME/themes/Knafeh.tmTheme"
```

Keep all trial state under the disposable `CODEX_HOME` and `trial_dir`. Compare with `cmp` after restoration. These steps only write beneath those disposable directories.

## Native verification

In disposable profiles on Ubuntu 24.04.5 (WSL), Codex CLI 0.178.0 in Ghostty 1.3.1 found the theme and kept the selection on reopen. Switching from 0.1.0 to 0.1.1 and back changed Python comments from `#958D80` to `#C7C0B1` and back. The earlier file was restored byte for byte. The [native screenshot](images/markdown-python-diff.png) shows a synthetic response, including a fenced diff, not the repository diff panel.
