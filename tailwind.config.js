/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#061124',
          900: '#0B1F3A',
          800: '#102A43',
          700: '#1B3A5C',
        },
        electric: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#1D6BFF',
          600: '#0055FF',
          700: '#0044CC',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(11, 31, 58, 0.06), 0 2px 6px -1px rgba(11, 31, 58, 0.04)',
        glow: '0 8px 30px rgba(0, 85, 255, 0.22)',
      },
    },
  },
  plugins: [],
};
