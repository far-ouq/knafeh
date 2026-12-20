#!/usr/bin/env python3
"""Build and safely trial the Codex CLI port of the Knafeh Clear palette."""

import argparse
import json
import plistlib
import sys
from xml.parsers.expat import ExpatError
from pathlib import Path

DEFAULT_VERSION = "0.1.1"


def build_theme(palette_path, version=DEFAULT_VERSION):
    source = json.loads(Path(palette_path).read_text(encoding="utf-8"))
    colors = source["palette"]
    roles = source["roles"]

    def color(role):
        return colors[roles[role]]

    def blend(foreground, background, amount):
        fg = tuple(int(foreground[index:index + 2], 16) for index in (1, 3, 5))
        bg = tuple(int(background[index:index + 2], 16) for index in (1, 3, 5))
        return "#" + "".join(f"{round(a * amount + b * (1 - amount)):02X}" for a, b in zip(fg, bg))

    comment = blend(color("foreground"), color("background"), 0.8)
    heading = colors["wheat"]

    settings = [{"settings": {"background": color("background"), "foreground": color("foreground")}}]
    scopes = [
        ("comment", "comment, punctuation.definition.comment", comment, ""),
        ("keyword", "keyword, storage.type, storage.modifier", color("keyword"), ""),
        ("entity.name.function", "entity.name.function, support.function", color("function"), ""),
        ("string", "string, constant.other.symbol", color("string"), ""),
        ("constant.numeric", "constant.numeric, constant.language", color("number"), ""),
        ("entity.name.type", "entity.name.type, support.type", color("type"), ""),
        ("invalid", "invalid, invalid.illegal", color("error"), ""),
        ("markup.inserted", "markup.inserted, meta.diff.header.to-file", color("diffAdded"), ""),
        ("markup.deleted", "markup.deleted, meta.diff.header.from-file", color("diffRemoved"), ""),
        ("markup.heading", "markup.heading, entity.name.section", heading, "bold"),
        ("markup.bold", "markup.bold", color("foreground"), "bold"),
        ("markup.italic", "markup.italic", color("foreground"), "italic"),
        ("markup.link", "markup.underline.link, string.other.link", color("link"), "underline"),
    ]
    for name, scope, foreground, font_style in scopes:
        style = {"foreground": foreground}
        if font_style:
            style["fontStyle"] = font_style
        settings.append({"name": name, "scope": scope, "settings": style})
    return plistlib.dumps({"name": "Knafeh", "version": version, "settings": settings}, fmt=plistlib.FMT_XML, sort_keys=False)


def validate_theme(content, palette_path=None, version=DEFAULT_VERSION):
    if not content.lstrip().startswith(b"<?xml"):
        raise ValueError("Theme must be an XML property list")
    try:
        theme = plistlib.loads(content)
    except (plistlib.InvalidFileException, ValueError, TypeError, ExpatError) as error:
        raise ValueError("Theme must be a valid XML property list") from error
    palette_path = palette_path or Path(__file__).resolve().parents[2] / "palette.json"
    expected = plistlib.loads(build_theme(palette_path, version))
    if theme != expected:
        raise ValueError("Theme does not match the generated Knafeh palette contract")
    return True


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("build", "validate"))
    parser.add_argument("--version", default=DEFAULT_VERSION)
    parser.add_argument("--output", type=Path, help="Output path for build or validate")
    parser.add_argument("--palette", type=Path, default=Path(__file__).resolve().parents[2] / "palette.json")
    args = parser.parse_args(argv)
    if args.action == "build":
        content = build_theme(args.palette, args.version)
        if args.output:
            args.output.write_bytes(content)
        else:
            sys.stdout.buffer.write(content)
    elif args.action == "validate":
        artifact = args.output or Path(__file__).with_name("Knafeh.tmTheme")
        validate_theme(artifact.read_bytes(), args.palette, args.version)
        print("Valid Knafeh TextMate theme")


if __name__ == "__main__":
    main()
