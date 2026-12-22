"""Run with Python 3.11+, Git, Starship and Oh My Posh on PATH."""
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import tomllib

root = Path(__file__).resolve().parents[3]
posh = root / "oh-my-posh/knafeh.omp.json"
star = root / "starship/knafeh.toml"
palette = json.loads(posh.read_text())["palette"]
assert palette == tomllib.loads(star.read_text())["palettes"]["knafeh"]


def luminance(color):
    channels = [n / 255 for n in bytes.fromhex(color[1:])]
    return sum(weight * (v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4)
               for weight, v in zip((.2126, .7152, .0722), channels))


for name, color in palette.items():
    ratio = (luminance(color) + .05) / (luminance("#262523") + .05)
    print(name, round(ratio, 2))
    assert ratio >= 4.5


def run(*args):
    return subprocess.run(args, cwd=folder, env=env, check=True,
                          stdout=subprocess.PIPE, text=True).stdout


def check(state, status="0", duration="100"):
    for app, args in [
        ("starship", ["prompt", "--status", status, "--cmd-duration", duration]),
        ("oh-my-posh", ["print", "primary", "--shell", "uni", "--config", str(posh),
                        "--status", status, "--execution-time", duration]),
    ]:
        raw = run(app, *args)
        rendered = re.sub(r"\x1b\[[0-9;]*m", "", raw)
        assert rendered.endswith("❯ ") and not rendered.startswith("\n"), repr(rendered)
        plain = rendered.strip()
        print(app, state, repr(plain))
        assert plain.count("\n") == 1
        top, marker = plain.splitlines()
        assert marker == ("╰─❯" if status == "0" else f"╰─ exit {status} ❯")
        assert top.startswith("╭─ ")
        top = top[3:]
        assert "bakery" in top
        assert ("[ro]" in top) == (state == "readonly")
        if state == "long":
            assert "feature/long" in top and len(top) < 40
        if state == "detached":
            assert "on at " not in top
        if state in ("ahead", "behind"):
            assert top.strip() == ("bakery on main" if state == "ahead" else "bakery on previous")
        assert (" on " in top) == (state != "outside")
        assert ("took 2s" in top) == (duration == "2500")
        if state in ("staged", "modified", "untracked", "long", "detached"):
            symbol = {"staged": "+", "long": "+", "detached": "+", "untracked": "?"}.get(state, "*")
            assert (symbol if app == "starship" else "*") in top
        else:
            assert not any(c in top for c in "*+?")
        for key in ["cream", "gold", "pistachio" if status == "0" else "ember"]:
            assert ";".join(map(str, bytes.fromhex(palette[key][1:]))) in raw


with tempfile.TemporaryDirectory() as home:
    folder = Path(home) / "bakery"
    folder.mkdir()
    env = dict(os.environ, HOME=home, PWD=str(folder), XDG_CONFIG_HOME=home, XDG_CACHE_HOME=home,
               STARSHIP_CONFIG=str(star), TERM="xterm-256color", COLORTERM="truecolor")
    env.pop("NO_COLOR", None)
    for key in list(env):
        if key.startswith(("GIT_", "POSH_")):
            del env[key]
    check("outside")
    run("git", "init", "-q", "-b", "main")
    recipe = folder / "recipe"
    recipe.touch()
    check("untracked")
    run("git", "add", "recipe")
    run("git", "-c", "user.name=Fixture", "-c", "user.email=test@example.invalid",
        "-c", "commit.gpgsign=false", "commit", "-qm", "fixture")
    check("clean")
    recipe.write_text("pistachio")
    check("modified", "7", "2500")
    run("git", "add", "recipe")
    check("staged")
    run("git", "switch", "-q", "-c", "feature/long-branch-name-for-preview")
    check("long")
    run("git", "switch", "-q", "--detach")
    check("detached")
    run("git", "switch", "-q", "main")
    run("git", "update-ref", "refs/remotes/origin/main", "HEAD")
    run("git", "config", "branch.main.remote", "origin")
    run("git", "config", "branch.main.merge", "refs/heads/main")
    run("git", "config", "remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*")
    run("git", "-c", "user.name=Fixture", "-c", "user.email=test@example.invalid",
        "-c", "commit.gpgsign=false", "commit", "-qm", "ahead")
    check("ahead")
    run("git", "branch", "previous", "HEAD~1")
    run("git", "update-ref", "refs/remotes/origin/previous", "HEAD")
    run("git", "switch", "-q", "previous")
    run("git", "branch", "--set-upstream-to=origin/previous", "previous")
    check("behind")
    folder.chmod(0o555)
    try:
        check("readonly")
    finally:
        folder.chmod(0o755)
