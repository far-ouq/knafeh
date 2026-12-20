# Knafeh prompt review

From the repository root, run `python3 docs/terminal-review/prompts/check.py` with Python 3.11+, Git and both engines on PATH. The test uses a disposable home and repository. It checks clean, modified, staged, untracked and non-Git folders, command status, timing, ASCII output and contrast on #262523. Calculated text contrast ranges from 8.27:1 to 10.76:1.

Ghostty 1.3.1 on Linux under WSL, Knafeh terminal colors, no custom font, isolated Xvfb. Bash used 40 columns and PowerShell 7.7.1 used 64. Each started without the user's profile. In a synthetic checkout with a modified file, we ran `sleep 3.2` then `false`. After exiting, fresh shells showed their default prompts. PowerShell displayed status without color when NO_COLOR was set. No native Windows or macOS claim.

| Engine | Bash | PowerShell | Config SHA-256 |
| --- | --- | --- | --- |
| [Oh My Posh 33.4.2](../../../oh-my-posh/README.md) | [Capture](posh-bash.png) | [Capture](posh-pwsh.png) | 0485e6b99e833ba5a172b725e306fea17ad29d5b3d90ac4d4cb338254bc66b6f |
| [Starship 1.28.1](../../../starship/README.md) | [Capture](starship-bash.png) | [Capture](starship-pwsh.png) | 370181df707c072c208795c6518997ebfb45d45d0c1a88ff2925a39509aa0a8d |

[Oh My Posh](https://github.com/JanDeDobbeleer/oh-my-posh/blob/main/CONTRIBUTING.md) accepts community discussion posts, not new bundled themes. [Starship presets](https://starship.rs/presets/) are a collection, not an automatic registry. No listing or submission assumed.

## Fable 5.2 review

OpenCode via OpenRouter reviewed the two configs and four synthetic screenshots. We aligned the two-line layout, bold folder and marker, timing label and read-only indicator. Starship no longer adds a second space after the prompt, prints default upstream arrows or uses a prompt-shaped rename marker. Oh My Posh keeps one change marker; Starship distinguishes Git states. The normal modified-file captures now look identical by design. The test also covers long branches, detached HEAD, ahead and behind states and read-only folders. See the prompt keys in site/locales for the nine translated guides.
