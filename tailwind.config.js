/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        }
      },
      animation: {
        'heartbeat': 'heartbeat 1s ease-in-out infinite',
      },
      keyframes: {
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)', filter: 'drop-shadow(0 0 10px rgba(56, 189, 248, 0.2))' },
          '15%': { transform: 'scale(1.04)', filter: 'drop-shadow(0 0 40px rgba(56, 189, 248, 0.8))' },
          '30%': { transform: 'scale(1)', filter: 'drop-shadow(0 0 15px rgba(56, 189, 248, 0.4))' },
          '45%': { transform: 'scale(1.04)', filter: 'drop-shadow(0 0 40px rgba(56, 189, 248, 0.8))' },
          '60%': { transform: 'scale(1)', filter: 'drop-shadow(0 0 10px rgba(56, 189, 248, 0.2))' },
        }
      }
    },
  },
  plugins: [],
}