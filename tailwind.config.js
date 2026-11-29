/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        espresso: "#17110E",
        chocolate: "#241912",
        gold: "#C5A059",
        champagne: "#E8C995",
        cream: "#F7F3EE",
      },
      fontFamily: {
        serif: ["var(--font-serif)"],
        sans: ["var(--font-sans)"],
      },
    },
  },
  plugins: [],
};
