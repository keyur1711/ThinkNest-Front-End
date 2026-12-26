/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-page)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        ink: {
          DEFAULT: 'var(--text-ink)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        hairline: {
          DEFAULT: 'var(--border-hairline)',
          strong: 'var(--border-strong)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)',
        },
        primary: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#d62828',
          700: '#b01e1e',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        paper: {
          bg: 'var(--bg-page)',
          surface: 'var(--bg-surface)',
          card: 'var(--bg-elevated)',
          raised: 'var(--bg-surface)',
          white: '#FFFFFF',
          ink: 'var(--text-ink)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        graphite: {
          bg: '#FAFAFA',
          card: '#FFFFFF',
          raised: '#F4F4F5',
          ink: '#111111',
          secondary: '#525252',
          muted: '#737373',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: 'none',
        card: 'none',
        elevated: '0 4px 16px rgba(17,17,17,0.08)',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
