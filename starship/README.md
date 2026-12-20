# Knafeh for Starship

A compact, two-line prompt using Knafeh's terminal palette. The first line shows the current folder, Git branch and working-tree state. Commands that take at least two seconds also show their duration. The second line shows the exit code on failure. The input marker is a plain ASCII `>` prompt: pistachio after success, Ember after failure. No Nerd Font is required.

## Install

Install Starship for your shell using the [official installation guide](https://starship.rs/guide/). Run the examples from the repository root.

Initialize Starship in your shell using the [official shell setup instructions](https://starship.rs/guide/#step-2-set-up-your-shell). To try this prompt without replacing an existing Starship configuration or editing a profile, start a fresh shell and set `STARSHIP_CONFIG` first.

In a temporary Bash session:

```sh
export STARSHIP_CONFIG="$(pwd)/starship/knafeh.toml"
eval "$(starship init bash)"
```

In a temporary PowerShell session:

```powershell
$env:STARSHIP_CONFIG = (Resolve-Path ./starship/knafeh.toml).Path
Invoke-Expression (& starship init powershell)
```

These initialize only the current shell process. Close that shell to restore its previous prompt and environment.

## Restore

Remove the Starship initialization line from the shell profile if you added one. If you replaced an existing Starship configuration, restore your backup. Starship does not need to edit terminal settings or install a font for this prompt.

## Verify

Use `starship explain` to inspect the modules for the current directory. Try it in a Git repository with clean, modified, staged, and untracked files; run a command that fails; and run one that takes over two seconds. Check a narrow terminal width and a path outside a Git repository. The prompt uses ordinary ASCII symbols when glyph support is limited.
