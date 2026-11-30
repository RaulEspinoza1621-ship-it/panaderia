/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        beige: {
          50: '#FBF7F0',
          100: '#F5EEE0',
          200: '#EBDDC3',
          300: '#DFC9A0',
          400: '#D0B27C',
          500: '#C29A5C',
          600: '#A67E45',
          700: '#846237',
          800: '#6B4F2E',
          900: '#573F27',
        },
        cafe: {
          50: '#F7F4F1',
          100: '#EDE4DA',
          200: '#D8C5B0',
          300: '#BFA07C',
          400: '#9F7A55',
          500: '#7E5A3B',
          600: '#634727',
          700: '#4D361E',
          800: '#3A2A18',
          900: '#2A1E12',
        },
        crema: {
          50: '#FFFCF7',
          100: '#FFF9EF',
          200: '#FDF3E0',
        },
        acento: {
          400: '#C8862E',
          500: '#B2741F',
          600: '#945E16',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        suave: '0 4px 20px -8px rgba(107, 79, 46, 0.15)',
        media: '0 8px 30px -12px rgba(107, 79, 46, 0.25)',
        fuerte: '0 12px 40px -10px rgba(107, 79, 46, 0.35)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(100%)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
        'scale-in': 'scale-in 0.2s ease-out',
      },
    },
  },
  plugins: [],
};
