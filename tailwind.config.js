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
        },
        paper: {
          cream: '#FAF7F0',
          warm: '#F2ECE1',
          card: '#FFFFFF',
          sand: '#E8DFCF',
        },
        ink: {
          DEFAULT: '#141413',
          muted: '#57534E',
          soft: '#78716C',
        },
        arcade: {
          cobalt: '#2548FF',
          coral: '#FF5D3A',
          mint: '#0E9F6E',
          marigold: '#F5A623',
          plum: '#6D28D9',
          blush: '#FFE7DE',
          sky: '#E6ECFF',
          sage: '#DCFCE7',
          butter: '#FEF3C7',
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        instrument: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        inter: ['Inter', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'luxury-gradient': 'radial-gradient(ellipse at 50% 0%, rgba(212, 191, 156, 0.12) 0%, rgba(6, 6, 7, 0) 70%)',
        'gold-shimmer': 'linear-gradient(135deg, #f0e9dc 0%, #c5a97b 50%, #f0e9dc 100%)',
      }
    },
  },
  plugins: [],
}
