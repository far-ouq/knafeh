import test from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { access, readFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { constants } from "node:fs";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");
const locales = ["en", "ar", "uk", "zh-CN", "es", "pt-BR", "ja", "fr", "tr"];
const apps = ["home", "vscode", "ghostty", "windows-terminal", "starship", "oh-my-posh", "herdr", "codex", "opencode"];
const root = fileURLToPath(new URL("../dist/", import.meta.url));

test("sitemap, canonicals and language alternates cover all public routes", async () => {
  const origin = "https://knafeh.dev";
  const robots = await readFile(join(root, "robots.txt"), "utf8");
  assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
  assert.doesNotMatch(robots, /^Disallow:\s*\//mi);
  const sitemap = await readFile(join(root, "sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const expected = locales.flatMap((lang) => apps.map((app) => origin + routeFor(lang, app)));
  assert.deepEqual(urls.sort(), expected.sort());

  for (const lang of locales) {
    for (const app of apps) {
      const route = routeFor(lang, app);
      const html = await readFile(join(root, route, "index.html"), "utf8");
      assert.ok(html.includes(`rel="canonical" href="${origin}${route}"`), route);
      for (const alternate of [...locales, "x-default"]) {
        const href = origin + routeFor(alternate === "x-default" ? "en" : alternate, app);
        assert.ok(html.includes(`hreflang="${alternate}" href="${href}"`), route);
      }
      assert.doesNotMatch(html, /href="[^"]*index\.html"/);
      if (app === "home" || app === "vscode") {
        assert.ok(html.includes('href="https://open-vsx.org/extension/knafeh/knafeh"'), route);
      }
      if (app === "home") {
        const story = html.split('id="story">')[1].split("</section>")[0];
        assert.match(story, /Nablus|نابلس|Наблус|纳布卢斯|ナブルス|Naplouse/);
        for (const name of ["VS Code", "Ghostty", "Windows Terminal"]) {
          assert.ok(html.match(/<title>(.*?)<\/title>/)[1].includes(name), lang);
        }
      }
    }
  }
});

test("all 81 localized routes work at desktop and mobile sizes", async (t) => {
  await access(root, constants.R_OK);
  const port = await freePort();
  const server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", root], { stdio: "ignore" });
  const base = `http://127.0.0.1:${port}`;
  let browser;
  try {
    await waitForServer(`${base}/`);
    browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
    const downloads = new Map();
    const commands = new Map();
    const canonicalDownloads = {
      home: await readFile(new URL("../../t3/knafeh.json", import.meta.url)),
      opencode: {
        "Knafeh.json": await readFile(new URL("../../opencode/cli/Knafeh.json", import.meta.url)),
        "knafeh-opencode-desktop-0.2.1.zip": await readFile(join(root, "assets/knafeh-opencode-desktop-0.2.1.zip")),
      },
      codex: {
        "knafeh-codex-desktop-beta.txt": await readFile(new URL("../../codex/desktop/knafeh-codex-desktop-0.1.0.share.txt", import.meta.url)),
        "Knafeh.tmTheme": await readFile(new URL("../../codex/cli/Knafeh.tmTheme", import.meta.url)),
      },
      herdr: {
        "knafeh-clear.toml": await readFile(new URL("../../herdr/knafeh-clear.toml", import.meta.url)),
        "status-labels.toml": await readFile(new URL("../../herdr/status-labels.toml", import.meta.url)),
      },
      ghostty: await readFile(new URL("../../ghostty/knafeh", import.meta.url)),
      "windows-terminal": await readFile(new URL("../../windows-terminal/knafeh.json", import.meta.url)),
      starship: await readFile(new URL("../../starship/knafeh.toml", import.meta.url)),
      "oh-my-posh": await readFile(new URL("../../oh-my-posh/knafeh.omp.json", import.meta.url)),
    };
    for (const viewport of [{ name: "desktop", width: 1440, height: 1000 }, { name: "mobile", width: 320, height: 800 }]) {
      for (const locale of locales) {
        for (const app of apps) {
          await t.test(`${locale}/${app} at ${viewport.name}`, async (subtest) => {
            const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, hasTouch: true });
            subtest.after(() => context.close());
            const page = await context.newPage();
            page.setDefaultTimeout(2000);
            const failedRequests = [];
            const downloadUrls = new Set();
            const externalRequests = [];
            const pageErrors = [];
            const badResponses = [];
            const metricEvents = [];
            await context.route(`${base}/__knafeh_metrics`, async (route) => {
              metricEvents.push(JSON.parse(route.request().postData()));
              await route.fulfill({ status: 204, body: "" });
            });
            page.on("requestfailed", (request) => failedRequests.push(request));
            page.on("download", (download) => downloadUrls.add(download.url()));
            page.on("pageerror", (error) => pageErrors.push(error.message));
            page.on("response", (response) => { if (response.status() >= 400) badResponses.push(`${response.status()} ${response.url()}`); });
            page.on("request", (request) => {
              const url = new URL(request.url());
              if (!["127.0.0.1", "localhost", "::1"].includes(url.hostname)) externalRequests.push(request.url());
            });
            const path = routeFor(locale, app);
            const metricsResponse = page.waitForResponse((response) => new URL(response.url()).pathname === "/__knafeh_metrics");
            const response = await page.goto(`${base}${path}?metrics=demo`, { waitUntil: "load" });
            assert.equal(response.status(), 200, `${locale}/${app} route returns HTTP 200`);
            if (viewport.width === 320 && app !== "home") {
              const punctuation = await page.locator(".guide-support .support-link").evaluate((link) => {
                const text = link.nextSibling;
                const anchorRange = document.createRange();
                anchorRange.selectNodeContents(link);
                const linkRects = [...anchorRange.getClientRects()];
                const punctuationRange = document.createRange();
                punctuationRange.setStart(text, 0);
                punctuationRange.setEnd(text, 1);
                const punctuationRect = punctuationRange.getBoundingClientRect();
                return { linkY: linkRects.at(-1)?.y, punctuationY: punctuationRect.y, punctuation: text.textContent[0] };
              });
              assert.equal(punctuation.punctuation, ".", `${locale}/${app} has the expected sentence punctuation`);
              assert.equal(punctuation.punctuationY, punctuation.linkY, `${locale}/${app} keeps punctuation beside the link at 320px`);
            }
            await metricsResponse;
            assert.deepEqual(metricEvents, [{ action: "view", application: app, language: locale, referral: "direct" }], "demo analytics attribute the page and language without visitor data");
            assert.equal(await page.locator("html").getAttribute("lang"), locale, "document language matches the route");
            if (["ghostty", "windows-terminal"].includes(app)) {
              const statusColor = page.locator(locale === "ar" ? ".screenshot figcaption bdi[dir=ltr] code" : ".screenshot figcaption code");
              assert.equal(await statusColor.innerText(), "#262523");
              assert.ok(await statusColor.isVisible(), `${locale}/${app} shows the truecolor alternative`);
              const cropOffset = await page.locator(".terminal-crop").evaluate((el) => ({ box: el.getBoundingClientRect().left, border: parseFloat(getComputedStyle(el).borderLeftWidth), image: el.querySelector("img").getBoundingClientRect().left }));
              assert.ok(Math.abs(cropOffset.box + cropOffset.border - cropOffset.image) <= 2, `${locale}/${app} terminal image aligns with its crop frame`);
            }
            assert.equal(await page.locator("html").getAttribute("dir"), locale === "ar" ? "rtl" : "ltr");
            const promptName = { starship: "Starship", "oh-my-posh": "Oh My Posh" }[app];
            if (app === "home") {
              const pastry = page.locator(".hero img.pastry");
              assert.ok(await pastry.evaluate(img => img.naturalWidth > 0 && img.clientWidth >= 96), "hero pastry loads at a readable size");
              assert.ok(await page.locator('.herdr-link a[href="herdr/"]').isVisible());
              assert.ok(await page.locator('.opencode-link a[href="opencode/"]').isVisible());
              assert.ok(await page.locator('.codex-link a[href="codex/"]').isVisible());
              for (const slug of ["starship", "oh-my-posh"]) {
                const link = page.locator(`.prompt-links a[href="${slug}/"]`);
                assert.ok(await link.isVisible());
                assert.equal(new URL(await link.getAttribute("href"), page.url()).pathname, routeFor(locale, slug));
              }
            } else {
              const stepKeys = app === "opencode"
                ? ["opencode.place", "opencode.select", "opencode.restore", "opencode.backup", "opencode.install", "opencode.restore"]
                : app === "codex"
                ? ["codex.place", "codex.select", "codex.cliUndo", "codex.save", "codex.import", "codex.undo"]
                : app === "herdr"
                ? ["herdr.host", "herdr.install", "herdr.labels", "herdr.check", "herdr.update"]
                : app === "vscode"
                ? ["vscode.install.marketplace.title", "vscode.install.offline.title", "vscode.install.update.title"]
                : app === "ghostty"
                  ? ["ghostty.install.candidate.title", "ghostty.install.update.title", "ghostty.install.restore.title"]
                  : ["windowsTerminal.install.candidate.title", "windowsTerminal.install.update.title", "windowsTerminal.install.restore.title"];
              const catalog = JSON.parse(await readFile(new URL(`../locales/${locale}.json`, import.meta.url), "utf8"));
              assert.deepEqual(await page.locator(".install article h3").allTextContents(), promptName ? ["Bash", "PowerShell"] : stepKeys.map((key) => catalog[key]), `${locale}/${app} has localized install, update, and restore steps`);
              if (app === "opencode") {
                assert.deepEqual(await page.locator("pre code").allTextContents(), [
                  "~/.config/opencode/themes/Knafeh.json", "~/.local/share/rune-opencode.stable/plugins/knafeh/",
                ]);
                for (const [id, file] of [["cli", "Knafeh.json"], ["desktop", "knafeh-opencode-desktop-0.2.1.zip"]]) {
                  const jump = page.locator('nav a[href="#' + id + '"]');
                  if (viewport.width === 320) await jump.tap();
                  else await jump.press("Enter");
                  await page.waitForURL(url => url.hash === "#" + id);
                  assert.equal(await page.locator("#" + id + " a[download]").getAttribute("download"), file);
                }
                assert.equal(await page.locator("#cli img").getAttribute("alt"), catalog["opencode.cliAlt"]);
                for (const mode of ["light", "dark"]) {
                  const button = page.locator('[data-view="' + mode + '"]');
                  if (viewport.width === 320) await button.tap();
                  else await button.press("Enter");
                  assert.equal(await button.getAttribute("aria-pressed"), "true");
                  assert.equal(await page.locator('.mode-preview [aria-pressed="true"]').count(), 1);
                  const image = page.locator("#desktop img");
                  assert.equal(await image.getAttribute("alt"), catalog["opencode." + mode + "Alt"]);
                  assert.equal(await image.evaluate(async el => { await el.decode(); return new URL(el.src).pathname; }), "/assets/opencode-" + mode + ".png");
                  assert.equal(await page.locator(".mode-preview a").getAttribute("href"), await image.getAttribute("src"));
                }
              }
              if (app === "codex") {
                assert.deepEqual(await page.locator("nav.actions a").evaluateAll(links => links.map(link => link.hash)), ["#cli", "#desktop"]);
                assert.deepEqual(await page.locator("section.install").evaluateAll(nodes => nodes.map(node => node.id)), ["cli", "desktop"]);
                assert.ok(catalog["codex.description"].indexOf("Codex CLI") < catalog["codex.description"].indexOf("Codex Desktop"));
                assert.ok(catalog["codex.description"].includes("Codex CLI"));
                assert.equal(await page.locator("main img").count(), 1);
                const theme = JSON.parse(canonicalDownloads.codex["knafeh-codex-desktop-beta.txt"].toString().split("codex-theme-v1:")[1]).theme;
                assert.deepEqual(await page.locator("#desktop dd").allTextContents(),
                  [theme.accent, theme.semanticColors.diffAdded, theme.semanticColors.diffRemoved]);
                assert.equal(await page.locator("#desktop img").count(), 0);
                assert.equal(await page.locator("#desktop figcaption").textContent(), catalog["codex.sample"]);
                assert.equal(await page.locator("#beta-notice").textContent(), catalog["codex.beta"]);
                assert.equal(await page.locator("#desktop a[download]").getAttribute("aria-describedby"), "beta-notice");
                assert.equal(await page.locator("#cli img").getAttribute("alt"), catalog["codex.alt"]);
                assert.equal(await page.locator("#cli img").evaluate(async img => { await img.decode(); return new URL(img.src).pathname; }), "/assets/codex-cli.png");
                for (const [id, file] of [["cli", "Knafeh.tmTheme"], ["desktop", "knafeh-codex-desktop-beta.txt"]]) {
                  const jump = page.locator('nav a[href="#' + id + '"]');
                  if (viewport.width === 320) await jump.tap();
                  else await jump.press("Enter");
                  await page.waitForURL(url => url.hash === "#" + id);
                  assert.equal(await page.locator("#" + id + " a[download]").getAttribute("download"), file);
                }
                assert.ok(await page.locator(".install code").evaluateAll(els => els.every(el => getComputedStyle(el).direction === "ltr")));
              }
              if (app === "herdr") {
                const preview = page.locator(".herdr-preview");
                if (viewport.width === 320) {
                  const rows = await preview.locator("button").evaluateAll(buttons => buttons.map(b => b.offsetTop));
                  assert.deepEqual(rows, [rows[0], rows[0], rows[2], rows[2]]);
                  assert.ok(rows[2] >= rows[0] + 44);
                }
                for (const view of ["right", "idle", "nav", "left"]) {
                  const button = preview.locator(`[data-view="${view}"]`);
                  if (viewport.width === 320) await button.tap();
                  else await button.press("Enter");
                  assert.equal(await preview.locator('[aria-pressed="true"]').count(), 1);
                  assert.equal(await button.getAttribute("aria-pressed"), "true");
                  const image = preview.locator("img");
                  assert.equal(await image.getAttribute("alt"), catalog["herdr.alt." + view]);
                  assert.equal(await preview.locator("[aria-live]").textContent(), catalog["herdr.alt." + view]);
                  assert.equal(await image.evaluate(async img => { await img.decode(); return new URL(img.src).pathname; }), `/assets/herdr-${view}.png`);
                  assert.equal(await preview.locator("a").getAttribute("href"), await image.getAttribute("src"));
                }
                assert.deepEqual(await page.locator("pre code").allTextContents(), [
                  "herdr --version", canonicalDownloads.herdr["status-labels.toml"].toString().split("\n").slice(1).join("\n").trim(), "herdr config check",
                ]);
                assert.equal(await page.locator("pre code").evaluateAll(els => els.every(el => getComputedStyle(el).direction === "ltr")), true);
                assert.equal(await page.locator(".install a").first().evaluate(el => new URL(el.href).pathname), routeFor(locale, "ghostty"));
              }
              if (app === "ghostty") {
                assert.deepEqual(await page.locator("[data-ghostty-path]").evaluateAll(nodes => nodes.map(node => node.id)), ["trial", "permanent"]);
                assert.equal(await page.locator("#permanent h2").innerText(), catalog["ghostty.install.permanent.title"]);
                assert.equal(await page.locator("#trial h2").textContent(), catalog["ghostty.install.title"].replace(/<br\s*\/?\s*>/g, ""));
                assert.deepEqual(await page.locator("nav.actions a").evaluateAll(links => links.map(link => link.hash)), ["#trial", "#permanent"]);
                const permanent = page.locator("#permanent");
                const permanentText = await permanent.innerText();
                assert.ok(permanentText.includes("$XDG_CONFIG_HOME/ghostty/themes") && permanentText.includes("~/.config/ghostty/themes"), `${locale}/ghostty documents the theme directory and default path`);
                assert.ok(permanentText.includes("theme = Knafeh"), `${locale}/ghostty documents the theme setting`);
              }
              const screenshots = await page.locator(".screenshot img").all();
              assert.equal(screenshots.length, app === "opencode" ? 2 : 1);
              for (const image of screenshots) {
                const fullSize = await image.evaluate(img => {
                  const link = img.closest("figure").querySelector("a");
                  return link?.href === img.src && link.innerText.trim() !== "";
                });
                assert.ok(fullSize, `${locale}/${app} links to the full-size screenshot`);
                await image.evaluate(img => img.decode());
                assert.ok(await image.evaluate(img => img.naturalWidth > 0), `${locale}/${app} screenshot loads`);
              }
              if (app === "vscode") assert.deepEqual(await page.locator(".palette-list b").allTextContents(), ["color.rose", "color.sky", "color.olive", "color.cobalt", "color.wheat"].map((key) => catalog[key]), `${locale} guide palette labels match the catalog`);
              if (locale === "ar" && app === "ghostty") {
                assert.equal(await page.locator(".brand b").evaluate((el) => getComputedStyle(el).direction), "rtl", "Arabic brand remains RTL");
                assert.ok((await page.locator(".install pre, .install code").evaluateAll((els) => els.map((el) => getComputedStyle(el).direction))).every((direction) => direction === "ltr"), "Arabic code and commands stay LTR");
                const shortcuts = await page.locator("#trial article:nth-of-type(2) bdi, #permanent bdi").evaluateAll((sequences) => sequences.map((sequence) => ({
                  direction: getComputedStyle(sequence).direction,
                  keys: [...sequence.querySelectorAll("kbd")].map((key) => ({ text: key.textContent, direction: getComputedStyle(key).direction, x: key.getBoundingClientRect().left })),
                })));
                assert.equal(shortcuts.length, 2, "permanent install and update shortcuts are isolated LTR sequences");
                for (const shortcut of shortcuts) {
                  assert.equal(shortcut.direction, "ltr");
                  assert.deepEqual(shortcut.keys.map(({ text, direction }) => [text, direction]), [["Ctrl", "ltr"], ["Shift", "ltr"], [",", "ltr"]]);
                  assert.ok(shortcut.keys[0].x < shortcut.keys[1].x && shortcut.keys[1].x < shortcut.keys[2].x, "shortcut keys appear in left-to-right order");
                }
              }
            }
            assert.ok((await page.title()).trim(), "page has a localized title");
            const share = {
              home: { title: "home.meta.title", description: "home.meta.description", image: "https://knafeh.dev/assets/knafeh.png", card: "summary" },
              vscode: { title: "vscode.meta.title", description: "vscode.hero.intro", image: "https://knafeh.dev/assets/typescript.png", card: "summary_large_image" },
              ghostty: { title: "ghostty.meta.title", description: "ghostty.meta.ogDescription", image: "https://knafeh.dev/assets/ghostty.png", card: "summary_large_image" },
              "windows-terminal": { title: "windowsTerminal.meta.title", description: "windowsTerminal.meta.ogDescription", image: "https://knafeh.dev/assets/windows-terminal.png", card: "summary_large_image" },
              opencode: { title: "opencode.title", description: "opencode.description", image: "https://knafeh.dev/assets/opencode-dark.png", card: "summary_large_image" },
              codex: { title: "codex.title", description: "codex.description", image: "https://knafeh.dev/assets/codex-cli.png", card: "summary_large_image" },
              herdr: { title: "herdr.title", description: "herdr.description", image: "https://knafeh.dev/assets/herdr-left.png", card: "summary_large_image" },
              starship: { title: "prompt.title", description: "prompt.description", image: "https://knafeh.dev/assets/starship.png", card: "summary_large_image" },
              "oh-my-posh": { title: "prompt.title", description: "prompt.description", image: "https://knafeh.dev/assets/oh-my-posh.png", card: "summary_large_image" },
            }[app];
            const catalog = JSON.parse(await readFile(new URL(`../locales/${locale}.json`, import.meta.url), "utf8"));
            if (promptName) {
              const localize = key => catalog[key].replaceAll("{app}", promptName);
              assert.equal(await page.locator("a[download]").innerText(), localize("prompt.download"));
              assert.ok((await page.locator(".install").textContent()).includes(localize("prompt.restore")));
              const code = page.locator("pre code");
              assert.equal(await code.count(), 2);
              assert.match(await code.first().innerText(), /init bash/);
              assert.match(await code.last().innerText(), /init (pwsh|powershell)/);
              for (const block of await code.all()) {
                assert.equal(await block.evaluate(el => getComputedStyle(el).direction), "ltr");
              }
            }
            assert.equal(await page.locator('meta[property="og:title"]').getAttribute("content"), catalog[share.title].replaceAll("{app}", promptName), `${locale}/${app} share title is localized`);
            assert.equal(await page.locator('meta[property="og:description"]').getAttribute("content"), catalog[share.description].replaceAll("{app}", promptName), `${locale}/${app} share description is localized`);
            assert.equal(await page.locator('meta[name="twitter:title"]').getAttribute("content"), catalog[share.title].replaceAll("{app}", promptName), `${locale}/${app} Twitter title is localized`);
            assert.equal(await page.locator('meta[name="twitter:description"]').getAttribute("content"), catalog[share.description].replaceAll("{app}", promptName), `${locale}/${app} Twitter description is localized`);
            assert.equal(await page.locator('meta[property="og:image"]').getAttribute("content"), share.image, `${locale}/${app} has the matching preview image`);
            assert.equal(await page.locator('meta[name="twitter:image"]').getAttribute("content"), share.image, `${locale}/${app} Twitter preview uses the matching image`);
            assert.equal(await page.locator('meta[name="twitter:card"]').getAttribute("content"), share.card, `${locale}/${app} uses a card size appropriate for its image`);
            assert.equal(await page.locator('meta[property="og:url"]').getAttribute("content"), await page.locator('link[rel="canonical"]').getAttribute("href"), `${locale}/${app} share URL matches canonical URL`);
            assert.ok((await page.locator("h1").first().innerText()).trim(), "page has a visible heading");
            assert.equal(await page.locator("#language").inputValue(), locale, "selector reflects the current language");
            assert.equal(await page.locator("#language option").count(), 9, "all language choices are available");
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "page has no viewport overflow");

            const selector = page.locator("#language");
            const choices = await selector.locator("option").evaluateAll((options) => options.map((option) => ({ value: option.value, href: option.dataset.href })));
            assert.equal(choices.length, locales.length, "selector exposes every supported locale");
            for (const { value, href } of choices) {
              assert.ok(href, `${value} selector option has a route`);
              assert.equal(normalizedPath(new URL(href, page.url()).pathname), normalizedPath(routeFor(value, app)), `${value} selector route preserves the current application`);
            }
            await selector.focus();
            assert.equal(await selector.evaluate((el) => el.matches(":focus-visible")), true, "language selector has keyboard focus styling");
            const keyboardLocale = locale === "tr" ? "en" : "tr";
            const keyboardTarget = page.waitForURL((url) => normalizedPath(url.pathname) === normalizedPath(routeFor(keyboardLocale, app)));
            await selector.press(locale === "tr" ? "Home" : "End");
            await keyboardTarget;
            assert.equal(await page.locator("html").getAttribute("lang"), keyboardLocale, "keyboard language switch keeps the current page");
            await selector.tap();
            await selector.selectOption(locale);
            await page.waitForURL((url) => normalizedPath(url.pathname) === path);
            assert.equal(await page.locator("html").getAttribute("lang"), locale, "touch language switch returns to this page in its selected language");

            const localLinks = await page.locator("a[href]").evaluateAll((links) => links.map((a) => ({ href: a.href, text: a.innerText.trim() })));
            assert.ok(localLinks.some(({ href }) => normalizedPath(new URL(href).pathname) === routeFor(locale, "home")), "brand link returns to the localized homepage");
            const downloadLinks = await page.locator("a[download]").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
            if (["codex", "opencode"].includes(app)) {
              for (const client of ["desktop", "cli"]) {
                const section = page.locator("#" + client);
                const file = await section.locator("a[download]").getAttribute("download");
                const digest = createHash("sha256").update(canonicalDownloads[app][file]).digest("hex");
                assert.equal(await section.locator(".digest code").textContent(), digest);
              }
            }
            const pageDownloads = downloadLinks.map((href) => new URL(href, page.url()).pathname).sort();
            const downloadKey = `${locale}/${app}`;
            downloads.set(downloadKey, pageDownloads);
            if (app === "home") assert.deepEqual(pageDownloads, ["/assets/knafeh-t3.json"]);
            if (Object.hasOwn(canonicalDownloads, app)) {
              if (app === "opencode") assert.deepEqual(pageDownloads, ["/assets/Knafeh.json", "/assets/knafeh-opencode-desktop-0.2.1.zip"]);
              if (app === "codex") assert.deepEqual(pageDownloads, ["/assets/Knafeh.tmTheme", "/assets/knafeh-codex-desktop-beta.txt"]);
              if (app === "herdr") assert.deepEqual(pageDownloads, ["/assets/knafeh-clear.toml", "/assets/status-labels.toml"]);
              assert.ok(downloadLinks.length, `${locale}/${app} provides a direct download`);
              for (const href of downloadLinks) {
                const downloadWait = page.waitForEvent("download");
                await page.locator(`a[download][href="${href}"]`).click();
                const download = await downloadWait;
                const tempDir = await mkdtemp(join(tmpdir(), "knafeh-download-"));
                try {
                  const downloadedPath = join(tempDir, download.suggestedFilename());
                  await download.saveAs(downloadedPath);
                  assert.deepEqual(await readFile(downloadedPath), ["herdr", "codex", "opencode"].includes(app) ? canonicalDownloads[app][download.suggestedFilename()] : canonicalDownloads[app], `${locale}/${app} browser download bytes match canonical artifact`);
                } finally { await rm(tempDir, { recursive: true, force: true }); }
              }
            }
            const pageCommands = await page.locator("pre code").allTextContents();
            commands.set(downloadKey, pageCommands.map((command) => command.trim()));

            // The pages must remain offline-safe. Links may point outward, but rendering never fetches them.
            assert.deepEqual(externalRequests, [], "page render does not contact external services");
            assert.deepEqual(failedRequests.filter((request) => !downloadUrls.has(request.url())).map((request) => `${request.url()} ${request.failure()?.errorText}`), [], "all requested local assets load; only browser download cancellations are ignored");
            assert.deepEqual(pageErrors, [], "page runs without uncaught browser errors");
            assert.deepEqual(badResponses, [], "all local page assets return successful responses");
          });
        }
      }
    }
    for (const app of apps) {
      for (const locale of locales.slice(1)) {
        assert.deepEqual(commands.get(`${locale}/${app}`), commands.get(`en/${app}`), `${locale}/${app} keeps copyable commands identical to English`);
        assert.deepEqual(downloads.get(`${locale}/${app}`), downloads.get(`en/${app}`), `${locale}/${app} preserves direct download targets`);
      }
    }
  } finally {
    await browser?.close();
    server.kill();
  }
});

test("guide text covers installation, updates, restoration, and PRCS in every language", async () => {
  await access(root, constants.R_OK);
  for (const locale of locales) {
    for (const app of apps.slice(1)) {
      const html = await readFile(`${root}${routeFor(locale, app).replace(/^\//, "")}index.html`, "utf8");
      assert.match(html, new RegExp(`<html[^>]+lang=["']${escapeRegex(locale)}["']`), "localized HTML declares its language");
      assert.match(html, /class=["']install["']/i, `${locale}/${app} includes installation and update section`);
      assert.match(html, /class=["']guide-support["']/i, `${locale}/${app} includes the support invitation`);
      assert.match(html, /palestinercs\.org/i, `${locale}/${app} retains the direct PRCS link`);
      assert.ok((html.match(/<article\b/g) || []).length >= 2, `${locale}/${app} has separate installation/update steps`);
    }
  }
});

test("homepage previews switch by keyboard and touch with matching color labels", async () => {
  await access(root, constants.R_OK);
  const port = await freePort();
  const server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", root], { stdio: "ignore" });
  let browser;
  try {
    const base = `http://127.0.0.1:${port}`;
    await waitForServer(base);
    browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
    for (const locale of locales) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
      const page = await context.newPage();
      page.setDefaultTimeout(2000);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const translations = JSON.parse(await readFile(new URL(`../locales/${locale}.json`, import.meta.url), "utf8"));
      const palette = JSON.parse(await readFile(new URL("../../palette.json", import.meta.url), "utf8"));
      await context.route("**/*", (route) => {
        if (new URL(route.request().url()).origin !== base) return route.abort();
        return route.continue();
      });
      await page.goto(`${base}${routeFor(locale, "home")}`, { waitUntil: "domcontentloaded" });
      const directory = page.locator(".app-directory");
      await directory.locator("summary").press("Enter");
      const guides = ["vscode", "ghostty", "windows-terminal", "oh-my-posh", "starship", "herdr", "codex", "opencode"];
      assert.deepEqual(await directory.locator("a:visible").evaluateAll(links => links.map(link => link.pathname + link.hash)), [...guides.map(app => routeFor(locale, app)), routeFor(locale, "home") + "#t3"]);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await directory.locator("summary").tap();
      if (locale === "ar") assert.doesNotMatch(await page.locator("body").innerText(), /CLI \+ Desktop|Knafeh contributors/);
      const tabs = page.locator(".app-switcher button");
      const checkClosing = async (app, name) => {
        const full = page.locator(".full-preview");
        assert.equal(await full.innerText(), translations["home.preview.full"]);
        assert.equal(await full.evaluate(link => link.href), await page.locator("[data-preview]:visible img").evaluate(img => img.src));
        assert.equal(await page.locator(".closing a").evaluate(link => link.pathname), routeFor(locale, app));
        assert.deepEqual(await page.locator("[data-closing-app]").allTextContents(), [name, name]);
      };
      await checkClosing("vscode", "VS Code");
      assert.equal(await tabs.count(), 3, `${locale} offers three previews`);
      const direction = await page.locator("[data-app=ghostty]").evaluate((el) => getComputedStyle(el).direction);
      assert.equal(direction, locale === "ar" ? "rtl" : "ltr", `${locale} application controls use the locale direction`);
      await tabs.nth(1).focus();
      await tabs.nth(1).press("Enter");
      assert.equal(await tabs.nth(1).getAttribute("aria-pressed"), "true", `${locale} switches preview with keyboard`);
      await checkClosing("ghostty", "Ghostty");
      await tabs.nth(1).press(direction === "rtl" ? "ArrowLeft" : "ArrowRight");
      assert.equal(await tabs.nth(2).getAttribute("aria-pressed"), "true", `${locale} advances using its visual forward arrow`);
      await checkClosing("windows-terminal", "Windows Terminal");
      const colors = [["rose", palette.palette.ember], ["sky", palette.palette.sky], ["olive", palette.palette.olive], ["cobalt", palette.palette.cobalt], ["wheat", palette.palette.wheat]];
      for (const [id, hex] of colors) {
        await page.locator(`[data-swatch="${id}"]`).tap();
        assert.equal(await page.locator(`[data-swatch="${id}"]`).getAttribute("aria-pressed"), "true", `${locale} selects ${id}`);
        const label = translations[`color.${id === "rose" ? "ember" : id}`];
        const noteTemplate = translations["home.swatch.note.terminal"];
        const expectedNote = noteTemplate.replace("{color}", label).replace("{hex}", locale === "ar" ? `\u2066${hex}\u2069` : hex);
        assert.equal(await page.locator(".swatch-note").textContent().then((text) => text.trim()), expectedNote, `${locale} displays its translated terminal color and note`);
        const expectedRgb = hex.match(/[0-9a-f]{2}/gi).map((part) => Number.parseInt(part, 16));
        const swatchRgb = await page.locator(`[data-swatch="${id}"] i`).evaluate((el) => getComputedStyle(el).backgroundColor.match(/\d+/g).map(Number));
        assert.deepEqual(swatchRgb, expectedRgb, `${locale} swatch matches palette color ${id}`);
        assert.equal(await page.locator(`[data-preview="windows-terminal"] [data-hotspot="${id}"]`).evaluate((el) => el.classList.contains("active")), true, `${locale} highlights ${id} in the active preview`);
      }
      const expectedGuide = new URL("windows-terminal/", page.url()).pathname;
      assert.equal(await page.locator(".terminal-guide-link:visible").count(), 1, `${locale} shows one guide link for the selected app`);
      assert.equal(new URL(await page.locator(".terminal-guide-link:visible").getAttribute("href"), page.url()).pathname, expectedGuide, `${locale} guide link targets Windows Terminal`);
      assert.deepEqual(errors, [], `${locale} has no uncaught browser errors`);
      await context.close();
    }
  } finally {
    await browser?.close();
    server.kill();
  }
});

test("Arabic Ghostty shortcut stays LTR as one sequence without changing code", async () => {
  await access(root, constants.R_OK);
  const html = await readFile(`${root}ar/ghostty/index.html`, "utf8");
  assert.match(html, /<bdi dir="ltr"><kbd>Ctrl<\/kbd>\+<kbd>Shift<\/kbd>\+<kbd>,<\/kbd><\/bdi>/);
  assert.doesNotMatch(html, /<bdi[^>]+>كنافة/);
  assert.match(html, /cp \.\/knafeh "\$trial_dir\/ghostty\/themes\/Knafeh"/);
});

function routeFor(locale, app) {
  const base = locale === "en" ? "/" : `/${locale}/`;
  return app === "home" ? base : `${base}${app}/`;
}
function normalizedPath(path) { return path.endsWith("/index.html") ? path.slice(0, -10) : path; }

function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

async function freePort() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitForServer(url) {
  for (let attempt = 0; attempt < 40; attempt++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Preview server did not respond at ${url}`);
}

test("OpenCode Desktop archive contains only the audited install files", () => {
  execFileSync("python3", ["-c", `
from pathlib import Path
from zipfile import ZipFile
import sys
root = Path(sys.argv[1])
with ZipFile(root / "assets/knafeh-opencode-desktop-0.2.1.zip") as archive:
    if sorted(archive.namelist()) != ["init.js", "plugin.toml"]:
        raise ValueError("Unexpected plugin contents")
    for name in archive.namelist():
        if archive.read(name) != (root.parents[1] / "opencode/desktop" / name).read_bytes():
            raise ValueError(name)
`, root]);
});
