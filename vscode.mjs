export function vsCode(p,r,name) {
  const colors={}
  function paint(value,keys) {
    for(const k of keys.split(/\s+/)) colors[k]=value
  }
  paint(r.background,'editor.background terminal.background tab.activeBackground editorPane.background notebook.editorBackground')
  paint(p.deep,'sideBar.background activityBar.background titleBar.activeBackground titleBar.inactiveBackground statusBar.background statusBar.noFolderBackground editorGroupHeader.tabsBackground tab.inactiveBackground panel.background')
  paint(r.raisedSurface,'input.background dropdown.background editorWidget.background editorHoverWidget.background editorSuggestWidget.background quickInput.background menu.background notifications.background sideBarSectionHeader.background editor.lineHighlightBackground list.hoverBackground toolbar.hoverBackground')
  paint(r.foreground,'foreground editor.foreground editor.selectionForeground terminal.foreground sideBar.foreground sideBarTitle.foreground sideBarSectionHeader.foreground tab.activeForeground activityBar.foreground titleBar.activeForeground statusBar.foreground input.foreground menu.foreground panelTitle.activeForeground editorLineNumber.activeForeground')
  paint(p.muted,'descriptionForeground disabledForeground editorLineNumber.foreground editorCodeLens.foreground input.placeholderForeground tab.inactiveForeground titleBar.inactiveForeground activityBar.inactiveForeground panelTitle.inactiveForeground')
  paint(p.border,'sideBar.border panel.border tab.border editorGroup.border editorWidget.border input.border dropdown.border editorIndentGuide.background1 editorWhitespace.foreground terminal.border')
  paint(p.selection,'editor.selectionBackground list.activeSelectionBackground list.focusBackground menu.selectionBackground quickInputList.focusBackground editorSuggestWidget.selectedBackground')
  paint(p.amber+'30','editor.inactiveSelectionBackground editor.selectionHighlightBackground editor.wordHighlightBackground terminal.selectionBackground list.inactiveSelectionBackground')
  paint(r.accent,'focusBorder tab.activeBorderTop activityBar.activeBorder panelTitle.activeBorder button.background badge.background statusBarItem.remoteBackground list.highlightForeground progressBar.background editorInfo.foreground')
  paint(p.pearl,'button.hoverBackground list.activeSelectionForeground quickInputList.focusForeground menu.selectionForeground')
  paint(r.link,'textLink.foreground textLink.activeForeground')
  paint(p.kohl,'button.foreground badge.foreground activityBarBadge.foreground statusBarItem.remoteForeground statusBar.debuggingForeground')
  paint(p.wheat,'editorCursor.foreground terminalCursor.foreground activityBarBadge.background statusBar.debuggingBackground editorBracketMatch.border')
  paint(p.wheat+'2A','editor.findMatchBackground')
  paint(p.wheat,'editor.findMatchBorder')
  paint(p.sky,'editorBracketHighlight.foreground1 textLink.activeForeground editorSuggestWidget.highlightForeground')
  paint(p.wheat,'editorBracketHighlight.foreground2')
  paint(p.olive,'editorBracketHighlight.foreground3')
  paint(p.cobalt,'editorBracketHighlight.foreground4')
  paint(p.sky,'editorBracketHighlight.foreground5')
  paint(p.wheat,'editorBracketHighlight.foreground6')
  paint(p.sumac,'editorBracketHighlight.unexpectedBracket.foreground')
  paint(p.deep,'breadcrumb.background editorGroupHeader.noTabsBackground commandCenter.background')
  paint(p.muted,'breadcrumb.foreground statusBar.noFolderForeground sideBarTitle.foreground')
  paint(p.pearl,'breadcrumb.activeSelectionForeground breadcrumb.focusForeground editorSuggestWidget.foreground list.hoverForeground list.focusForeground list.inactiveSelectionForeground')
  paint(p.stone,'peekViewResult.background peekViewTitle.background editorInlayHint.background dropdown.listBackground')
  paint(p.muted,'editorInlayHint.foreground')
  paint(p.amber,'peekView.border editorLink.activeForeground list.focusOutline inputOption.activeBorder')
  paint(p.border,'editorRuler.foreground editorGroupHeader.tabsBorder editorSuggestWidget.border editorHoverWidget.border menu.border')
  paint(p.wheat+'25','editor.findMatchHighlightBackground')
  paint(r.diffAdded,'gitDecoration.addedResourceForeground gitDecoration.untrackedResourceForeground editorGutter.addedBackground charts.green')
  paint(r.diffRemoved,'gitDecoration.deletedResourceForeground editorGutter.deletedBackground')
  paint(r.error,'editorError.foreground errorForeground gitDecoration.conflictingResourceForeground')
  paint(r.warning,'editorWarning.foreground gitDecoration.modifiedResourceForeground')
  paint(p.cobalt,'editorGutter.modifiedBackground')
  for(const [kind,hex] of [['inserted',r.diffAdded],['removed',r.diffRemoved]]){
    colors['diffEditor.'+kind+'LineBackground']=hex+'13'
    colors['diffEditor.'+kind+'TextBackground']=hex+'30'
  }
  const ansi={Black:r.terminalBlack,Red:p.sumac,Green:p.olive,Yellow:p.wheat,Blue:p.cobalt,Magenta:p.lavender,Cyan:p.sky,White:p.pearl}
  for(const [name,hex] of Object.entries(ansi)){
    colors['terminal.ansi'+name]=hex
    colors['terminal.ansiBright'+name]=name==='Black'?p.muted:'#'+hex.slice(1).match(/../g).map(x=>Math.min(255,parseInt(x,16)+22).toString(16).padStart(2,'0')).join('').toUpperCase()
  }
  const tokenColors=[]
  function style(name,foreground,scopes,fontStyle=''){
    tokenColors.push({name,scope:scopes.split(' '),settings:{foreground,fontStyle}})
  }
  style('Comments',p.muted,'comment punctuation.definition.comment')
  style('Control flow',r.keyword,'keyword storage storage.type storage.modifier keyword.control')
  style('Operators',p.pearl,'keyword.operator punctuation.separator punctuation.terminator')
  style('Functions',r.function,'entity.name.function support.function variable.function support.function.builtin')
  style('Types',r.type,'entity.name.type entity.name.class support.type support.class entity.other.inherited-class')
  style('Strings',r.string,'string string.quoted string.template markup.inline.raw')
  style('Escapes',p.sky,'constant.character.escape punctuation.definition.template-expression')
  style('Constants',r.number,'constant.numeric constant.language constant.other variable.other.constant')
  style('Identifiers',p.pearl,'variable.other.readwrite variable.parameter variable.other.property')
  style('Built-ins',p.cobalt,'variable.language support.variable')
  style('Tags',p.cobalt,'entity.name.tag')
  style('Attributes',p.sky,'entity.other.attribute-name support.type.property-name support.type.property-name.json')
  style('Headings',p.wheat,'markup.heading entity.name.section','bold')
  style('Links',p.amber,'markup.underline.link','underline')
  style('Bold',p.pearl,'markup.bold','bold')
  style('Emphasis',p.pearl,'markup.italic','italic')
  style('Additions',r.diffAdded,'markup.inserted')
  style('Deletions',r.diffRemoved,'markup.deleted')
  style('Invalid',r.error,'invalid.illegal')
  const semanticTokenColors={
    keyword:r.keyword, function:r.function, method:r.function, macro:p.sky,
    type:r.type, class:r.type, interface:r.type, enum:r.type,
    enumMember:p.wheat, typeParameter:p.cobalt, decorator:p.cobalt,
    variable:p.pearl, parameter:p.pearl, property:p.pearl,
    number:r.number, string:r.string, comment:p.muted, operator:p.pearl
  }
  return {name,type:'dark',colors,tokenColors,semanticHighlighting:true,semanticTokenColors}
}
