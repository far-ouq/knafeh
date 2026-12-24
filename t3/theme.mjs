// Native T3 Code roles. Keep the terminal aligned with the other ports.
export function t3Colors(p, mix, ui) {
  const tint = (color, amount) => mix(p.kohl, color, amount)
  const quiet = tint(p.pearl, .67)
  return {
    canvas: p.kohl, chrome: p.deep,
    toolbar: p.deep, toolbarForeground: p.pearl, toolbarBorder: p.border,
    toolbarControl: p.stone, toolbarControlForeground: p.pearl,
    toolbarControlHover: tint(p.pearl, .16),
    surface: p.stone, surfaceRaised: tint(p.pearl, .11), surfaceOverlay: p.stone,
    text: p.pearl, textMuted: p.muted, border: p.border, input: p.kohl,
    focus: p.amber, accent: p.amber, accentForeground: p.kohl,
    secondary: p.stone, secondaryForeground: p.pearl,
    muted: tint(p.pearl, .07), mutedForeground: p.muted,
    placeholder: quiet, secondaryLabel: quiet, iconMuted: quiet,
    error: p.ember, errorForeground: p.ember, errorSurface: tint(p.ember, .12),
    warning: p.wheat, warningForeground: p.wheat, warningSurface: tint(p.wheat, .12),
    update: p.olive, updateForeground: p.olive, updateSurface: tint(p.olive, .12),
    accentSurface: tint(p.amber, .12), accentSurfaceForeground: p.wheat,
    messageSurface: tint(p.amber, .09), messageForeground: p.pearl,
    messageAction: p.amber, messageActionForeground: p.kohl, messageActionHover: p.wheat,
    codeBackground: p.deep, codeForeground: p.pearl,
    searchMatchBackground: p.selection, searchMatchForeground: p.pearl,
    searchMatchActiveBackground: p.wheat, searchMatchActiveForeground: p.kohl,
    sidebar: p.deep, sidebarForeground: p.pearl, sidebarMutedForeground: p.muted,
    sidebarControlSurface: p.stone, sidebarRowHover: p.stone,
    sidebarRowActive: tint(p.amber, .15), sidebarRowSelected: p.selection,
    sidebarBorder: p.border,
    terminalBackground: ui['terminal.background'], terminalForeground: ui['terminal.foreground'],
    terminalCursor: ui['terminalCursor.foreground'], terminalSelection: p.selection,
    terminalScrollbar: p.border, terminalScrollbarHover: p.ash
  }
}
