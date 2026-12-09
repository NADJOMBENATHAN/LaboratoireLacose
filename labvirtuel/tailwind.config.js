import colors from 'tailwindcss/colors';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dbe7ff',
          200: '#bcd3ff',
          300: '#8db4ff',
          400: '#5a8bf5',
          500: '#3768e0',
          600: '#274cc0',
          700: '#1f3c9c',
          800: '#1c347e',
          900: '#14245a',
          950: '#0c1638',
        },
        accent: colors.teal,
      },
      fontFamily: {
        display: ['Newsreader', 'Georgia', 'serif'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
