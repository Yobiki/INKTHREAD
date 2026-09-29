/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        warm: {
          ivory: '#F8F6F2',
          ink: '#111111',
          coral: '#F65743',
        },
        cream: {
          50: '#FDFCF7',
          100: '#FAF7F0',
          200: '#F5EFEB',
          300: '#ECE4DB',
          400: '#E0D6C8',
          500: '#CFC2B0',
        },
        coral: {
          50: '#FFF5F2',
          100: '#FFE6E0',
          200: '#FFCCC2',
          300: '#FFA394',
          400: '#FF745D',
          500: '#FF5A36',
          600: '#E64420',
          700: '#C13214',
          800: '#9E2812',
          900: '#7E2413',
        },
        ink: {
          50: '#F6F6F6',
          100: '#E7E7E7',
          200: '#D1D1D1',
          300: '#B0B0B0',
          400: '#888888',
          500: '#6D6D6D',
          600: '#5D5D5D',
          700: '#4F4F4F',
          800: '#262626',
          900: '#141414',
          950: '#0A0A0A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        serif: ['"Playfair Display"', 'Didot', '"Bodoni MT"', 'Georgia', 'serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(18, 18, 18, 0.06), 0 2px 6px -1px rgba(18, 18, 18, 0.04)',
        'elevated': '0 12px 32px -4px rgba(18, 18, 18, 0.08), 0 4px 12px -2px rgba(18, 18, 18, 0.04)',
      },
    },
  },
  plugins: [],
};

export default config;
