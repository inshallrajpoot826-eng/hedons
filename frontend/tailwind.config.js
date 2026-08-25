/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14120F',      // near-black warm charcoal — primary text/background
        line: '#2B2822',     // hairline borders on dark
        ivory: '#F2ECE1',    // primary light background
        paper: '#FAF8F3',    // card surface, slightly lighter than ivory
        stone: '#A69C8D',    // warm neutral, muted text/secondary
        rust: '#8A5A34',     // earthy leather accent
        rustLight: '#B07A4F',
        sale: '#7A2E2E',     // muted brick red for sale/discount tags only
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        widest2: '0.22em',
      },
    },
  },
  plugins: [],
};
