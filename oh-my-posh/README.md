# Knafeh for Oh My Posh

This prompt uses Knafeh's warm dark palette in a compact, two-line layout. The first line shows the current folder, Git branch and dirty marker, plus command duration when it exceeds two seconds. The second line is the input marker; a failed command adds its exit code before the marker.

## Try it

Install [Oh My Posh](https://ohmyposh.dev/docs/installation/linux) for your platform. Run from the repository root so the resolved config path is absolute. For a temporary Bash session:

```sh
CONFIG="$(realpath oh-my-posh/knafeh.omp.json)"
eval "$(oh-my-posh init bash --config "$CONFIG")"
```

For a temporary PowerShell session:

```powershell
$config = (Resolve-Path ./oh-my-posh/knafeh.omp.json).Path
oh-my-posh init pwsh --config $config | Invoke-Expression
```

These commands only affect the current shell session. They do not edit a shell profile. To undo the test, close that shell or start a fresh one. For permanent setup, follow the official installation guide for your shell and add the corresponding init command to its profile yourself.

The prompt uses Unicode (`╭─` and `╰─❯`) and does not require a Nerd Font. Colors are intended for a dark terminal background. Oh My Posh controls prompt text colors; it does not set the terminal background or palette.
