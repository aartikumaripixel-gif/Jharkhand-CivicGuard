/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: { 50: '#edf5ef', 100: '#d9e9dd', 500: '#287246', 700: '#185638', 900: '#123d2b' },
        civicGold: '#c9a55c',
        paper: '#f7f8f5',
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
