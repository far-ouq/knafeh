"""Inspect the Marketplace package from the vscode/ directory before approval."""
import json
from pathlib import Path
import sys
from zipfile import ZipFile

archive, revision = sys.argv[1:]
manifest = json.loads(Path("package.json").read_text())
expected = {"extension.vsixmanifest", "[Content_Types].xml", "extension/package.json"}
renamed = {"LICENSE": "LICENSE.txt", "README.md": "readme.md", "CHANGELOG.md": "changelog.md"}
for name in manifest["files"]:
    expected.add("extension/" + renamed.get(name, name))

with ZipFile(archive) as package:
    if len(package.namelist()) != len(expected) or set(package.namelist()) != expected:
        sys.exit("VSIX contents differ from the extension file list")
    if json.loads(package.read("extension/package.json")) != manifest:
        sys.exit("Packaged manifest differs from the reviewed manifest")
    readme = package.read("extension/readme.md").decode()
    for name in manifest["files"]:
        if name.startswith("docs/"):
            url = f"https://github.com/far-ouq/knafeh/blob/{revision}/vscode/{name}"
            if f"]({url})" not in readme:
                sys.exit(f"Unpinned guide: {name}")
        if name.startswith(("images/", "themes/")) and package.read("extension/" + name) != Path(name).read_bytes():
            sys.exit(f"Changed package file: {name}")
    for image in ("knafeh", "typescript", "palette", "terminal"):
        url = f"https://raw.githubusercontent.com/far-ouq/knafeh/{revision}/vscode/images/{image}.png"
        if f"]({url})" not in readme:
            sys.exit(f"Unpinned image: {image}")
print(f"Verified {len(expected)} files and revision-pinned Marketplace links.")
