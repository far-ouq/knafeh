# Knafeh for Ghostty

This theme derives Ghostty's 16 ANSI colors, background, foreground, selection and cursor from the VS Code Clear output. `../build.mjs` is the source of truth; `../build.mjs --check` verifies all generated theme files and the existing VS Code contrast checks.

## Local install

Trial only in a fresh temporary directory and isolated Ghostty profile. Never overwrite an existing theme or change the normal profile:

```sh
trial_dir=$(mktemp -d) || exit 1
mkdir -p "$trial_dir/ghostty/themes"
cp ghostty/knafeh "$trial_dir/ghostty/themes/Knafeh"
printf 'theme = Knafeh\n' > "$trial_dir/ghostty/config"
printf 'Trial config: %s\n' "$trial_dir"
XDG_CONFIG_HOME="$trial_dir" ghostty --gtk-single-instance=false
```

For updates during a trial, use the shell that launched it or another shell while Ghostty remains open; replace only the theme file in the printed temporary directory, then press Ctrl+Shift+, in the trial window to reload. Restore by closing the trial process and removing only the directory you created.

## Permanent install

For a permanent install, save `knafeh` as `Knafeh` inside `$XDG_CONFIG_HOME/ghostty/themes` (default `~/.config/ghostty/themes`), then set `theme = Knafeh` in your Ghostty config. Back up any existing target file and your config first; preserve the prior theme setting. Update by replacing only the Knafeh theme file and reloading with Ctrl+Shift+,. To roll back, restore the saved config or prior `theme` value; remove the Knafeh file only when no config uses it.

The VS Code terminal selection uses alpha `#30` (about 18% opacity), not a literal color value. Ghostty selection colors are opaque, so this port uses the shared selection mixed over charcoal (`#5C4A31`), which represents 25% amber over the editor selection base, not a literal terminal `0x30`; pearl foreground (`#EFE7D5`) keeps selected text readable. Cursor uses wheat `#FFD27C`. Terminal antialiasing and selection rendering vary by platform and compositor.

## Native validation evidence

Validated with Ghostty 1.3.1 (`ghostty_1.3.1-0.ppa2_amd64_24.04.deb`) on Ubuntu 24.04.5 amd64 under isolated Xvfb, with an extracted package and temporary HOME; no host packages or normal profile were changed. Upstream GitHub release asset digest: `sha256:478d440153ef544426418efc7d6d8901715359f452c46be29071901a94b8cd47`. The candidate theme SHA-256 was `fa5745aa22a13a3af5b901aac75497463825941e3d09d0ea4910cc63b1ef36ea`. `ghostty +validate-config --config-file=/tmp/ghostty-home/.config/ghostty/config` exited 0. The native app loaded GTK 4.14.5 and OpenGL 4.5 and rendered synthetic normal/bright ANSI rows and an error. Mouse selection visibly used the configured amber highlight with readable foreground. See [native screenshot](images/native-proof.png).

Native install/update/restore was exercised in the temporary profile: Ghostty first loaded a prior test theme (`#151A17` background, `#305A3B` selection), then the theme file was replaced with the candidate, `+validate-config` exited 0, and the native `ctrl+shift+,` reload displayed Ghostty’s “Reloaded the configuration” confirmation and the candidate background. The prior test file was then restored, validated, and reloaded in the same running Ghostty window; its original colors returned. The clean screenshot was captured after the candidate reload and before restoration. These observations are specific to this build and Xvfb renderer; they do not certify other compositors or font rasterizers. Automated checks separately verify 16 ANSI colors against the terminal background and selection foreground/background contrast.
