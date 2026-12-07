/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        green: {
          50:  "#E6F2EC",
          100: "#C2E0D0",
          400: "#1F8B54",
          600: "#0B6B3A",
          800: "#064E2B",
          900: "#043D21",
        },
        gold: {
          50:  "#FBF3D5",
          100: "#F4E4A8",
          400: "#E4C25C",
          500: "#D4AF37",
          600: "#B8932B",
        },
        cream: "#FBF7EC",
        charcoal: "#1A2B22",
      },
      fontFamily: {
        ml: ["'Noto Sans Malayalam'", "sans-serif"],
        display: ["'Amiri'", "serif"],
      },
      boxShadow: {
        card: "0 4px 20px -4px rgba(11, 107, 58, 0.15)",
        gold: "0 4px 16px -2px rgba(212, 175, 55, 0.35)",
      },
    },
  },
  plugins: [],
};
