/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0a0e27',
          card: '#141b2d',
          border: '#1f2937',
          hover: '#1e293b',
        },
      },
    },
  },
  plugins: [],
}
