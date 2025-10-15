/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1rem',
        md: '2rem',
        lg: '2rem',
        xl: '2.5rem',
        '2xl': '3rem',
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef6ff',
          100: '#d9ebff',
          200: '#b3d6ff',
          300: '#85bfff',
          400: '#579fff',
          500: '#2f7dff',
          600: '#1f5fe6',
          700: '#1849b3',
          800: '#153f91',
          900: '#122f6b',
        },
      },
      boxShadow: {
        soft: '0 10px 25px -10px rgba(2, 6, 23, 0.1)',
      },
    },
  },
  plugins: [],
};
