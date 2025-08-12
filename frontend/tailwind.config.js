/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Open Sans"', 'sans-serif'],
      },
      colors: {
        primaryGreen: '#28a745', // Use one consistent green
        starPurple: '#8e44ad',   // Purple for ratings
      },
      borderRadius: {
        table: '0.5rem', // Custom for table rounding
      },
    },
  },
  plugins: [],
}
