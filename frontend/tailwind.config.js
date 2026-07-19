/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        green: {
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0e7490',
        },
        dark: {
          100: '#232323',
          200: '#161616',
          300: '#0a0a0a',
          400: '#000000',
        },
      },
    },
  },
  plugins: [],
};