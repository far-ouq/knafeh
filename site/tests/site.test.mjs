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

browserTest("the pastry colors match the theme", async (browser, base) => {
  const page = await browser.newPage();
  await page.goto(base);
  const colors = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return ["wheat", "cream", "olive"].map(name => style.getPropertyValue("--" + name).trim().toUpperCase());
  });
  assert.deepEqual(colors, [palette.wheat, palette.pearl, palette.olive], "Gold, Cream and Pistachio match the theme");
  await page.close();
});

browserTest("wide screens keep the headline intact and preserve the preview width", async (browser, base) => {
  const page = await browser.newPage();
  await page.goto(base);
  let previousWidth = 0;
  for (const width of [1240, 1440, 1920, 2500, 3440, 5120]) {
    await page.setViewportSize({ width, height: 1080 });
    const { lines, previewWidth } = await page.evaluate(() => {
      const text = document.querySelector(".hero h1").firstChild;
      const start = text.data.indexOf("sweetness");
      const word = new Range();
      word.setStart(text, start);
      word.setEnd(text, start + "sweetness".length);
      return {
        lines: word.getClientRects().length,
        previewWidth: document.querySelector(".preview-wrap").clientWidth,
      };
    });
    assert.equal(lines, 1, `sweetness stays whole at ${width}px`);
    assert.ok(previewWidth >= previousWidth, `preview does not shrink at ${width}px`);
    previousWidth = previewWidth;
  }
});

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
        const rgb = Object.fromEntries(["rose", "sky", "olive", "cobalt", "wheat"].map((name) => [name, paletteColors[name].match(/[0-9A-F]{2}/gi).map((part) => parseInt(part, 16))]));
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
      for (const color of ["rose", "sky", "olive", "cobalt", "wheat"])
        assert.ok(ink[color] >= 8, `${color} hotspot overlaps matching screenshot ink (${ink[color]} pixels)`);
      const colors = ["rose", "sky", "olive", "cobalt", "wheat"];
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
    await page.getByRole("link", { name: "Marketplace", exact: true }).click();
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
    await flow.getByRole("link", { name: /VS Code guide/ }).click();
    await flow.waitForURL("**/vscode/**");
    await flow.getByRole("link", { name: /Back to palette/ }).click();
    await flow.waitForURL(`${base}/`);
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
    assert.equal(await page.locator(".token-detail").isVisible(), app === "vscode");
    for (const name of ["Marketplace", "Open VSX"]) {
      assert.equal(await page.locator(".actions").getByText(name, { exact: true }).isVisible(), app === "vscode");
    }
  }
  await page.getByRole("button", { name: "VS Code" }).focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.getByRole("button", { name: "Ghostty" }).getAttribute("aria-pressed"), "true", "arrow keys switch applications");
  // Normal ANSI row, in native image pixels. The brighter row below is a different color.
  const blocks = {
    ghostty: { x: 237, y: 243, width: 52, height: 28, pitch: 78 },
    "windows-terminal": { x: 160, y: 163, width: 36, height: 19, pitch: 54 },
  };
  const colors = { rose: [1, "red"], olive: [2, "green"], wheat: [3, "yellow"], cobalt: [4, "blue"], sky: [6, "cyan"] };
  const ghostty = Object.fromEntries([...readFileSync("ghostty/knafeh", "utf8").matchAll(/palette = (\d+) = (#[0-9A-F]{6})/g)].map(([, n, hex]) => [n, hex]));
  const windows = JSON.parse(readFileSync("windows-terminal/knafeh.json", "utf8"));
  for (const [app, block] of Object.entries(blocks)) {
    await page.locator(`[data-app="${app}"]`).click();
    const preview = page.locator(`[data-preview="${app}"]`);
    for (const [color, [index, key]] of Object.entries(colors)) {
      const hex = app === "ghostty" ? ghostty[index] : windows[key];
      const rgb = hex.match(/[0-9A-F]{2}/gi).map((part) => parseInt(part, 16));
      const swatch = page.locator(`[data-swatch="${color}"]`);
      const spot = preview.locator(`[data-hotspot="${color}"]`);
      const left = block.x + (index - 1) * block.pitch;
      const bounds = [left, block.y, left + block.width, block.y + block.height];
      const pixelsMatch = await preview.locator("img").evaluate(async (img, { bounds, rgb }) => {
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const [x, y, right, bottom] = bounds;
        const pixels = ctx.getImageData(x, y, right - x, bottom - y).data;
        return pixels.every((value, i) => i % 4 === 3 || value === rgb[i % 4]);
      }, { bounds, rgb });
      assert.ok(pixelsMatch, `${app} ${color} block matches ANSI ${key}`);
      assert.equal(await swatch.locator("i").evaluate((el) => getComputedStyle(el).backgroundColor), `rgb(${rgb.join(", ")})`);
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        if (width === 390) await spot.tap();
        else await swatch.click();
        assert.equal(await swatch.getAttribute("aria-pressed"), "true");
        assert.ok((await page.locator(".swatch-note").innerText()).includes(hex));
        assert.ok(await spot.evaluate((el) => el.classList.contains("active") && getComputedStyle(el).boxShadow !== "none"),
          `${app} ${color} has a visible highlight`);
        const edges = await spot.evaluate((marker) => {
          const img = marker.parentElement.querySelector("img");
          const image = img.getBoundingClientRect(), rect = marker.getBoundingClientRect();
          const x = (value) => (value - image.left) * img.naturalWidth / image.width;
          const y = (value) => (value - image.top) * img.naturalHeight / image.height;
          return [x(rect.left), y(rect.top), x(rect.right), y(rect.bottom)];
        });
        assert.ok(edges.every((edge, i) => Math.abs(edge - bounds[i]) < 1),
          `${app} ${color} at ${width}px: highlight ${edges} must frame ${bounds}`);
      }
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
      assert.equal(await guide.locator('a.brand[href="../"]').count(), 1);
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
  const detail = page.locator(".token-detail");
  assert.equal(await detail.getAttribute("data-token"), color);
  const aligned = await detail.evaluate((frame) => {
    const source = document.querySelector('[data-preview="vscode"] img');
    const marker = document.querySelector(".hotspot.active").getBoundingClientRect();
    const excerpt = frame.querySelector("img");
    const center = (element, box) => {
      const image = element.getBoundingClientRect();
      return [(box.x + box.width / 2 - image.x) / image.width, (box.y + box.height / 2 - image.y) / image.height];
    };
    const token = center(source, marker);
    const crop = center(excerpt, frame.getBoundingClientRect());
    return excerpt.currentSrc === source.currentSrc && excerpt.width > source.width &&
      crop.every((value, axis) => Math.abs(value - token[axis]) < 0.001);
  });
  assert.ok(aligned, `${color} detail magnifies the marked screenshot token`);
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

for (const app of ["herdr", "codex", "opencode"]) {
  browserTest(`${app} demo counts only aggregate actions and leaves browser storage empty`, async (browser, base) => {
    const context = await browser.newContext();
    const events = [];
    const outside = [];
    await context.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.origin !== base) {
        outside.push(url.href);
        return route.abort();
      }
      if (url.pathname !== "/__knafeh_metrics") return route.continue();
      events.push(route.request().postDataJSON());
      await route.fulfill({ status: 204 });
    });
    const page = await context.newPage();
    await page.goto(base + "/" + app + "/");
    await page.locator(app !== "herdr" ? 'nav a[href="#cli"]' : '[data-view="nav"]').click();
    assert.deepEqual(events, []);
    await page.goto(base + "/ar/" + app + "/?metrics=demo");
    await page.locator(app !== "herdr" ? 'nav a[href="#cli"]' : '[data-view="idle"]').click();
    for (const link of await page.locator("a[download]").all()) {
      await Promise.all([page.waitForEvent("download"), link.click()]);
    }
    const support = page.locator(".guide-support .support-link");
    assert.equal(await support.getAttribute("href"), "https://www.palestinercs.org/en/donation");
    await Promise.all([page.waitForResponse(response => response.url() === base + "/__knafeh_metrics" && response.request().postDataJSON().action === "prcs_click"), support.click()]);
    assert.deepEqual(events, ["view", "download_click", "download_click", "prcs_click"].map(action => ({
      action, application: app, language: "ar", referral: "direct",
    })));
    assert.ok(outside.every(url => url === "https://www.palestinercs.org/en/donation"));
    assert.deepEqual(await context.storageState({ indexedDB: true }), { cookies: [], origins: [] });
    assert.equal(await page.evaluate(() => sessionStorage.length), 0);
    await context.close();
  });
}

browserTest("command controls copy exactly, report failure and track overflow", async (browser, base) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  const page = await context.newPage();
  page.setDefaultTimeout(4000);
  for (const path of ["/ghostty/", "/ar/ghostty/", "/vscode/"]) {
    await page.goto(base + path);
    const blocks = page.locator(".install pre");
    const tools = page.locator(".command-tools");
    const expected = path.includes("ghostty") ? 2 : 1;
    assert.equal(await tools.count(), expected);
    for (let i = 0; i < expected; i++) {
      await tools.nth(i).locator("button:visible").press("Enter");
      await tools.nth(i).locator('[role="status"]').waitFor({ state: "visible" });
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await blocks.nth(i).textContent());
    }
  }
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.getByRole("button", { name: "Copy commands" }).click();
  assert.match(await page.locator('[role="status"]').innerText(), /Copy failed/);
  await page.getByRole("button", { name: "Select commands" }).press("Enter");
  assert.equal(await page.evaluate(() => window.getSelection().toString()), await page.locator(".install pre").textContent());
  const hint = page.getByText("Scroll sideways for full commands");
  await hint.waitFor({ state: "visible" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await hint.waitFor({ state: "hidden" });
  assert.equal(await page.locator(".install pre").evaluate(el => el.scrollWidth <= el.clientWidth), true);
  await context.close();
});

browserTest("desktop directory and preview controls stay put as the columns change height", async (browser, base) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base);
  const positions = () => page.evaluate(() =>
    [".app-directory summary", ".app-switcher"].map(selector => document.querySelector(selector).getBoundingClientRect().top)
  );
  const initial = await positions();
  await page.locator(".app-directory summary").click();
  assert.deepEqual(await positions(), initial);
  await page.locator("[data-app=ghostty]").click();
  assert.deepEqual(await positions(), initial);
  await page.locator(".app-directory summary").click();
  assert.deepEqual(await positions(), initial);
});

browserTest("the pastry reveals a preview without navigating or shifting the headline", async (browser, base) => {
  const page = await browser.newPage({ hasTouch: true, reducedMotion: "reduce", viewport: { width: 320, height: 700 } });
  const banners = [];
  page.on("console", message => {
    if (message.type() === "info" && message.text().includes("A little sweetness")) banners.push(message.text());
  });
  const response = await page.goto(base);
  assert.match(await response.text(), /صحة وعافية/);
  assert.equal(banners.length, 1);
  const summary = page.locator(".treat summary");
  const preview = page.locator(".treat a");
  const top = async () => (await page.locator("h1").boundingBox()).y;
  const original = await top();
  assert.equal(await preview.isVisible(), false);
  await summary.press("Enter");
  assert.ok(await preview.isVisible());
  assert.equal(await preview.getAttribute("href"), "https://farouq.io/#knafeh");
  assert.equal(await summary.evaluate(el => getComputedStyle(el).transform), "none");
  assert.equal(await top(), original);
  await page.keyboard.press("Tab");
  assert.ok(await preview.evaluate(el => el === document.activeElement));
  await summary.tap();
  assert.equal(await preview.isVisible(), false);
  assert.equal(page.url(), base + "/");
  await page.close();
});

browserTest("missing pages keep the locale and return home from nested paths", async (browser, base) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
  // The local Python server does not implement production's custom 404 fallback.
  const html = await (await page.request.get(base + "/404.html")).text();
  await page.route("**/lost/piece/", route => route.fulfill({ status: 404, contentType: "text/html", body: html }));
  for (const locale of ["en", "ar", "fr", "uk", "zh-CN", "ja", "es", "tr", "pt-BR"]) {
    const home = locale === "en" ? "/" : "/" + locale + "/";
    await page.goto(base + home + "lost/piece/");
    assert.equal(await page.locator("html").getAttribute("lang"), locale);
    assert.equal(await page.locator("html").evaluate(el => getComputedStyle(el).direction), locale === "ar" ? "rtl" : "ltr");
    assert.equal(await page.locator(".missing a").getAttribute("href"), home);
    assert.ok(await page.locator(".missing img").evaluate(img => img.naturalWidth > 0));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.close();
});
