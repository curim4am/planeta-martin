/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#060914', deep: '#0B1024', hull: '#121a36', line: 'rgba(160,180,255,0.14)',
        ice: '#EAF0FF', mist: '#9AA6C8',
        aurora: '#3FF0C9', solar: '#FF8A3D', nova: '#FFD166',
        w: { galaxia: '#9B8CFF', atelier: '#FF6F91', dielna: '#FFC53D', karty: '#3FE0B5', veza: '#5AA9FF', expedicie: '#FF8A4C' },
      },
      fontFamily: {
        display: ['Unbounded', 'system-ui', 'sans-serif'],
        sans: ['Lexend', 'system-ui', 'sans-serif'],
      },
      boxShadow: { glow: '0 0 40px -8px var(--tw-shadow-color)' },
    },
  },
  plugins: [],
};
