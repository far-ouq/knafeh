// Synthetic, same-origin measurement demo only. Production pages do not send events.
(() => {
  if (location.search !== "?metrics=demo" || !["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) return;

  const supportedLanguages = new Set(["en", "ar", "uk", "zh-CN", "es", "pt-BR", "ja", "fr", "tr"]);
  const pathParts = location.pathname.split("/").filter(Boolean);
  const language = supportedLanguages.has(document.documentElement.lang) ? document.documentElement.lang : "other";
  if (supportedLanguages.has(pathParts[0])) pathParts.shift();
  const application = ["vscode", "ghostty", "windows-terminal", "starship", "oh-my-posh", "herdr", "codex", "opencode"].includes(pathParts[0])
    ? pathParts[0]
    : "home";
  const referrals = new Map([
    ["github.com", "github"],
    ["marketplace.visualstudio.com", "marketplace"],
    ["google.com", "search"],
    ["bing.com", "search"],
    ["reddit.com", "social"],
  ]);
  let referral = "direct";
  try {
    if (document.referrer) {
      const host = new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, "");
      referral = referrals.get(host) || "other";
    }
  } catch { referral = "other"; }

  const send = (action) => {
    const body = JSON.stringify({ action, application, language, referral });
    void fetch("/__knafeh_metrics", {
      method: "POST",
      body,
      headers: { "content-type": "application/json" },
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      keepalive: true,
    }).catch(() => {});
  };
  send("view");

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    let target;
    try { target = new URL(link.href); } catch { return; }
    let action;
    if (target.href === "https://www.palestinercs.org/en/donation") action = "prcs_click";
    else if (target.href === "https://marketplace.visualstudio.com/items?itemName=knafeh.knafeh") action = "install_click";
    else if (target.href === "https://github.com/far-ouq/knafeh/releases/latest") action = "release_page_click";
    else if (link.hasAttribute("download") && ["ghostty", "windows-terminal", "starship", "oh-my-posh", "herdr", "codex", "opencode"].includes(application)) action = "download_click";
    else if (/^https:\/\/github\.com\/far-ouq\/knafeh\/releases\/download\/[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+\.vsix$/.test(target.href)) action = "download_click";
    if (action) send(action);
  });
})();
