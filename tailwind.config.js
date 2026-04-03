/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        koffie: {
          bruin: '#6B4423',
          latte: '#D4A574',
          cream: '#FAF8F5',
          donker: '#3D2410',
          licht: '#F0E8DC',
        }
      }
    },
  },
  plugins: [],
}
