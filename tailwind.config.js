/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#060607',
          900: '#0a0a0c',
          850: '#111115',
          800: '#17171d',
          700: '#23232b',
        },
        champagne: {
          100: '#f9f6f0',
          200: '#f0e9dc',
          300: '#e3d5be',
          400: '#d4bf9c',
          500: '#c5a97b',
        },
        alabaster: '#f6f4ee',
        editorial: {
          muted: '#8e8d98',
          subtle: '#4a4955',
          border: '#272633',
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'luxury-gradient': 'radial-gradient(ellipse at 50% 0%, rgba(212, 191, 156, 0.12) 0%, rgba(6, 6, 7, 0) 70%)',
        'gold-shimmer': 'linear-gradient(135deg, #f0e9dc 0%, #c5a97b 50%, #f0e9dc 100%)',
      }
    },
  },
  plugins: [],
}
