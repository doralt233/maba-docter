/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Source Han Serif SC"', '"Songti SC"', '"STSong"', '"SimSun"', 'serif'],
        sans: ['"Noto Sans SC"', '-apple-system', 'BlinkMacSystemFont', '"PingFang SC"', 'sans-serif'],
      },
      colors: {
        xuan: '#FAF7F0',
        ink: '#2C2A29',
        cinnabar: '#B83B2A',
        celadon: '#3A5F5F',
      },
    },
  },
  plugins: [],
};
