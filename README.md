![Knafeh · كنافة · A little sweetness for the dark.](vscode/images/knafeh.png)

**English** &ensp; [العربية](vscode/docs/ar.md) &ensp; [Українська](vscode/docs/uk.md) &ensp; [简体中文](vscode/docs/zh-CN.md) &ensp; [Español](vscode/docs/es.md) &ensp; [Português (Brasil)](vscode/docs/pt-BR.md) &ensp; [日本語](vscode/docs/ja.md) &ensp; [Français](vscode/docs/fr.md) &ensp; [Türkçe](vscode/docs/tr.md)

**Knafeh** is a warm dark theme for Visual Studio Code, Ghostty and Windows Terminal, with matching shell prompts for [Oh My Posh](https://knafeh.dev/oh-my-posh/) and [Starship](https://knafeh.dev/starship/).

The theme takes its name and colors from كنافة, the Palestinian pastry with a golden crust, a layer of Nabulsi cheese and a scattering of pistachios.

**[Install Knafeh from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=knafeh.knafeh)** &ensp; [Open VSX](https://open-vsx.org/extension/knafeh/knafeh) &ensp; [Explore Knafeh](https://knafeh.dev/)

The VS Code extension changes colors only. It runs no extension code and collects no data. [View the extension manifest](https://github.com/far-ouq/knafeh/blob/main/vscode/package.json)

![TypeScript in Knafeh: a function that cuts a tray into alternating pistachio and rose slices.](vscode/images/typescript.png)

## Use Knafeh

On the Marketplace page, select **Install**. Or run this in a terminal:

```sh
code --install-extension knafeh.knafeh
```

In VS Code, open the Command Palette, run **Preferences: Color Theme** and select **Knafeh**. The screenshots use JetBrains Mono. Knafeh keeps your font and file icons.

Knafeh is also available for [Ghostty](ghostty/README.md) and [Windows Terminal](windows-terminal/README.md). Each guide includes installation instructions and a preview.

For offline installation, download the `.vsix` from the [latest GitHub release](https://github.com/far-ouq/knafeh/releases/latest), then run **Extensions: Install from VSIX...** and select the file.

## Coding tools

| Guide | Downloads |
| --- | --- |
| [T3 Code](t3/README.md) | [Dark theme](https://knafeh.dev/assets/knafeh-t3.json) |
| [Codex](https://knafeh.dev/codex/) | [CLI syntax theme](https://knafeh.dev/assets/Knafeh.tmTheme) · [Desktop beta](https://knafeh.dev/codex/#desktop) |
| [OpenCode](https://knafeh.dev/opencode/) | [CLI theme](https://knafeh.dev/assets/Knafeh.json) · [Desktop plugin](https://knafeh.dev/opencode/#desktop) |
| [Herdr](https://knafeh.dev/herdr/) | [Theme](https://knafeh.dev/assets/knafeh-clear.toml) · [Optional status labels](https://knafeh.dev/assets/status-labels.toml) |

Codex Desktop import is untested and can replace your theme and font settings. Save your current settings before trying the beta. The OpenCode Desktop plugin runs code. Review [the plugin source](opencode/desktop/init.js) before enabling it.

## Shell prompts

Choose one prompt for Bash or PowerShell. Both show the current folder, Git branch and how long slower commands took. If a command fails, its exit code appears beside the next prompt. Neither requires a special font or changes your terminal background.

| Prompt | Git changes | Download |
| --- | --- | --- |
| [Oh My Posh](oh-my-posh/README.md) | One `*` for any change | [knafeh.omp.json](https://knafeh.dev/assets/knafeh.omp.json) |
| [Starship](starship/README.md) | `*` modified, `+` staged, `?` untracked | [knafeh.toml](https://knafeh.dev/assets/knafeh.toml) |

Try either prompt in a new shell. Close it to return to your usual setup without editing your profile.

If you wish, [support the Palestine Red Crescent Society](https://www.palestinercs.org/en) and its humanitarian work.

## The palette

Rose marks types, cyan marks functions and pistachio green marks strings. Gold numbers and cobalt keywords stand out against warm charcoal.

![Cream #EFE7D5, amber #FFB859, gold #FFD27C, pistachio #BBDC99, cyan #8BDFF0, cobalt #ADBEFF, Rose #F4B5AD and Ember #FFA992.](vscode/images/palette.png)

The theme uses [Clear](palette.json). The [build script](build.mjs) mixes its base colors to make the selection, borders and muted text. [Blend](reference/blend.json) and [Original](reference/original.json) are here for comparison. Only Knafeh appears in the theme picker.

![CSS and the integrated terminal in Knafeh, showing both rows of ANSI colors.](vscode/images/terminal.png)

## Hard to read?

[Report a color or contrast issue](https://github.com/far-ouq/knafeh/issues). Include the language, what was hard to distinguish and a short example without private code.

## Work on the theme

Edit the [palette](palette.json) or [VS Code mappings](vscode.mjs), then run these commands from the repository root. The build uses Node.js without third-party dependencies.

```sh
node build.mjs
node build.mjs --check
code --extensionDevelopmentPath="$PWD/vscode"
```

Choose **Knafeh** in the development window. The check compares the generated theme with its source and tests contrast for interface text, syntax and terminal colors. See the [visual review](docs/visual-review.md) for the measurements.

## License

By Knafeh contributors. The [MIT license](LICENSE) covers the theme, palette, source and documentation text. If you make a port, use your own artwork and wordmark.
