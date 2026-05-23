/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f4f6fe',
          100: '#e9edfd',
          200: '#d7dbfb',
          300: '#b9befa',
          400: '#9499f5',
          500: '#6b72f1', // Sleek violet blue
          600: '#4f55e8',
          700: '#3d42d3',
          800: '#3236ab',
          900: '#2d308a',
        },
        dark: {
          50: '#f9fafb',
          100: '#f3f4f6',
          250: '#e5e7eb',
          400: '#9ca3af',
          600: '#4b5563',
          800: '#1f2937',
          900: '#111827',
          950: '#030712', // Pure luxury dark backdrop
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'glass-hover': '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
        'premium': '0 20px 40px -15px rgba(0,0,0,0.05)',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
