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
      addBase({ ':root': cssVars(tokens.light), '.dark': cssVars(tokens.dark) })
    }),
  ],
} satisfies Config
