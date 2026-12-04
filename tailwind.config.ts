import type { Config } from 'tailwindcss'
import plugin from 'tailwindcss/plugin'

/**
 * Design tokens (spec: design.tokens). Light values are the spec's; dark values are their
 * dark-mode equivalents. Components use the Tailwind names below, never raw hex.
 */
export const tokens = {
  light: {
    primary: '#2E7D32', // leaf green
    'primary-dark': '#1B5E20',
    'primary-text': '#1B5E20', // green used as text on background
    'on-primary': '#FFFFFF',
    accent: '#F9A825', // turmeric yellow
    'on-accent': '#1A1A1A',
    danger: '#C62828',
    'danger-text': '#B71C1C',
    'on-danger': '#FFFFFF',
    warning: '#EF6C00',
    'warning-text': '#A84300',
    surface: '#FFFFFF',
    background: '#F6F7F2',
    border: '#D9DCD2',
    'border-input': '#7A7F72', // field outlines, ≥3:1 on surface (WCAG 1.4.11)
    text: '#1A1A1A',
    'text-muted': '#5F6358',
    // Chart series (checked with the dataviz palette validator: CVD + normal-vision separation).
    'series-1': '#F2A600', // dry fodder / straw
    'series-2': '#257DE0', // silage
    'series-3': '#008A17', // green fodder
    'series-4': '#6A4CE2', // maize grits
    'series-5': '#F47230', // oil cake
    'series-other': '#9AA092', // minerals and small items
  },
  dark: {
    primary: '#2E7D32',
    'primary-dark': '#1B5E20',
    'primary-text': '#8BD18F',
    'on-primary': '#FFFFFF',
    accent: '#F9A825',
    'on-accent': '#1A1A1A',
    danger: '#C62828',
    'danger-text': '#FF8A80',
    'on-danger': '#FFFFFF',
    warning: '#EF6C00',
    'warning-text': '#FFB74D',
    surface: '#1D211B',
    background: '#121410',
    border: '#3A3F36',
    'border-input': '#8A9180',
    text: '#EEF0EA',
    'text-muted': '#B3B8AA',
    'series-1': '#D28E05',
    'series-2': '#338CED',
    'series-3': '#0AAC23',
    'series-4': '#9887EF',
    'series-5': '#E76624',
    'series-other': '#6F7568',
  },
  /** Outdoors in bright sun: black on white, darker greens and borders, no greys below 10:1. */
  sunlight: {
    primary: '#1B5E20',
    'primary-dark': '#0D3B12',
    'primary-text': '#0D3B12',
    'on-primary': '#FFFFFF',
    accent: '#F9A825',
    'on-accent': '#000000',
    danger: '#9A0007',
    'danger-text': '#8E0000',
    'on-danger': '#FFFFFF',
    warning: '#BF5000',
    'warning-text': '#7A3300',
    surface: '#FFFFFF',
    background: '#FFFFFF',
    border: '#4A4F44',
    'border-input': '#000000',
    text: '#000000',
    'text-muted': '#2B2E27',
    'series-1': '#F2A600',
    'series-2': '#257DE0',
    'series-3': '#008A17',
    'series-4': '#6A4CE2',
    'series-5': '#F47230',
    'series-other': '#7A7F72',
  },
} as const

const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ')

const cssVars = (set: Record<string, string>) =>
  Object.fromEntries(Object.entries(set).map(([k, v]) => [`--c-${k}`, hexToRgb(v)]))

const colors = Object.fromEntries(
  Object.keys(tokens.light).map((k) => [k, `rgb(var(--c-${k}) / <alpha-value>)`]),
)

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors,
      borderRadius: { card: '16px', button: '12px' },
      spacing: { tap: '48px' }, // minimum tap target
      fontFamily: {
        sans: ['Inter', 'Noto Sans Kannada', 'system-ui', 'sans-serif'],
        kn: ['Noto Sans Kannada', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        body: ['16px', '1.5'],
        number: ['20px', '1.3'],
        title: ['22px', '1.3'],
        hero: ['32px', '1.15'],
      },
      minHeight: { tap: '48px' },
      minWidth: { tap: '48px' },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ':root': cssVars(tokens.light),
        '.dark': cssVars(tokens.dark),
        '.sunlight': cssVars(tokens.sunlight),
      })
    }),
  ],
} satisfies Config
