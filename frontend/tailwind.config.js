/** @type {import('tailwindcss').Config} */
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
          '50': '#f8fafc',
          '100': '#f1f5f9',
          '200': '#e2e8f0',
          '300': '#cbd5e1',
          '400': '#94a3b8',
          '500': '#64748b',
          '600': '#475569',
          '700': '#334155',
          '800': '#1e293b',
          '900': '#0f172a',
          dark: '#0b1220',
          brown: '#4338ca',
          tan: '#6366f1',
          cream: '#eef2ff',
          gold: '#f59e0b',
          muted: '#64748b'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['"Space Grotesk"', 'sans-serif']
      },
      boxShadow: {
        soft: '0 1px 3px 0 rgba(11, 18, 32, 0.06), 0 1px 2px -1px rgba(11, 18, 32, 0.06)',
        lift: '0 24px 48px -16px rgba(11, 18, 32, 0.28)',
        glow: '0 0 0 4px rgba(99, 102, 241, 0.16)'
      },
      backgroundImage: {
        'hero-mesh': 'radial-gradient(circle at 20% 20%, rgba(99,102,241,0.35), transparent 52%), radial-gradient(circle at 85% 10%, rgba(245,158,11,0.18), transparent 42%), radial-gradient(circle at 70% 90%, rgba(67,56,202,0.45), transparent 55%)',
        'cream-soft': 'linear-gradient(180deg, #eef2ff 0%, #f8fafc 100%)'
      }
    },
  },
  plugins: [],
}