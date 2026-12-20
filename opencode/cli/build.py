"""Build the OpenCode CLI theme from palette.json."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PALETTE = ROOT / "palette.json"


def build():
    source = json.loads(PALETTE.read_text())
    p, r = source["palette"], source["roles"]
    role = lambda key: p[r[key]]
    # Match VS Code's Comments token; keep the shared palette derivation in one place.
    clear_theme = json.loads((ROOT / "vscode/themes/knafeh-color-theme.json").read_text())
    muted = next(token for token in clear_theme["tokenColors"] if token.get("name") == "Comments")["settings"]["foreground"]
    theme = {
        "primary": role("accent"), "secondary": role("function"), "accent": role("type"),
        "background": role("background"), "text": role("foreground"), "border": role("raisedSurface"),
        "success": role("diffAdded"), "error": role("error"), "warning": role("warning"),
        "info": role("function"), "syntaxComment": muted, "syntaxKeyword": role("keyword"),
        "syntaxFunction": role("function"), "syntaxVariable": role("foreground"),
        "syntaxString": role("string"), "syntaxNumber": role("number"), "syntaxType": role("type"),
        "syntaxOperator": role("foreground"), "syntaxPunctuation": role("foreground"),
        "diffAdded": role("diffAdded"), "diffRemoved": role("diffRemoved"),
        "diffContext": muted, "diffHunkHeader": role("keyword"),
        "backgroundPanel": role("raisedSurface"), "backgroundElement": role("raisedSurface"),
        "borderActive": role("accent"), "borderSubtle": role("raisedSurface"),
        "markdownText": role("foreground"), "markdownHeading": role("number"),
        "markdownLink": role("link"), "markdownLinkText": role("function"),
        "markdownCode": role("string"), "markdownBlockQuote": muted,
        "markdownEmph": role("foreground"), "markdownStrong": role("foreground"),
        "markdownHorizontalRule": role("terminalBlack"), "markdownListItem": role("accent"),
        "markdownListEnumeration": role("type"), "markdownImage": role("function"),
        "markdownImageText": role("string"), "markdownCodeBlock": role("foreground"),
        "textMuted": muted, "diffContextBg": role("background"),
        "diffAddedBg": role("background"), "diffRemovedBg": role("background"),
        "diffHighlightAdded": role("diffAdded"), "diffHighlightRemoved": role("diffRemoved"),
        "diffLineNumber": muted, "diffAddedLineNumberBg": role("raisedSurface"),
        "diffRemovedLineNumberBg": role("raisedSurface"),
    }
    return {"$schema": "https://opencode.ai/theme.json", "name": "knafeh", "theme": theme}


if __name__ == "__main__":
    Path(__file__).with_name("Knafeh.json").write_text(json.dumps(build(), indent=2) + "\n")
