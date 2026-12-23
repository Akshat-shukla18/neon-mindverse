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
        display: ['Bungee', 'system-ui', 'sans-serif'],
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
