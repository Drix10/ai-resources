/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: token('paper'),
        sunk: token('sunk'),
        ink: token('ink'),
        body: token('body'),
        faint: token('faint'),
        accent: token('accent'),
        ice: token('ice'),
        cobalt: token('cobalt'),
        amber: token('amber'),
      },
      borderColor: { DEFAULT: 'var(--hair)', edge: 'var(--edge)' },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
