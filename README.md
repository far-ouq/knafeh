![Knafeh · كنافة · A little sweetness for the dark.](vscode/images/knafeh.png)

**English** &ensp; [العربية](vscode/docs/ar.md) &ensp; [Українська](vscode/docs/uk.md) &ensp; [简体中文](vscode/docs/zh-CN.md) &ensp; [Español](vscode/docs/es.md) &ensp; [Português (Brasil)](vscode/docs/pt-BR.md) &ensp; [日本語](vscode/docs/ja.md) &ensp; [Français](vscode/docs/fr.md) &ensp; [Türkçe](vscode/docs/tr.md)

**Knafeh** is a warm dark theme for Visual Studio Code. Its colors come from the pastry: a golden crust, a layer of cream and a scattering of pistachios.

![TypeScript in Knafeh: a function that cuts a tray into alternating pistachio and rose slices.](vscode/images/typescript.png)

## Use Knafeh

1. Download the `.vsix` file from the [latest release](https://github.com/far-ouq/knafeh/releases/latest).
2. In VS Code, open the Command Palette, run **Extensions: Install from VSIX...** and choose the downloaded file.
3. Run **Preferences: Color Theme** and select **Knafeh**.

For this standalone installation, keep automatic updates off and get updates from [GitHub releases](https://github.com/far-ouq/knafeh/releases). The package ID alone does not verify a Marketplace publisher.

The screenshots use JetBrains Mono. Knafeh keeps your font and file icons.

## The palette

Peach marks types, cyan marks functions and pistachio green marks strings. Gold numbers and cobalt keywords stand out against warm charcoal.

![Cream #EFE7D5, amber #FFB859, gold #FFD27C, pistachio #BBDC99, cyan #8BDFF0, cobalt #ADBEFF, peach #F4B5AD and sumac #FFA992.](vscode/images/palette.png)

The theme uses [Clear](palette.json). The [build script](build.mjs) mixes its base colors to make the selection, borders and muted text. [Blend](reference/blend.json) and [Original](reference/original.json) are here for comparison. Only Knafeh appears in the theme picker.

![CSS and the integrated terminal in Knafeh, showing both rows of ANSI colors.](vscode/images/terminal.png)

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
