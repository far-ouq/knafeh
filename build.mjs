import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'
import { vsCode } from './vscode.mjs'

const root = dirname(fileURLToPath(import.meta.url))
const source = JSON.parse(readFileSync(join(root,'palette.json'),'utf8'))
const p = {...source.palette}
function rgb(hex) {
  assert.match(hex, /^#[0-9a-f]{6}$/i)
  return hex.slice(1).match(/../g).map(x=>parseInt(x,16))
}
function mix(a,b,x) {
  const target = rgb(b)
  return '#' + rgb(a).map((v,i)=>Math.round(v*(1-x)+target[i]*x).toString(16).padStart(2,'0')).join('').toUpperCase()
}
function light(hex) {
  return rgb(hex).reduce((y,c,i)=>{
    const x = c/255
    return y+[.2126,.7152,.0722][i]*(x<=.04045 ? x/12.92 : ((x+.055)/1.055)**2.4)
  }, .05)
}
Object.assign(p,{
  deep:mix(p.kohl,'#000000',.14), border:mix(p.stone,p.pearl,.19),
  muted:mix(p.kohl,p.pearl,.80), selection:mix(p.kohl,p.amber,.25),
  lavender:mix(p.cobalt,p.sumac,.38), rose:mix(p.sumac,p.pearl,.24)
})
const r = Object.fromEntries(Object.entries(source.roles).map(([role,name])=>{
  assert.ok(p[name], 'Unknown color '+name)
  return [role,p[name]]
}))
for(const bg of ['kohl','stone']) {
  const values=['pearl','amber','muted','sky','wheat','cobalt','olive','sumac','lavender','rose'].map(key=>light(p[key])/light(p[bg]))
  assert(Math.min(...values)>=4.5)
  console.log(bg,'text',values[0].toFixed(2),'minimum', Math.min(...values).toFixed(2))
}
const json=x=>JSON.stringify(x,null,2)+'\n'
const theme=vsCode(p,r,source.name)
const ui=theme.colors
const pairs=[
  ['editor.foreground','editor.background'],
  ['editor.selectionForeground','editor.selectionBackground'],
  ['button.foreground','button.background'],
  ['button.foreground','button.hoverBackground'],
  ['activityBarBadge.foreground','activityBarBadge.background'],
  ['statusBar.debuggingForeground','statusBar.debuggingBackground'],
  ['editorLineNumber.foreground','editor.background'],
  ['editorInlayHint.foreground','editorInlayHint.background'],
  ['menu.selectionForeground','menu.selectionBackground'],
  ['list.activeSelectionForeground','list.activeSelectionBackground'],
  ['editorSuggestWidget.foreground','editorSuggestWidget.selectedBackground'],
  ['input.placeholderForeground','input.background']
]
function checkContrast(name,hex,bg){
  const ratio=light(hex)/light(ui[bg])
  const contrast=Math.max(ratio,1/ratio)
  assert(contrast>=4.5, name+' against '+bg+': '+contrast.toFixed(2)+':1')
}
for(const [text,bg] of pairs) checkContrast(text,ui[text],bg)
console.log(pairs.length,'interface contrast pairs passed')

// A selection can retain the individual token colors instead of the default foreground.
const syntax=[
  ...theme.tokenColors.map(rule=>[rule.name,rule.settings.foreground]),
  ...Object.entries(theme.semanticTokenColors)
]
for(const [name,hex] of syntax){
  for(const bg of ['editor.background','editor.lineHighlightBackground','editor.selectionBackground']){
    checkContrast(name,hex,bg)
  }
}
const ansi=Object.keys(ui).filter(key=>key.startsWith('terminal.ansi'))
assert.equal(ansi.length,16)
for(const key of ansi) checkContrast(key,ui[key],'terminal.background')
console.log(syntax.length,'syntax rules on three backgrounds and',ansi.length,'terminal colors passed')

const outputs = {
  'vscode/themes/knafeh-color-theme.json':json(theme)
}
for(const [name,data] of Object.entries(outputs)){
  assert.equal(typeof data,'string')
  assert(!data.includes('undefined'))
  if(name.endsWith('.json')) JSON.parse(data)
  const path=join(root,name)
  if(process.argv.includes('--check')) assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),data,name)
  else { mkdirSync(dirname(path),{recursive:true}); writeFileSync(path,data) }
  console.log(name)
}

if(process.argv.includes('--check')){
  const read = name => readFileSync(join(root,name))
  const manifest = JSON.parse(read('vscode/package.json'))
  assert.equal(manifest.version, source.version)
  assert.equal(manifest.displayName, source.name)
  assert.deepEqual(manifest.contributes.themes, [
    {label:source.name,uiTheme:'vs-dark',path:'./themes/knafeh-color-theme.json'}
  ])
  const icon = read('vscode/'+manifest.icon)
  assert.equal(icon.toString('ascii',1,4),'PNG')
  assert.equal(icon.readUInt32BE(16),icon.readUInt32BE(20),'Icon must be square')
  assert(icon.readUInt32BE(16)>=128,'Icon must be at least 128px wide')
  assert.equal(read('LICENSE').toString().replaceAll('\r\n','\n'), read('vscode/LICENSE').toString().replaceAll('\r\n','\n'))
  for(const file of manifest.files) assert(read('vscode/'+file).length, file)
  const translations = manifest.files.filter(name=>name.startsWith('docs/'))
  const locales = ['ar','uk','zh-CN','es','pt-BR','ja','fr','tr']
  assert.deepEqual(translations.slice().sort(),locales.map(tag=>'docs/'+tag+'.md').sort())
  const images = new Set()
  for(const file of ['README.md','vscode/README.md',...translations.map(name=>'vscode/'+name)]){
    const text = read(file).toString()
    const targets = [...text.matchAll(/(!?)\[[^\]]+\]\(([^)]+)\)/g)].filter(([, ,href])=>!href.startsWith('https://') && !href.startsWith('#')).map(([,image,href])=>({
      image:!!image, path:join(dirname(file),href).replaceAll('\\','/')
    }))
    for(const {path,image} of targets){
      assert(read(path).length, file+': '+path)
      if(image) images.add(path)
    }
    const picker = targets.filter(t=>!t.image).map(t=>t.path)
    const docs = translations.map(name=>'vscode/'+name)
    if(docs.includes(file)) docs.push('vscode/README.md')
    for(const path of docs) if(path!==file) assert(picker.includes(path), file+' missing '+path)
    const sample = file==='vscode/docs/ar.md' ? 'ar' : file==='vscode/docs/uk.md' ? 'uk' : 'typescript'
    assert.deepEqual(targets.filter(t=>t.image).map(t=>t.path),
      ['knafeh',sample,'palette','terminal'].map(name=>'vscode/images/'+name+'.png'), file)
  }
  assert.deepEqual(images,new Set(manifest.files.filter(name=>name.startsWith('images/')).map(name=>'vscode/'+name)))
  console.log('Theme identity, licenses, icon, screenshots and links for',locales.length+1,'languages passed')
}
