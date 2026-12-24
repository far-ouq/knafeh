# Local Knafeh preview

Build the localized static site with Python 3.9 or newer. The build reads the nine checked-in catalogs and copies fifteen images, two shell prompts, two terminal themes, two Herdr configuration snippets, two Codex files, one T3 Code theme and two OpenCode downloads into the shared `site/dist/assets/` directory.

```sh
./site/build.sh
```

English pages are written to `site/dist/`. Arabic, Ukrainian, Simplified Chinese, Spanish, Brazilian Portuguese, Japanese, French and Turkish pages use locale folders. The builder checks catalog keys, non-empty strings, placeholders and HTML tags before rendering. Missing template keys stop the build. It does not remove existing output files.

The browser checks require Node.js, `playwright-core`, and an installed Chromium browser. Set `NODE_PATH` to the directory that contains `playwright-core` and `CHROMIUM_PATH` to the Chromium executable when they are not already available to Node.js or Playwright:

```sh
NODE_PATH=/path/to/node_modules CHROMIUM_PATH=/path/to/chromium node --test site/tests/*.test.mjs
```

Serve the generated files locally:

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory site/dist
```

The English guides are `/vscode/`, `/ghostty/`, `/windows-terminal/`, `/oh-my-posh/`, `/starship/`, `/herdr/`, `/codex/` and `/opencode/`. Localized guides use the same paths below their locale directory. The build writes `robots.txt` and a `sitemap.xml` with all 81 canonical URLs. The site has no runtime locale fetch. The build leaves existing output files in place.

## Synthetic measurement check

Measurement is disabled on ordinary visits. For a local synthetic demo only, open `http://127.0.0.1:4173/?metrics=demo` or `http://127.0.0.1:4173/vscode/index.html?metrics=demo`. This opt-in demo runs only on the loopback preview. The browser sends same-origin `POST /__knafeh_metrics` events with exactly `action`, `application`, `language` and coarse `referral` fields. Actions are page `view`, `install_click`, `release_page_click`, `download_click` and `prcs_click`. Referral values are `direct`, `github`, `marketplace`, `search`, `social` or `other`. A click does not confirm an installation or donation.

The browser tests intercept synthetic requests and inspect their URL, headers and JSON body. They check exact payload fields, omitted credentials and referrer, disabled redirects, no request on ordinary visits and working external links when measurement is blocked. The tests retain request bodies only in memory. The Herdr check inspects the disposable browser profile to confirm cookies, local storage, session storage and IndexedDB remain empty. The demo does not configure a collector or send data to a service.

## Herdr preview

The four workspace views are native screenshots with synthetic activity. The downloads are the reviewed [theme and optional labels](../herdr/README.md). Test them together in a temporary config with Herdr 0.9.5. The browser tests compare the downloaded bytes with the originals and check the PRCS link without making a donation.

Keep distribution direct through the guide. The [Herdr TUI plugin directory](https://herdr.dev/tui/plugins/) indexes plugin repositories with a plugin manifest and topic. These are [configuration settings](https://herdr.dev/tui/docs/configuration/), not a plugin. Do not tag them as one or describe this preview as listed.

## Codex preview

Use `/codex/#desktop` for the beta text file and `/codex/#cli` for the tested syntax file. The [desktop settings](https://developers.openai.com/codex/app/settings/) support theme sharing. The [CLI command reference](https://developers.openai.com/codex/cli/slash-commands/) describes the syntax picker. Neither is a listing for Knafeh. The [Codex contribution policy](https://github.com/openai/codex/blob/main/docs/contributing.md) rules out an unsolicited pull request.

The Desktop swatches show values from the share string, not native rendering. Keep the localized beta and font warnings until a clean profile passes import, update and restoration. Never use the CLI screenshot as evidence for Desktop. Check the inputs before building:

```sh
node codex/desktop/validate.mjs
python3 -B -m unittest discover -s codex/cli
python3 codex/cli/theme.py validate
```

## OpenCode preview

Use `/opencode/#cli` for the tested Linux CLI JSON and `/opencode/#desktop` for the two-file Desktop plugin ZIP. Both sections provide the SHA-256 of the actual download. The ZIP is reproducible and excludes the example plugin. The browser tests check both modes, both clients, checksums, localized links, downloads, and the ZIP allowlist.

The [desktop guide](../opencode/desktop/README.md) and [CLI guide](../opencode/cli/README.md) cover Desktop 2.6.5 and CLI 2.5.1. Nothing in this build submits to a registry.
