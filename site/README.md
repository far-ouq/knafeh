# Local Knafeh preview

Build the localized static site with Python 3.9 or newer. The build reads the nine checked-in catalogs and copies six images, two shell prompts and two terminal theme files into the shared `site/dist/assets/` directory.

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

The English guides are `/vscode/`, `/ghostty/`, `/windows-terminal/`, `/oh-my-posh/` and `/starship/`. Localized guides use the same paths below their locale directory. The build writes `robots.txt` and a `sitemap.xml` with all 54 canonical URLs. The site has no runtime locale fetch. The build leaves existing output files in place.

## Synthetic measurement check

Measurement is disabled on ordinary visits. For a local synthetic demo only, open `http://127.0.0.1:4173/?metrics=demo` or `http://127.0.0.1:4173/vscode/index.html?metrics=demo`. This opt-in demo runs only on the loopback preview. The browser sends same-origin `POST /__knafeh_metrics` events with exactly `action`, `application`, `language` and coarse `referral` fields. Actions are page `view`, `install_click`, `release_page_click`, `download_click` and `prcs_click`. Referral values are `direct`, `github`, `marketplace`, `search`, `social` or `other`. A click does not confirm an installation or donation.

The browser tests intercept synthetic requests and inspect their URL, headers and JSON body. They check exact payload fields, omitted credentials and referrer, disabled redirects, no request on ordinary visits and working external links when measurement is blocked. The tests retain request bodies only in memory. They do not read or write browser storage. The demo does not configure a collector or send data to a service.
