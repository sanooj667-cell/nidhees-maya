export const defaultTheme = {
  primaryBg: '#FAF7F0',
  secondaryBg: '#E8DCC8',
  gold: '#B89B72',
  rose: '#D5B9AB',
  sage: '#8D977C',
  ink: '#40352E',
  paper: '#FFFDF8',
}

export function themeVariables(theme) {
  return {
    '--primary-bg': theme.primaryBg,
    '--secondary-bg': theme.secondaryBg,
    '--gold': theme.gold,
    '--rose': theme.rose,
    '--sage': theme.sage,
    '--ink': theme.ink,
    '--paper': theme.paper,
  }
}
