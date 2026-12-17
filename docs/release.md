# Building a Knafeh release

Run the checks from the repository root with Node.js. The theme generator has no package dependencies.

```sh
node build.mjs --check
```

The extension lives in `vscode/`. The repository README and the Marketplace overview link to the same eight translated guides. The packaging step must resolve those links and images from the extension directory, not the repository root.

## Package the reviewed revision

With the [VS Code extension packaging CLI](https://code.visualstudio.com/api/working-with-extensions/publishing-extension) installed, run these commands from a clean checkout of the release commit:

```sh
revision=$(git rev-parse HEAD)
cd vscode
vsce package --no-dependencies \
  --baseImagesUrl "https://raw.githubusercontent.com/far-ouq/knafeh/$revision/vscode/" \
  --baseContentUrl "https://github.com/far-ouq/knafeh/blob/$revision/vscode/"
```

Inspect the packaged README. Check the eight language links and compare the four public images with their local files. Install the resulting VSIX in a clean profile and select **Knafeh**. Check the editor, selection, diff and terminal against the [visual review](visual-review.md).

Publish the tested VSIX, not a new build. The extension includes one theme, its icon, documentation and license notice. The [reference palettes](../reference/) stay in the source repository.
