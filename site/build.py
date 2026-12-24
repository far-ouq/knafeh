"""Render localized site pages and copy their static assets."""

from collections import Counter
from html import escape
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
from zipfile import ZipFile, ZipInfo
from xml.etree import ElementTree as ET


SITE = Path(__file__).resolve().parent
LOCALES = ("en", "ar", "uk", "zh-CN", "es", "pt-BR", "ja", "fr", "tr")
NATIVE_NAMES = {
    "en": "English",
    "ar": "العربية",
    "uk": "Українська",
    "zh-CN": "简体中文",
    "es": "Español",
    "pt-BR": "Português (Brasil)",
    "ja": "日本語",
    "fr": "Français",
    "tr": "Türkçe",
}
PROMPTS = {
    "oh-my-posh/index.html": {
        "app": "Oh My Posh",
        "slug": "oh-my-posh",
        "file": "knafeh.omp.json",
        "docs": "https://ohmyposh.dev/docs/installation/windows",
        "bash": 'eval "$(oh-my-posh init bash --config "$PWD/knafeh.omp.json")"',
        "pwsh": '$config = (Resolve-Path ./knafeh.omp.json).Path\noh-my-posh init pwsh --config $config | Invoke-Expression',
    },
    "starship/index.html": {
        "app": "Starship",
        "slug": "starship",
        "file": "knafeh.toml",
        "docs": "https://starship.rs/guide/",
        "bash": 'export STARSHIP_CONFIG="$PWD/knafeh.toml"\neval "$(starship init bash)"',
        "pwsh": '$env:STARSHIP_CONFIG = (Resolve-Path ./knafeh.toml).Path\nInvoke-Expression (& starship init powershell)',
    },
}
PAGES = ("index.html", "vscode/index.html", "ghostty/index.html", "windows-terminal/index.html", "herdr/index.html", "codex/index.html", "opencode/index.html", *PROMPTS)
ASSETS = {
    "napkin.webp": "site/napkin.webp",
    "opencode-dark.png": "opencode/desktop/images/code-and-diff.png",
    "opencode-light.png": "opencode/desktop/images/light-code-and-diff.png",
    "opencode-cli.png": "opencode/cli/images/diff.png",
    "knafeh-t3.json": "t3/knafeh.json",
    "Knafeh.json": "opencode/cli/Knafeh.json",
    "codex-cli.png": "codex/cli/images/markdown-python-diff.png",
    "Knafeh.tmTheme": "codex/cli/Knafeh.tmTheme",
    "knafeh-codex-desktop-beta.txt": "codex/desktop/knafeh-codex-desktop-0.1.0.share.txt",
    "knafeh.png": ("vscode/knafeh.png"),
    "typescript.png": ("vscode/images/typescript.png"),
    "ghostty.png": ("ghostty/images/normal.png"),
    "windows-terminal.png": ("windows-terminal/images/normal.png"),
    "knafeh-clear.toml": "herdr/knafeh-clear.toml",
    "status-labels.toml": "herdr/status-labels.toml",
    **{f"herdr-{view}.png": f"herdr/images/{view}.png" for view in ("left", "right", "idle", "nav")},
    "ghostty.knafeh": ("ghostty/knafeh"),
    "windows-terminal-knafeh.json": ("windows-terminal/knafeh.json"),
}
for prompt in PROMPTS.values():
    slug = prompt["slug"]
    ASSETS[prompt["file"]] = f"{slug}/{prompt['file']}"
    ASSETS[f"{slug}.png"] = f"{slug}/images/bash.png"

TOKEN = re.compile(r"\{\{([A-Za-z0-9_.]+)\}\}")
PLACEHOLDER = re.compile(r"\{[A-Za-z][A-Za-z0-9_]*\}")
TAG = re.compile(r"</?(?:em|br|code|kbd|strong)\s*/?>|<bdi dir=\"ltr\">|</bdi>")
INLINE_CONTENT = re.compile(r"<(code|kbd)>(.*?)</\1>")


def load_catalogs(locale_dir):
    catalogs = {}
    for locale in LOCALES:
        path = locale_dir / f"{locale}.json"
        try:
            catalog = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as error:
            raise SystemExit(f"{locale}: cannot load catalog: {error}") from error
        if not isinstance(catalog, dict) or any(
            not isinstance(value, str) or not value.strip() for value in catalog.values()
        ):
            raise SystemExit(f"{locale}: catalog values must be non-empty strings")
        catalogs[locale] = catalog

    expected = set(catalogs["en"])
    for locale, catalog in catalogs.items():
        if set(catalog) != expected:
            raise SystemExit(f"{locale}: catalog keys differ from en")
        for key, value in catalog.items():
            source = catalogs["en"][key]
            if Counter(PLACEHOLDER.findall(value)) != Counter(PLACEHOLDER.findall(source)):
                raise SystemExit(f"{locale}: placeholder mismatch for {key}")
            normalized_value = value.replace('<bdi dir="ltr">', "").replace("</bdi>", "")
            if Counter(TAG.findall(normalized_value)) != Counter(TAG.findall(source)):
                raise SystemExit(f"{locale}: HTML tag mismatch for {key}")
            if Counter(INLINE_CONTENT.findall(value)) != Counter(INLINE_CONTENT.findall(source)):
                raise SystemExit(f"{locale}: inline code or keyboard content mismatch for {key}")
    return catalogs


def page_root(locale, page):
    source = Path(".") if locale == "en" else Path(locale)
    relative = os.path.relpath(Path("."), (source / Path(page).parent))
    return relative.replace(os.sep, "/") + "/"


def canonical_url(locale, page):
    path = ("" if locale == "en" else f"{locale}/") + page.removesuffix("index.html")
    return f"https://knafeh.dev/{path}"


def alternate_links(page):
    links = [
        f'<link rel="alternate" hreflang="{escape(locale, quote=True)}" '
        f'href="{canonical_url(locale, page)}" />'
        for locale in LOCALES
    ]
    links.append(
        f'<link rel="alternate" hreflang="x-default" href="{canonical_url("en", page)}" />'
    )
    return "\n    ".join(links)


def language_switcher(catalog, locale, page):
    options = []
    for language in LOCALES:
        target = Path(".") if language == "en" else Path(language)
        current = (Path(".") if locale == "en" else Path(locale)) / Path(page).parent
        href = os.path.relpath(target / Path(page).parent, current).replace(os.sep, "/") + "/"
        selected = ' selected="selected"' if language == locale else ""
        options.append(
            f'<option lang="{escape(language, quote=True)}" dir="auto" '
            f'value="{escape(language, quote=True)}" '
            f'data-href="{escape(href, quote=True)}"{selected}>'
            f"{escape(NATIVE_NAMES[language])}</option>"
        )
    label = escape(catalog["language.label"], quote=True)
    return (
        '<label class="language-switcher"><select id="language" '
        f"aria-label=\"{label}\">"
        + "".join(options)
        + "</select></label>"
    )


def render(template, locale, page, catalogs):
    catalog = catalogs[locale]
    root = page_root(locale, page)
    template = template.replace("{{languageSwitcher}}", language_switcher(catalog, locale, page))
    template = template.replace("{{lang}}", escape(locale, quote=True))
    template = template.replace("{{dir}}", "rtl" if locale == "ar" else "ltr")
    if "{{messages}}" in template:
        prefixes = ("home.swatch.", "home.preview.appName.", "home.hero.cta.", "color.") if page == "index.html" else ("command.",)
        messages = {
            key: value
            for key, value in catalog.items()
            if key.startswith(prefixes)
        }
        payload = json.dumps(messages, ensure_ascii=False, separators=(",", ":")).replace(
            "<", "\\u003c"
        )
        template = template.replace(
            "{{messages}}",
            '<script id="messages" type="application/json">' + payload + "</script>",
        )

    def substitute(match):
        key = match.group(1)
        if key in ("cliDigest", "desktopDigest") and page in ("codex/index.html", "opencode/index.html"):
            names = {
                "codex/index.html": ("Knafeh.tmTheme", "knafeh-codex-desktop-beta.txt"),
                "opencode/index.html": ("Knafeh.json", "knafeh-opencode-desktop-0.2.1.zip"),
            }
            name = names[page][int(key == "desktopDigest")]
            return sha256((SITE / "dist/assets" / name).read_bytes()).hexdigest()
        if key == "root":
            return root
        if key == "canonical":
            return canonical_url(locale, page)
        if key == "promptIntro":
            key = "prompt." + PROMPTS[page]["slug"]
        if page in PROMPTS and key in PROMPTS[page]:
            return escape(PROMPTS[page][key], quote=True)
        if key not in catalog:
            raise SystemExit(f"{locale}: missing template key {key}")
        value = catalog[key]
        if page in PROMPTS:
            value = value.replace("{app}", PROMPTS[page]["app"])
        allowed = re.compile(r"(</?(?:em|br|code|kbd|strong)\s*/?>|<bdi dir=\"ltr\">|</bdi>)")
        html = "".join(
            part if allowed.fullmatch(part) else escape(part, quote=True)
            for part in re.split(allowed, value)
            if part
        )

        if key in ("home.closing.title", "home.closing.cta"):
            return html.replace("{app}", '<bdi data-closing-app>VS Code</bdi>')
        return html

    rendered = TOKEN.sub(substitute, template)
    rendered = rendered.replace("</head>", f"    {alternate_links(page)}\n  </head>")
    if page == "vscode/index.html":
        phrase = "GitHub Releases"
        if rendered.count(phrase) != 1:
            raise SystemExit(f"{locale}: expected one GitHub Releases label")
        rendered = rendered.replace(
            phrase,
            '<a href="https://github.com/far-ouq/knafeh/releases/latest">GitHub Releases</a>',
            1,
        )
    if "{{" in rendered:
        raise SystemExit(f"{locale}: unresolved template token")
    return rendered


def write_missing_page(output, catalogs):
    # The host serves one 404 document for every path, including locale prefixes.
    page = (SITE / "templates/404.html").read_text(encoding="utf-8")
    labels = {
        locale: {key: text for key, text in catalog.items() if key.startswith("missing.")}
        for locale, catalog in catalogs.items()
        if locale != "en"
    }
    page = page.replace("{{missing.title}}", escape(catalogs["en"]["missing.title"]))
    page = page.replace("{{missing.back}}", escape(catalogs["en"]["missing.back"]))
    payload = json.dumps(labels, ensure_ascii=False).replace("<", "\u003c")
    (output / "404.html").write_text(page.replace("{{locales}}", payload), encoding="utf-8")


def write_crawl_files(output):
    sitemap = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for locale in LOCALES:
        for page in PAGES:
            url = ET.SubElement(sitemap, "url")
            ET.SubElement(url, "loc").text = canonical_url(locale, page)
    ET.indent(sitemap)
    ET.ElementTree(sitemap).write(output / "sitemap.xml", encoding="utf-8", xml_declaration=True)
    (output / "robots.txt").write_text(
        "User-agent: *\nAllow: /\n\nSitemap: https://knafeh.dev/sitemap.xml\n",
        encoding="utf-8",
    )


def build():
    locale_dir = Path(os.environ.get("KNAFEH_LOCALES_DIR", SITE / "locales"))
    catalogs = load_catalogs(locale_dir)
    output = SITE / "dist"
    output.mkdir(parents=True, exist_ok=True)
    for filename in ("styles.css", "app.js", "metrics.js"):
        shutil.copy2(SITE / filename, output / filename)
    for filename, source_path in ASSETS.items():
        destination = output / "assets" / filename
        destination.parent.mkdir(parents=True, exist_ok=True)
        source = SITE.parent / source_path
        shutil.copy2(source, destination)

    # Only the audited entry point and manifest, never the QA plugin or docs.
    with ZipFile(output / "assets/knafeh-opencode-desktop-0.2.1.zip", "w") as archive:
        for name in ("plugin.toml", "init.js"):
            entry = ZipInfo(name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, (SITE.parent / "opencode/desktop" / name).read_bytes())

    templates = {}
    for page in PAGES:
        source = "prompt.html" if page in PROMPTS else page
        templates[page] = (SITE / "templates" / source).read_text(encoding="utf-8")
    for locale in LOCALES:
        base = output if locale == "en" else output / locale
        for page in PAGES:
            destination = base / page
            destination.parent.mkdir(parents=True, exist_ok=True)
            rendered = render(templates[page], locale, page, catalogs)
            destination.write_text(rendered, encoding="utf-8")
            expected_links = alternate_links(page).splitlines()
            if any(rendered.count(link.strip()) != 1 for link in expected_links):
                raise SystemExit(f"{locale}/{page}: missing or duplicate alternate-language links")
    write_missing_page(output, catalogs)
    write_crawl_files(output)


if __name__ == "__main__":
    build()
