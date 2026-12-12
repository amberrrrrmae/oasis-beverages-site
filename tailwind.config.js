/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        palm: '#2F5D3A',
        fern: '#6B8F4E',
        jungle: '#1F3D2B',
        cream: '#FAF6EE',
        'warm-white': '#FFFFFF',
        sand: '#E8DCC4',
        rattan: '#B08B5B',
        terracotta: '#C8553D',
        'coral-clay': '#E08A6B',
        'oasis-sky': '#BFD9DE',
        'text-dark': '#2B2B26',
        'text-muted': '#6F6B60',
        border: '#E6DDCB',
        danger: '#B3382A',
        warning: '#D9902F',
        success: '#3E7D4A',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '20px',
        input: '12px',
      },
      boxShadow: {
        oasis: '0 8px 24px rgba(47, 93, 58, 0.10)',
        'oasis-lg': '0 16px 40px rgba(31, 61, 43, 0.14)',
      },
    },
  },
  plugins: [],
};
