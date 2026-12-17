/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#FAF6EE',
          200: '#F3EBDC',
        },
        navy: {
          50: '#EEF2F7',
          100: '#D5E0EE',
          200: '#B0C4DE',
          300: '#84A3CA',
          600: '#274B7A',
          700: '#1F3D66',
          800: '#1B365D',
          900: '#122540',
        },
        gold: {
          50: '#FBF7EC',
          100: '#F5EBD0',
          200: '#EAD59E',
          300: '#DFC37B',
          400: '#D4B059',
          500: '#C59B38',
          600: '#A67E23',
        },
      },
      fontFamily: {
        sans: ['"Sarabun"', '"Prompt"', 'sans-serif'],
        display: ['"Prompt"', '"Sarabun"', 'sans-serif'],
      },
      fontSize: {
        base: ['18px', { lineHeight: '1.7' }],
      },
    },
  },
  plugins: [],
}
