const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");
module.exports = plugin.defineWindow(ctx => {
  const before = 'const slices = 6;\nconst topping = "cream";\n';
  const after = 'const slices = 8;\nconst topping = "pistachio";\n';
  const diff = ctx.GetService("Diff").FromFiles([{path:"tray.ts",before,after}]);
  ctx.AddSettingsPage({id:"swatches",title:"Palette test",render:()=>ui.col({gap:16,w:"full"},[
    ui.code({language:"ts",content:'// A tray for eight\ntype Slice = { topping: string };\nfunction cut(tray: Slice[]) {\n  return tray.slice(0, 8);\n}\n'+after,lineNumbers:true}),
    ui.diffView({h:280,w:"full",diff,mode:"unified",expand:true})
  ])});
});
