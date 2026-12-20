import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const palette = JSON.parse(readFileSync(new URL('../../palette.json', import.meta.url)))
const color = role => palette.palette[palette.roles[role]]
export const buildCandidate = () => ({
  codeThemeId: 'codex',
  theme: {
    accent: color('accent'),
    accentSource: 'custom',
    contrast: 50,
    fonts: { code: null, content: null, ui: 'system-ui' },
    ink: color('foreground'),
    opaqueWindows: false,
    semanticColors: {
      diffAdded: color('diffAdded'),
      diffRemoved: color('diffRemoved'),
      skill: color('number')
    },
    surface: color('background')
  },
  variant: 'dark'
})

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.stdout.write(`codex-theme-v1:${JSON.stringify(buildCandidate())}\n`)
}
