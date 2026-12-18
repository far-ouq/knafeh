#!/bin/sh
set -eu
repo_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
site_dir="$repo_dir/site"
python3 "$site_dir/build.py"
