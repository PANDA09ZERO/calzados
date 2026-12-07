/** @type {import('tailwindcss').Config} */
// Paleta: papel cálido, tinta carbón y cuero apagado. Sin acentos saturados.
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        shoe: {
          white: '#ffffff',
          '50': '#FBFAF8',
          '100': '#F4F1EC',
          '200': '#E6E0D7',
          '300': '#D3CBBF',
          '400': '#A39A8E',
          '500': '#7A726A',
          '600': '#5C554E',
          '700': '#46413B',
          '800': '#2F2C28',
          '900': '#1F1D1A',
          dark: '#2B2A28',      // tinta: fondos oscuros y texto principal
          brown: '#6F5646',     // cuero: botones principales
          tan: '#A9856A',       // cuero claro: acentos y enlaces
          cream: '#EFE9E1',     // arena: superficies suaves
          gold: '#D8C3A5',      // arena clara: resaltados sobre oscuro
          muted: '#7A726A'
        }
      },
      fontFamily: {
        sans: ['Figtree', 'system-ui', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif']
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgba(43, 42, 40, 0.05)',
        lift: '0 16px 32px -12px rgba(43, 42, 40, 0.18)',
        glow: '0 0 0 4px rgba(169, 133, 106, 0.18)'
      },
      backgroundImage: {
        'hero-mesh': 'radial-gradient(circle at 12% 18%, rgba(169,133,106,0.22), transparent 55%)',
        'cream-soft': 'linear-gradient(180deg, #F4F1EC 0%, #FBFAF8 100%)'
      }
    },
  },
  plugins: [],
}
