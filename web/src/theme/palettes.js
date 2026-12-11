// Three premium colour combinations, each with a complete light and dark variant.
// Flat surfaces, 1px borders, no gradients, no shadows, no glow.
//
// The palette is an INSTITUTION setting chosen by the admin. It is applied to every
// portal (admin, teacher, student). Light/dark is a single toggle available everywhere.

export const THEME_STORAGE_KEY = 'smartcampus_theme'

/** The only three selectable combinations. */
export const PALETTES = [
  { id: 'navy', name: 'Navy', description: 'Institutional navy and blue' },
  { id: 'emerald', name: 'Emerald', description: 'Academic green and teal' },
  { id: 'burgundy', name: 'Burgundy', description: 'Heritage wine and rose' },
]

export const DEFAULT_PALETTE = 'navy'
export const DEFAULT_MODE = 'light'

const sharedStatus = {
  light: {
    success: '#047857', successBg: '#ecfdf5', successBorder: '#a7f3d0',
    warning: '#b45309', warningBg: '#fffbeb', warningBorder: '#fde68a',
    danger: '#b91c1c', dangerBg: '#fef2f2', dangerBorder: '#fecaca',
    info: '#0369a1', infoBg: '#f0f9ff', infoBorder: '#bae6fd',
    purple: '#6d28d9', purpleBg: '#f5f3ff', purpleBorder: '#ddd6fe',
  },
  dark: {
    success: '#6ee7b7', successBg: '#0f2a22', successBorder: '#1d4d3d',
    warning: '#fcd34d', warningBg: '#2a2210', warningBorder: '#4a3b16',
    danger: '#fca5a5', dangerBg: '#2a1515', dangerBorder: '#4d2424',
    info: '#7dd3fc', infoBg: '#0f2330', infoBorder: '#1e4256',
    purple: '#c4b5fd', purpleBg: '#1c1730', purpleBorder: '#342a55',
  },
}

export const THEMES = {
  navy: {
    light: {
      primary: '#0f172a', primaryHover: '#1e293b', onPrimary: '#f1f5f9',
      accent: '#1d4ed8', accentHover: '#1e40af', accentSoft: '#e9eefb',
      bg: '#f5f7fa', card: '#ffffff', cardSubtle: '#f0f3f8',
      border: '#e1e6ed', borderStrong: '#c9d2e0',
      text: '#101827', textStrong: '#0a1020', textMuted: '#56627a', textFaint: '#8793a8',
      navActive: '#e9eefb', navActiveText: '#1d4ed8',
    },
    dark: {
      primary: '#e6ecf7', primaryHover: '#d3dded', onPrimary: '#0a1020',
      accent: '#60a5fa', accentHover: '#93c5fd', accentSoft: '#152238',
      bg: '#080c14', card: '#0e141f', cardSubtle: '#131b28',
      border: '#1d2735', borderStrong: '#2a3646',
      text: '#e5ebf4', textStrong: '#f5f8fc', textMuted: '#93a1b6', textFaint: '#67758a',
      navActive: '#152238', navActiveText: '#93c5fd',
    },
  },
  emerald: {
    light: {
      primary: '#064e3b', primaryHover: '#065f46', onPrimary: '#ecfdf5',
      accent: '#0f766e', accentHover: '#0d5f59', accentSoft: '#e7f5f2',
      bg: '#f6f7f6', card: '#ffffff', cardSubtle: '#f1f4f2',
      border: '#e3e7e5', borderStrong: '#cdd5d1',
      text: '#0f1f1a', textStrong: '#052e22', textMuted: '#5c6f68', textFaint: '#8a9a94',
      navActive: '#e7f5f2', navActiveText: '#0f766e',
    },
    dark: {
      primary: '#e7f1ed', primaryHover: '#d3e5df', onPrimary: '#0b1714',
      accent: '#2dd4bf', accentHover: '#5eead4', accentSoft: '#12312c',
      bg: '#0b1210', card: '#111a17', cardSubtle: '#16221e',
      border: '#1f2d28', borderStrong: '#2c3d37',
      text: '#e6efeb', textStrong: '#f4faf7', textMuted: '#9aada6', textFaint: '#6f827b',
      navActive: '#12312c', navActiveText: '#5eead4',
    },
  },
  burgundy: {
    light: {
      primary: '#3f1221', primaryHover: '#551930', onPrimary: '#fdf2f5',
      accent: '#9f1239', accentHover: '#881337', accentSoft: '#fbebef',
      bg: '#f8f5f6', card: '#ffffff', cardSubtle: '#f5eff1',
      border: '#ebe1e4', borderStrong: '#d8c6cc',
      text: '#22141a', textStrong: '#180d13', textMuted: '#6f5560', textFaint: '#9c8790',
      navActive: '#fbebef', navActiveText: '#9f1239',
    },
    dark: {
      primary: '#fbe8ee', primaryHover: '#f7d4de', onPrimary: '#1d0a12',
      accent: '#fb7185', accentHover: '#fda4af', accentSoft: '#331621',
      bg: '#120a0e', card: '#1a0f14', cardSubtle: '#221419',
      border: '#2e1b22', borderStrong: '#40272f',
      text: '#f3e7eb', textStrong: '#fdf4f6', textMuted: '#b39aa4', textFaint: '#856d78',
      navActive: '#331621', navActiveText: '#fda4af',
    },
  },
}

export function isPalette(id) {
  return Object.hasOwn(THEMES, id)
}

export function normalizeMode(mode) {
  return mode === 'dark' ? 'dark' : 'light'
}

export function themeColors(paletteId, mode) {
  const palette = THEMES[isPalette(paletteId) ? paletteId : DEFAULT_PALETTE]
  const activeMode = normalizeMode(mode)
  return { ...palette[activeMode], ...sharedStatus[activeMode] }
}

/** Map a token record to CSS custom properties. */
export function themeCssVars(paletteId, mode) {
  const c = themeColors(paletteId, mode)
  return {
    '--sc-primary': c.primary,
    '--sc-primary-hover': c.primaryHover,
    '--sc-on-primary': c.onPrimary,
    '--sc-accent': c.accent,
    '--sc-accent-hover': c.accentHover,
    '--sc-accent-soft': c.accentSoft,
    '--sc-bg': c.bg,
    '--sc-card': c.card,
    '--sc-card-subtle': c.cardSubtle,
    '--sc-border': c.border,
    '--sc-border-strong': c.borderStrong,
    '--sc-text': c.text,
    '--sc-text-strong': c.textStrong,
    '--sc-text-muted': c.textMuted,
    '--sc-text-faint': c.textFaint,
    '--sc-nav-active': c.navActive,
    '--sc-nav-active-text': c.navActiveText,
    '--sc-success': c.success,
    '--sc-success-bg': c.successBg,
    '--sc-success-border': c.successBorder,
    '--sc-warning': c.warning,
    '--sc-warning-bg': c.warningBg,
    '--sc-warning-border': c.warningBorder,
    '--sc-danger': c.danger,
    '--sc-danger-bg': c.dangerBg,
    '--sc-danger-border': c.dangerBorder,
    '--sc-info': c.info,
    '--sc-info-bg': c.infoBg,
    '--sc-info-border': c.infoBorder,
    '--sc-purple': c.purple,
    '--sc-purple-bg': c.purpleBg,
    '--sc-purple-border': c.purpleBorder,
  }
}
