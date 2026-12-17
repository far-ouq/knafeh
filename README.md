![Knafeh · كنافة · A little sweetness for the dark.](vscode/images/knafeh.png)

**English** &ensp; [العربية](vscode/docs/ar.md) &ensp; [Українська](vscode/docs/uk.md) &ensp; [简体中文](vscode/docs/zh-CN.md) &ensp; [Español](vscode/docs/es.md) &ensp; [Português (Brasil)](vscode/docs/pt-BR.md) &ensp; [日本語](vscode/docs/ja.md) &ensp; [Français](vscode/docs/fr.md) &ensp; [Türkçe](vscode/docs/tr.md)

**Knafeh** is a warm dark theme for Visual Studio Code. Its colors come from the pastry: a golden crust, a layer of cream and a scattering of pistachios.

**[Install Knafeh from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=knafeh.knafeh)** &ensp; [Preview the theme](https://farouq.io/knafeh/)

Knafeh changes colors only. It runs no extension code and collects no data. [View the extension manifest](https://github.com/far-ouq/knafeh/blob/v1.0.0/vscode/package.json)

![TypeScript in Knafeh: a function that cuts a tray into alternating pistachio and rose slices.](vscode/images/typescript.png)

## Use Knafeh

On the Marketplace page, select **Install**. Or run this in a terminal:

```sh
code --install-extension knafeh.knafeh
```

In VS Code, open the Command Palette, run **Preferences: Color Theme** and select **Knafeh**. The screenshots use JetBrains Mono. Knafeh keeps your font and file icons.

For offline installation, download the `.vsix` from the [latest GitHub release](https://github.com/far-ouq/knafeh/releases/latest), then run **Extensions: Install from VSIX...** and select the file.

## The palette

Peach marks types, cyan marks functions and pistachio green marks strings. Gold numbers and cobalt keywords stand out against warm charcoal.

![Cream #EFE7D5, amber #FFB859, gold #FFD27C, pistachio #BBDC99, cyan #8BDFF0, cobalt #ADBEFF, peach #F4B5AD and sumac #FFA992.](vscode/images/palette.png)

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
