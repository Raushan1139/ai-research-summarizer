/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#090D16',
        card: '#111827',
        border: 'rgba(255, 255, 255, 0.08)',
        primary: '#8B5CF6',
        cyanAccent: '#06B6D4',
      }
    },
  },
  plugins: [],
};
