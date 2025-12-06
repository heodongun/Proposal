import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'memecore': {
          50: '#fef3f2',
          100: '#fee5e2',
          200: '#fecfca',
          300: '#fdaea5',
          400: '#fa7f72',
          500: '#f15946',
          600: '#de3b27',
          700: '#bb2f1d',
          800: '#9a2a1b',
          900: '#80291d',
          950: '#45120a',
        },
        'pod': {
          bg: '#050505',
          surface: '#121212',
          glass: 'rgba(18, 18, 18, 0.6)',
          neon: '#00ff41',
          warning: '#ffbe0b',
          error: '#ff0033',
        }
      },
      backgroundImage: {
        'grid-pattern': "linear-gradient(to right, #1a1a1a 1px, transparent 1px), linear-gradient(to bottom, #1a1a1a 1px, transparent 1px)",
      }
    },
  },
  plugins: [],
}
export default config
