import '@/global.css'
import { Platform } from 'react-native'

export const Colors = {
  light: {
    text: '#2C1810',
    background: '#FFF8F0',
    backgroundElement: '#F0E0CC',
    backgroundSelected: '#E4CEBC',
    textSecondary: '#8A7F7A',
    primary: '#C4622D',
    primaryLight: '#F0C4A8',
    secondary: '#8FAF7E',
    secondaryLight: '#D4E4CC',
    accent: '#E8A598',
    stamp: '#1B3A2D',
    card: '#FEFAF5',
    border: '#E4CEBC',
  },
  dark: {
    text: '#FFF8F0',
    background: '#1A0F09',
    backgroundElement: '#2C1A10',
    backgroundSelected: '#3D2518',
    textSecondary: '#B0A09A',
    primary: '#D4744A',
    primaryLight: '#8A3A18',
    secondary: '#9FBF8E',
    secondaryLight: '#3A5C30',
    accent: '#F0B8A8',
    stamp: '#4A8A6A',
    card: '#2A1808',
    border: '#4A3020',
  },
} as const

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
})

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0
export const MaxContentWidth = 800
