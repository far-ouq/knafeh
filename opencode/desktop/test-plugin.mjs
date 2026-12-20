import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import test from 'node:test'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const { palette: p } = JSON.parse(read('../../palette.json'))
const clear = JSON.parse(read('../../vscode/themes/knafeh-color-theme.json'))
const comment = clear.tokenColors.find(token => token.name === 'Comments').settings.foreground

test('the two-file desktop package declares only the reviewed manifest fields', () => {
  // This plugin uses only simple quoted strings, not general TOML syntax.
  const fields = read('plugin.toml').trim().split(/\r?\n/).map(line => {
    const [, key, value] = line.match(/^(\w+) = "([^"]+)"$/)
    return [key, value]
  })
  assert.equal(fields.length, 5)
  assert.deepEqual(Object.fromEntries(fields), {
    id: 'knafeh', name: 'Knafeh', version: '0.2.1', contract: '1.15',
    description: 'Knafeh Clear colors for OpenCode Desktop',
  })
})

test('registers one self-contained Clear theme through the window API', () => {
  const module = {}
  runInNewContext(read('init.js'), {
    module,
    require(name) {
      assert.equal(name, '@opencode/plugin')
      return { defineWindow: register => register }
    },
  })
  const themes = []
  module.exports({ AddTheme: theme => themes.push(structuredClone(theme)) })
  const variant = (neutral, ink) => ({
    palette: {
      neutral, ink, primary: p.amber, success: p.olive, warning: p.wheat,
      error: p.ember, info: p.sky, accent: p.cobalt, interactive: p.amber,
      diffAdd: p.olive, diffDelete: p.ember,
    },
  })
  assert.deepEqual(themes, [{
    id: 'knafeh', name: 'Knafeh Clear',
    dark: {
      ...variant(p.kohl, p.pearl),
      overrides: { 'syntax-type': p.rose, 'syntax-constant': p.wheat, 'syntax-comment': comment },
    },
    light: {
      ...variant(p.pearl, p.kohl),
      overrides: { 'syntax-comment': '#574F43' },
      v2Overrides: { 'border-border-focus': '#925500' },
    },
  }])
})
