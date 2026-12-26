export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#090414',
        volt: '#9D00FF',
        pink: '#FF2E93',
        cyan: '#00F5FF',
        lime: '#CCFF00',
      },
      fontFamily: {
        display: ['"Comic Sans MS"', '"Comic Neue"', '"Chalkboard SE"', 'cursive'],
        sans: ['"Comic Sans MS"', '"Comic Neue"', '"Chalkboard SE"', 'cursive'],
      },
    },
  },
  plugins: [],
};
