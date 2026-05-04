/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Syne', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        ink: { DEFAULT: '#0f0f12', 50: '#f5f5f7', 100: '#e8e8ec', 200: '#c8c8d4', 300: '#9898a8', 400: '#636378', 500: '#3a3a50', 600: '#252535', 700: '#1a1a28', 800: '#141420', 900: '#0f0f12' },
        volt: { DEFAULT: '#c8ff3e', 50: '#f8ffe8', 100: '#efffbb', 200: '#ddff85', 300: '#c8ff3e', 400: '#afe017', 500: '#89b30e', 600: '#678a0b', 700: '#4d6808', 800: '#3d520a', 900: '#33450e' },
        azure: { DEFAULT: '#3d7fff', 50: '#eff5ff', 100: '#dbe8ff', 200: '#bfd5ff', 300: '#93b8ff', 400: '#6090ff', 500: '#3d7fff', 600: '#2460f5', 700: '#1c4de1', 800: '#1d3fb6', 900: '#1e3a8f' },
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease forwards',
        'slide-up': 'slideUp 0.4s ease forwards',
        'pulse-slow': 'pulse 3s infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      }
    },
  },
  plugins: [],
}