/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef3ff',
          100: '#dbe5ff',
          200: '#bdd0ff',
          300: '#93b0ff',
          400: '#6485fb',
          500: '#3f5bf2',
          600: '#2a3ce6',
          700: '#222ec9',
          800: '#1e2a9b',
          900: '#1b2a6b',
          950: '#111a42',
        },
        accent: {
          50: '#fff9e6',
          100: '#fff0bf',
          200: '#ffe082',
          300: '#ffcb3d',
          400: '#ffb703',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
        },
        ink: '#0f172a',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px -8px rgba(17, 26, 66, 0.18)',
        card: '0 18px 45px -22px rgba(17, 26, 66, 0.35)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        ticker: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      },
      animation: {
        fadeUp: 'fadeUp .6s ease both',
        fadeIn: 'fadeIn .4s ease both',
        ticker: 'ticker 32s linear infinite',
        float: 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
