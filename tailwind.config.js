/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        enj: {
          coral: '#F4574D',
          'coral-hover': '#E6483E',
          dark: '#23253A',
          sidebar: '#1B1D30',
          bg: '#FAF1E8',
          card: '#F3E9DC',
        },
      },
      fontFamily: {
        nunito: ['Nunito', 'sans-serif'],
      },
      borderRadius: {
        'enj': '12px',
        'enj-lg': '14px',
        'enj-xl': '18px',
        'enj-2xl': '20px',
      },
      boxShadow: {
        'enj-card': '0 2px 12px rgba(35,37,58,.06)',
        'enj-btn': '0 6px 16px rgba(244,87,77,.28)',
        'enj-modal': '0 28px 70px rgba(21,22,34,.34)',
        'enj-dropdown': '0 16px 40px rgba(21,22,34,.18)',
      },
    },
  },
  plugins: [],
};
