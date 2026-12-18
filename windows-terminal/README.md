# Windows Terminal

`knafeh.json` is the generated Windows Terminal scheme, using the shared Clear
terminal palette through VS Code's terminal ANSI colors. Normal and bright
colors follow Windows Terminal's documented ANSI order. `purple` is the schema
name for ANSI magenta.

## Install on one profile

1. In Windows Terminal Settings, choose **Open JSON file**.
2. Add the object from `knafeh.json` to the top-level `schemes` array without
   replacing the rest of `settings.json`. If `Knafeh` is already used by
   another profile, give the imported scheme a unique name and use that name
   for the intended profile.
3. Before changing it, note the profile's current `colorScheme` value, or note
   that the property is absent. Set `colorScheme` on only the intended profile.
   Do not change `defaults` to apply it globally. Save and open that profile.

To update, replace only the existing scheme object. To revert, restore the
profile's former `colorScheme` value or remove the property if it was absent;
remove the scheme only if no profile uses it. Keep a copy of the original
settings before editing.

## Native QA evidence

Captured with the isolated portable Windows Terminal 1.25.3131.0 package on
Microsoft Windows 11 Pro, version 10.0.22631, build 22631. The screenshot at
[`images/native-qa.png`](images/native-qa.png) is synthetic terminal content.
Pixel samples at y=95 and y=115, x=30+45*i, matched all 16 named ANSI colors in
`knafeh.json`; the cursor sample was `#FFD27C` and the background sample was
`#262523`. The candidate background measured `#262523`; the earlier scheme
measured `#151A17`. The unrelated synthetic Campbell profile JSON was unchanged
and the saved baseline JSON was restored, then independently verified
identical by hash. The captured image SHA-256 is
`58c57abf80b36ce0e9f2a6e0e9c7b832fd68d2d507a010abab84efc9f226efce`.
The scheme SHA-256 is
`75a4feedcd3e7954ebb43f0cc07725643cff0fad7a3692648782d7581d237ca2`.

The screenshot at [`images/selection.png`](images/selection.png) verifies a
real selection in the same isolated portable Terminal. The QA profile contained
only synthetic prompt, error, cursor and ANSI text. A temporary F6 binding to
`Terminal.SelectAll` was posted as keydown/up to the portable window and its
verified `Windows.UI.Input.InputSite.WindowClass` child. The selection
background sampled `#5C4A31` (16,822 pixels in the text region); the selected
foreground sampled `#FFFFFF` (1,268 pixels), a measured 8.47:1 contrast ratio.
The isolated test settings were restored and verified against their original
SHA-256 `9134e02358b353be4b0d77be915bf8af0eac5cb28bdf1e02196441cba94e348b`.

Run `node build.mjs --check` from the repository root to validate the generated
scheme and theme contrast checks.
