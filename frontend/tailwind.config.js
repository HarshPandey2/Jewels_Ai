/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          300: '#F5D98B',
          400: '#E8C44A',
          500: '#D4AF37',
          600: '#B8941F',
          700: '#9A7A10',
        },
        obsidian: '#0b0b0b',
        charcoal: '#141414',
        graphite: '#1a1a1a',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        body: ['Jost', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
