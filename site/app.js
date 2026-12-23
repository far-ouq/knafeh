const messageElement = document.querySelector("#messages");
const messages = messageElement ? JSON.parse(messageElement.textContent) : {};
const translate = (key, values = {}) => {
  let message = messages[key];
  if (typeof message !== "string") throw new Error(`Missing localized message: ${key}`);
  for (const [name, value] of Object.entries(values)) message = message.replaceAll(`{${name}}`, value);
  return message;
};

const languageSelect = document.querySelector("#language");
languageSelect?.addEventListener("change", () => {
  const option = languageSelect.selectedOptions[0];
  if (option?.dataset.href) location.href = option.dataset.href;
});

const swatches = [...document.querySelectorAll("[data-swatch]")];
if (swatches.length) {
  const appButtons = [...document.querySelectorAll("[data-app]")];
  const detail = document.querySelector(".token-detail");
  let currentApp = "vscode";

  function terminalColor(color) {
    return color === "rose" ? "ember" : color;
  }
  function terminalHex(color) {
    return { ember: "#FFA992", sky: "#8BDFF0", olive: "#BBDC99", cobalt: "#ADBEFF", wheat: "#FFD27C" }[color];
  }
  function appKey(app) {
    return app === "windows-terminal" ? "windowsTerminal" : app;
  }
  function select(color) {
    swatches.forEach((button) => {
      const active = button.dataset.swatch === color;
      button.classList.toggle("selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll(`[data-preview="${currentApp}"] [data-hotspot]`).forEach((target) =>
      target.classList.toggle("active", target.dataset.hotspot === color),
    );
    detail.hidden = currentApp !== "vscode";
    detail.dataset.token = color;
    const terminalColorKey = terminalColor(color);
    const note = currentApp === "vscode"
      ? translate(`home.swatch.note.${color}`)
      : translate("home.swatch.note.terminal", {
        color: translate(`color.${terminalColorKey}`),
        hex: document.documentElement.lang === "ar"
          ? `\u2066${terminalHex(terminalColorKey)}\u2069`
          : terminalHex(terminalColorKey),
      });
    const description = document.querySelector(".swatch-note");
    if (description.textContent !== note) description.textContent = note;
  }
  function activateApp(app, focus = false) {
    currentApp = app;
    appButtons.forEach((item) => {
      const selected = item.dataset.app === app;
      item.setAttribute("aria-pressed", String(selected));
      if (selected && focus) item.focus();
    });
    document.querySelectorAll("[data-preview]").forEach((preview) => {
      const active = preview.dataset.preview === app;
      if (active) document.querySelector(".full-preview").href = preview.querySelector("img").src;
      preview.hidden = !active;
      preview.setAttribute("aria-hidden", String(!active));
    });
    document.querySelector("[data-app-name]").textContent = translate(`home.preview.appName.${appKey(app)}`);
    document.querySelector(".actions .text-link").hidden = app !== "vscode";
    const guideLinks = [...document.querySelectorAll(".terminal-guide-link")];
    document.querySelector(".terminal-guide-links").hidden = app === "vscode";
    guideLinks.forEach((link) => { link.hidden = !link.href.includes(`${app}/`); });
    swatches.forEach((button) => {
      const color = button.dataset.swatch;
      const labelKey = app === "vscode" ? `home.swatch.${color}` : `color.${terminalColor(color)}`;
      button.querySelector("span").textContent = translate(labelKey).replace(" · ", "\n");
      button.style.setProperty("--sw", app === "vscode" ? `var(--${color})` : terminalHex(terminalColor(color)));
    });
    const cta = document.querySelector("[data-main-cta]");
    cta.href = app === "vscode" ? "./vscode/" : `${app}/`;
    const ctaKey = app === "vscode" ? "home.hero.cta.vscode" : "home.hero.cta.terminal";
    const product = document.querySelector('[data-app][aria-pressed="true"]').textContent.trim();
    document.querySelector(".closing a").href = cta.href;
    document.querySelectorAll("[data-closing-app]").forEach((label) => {
      label.textContent = product;
    });
    cta.textContent = translate(ctaKey, { app: product });
    select(document.querySelector(".swatch.selected")?.dataset.swatch || "rose");
  }
  swatches.forEach((button) => ["pointerenter", "focus", "click"].forEach((event) =>
    button.addEventListener(event, () => select(button.dataset.swatch)),
  ));
  document.querySelectorAll("[data-hotspot]").forEach((target) => ["pointerenter", "focus", "click"].forEach((event) =>
    target.addEventListener(event, () => select(target.dataset.hotspot)),
  ));
  appButtons.forEach((button, index) => {
    button.addEventListener("click", () => activateApp(button.dataset.app));
    button.addEventListener("keydown", (event) => {
      const forward = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
      const backward = forward === "ArrowRight" ? "ArrowLeft" : "ArrowRight";
      if (![forward, backward].includes(event.key)) return;
      event.preventDefault();
      const next = (index + (event.key === forward ? 1 : -1) + appButtons.length) % appButtons.length;
      activateApp(appButtons[next].dataset.app, true);
    });
  });
  activateApp("vscode");
}

const workspace = document.querySelector(".herdr-preview, .mode-preview");
if (workspace) {
  const controls = workspace.querySelector('[role="group"]');
  const views = controls.querySelectorAll("button");
  const image = workspace.querySelector("img");
  const fullSize = workspace.querySelector("a");
  const caption = workspace.querySelector("[aria-live]");
  controls.hidden = false;
  for (const view of views) {
    view.addEventListener("click", () => {
      for (const option of views) option.setAttribute("aria-pressed", String(option === view));
      image.src = view.dataset.src;
      fullSize.href = view.dataset.src;
      image.alt = view.dataset.alt;
      caption.textContent = view.dataset.alt;
    });
  }
}

if (messages["command.copy"]) {
  for (const block of document.querySelectorAll(".install pre")) {
    const tools = document.createElement("div");
    tools.className = "command-tools";
    const copy = document.createElement("button");
    copy.type = "button";
    copy.textContent = translate("command.copy");
    const select = document.createElement("button");
    select.type = "button";
    select.hidden = true;
    select.textContent = translate("command.select");
    select.addEventListener("click", () => {
      window.getSelection().selectAllChildren(block.querySelector("code"));
    });
    const hint = document.createElement("span");
    hint.textContent = translate("command.scroll");
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    tools.append(copy, select, hint, status);
    block.before(tools);

    const checkOverflow = () => {
      const overflow = block.scrollWidth > block.clientWidth;
      hint.hidden = !overflow;
      if (overflow) block.tabIndex = 0;
      else block.removeAttribute("tabindex");
    };
    new ResizeObserver(checkOverflow).observe(block);
    checkOverflow();

    let reset;
    copy.addEventListener("click", async () => {
      clearTimeout(reset);
      status.textContent = "";
      try {
        await navigator.clipboard.writeText(block.textContent);
        select.hidden = true;
        status.textContent = translate("command.copied");
        reset = setTimeout(() => { status.textContent = ""; }, 3000);
      } catch {
        select.hidden = false;
        status.textContent = translate("command.failed");
      }
    });
  }
}

const missingLocales = document.querySelector("#missing-locales");
if (missingLocales) {
  const locale = location.pathname.split("/")[1];
  const labels = JSON.parse(missingLocales.textContent);
  if (Object.hasOwn(labels, locale)) {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.querySelector(".missing h1").textContent = labels[locale]["missing.title"];
    const back = document.querySelector(".missing a");
    back.textContent = labels[locale]["missing.back"];
    back.href = `/${locale}/`;
  }
}

// One print per document. No DevTools detection, timers or console clearing.
{
  const ink = color => `color:${color};background:#262523;font-family:monospace`;
  const crust = ink("#FFB859");
  console.info(
    `%c
                  ╭───╮         %c✦%c
               ╭──╯╲╱╲╰──╮
            ╭──╯╲╱%c◢◤◥◣%c╲╱╲╰──╮
         ╭──╯╲╱╲╱%c◥◣ ◢◤%c╲╱╲╱╲╱╰──╮
      ╭──╯╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╰──╮
      ╰──╮╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╱╭──╯
      %c╭──╰──╮╲╱╲╱╲╱╲╱╲╱╲╱╲╱╲╭──╯──╮
      ╰──╮  ╰──╮╲╱╲╱╲╱╲╱╲╭──╯  ╭──╯
      %c╰──╰──╮  ╰──╮╲╱╲╭──╯  ╭──╯──╯
         ╰──╰──╮  ╰───╯  ╭──╯──╯
            ╰──╰──╮   ╭──╯──╯
               ╰──╰───╯──╯
                  %c╰───╯

   %c█  ▄▀  █▄  █  ▄▀▀▄  █▀▀  █▀▀  █  █
   █▀▀▄   █ ▀▄█  █▀▀█  █▀   █▀   █▀▀█
   ▀   ▀  ▀   ▀  ▀  ▀  ▀    ▀▀▀  ▀  ▀

 %cA little sweetness for the dark.  كنافة`,
    crust, ink("#8BDFF0"), crust, ink("#BBDC99"), crust, ink("#BBDC99"),
    crust, ink("#EFE7D5"), crust, ink("#ADBEFF"), ink("#FFD27C"), ink("#BBDC99"),
  );
}
