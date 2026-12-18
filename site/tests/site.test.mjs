import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");
const executablePath = process.env.CHROMIUM_PATH;
const palette = JSON.parse(readFileSync(fileURLToPath(new URL("../../palette.json", import.meta.url)), "utf8")).palette;

browserTest("real browser swatches, screenshot hotspots, guide and responsive layout", async (browser, base) => {
    for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }]) {
      const context = await browser.newContext({ viewport, hasTouch: true });
      const page = await context.newPage();
      await page.goto(`${base}/`);
      const ink = await page.evaluate(async (paletteColors) => {
        const img = document.querySelector("[data-preview=\"vscode\"] img");
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        const rgb = Object.fromEntries(["peach", "sky", "olive", "cobalt", "wheat"].map((name) => [name, paletteColors[name].match(/[0-9A-F]{2}/gi).map((part) => parseInt(part, 16))]));
        return Object.fromEntries([...document.querySelectorAll("[data-preview=\"vscode\"] [data-hotspot]")].map((hotspot) => {
          const imageBox = img.getBoundingClientRect();
          const box = hotspot.getBoundingClientRect();
          const x = Math.max(0, Math.floor((box.left - imageBox.left) / imageBox.width * canvas.width));
          const y = Math.max(0, Math.floor((box.top - imageBox.top) / imageBox.height * canvas.height));
          const w = Math.min(canvas.width - x, Math.ceil(box.width / imageBox.width * canvas.width));
          const h = Math.min(canvas.height - y, Math.ceil(box.height / imageBox.height * canvas.height));
          const pixels = ctx.getImageData(x, y, w, h).data;
          let count = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            const [r,g,b] = rgb[hotspot.dataset.hotspot];
            if (Math.abs(pixels[i]-r) < 38 && Math.abs(pixels[i+1]-g) < 38 && Math.abs(pixels[i+2]-b) < 38) count++;
          }
          return [hotspot.dataset.hotspot, count];
        }));
      }, palette);
      for (const color of ["peach", "sky", "olive", "cobalt", "wheat"])
        assert.ok(ink[color] >= 8, `${color} hotspot overlaps matching screenshot ink (${ink[color]} pixels)`);
      const colors = ["peach", "sky", "olive", "cobalt", "wheat"];
      for (const color of colors) {
        const swatch = page.locator(`[data-swatch=${color}]`);
        await swatch.hover();
        await assertActive(page, color);
        await swatch.focus();
        await assertActive(page, color);
        await swatch.click();
        await assertActive(page, color);
        const hotspot = page.locator(`[data-preview="vscode"] [data-hotspot=${color}]`);
        await hotspot.hover();
        await assertActive(page, color);
        await hotspot.focus();
        await assertActive(page, color);
        await hotspot.tap();
        await assertActive(page, color);
      }
      await page.locator('[data-swatch="olive"]').focus();
      await page.locator('[data-swatch="sky"]').hover();
      assert.equal(await page.locator(".swatch.selected").count(), 1, "selection ring is unique after keyboard focus then hover");
      assert.equal(await page.locator('[data-swatch="sky"]').evaluate((el) => el.classList.contains("selected")), true);
      assert.equal(await page.locator('[data-swatch="olive"]').evaluate((el) => el.matches(":focus-visible")), true, "keyboard focus affordance remains visible");
      await page.mouse.move(0, 0);
      await page.locator('[data-preview="vscode"] [data-hotspot="olive"]').focus();
      await page.locator('[data-swatch="sky"]').hover();
      await page.waitForTimeout(180);
      const hotspotOutline = await page.locator('[data-preview="vscode"] [data-hotspot="olive"]').evaluate((el) => getComputedStyle(el).outlineStyle);
      const hotspotBorders = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-preview=\"vscode\"] [data-hotspot]")].map((el) => [el.dataset.hotspot, getComputedStyle(el).borderTopColor])));
      assert.equal(hotspotOutline, "dotted", "focused hotspot uses a distinct affordance");
      assert.equal(hotspotBorders.sky, "rgb(255, 255, 255)");
      assert.notEqual(hotspotBorders.olive, "rgb(255, 255, 255)", "only active hotspot has the selected ring");
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `horizontal overflow at ${viewport.width}px`);
      await context.close();
    }
    const guide = await browser.newPage();
    await guide.goto(`${base}/vscode/`);
    for (const phrase of ["Marketplace", "Install from VSIX", "Get updates", "https://www.palestinercs.org/en/donation"])
      if (phrase.startsWith("https://")) assert.equal(await guide.locator(`a[href="${phrase}"]`).count(), 1, phrase);
      else assert.ok((await guide.locator("body").innerText()).includes(phrase), phrase);
});

browserTest("opt-in local demo emits aggregate-only events and blocked measurement leaves links intact", async (browser, base) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.addCookies([{ name: "seed", value: "must-not-leak", url: base }]);
    const counts = new Map();
    const eventWaiters = new Map();
    const external = [];
    await context.route("https://**/*", (route) => {
      external.push(route.request().url());
      return route.fulfill({ status: 200, body: "local synthetic destination" });
    });
    await context.route(`${base}/__knafeh_metrics`, async (route) => {
      assert.equal(route.request().method(), "POST");
      assert.equal(route.request().url(), `${base}/__knafeh_metrics`);
      const headers = await route.request().allHeaders();
      assert.equal(headers.referer, undefined);
      assert.equal(headers.cookie, undefined);
      assert.equal(headers.origin, base);
      const event = JSON.parse(route.request().postData());
      assert.deepEqual(Object.keys(event).sort(), ["action", "application", "language", "referral"]);
      assert.ok(["direct", "github", "marketplace", "search", "social", "other"].includes(event.referral));
      assert.equal(JSON.stringify(event).includes("private"), false);
      assert.equal(JSON.stringify(event).includes("secret"), false);
      const key = [event.action, event.application, event.language, event.referral].join("|");
      counts.set(key, (counts.get(key) || 0) + 1);
      eventWaiters.get(key)?.();
      await route.fulfill({ status: 204, body: "" });
    });
    const page = await context.newPage();
    const homeView = waitForEvent(eventWaiters, "view|home|en|direct");
    await page.goto(`${base}/?metrics=demo`);
    await homeView;
    assert.equal(counts.get("view|home|en|direct"), 1);
    const install = waitForEvent(eventWaiters, "install_click|home|en|direct");
    await page.getByRole("link", { name: /Install free/ }).click();
    await install;
    await page.waitForURL("**/marketplace.visualstudio.com/**");
    assert.equal(counts.get("install_click|home|en|direct"), 1);
    assert.deepEqual(await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) })), { local: [], session: [] });
    const guide = await context.newPage();
    await guide.goto(`${base}/vscode/?metrics=demo`);
    for (const width of [320, 390, 1440]) {
      await guide.setViewportSize({ width, height: 844 });
      assert.ok(await guide.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `guide fits ${width}px`);
    }
    assert.equal(await guide.locator(".install pre").evaluate((el) => el.getBoundingClientRect().width <= innerWidth), true);
    const release = waitForEvent(eventWaiters, "release_page_click|vscode|en|direct");
    await guide.getByRole("link", { name: /Offline .vsix/ }).click(); await release;
    assert.equal(counts.get("release_page_click|vscode|en|direct"), 1);
    assert.equal(counts.has("download_click|vscode|en|direct"), false);
    await guide.goto(`${base}/vscode/?metrics=demo`);
    await guide.evaluate(() => {
      const link = document.createElement("a");
      link.href = "https://github.com/far-ouq/knafeh/releases/download/v0.0.0/knafeh-test.vsix";
      link.textContent = "Synthetic direct asset";
      document.body.append(link);
    });
    const download = waitForEvent(eventWaiters, "download_click|vscode|en|direct");
    await guide.getByRole("link", { name: "Synthetic direct asset" }).click();
    await download;
    assert.ok(external.some((url) => url.includes("/releases/download/v0.0.0/knafeh-test.vsix")), "direct release asset stays intercepted locally");
    assert.equal(counts.get("download_click|vscode|en|direct"), 1);
    await guide.goto(`${base}/?metrics=demo`);
    const prcs = waitForEvent(eventWaiters, "prcs_click|home|en|direct");
    await guide.getByRole("link", { name: /If you wish, support the Palestine Red Crescent Society/ }).click(); await prcs;
    assert.equal(counts.get("prcs_click|home|en|direct"), 1);
    assert.equal(await guide.evaluate(() => Object.keys(localStorage).length + Object.keys(sessionStorage).length), 0);
    await guide.evaluate(() => sessionStorage.setItem("review-seed", "must-remain-local"));
    assert.deepEqual(await guide.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) })), { local: [], session: ["review-seed"] });
    await context.close();

    const blockedContext = await browser.newContext();
    await blockedContext.route(`${base}/__knafeh_metrics`, (route) => route.abort());
    const externalDestinations = [];
    await blockedContext.route("https://**/*", (route) => {
      externalDestinations.push(route.request().url());
      return route.fulfill({ status: 200, body: "local blocked destination" });
    });
    const blocked = await blockedContext.newPage();
    blocked.setDefaultTimeout(3000);
    await blocked.goto(`${base}/vscode/?metrics=demo`);
    await blocked.getByRole("link", { name: /Install from Marketplace/ }).click();
    await blocked.waitForURL("**/marketplace.visualstudio.com/**");
    await blocked.goto(`${base}/vscode/?metrics=demo`);
    await blocked.getByRole("link", { name: /Offline .vsix/ }).click();
    await blocked.waitForURL("**/github.com/far-ouq/knafeh/releases/latest");
    await blocked.goto(`${base}/?metrics=demo`);
    const prcsPopup = blocked.waitForEvent("popup");
    const prcsNavigation = blockedContext.waitForEvent("request", (request) => request.url() === "https://www.palestinercs.org/en/donation");
    await blocked.getByRole("link", { name: /If you wish, support the Palestine Red Crescent Society/ }).click();
    await prcsPopup;
    await prcsNavigation;
    assert.equal(externalDestinations.length, 3);
    await blockedContext.close();

    const pageNoDemo = await browser.newPage();
    let requests = 0;
    await pageNoDemo.route(`${base}/__knafeh_metrics`, (route) => { requests++; return route.abort(); });
    await pageNoDemo.goto(`${base}/`);
    assert.equal(requests, 0, "ordinary visit does not send metrics");

    const publicContext = await browser.newContext();
    let publicMetrics = 0;
    await publicContext.route("https://public.example/**", async (route) => {
      if (route.request().url() === "https://public.example/metrics.js") return route.fulfill({ body: readFileSync("site/metrics.js", "utf8"), contentType: "text/javascript" });
      publicMetrics++;
      return route.fulfill({ status: 204 });
    });
    const publicPage = await publicContext.newPage();
    await publicPage.route("https://public.example/?metrics=demo", (route) => route.fulfill({ status: 200, contentType: "text/html", body: '<!doctype html><html lang="en"><head><script src="/metrics.js" defer></script></head><body></body></html>' }));
    await publicPage.goto("https://public.example/?metrics=demo");
    await publicPage.waitForTimeout(250);
    assert.equal(publicMetrics, 0, "public host never sends metrics despite demo opt-in");
    await publicContext.close();

    const syntheticContext = await browser.newContext();
    await syntheticContext.addInitScript(() => Object.defineProperty(document, "referrer", { value: location.hash === "#github" ? "https://github.com/private/path?secret=123" : "https://constructor/private/path?secret=123" }));
    const syntheticEvents = [];
    await syntheticContext.route(`${base}/vscode/**`, async (route) => {
      await route.fulfill({ status: 200, contentType: "text/html", body: '<!doctype html><html lang="ar"><head><script src="/metrics.js" defer></script></head><body></body></html>' });
    });
    await syntheticContext.route(`${base}/__knafeh_metrics`, async (route) => {
      syntheticEvents.push(JSON.parse(route.request().postData()));
      await route.fulfill({ status: 307, headers: { location: `${base}/collector-redirect` } });
    });
    let redirectRequested = false;
    await syntheticContext.route(`${base}/collector-redirect`, (route) => { redirectRequested = true; return route.fulfill({ status: 204 }); });
    const synthetic = await syntheticContext.newPage();
    await synthetic.goto(`${base}/vscode/?metrics=demo`);
    await synthetic.waitForTimeout(300);
    assert.deepEqual(syntheticEvents, [{ application: "vscode", language: "ar", referral: "other", action: "view" }]);
    assert.equal(redirectRequested, false, "collector redirects are not followed");
    await synthetic.goto(`${base}/vscode/?metrics=demo#github`);
    await synthetic.reload();
    await synthetic.waitForTimeout(100);
    assert.deepEqual(syntheticEvents[1], { application: "vscode", language: "ar", referral: "github", action: "view" });
    await syntheticContext.close();

    const flowContext = await browser.newContext();
    await flowContext.route(`${base}/__knafeh_metrics`, (route) => route.fulfill({ status: 204 }));
    const flow = await flowContext.newPage();
    await flow.goto(`${base}/?metrics=demo`);
    await flow.getByRole("link", { name: /Explore the VS Code theme/ }).click();
    await flow.waitForURL("**/vscode/**");
    await flow.getByRole("link", { name: /Back to palette/ }).click();
    await flow.waitForURL(`${base}/index.html`);
    assert.deepEqual(await flow.evaluate(() => [Object.keys(localStorage), Object.keys(sessionStorage)]), [[], []]);
    await flowContext.close();
});

browserTest("terminal comparison and guides expose released themes", async (browser, base) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await page.goto(`${base}/`);
  const previews = page.locator("[data-preview]");
  assert.equal(await previews.count(), 3, "the page has three sibling previews");
  for (const preview of await previews.all()) {
    assert.equal((await preview.textContent()).trim(), "", "preview markup has no stray text");
    assert.equal(await preview.locator("button").count(), 5, "each preview has five hotspot buttons");
  }
  const appNames = { vscode: "VS Code", ghostty: "Ghostty", "windows-terminal": "Windows Terminal" };
  for (const app of ["vscode", "ghostty", "windows-terminal"]) {
    await page.getByRole("button", { name: new RegExp(appNames[app], "i") }).tap();
    assert.equal(await page.locator(`[data-preview="${app}"]`).getAttribute("aria-hidden"), "false");
    assert.match(await page.locator("[data-main-cta]").getAttribute("href"), new RegExp(app === "vscode" ? "vscode" : app));
    assert.equal(await page.locator(".actions .text-link").isVisible(), app === "vscode");
  }
  await page.getByRole("button", { name: "VS Code" }).focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.getByRole("button", { name: "Ghostty" }).getAttribute("aria-pressed"), "true", "arrow keys switch applications");
  for (const [app, points] of [["ghostty", { peach:[263,248], olive:[341,248], wheat:[420,248], cobalt:[499,248], sky:[678,248] }], ["windows-terminal", { peach:[179,170], olive:[231,170], wheat:[286,170], cobalt:[339,170], sky:[448,170] }]]) {
    await page.getByRole("button", { name: new RegExp(appNames[app], "i") }).click();
    const mapping = await page.locator(`[data-preview="${app}"]`).evaluate((wrapper) => {
      const img = wrapper.querySelector("img"), image = img.getBoundingClientRect();
      return Object.fromEntries([...wrapper.querySelectorAll("[data-hotspot]")].map((spot) => {
        const rect = spot.getBoundingClientRect();
        return [spot.dataset.hotspot, [Math.round((rect.left + rect.width/2 - image.left) * img.naturalWidth / image.width), Math.round((rect.top + rect.height/2 - image.top) * img.naturalWidth / image.width)]];
      }));
    });
    const ansi = { peach: "red", sky: "cyan", olive: "green", cobalt: "blue", wheat: "yellow" };
    const terminal = app === "ghostty"
      ? Object.fromEntries([...readFileSync("ghostty/knafeh", "utf8").matchAll(/palette = (\d+) = (#[0-9A-F]{6})/g)].map(([, n, hex]) => [Number(n), hex]))
      : JSON.parse(readFileSync("windows-terminal/knafeh.json", "utf8"));
    const terminalColors = app === "ghostty"
      ? { red: terminal[1], green: terminal[2], yellow: terminal[3], blue: terminal[4], cyan: terminal[6] }
      : terminal;
    const centerPixels = await page.locator(`[data-preview="${app}"]`).evaluate(async (wrapper, points) => {
      const img = wrapper.querySelector("img"); await img.decode();
      const canvas = document.createElement("canvas"); canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true }); ctx.drawImage(img, 0, 0);
      return Object.fromEntries([...wrapper.querySelectorAll("[data-hotspot]")].map((spot) => {
        const [x, y] = points[spot.dataset.hotspot];
        return [spot.dataset.hotspot, [...ctx.getImageData(x, y, 1, 1).data].slice(0, 3)];
      }));
    }, mapping);
    for (const [color, key] of Object.entries(ansi)) {
      const expected = terminalColors[key].match(/[0-9A-F]{2}/gi).map((part) => parseInt(part, 16));
      assert.deepEqual(centerPixels[color], expected, `${app} ${color} hotspot center matches screenshot and ANSI ${key}`);
      assert.equal(await page.locator(`[data-swatch="${color}"] i`).evaluate((el) => getComputedStyle(el).backgroundColor), `rgb(${expected.join(", ")})`);
    }
    for (const [color, point] of Object.entries(points)) {
      assert.ok(Math.abs(mapping[color][0]-point[0]) <= 3 && Math.abs(mapping[color][1]-point[1]) <= 3, `${app} ${color} hotspot maps to ${mapping[color]}, expected native screenshot pixel ${point}`);
      await page.locator(`[data-preview="${app}"] [data-hotspot="${color}"]`).tap();
      assert.equal(await page.locator(`[data-swatch="${color}"]`).getAttribute("aria-pressed"), "true");
      assert.ok((await page.locator(".swatch-note").innerText()).length > 0);
    }
  }
  for (const [app, label, filename] of [["ghostty", "Ghostty", "knafeh"], ["windows-terminal", "Windows Terminal", "knafeh.json"]]) {
    for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 1000 }]) {
      const guide = await browser.newPage({ viewport });
      await guide.goto(`${base}/${app}/`);
      assert.match(await guide.title(), new RegExp(label));
      for (const text of ["Install", "Update", "Restore", "release"]) assert.ok((await guide.locator("body").innerText()).toLowerCase().includes(text.toLowerCase()));
      assert.equal(await guide.locator(".terminal-guide-links").count(), 0);
      const downloadLink = guide.locator(`a[download][href*="${filename}"]`);
      assert.equal(await downloadLink.count(), 1);
      const downloadWait = guide.waitForEvent("download");
      await downloadLink.click();
      const download = await downloadWait;
      assert.equal(download.suggestedFilename(), filename);
      const expected = readFileSync(app === "ghostty" ? "ghostty/knafeh" : "windows-terminal/knafeh.json");
      const received = readFileSync(await download.path());
      assert.deepEqual(received, expected, `${app} download bytes match native candidate`);
      assert.equal(await guide.locator('a.brand[href="../index.html"]').count(), 1);
      assert.equal(await guide.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${app} guide fits viewport`);
      await guide.close();
    }
  }
});

function browserTest(name, body) {
  test(name, async () => {
    const port = await freePort();
    const server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", "site/dist"], { stdio: "ignore" });
    let browser;
    try {
      const base = `http://127.0.0.1:${port}`;
      await waitForServer(`${base}/`);
      browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
      await body(browser, base);
    } finally {
      await browser?.close();
      server.kill();
    }
  });
}

async function assertActive(page, color) {
  assert.equal(await page.locator(`[data-preview="vscode"] [data-hotspot=${color}]`).evaluate((el) => el.classList.contains("active")), true, `${color} hotspot active`);
  assert.equal(await page.locator(`[data-swatch=${color}]`).getAttribute("aria-pressed"), "true", `${color} pressed`);
}

function waitForEvent(waiters, key) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      waiters.delete(key);
      reject(new Error(`Timed out waiting for metrics event ${key}`));
    }, 5000);
    waiters.set(key, () => { clearTimeout(timeout); resolve(); });
  });
}

async function freePort() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitForServer(url) {
  for (let attempt = 0; attempt < 50; attempt++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Preview server did not respond at ${url}`);
}
