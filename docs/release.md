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

## Publish to the VS Code Marketplace

Run [VS Code Marketplace](https://github.com/far-ouq/knafeh/actions/workflows/publish.yml) manually on `main`. Enter the version in `vscode/package.json` without a leading `v`. Pushes, tags and pull requests do not publish.

- **package** checks the theme, builds a VSIX and uploads it to the workflow run for inspection. This default needs no publishing credentials.
- **check-access** also requests approval for a Marketplace token exchange. It discards the credential without publishing.
- **publish** pauses after packaging. Before approving the `marketplace` job, check the commit, version and VSIX from that run. The job checks the SHA-256 from the build and publishes those same bytes to `knafeh.knafeh`. To retry, rerun all jobs so the artifact matches the new attempt.

After publishing, check the [listing](https://marketplace.visualstudio.com/items?itemName=knafeh.knafeh) and compare the downloaded VSIX with the hash in the job summary. A GitHub release and a website deployment are separate operations.

The [Marketplace Trusted Publishing policy](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#publish-with-github-actions-and-trusted-publishing) must match owner `far-ouq`, repository `knafeh`, workflow `publish.yml` and environment `marketplace`. The GitHub environment limits deployments to the `main` branch and requires owner approval. No publisher token is stored.

Publishing tools are locked in `.github/marketplace/`, outside the extension. The minimatch override keeps vsce 4.1.1 off the affected 10.x release. When upgrading vsce, check whether the override is still needed and rerun **check-access** because it uses vsce's internal OIDC helper.

## Mirror a Marketplace release to Open VSX

Use the manual **Open VSX** workflow on `main`. Enter the version, successful Marketplace publish run ID and **VSIX** SHA-256 from its summary, not the digest of the surrounding artifact ZIP. The source artifact must still be available. Do not rebuild or substitute another package if the check fails.

- **verify** checks the source run, publisher, version and digest without requesting an identity token.
- **check-access** requests approval to test the Open VSX identity without uploading anything.
- **publish** requires separate approval in the `open-vsx` environment. It rechecks the digest and uploads the original VSIX. Confirm the public version, compare the downloaded bytes and test installation in a clean compatible editor.

Before first use, follow the [publisher agreement](https://github.com/eclipse-openvsx/openvsx/wiki/Publishing-Extensions) and [namespace ownership](https://github.com/eclipse-openvsx/openvsx/wiki/Namespace-Access) steps. Register [Trusted Publishing](https://open-vsx.org/user-settings/trusted-publishers) for `knafeh.knafeh`, repository `far-ouq/knafeh`, workflow `publish-openvsx.yml` and environment `open-vsx`. Restrict the GitHub environment to the main branch with owner approval. Do not save an Open VSX personal token in GitHub.
