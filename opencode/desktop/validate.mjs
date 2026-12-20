import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const candidatePath = process.argv[2]
assert.ok(candidatePath, 'pass the generated reference JSON path')
const generated = JSON.parse(readFileSync(candidatePath, 'utf8'))
const palette = JSON.parse(readFileSync('palette.json', 'utf8'))
const clearTheme = JSON.parse(readFileSync('vscode/themes/knafeh-color-theme.json', 'utf8'))
const clearComment = clearTheme.tokenColors.find((token) => token.name === 'Comments').settings.foreground

assert.equal(generated.candidate, 'opencode-desktop-reference-0.1.0')
assert.equal(generated.status, 'design-reference-not-an-importable-theme')
assert.equal(generated.sourcePaletteVersion, palette.version)
assert.deepEqual(generated.palette, palette.palette)
assert.deepEqual(generated.sourceRoles, palette.roles)
for (const [name, color] of Object.entries(generated.palette)) {
  assert.match(color, /^#[0-9A-Fa-f]{6}$/, `${name} must be a six-digit hex color`)
}
for (const [role, colorName] of Object.entries(generated.sourceRoles)) {
  assert.ok(generated.palette[colorName], `${role} must refer to a palette color`)
}
const roles = generated.surfaceRoles
const expectedSourceColors = {
  editorBackground: 'kohl', navigationBackground: 'kohl',
  navigationSelectedBackground: 'amber', navigationSelectedForeground: 'kohl',
  navigationFocusIndicator: 'amber', editorForeground: 'pearl',
  syntaxKeyword: 'cobalt', syntaxFunction: 'sky', syntaxType: 'rose',
  syntaxString: 'olive', syntaxNumber: 'wheat',
  changedAddedForeground: 'olive', changedAddedBackground: 'stone',
  changedRemovedForeground: 'ember', changedRemovedBackground: 'stone',
}
for (const [role, colorName] of Object.entries(expectedSourceColors)) {
  assert.equal(roles[role], palette.palette[colorName], `${role} must derive from Clear ${colorName}`)
}
assert.equal(roles.syntaxComment, clearComment, 'syntaxComment must match the Clear VS Code Comments token')
assert.equal(generated.clearDerivedRoles.syntaxComment, 'vscode/themes/knafeh-color-theme.json tokenColors[Comments].settings.foreground')
const luminance = (hex) => {
  const channels = hex.slice(1).match(/../g).map((part) => parseInt(part, 16) / 255)
  const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}
const contrast = (a, b) => {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (values[0] + 0.05) / (values[1] + 0.05)
}
const textPairs = [
  ['editorForeground', 'editorBackground'], ['syntaxKeyword', 'editorBackground'],
  ['syntaxFunction', 'editorBackground'], ['syntaxType', 'editorBackground'],
  ['syntaxString', 'editorBackground'], ['syntaxNumber', 'editorBackground'],
  ['syntaxComment', 'editorBackground'],
  ['navigationSelectedForeground', 'navigationSelectedBackground'],
  ['changedAddedForeground', 'changedAddedBackground'],
  ['changedRemovedForeground', 'changedRemovedBackground'],
]
const exactRatios = Object.fromEntries(textPairs.map(([fg, bg]) => [`${fg}/${bg}`, contrast(roles[fg], roles[bg])]))
const measured = Object.fromEntries(Object.entries(exactRatios).map(([pair, ratio]) => [pair, Number(ratio.toFixed(2))]))
for (const [pair, ratio] of Object.entries(exactRatios)) {
  assert.ok(ratio >= 4.5, `${pair} contrast ${ratio}:1 is below 4.5:1`)
}
assert.deepEqual(generated.referenceScene.states, ['selected navigation item', 'keyboard focus ring', 'added line', 'removed line'])
console.log(`Palette provenance and design checks passed; text contrast ratios: ${JSON.stringify(measured)}. Not an application theme.`)
