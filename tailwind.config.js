/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef6f0',
          100: '#d7ebdc',
          200: '#b2d7bc',
          300: '#81bc92',
          400: '#4e9c67',
          500: '#277f46',
          600: '#15803d',
          700: '#166534',
          800: '#14532d',
          900: '#0f3d21',
        },
        paper: {
          bg: '#F7F4EE',
          card: '#FDFBF7',
          raised: '#EFE9DF',
          white: '#FFFFFF',
          ink: '#1F1B16',
          secondary: '#5E554A',
          muted: '#7B7266',
        },
        graphite: {
          bg: '#FAFAFA',
          card: '#FFFFFF',
          raised: '#F4F4F5',
          ink: '#171717',
          secondary: '#525252',
          muted: '#737373',
        },
      },
      fontFamily: {
        sans: ['"Instrument Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(31,27,22,0.04)',
        card: '0 1px 3px rgba(31,27,22,0.05)',
        elevated: '0 8px 24px rgba(31,27,22,0.07)',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
