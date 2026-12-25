/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class',
    content: [
      "./src/**/*.{js,jsx,ts,tsx}",
    ],
    theme: {
      extend: {
        fontFamily: {
          'poppins': ['Poppins', 'sans-serif'],
        },
        // gray-500 and slate-500 a touch darker (3 % and 5 %) than Tailwind's:
        // the default ones give 4.3-4.4:1 on the app's gray-100 background,
        // just under WCAG's 4.5:1 for text. Same look, readable.
        colors: {
          gray: { 500: '#686f7c' },
          slate: { 500: '#5f6e84' },
        },
      },
    },
    plugins: [],
  }