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
          400: '#f4b942',
          500: '#e8a325',
          600: '#c4881c',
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