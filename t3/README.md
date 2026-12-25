# Knafeh for T3 Code

[Download the dark theme](https://knafeh.dev/assets/knafeh-t3.json) for T3 Code on desktop or web. The JSON sets the colors of the conversation, sidebar, controls and terminal. It contains no CSS, scripts or images.

1. Open **Settings → Appearance** and choose **Add theme**.
2. Choose **Theme file** and drop the downloaded JSON into the dialog, or paste its contents under **Theme JSON**.
3. Select **Add theme**. Choose **Knafeh** as your dark theme if it isn't already selected.

To use the VS Code version instead, search for **Knafeh** under **Add theme → Search community themes**. T3 Code imports that version from [Open VSX](https://open-vsx.org/extension/knafeh/knafeh). Use the JSON above for the native T3 Code colors.

To switch back, select your previous theme in Appearance. Mobile does not use custom themes.

The [theme file](knafeh.json) uses the [shared palette](../palette.json). Run `node build.mjs` from the repository root to regenerate it and `node build.mjs --check` to verify the file and text contrast.
