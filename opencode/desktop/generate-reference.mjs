import { readFileSync } from 'node:fs'

const source = new URL('../../palette.json', import.meta.url)
const palette = JSON.parse(readFileSync(source, 'utf8'))
const color = (name) => palette.palette[name]
const clearTheme = JSON.parse(readFileSync(new URL('../../vscode/themes/knafeh-color-theme.json', import.meta.url), 'utf8'))
const clearComment = clearTheme.tokenColors.find((token) => token.name === 'Comments').settings.foreground

process.stdout.write(`${JSON.stringify({
  name: 'Knafeh',
  candidate: 'opencode-desktop-reference-0.1.0',
  sourcePaletteVersion: palette.version,
  status: 'design-reference-not-an-importable-theme',
  mode: palette.mode,
  palette: palette.palette,
  surfaceRoles: {
    editorBackground: color('kohl'),
    navigationBackground: color('kohl'),
    navigationSelectedBackground: color('amber'),
    navigationSelectedForeground: color('kohl'),
    navigationFocusIndicator: color('amber'),
    editorForeground: color('pearl'),
    syntaxKeyword: color('cobalt'),
    syntaxFunction: color('sky'),
    syntaxType: color('rose'),
    syntaxString: color('olive'),
    syntaxNumber: color('wheat'),
    syntaxComment: clearComment,
    changedAddedForeground: color('olive'),
    changedAddedBackground: color('stone'),
    changedRemovedForeground: color('ember'),
    changedRemovedBackground: color('stone'),
  },
  sourceRoles: palette.roles,
  clearDerivedRoles: { syntaxComment: 'vscode/themes/knafeh-color-theme.json tokenColors[Comments].settings.foreground' },
  referenceScene: {
    label: 'synthetic-navigation-syntax-and-changes',
    navigation: ['src/', '  greeting.ts [selected]'],
    code: [
      'const greeting: Message = "hello"',
      '// synthetic sample only',
      'render(greeting, 3)',
    ],
    changes: ['+ render(greeting, 3)', '- render(message, 2)'],
    states: ['selected navigation item', 'keyboard focus ring', 'added line', 'removed line'],
  },
}, null, 2)}\n`)
