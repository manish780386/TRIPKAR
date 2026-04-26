/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans:    ["'DM Sans'", "sans-serif"],
        display: ["'Syne'", "sans-serif"],
      },
      colors: {
        brand: {
          bg:      "#0a0f0d",
          surface: "#111a15",
          card:    "#131d17",
          raised:  "#162019",
          border:  "#1e2e24",
          muted:   "#7a9985",
          accent:  "#3dffa0",
          warn:    "#ff6b35",
          yellow:  "#ffd166",
        },
      },
      keyframes: {
        fadeUp:   { from: { opacity: "0", transform: "translateY(20px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        fadeIn:   { from: { opacity: "0" }, to: { opacity: "1" } },
        slideIn:  { from: { opacity: "0", transform: "translateX(-16px)" }, to: { opacity: "1", transform: "translateX(0)" } },
        pulse2:   { "0%,100%": { opacity: "1", transform: "scale(1)" }, "50%": { opacity: "0.4", transform: "scale(1.5)" } },
        bounce2:  { "0%,60%,100%": { transform: "translateY(0)" }, "30%": { transform: "translateY(-6px)" } },
        shimmer:  { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        float:    { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-12px)" } },
      },
      animation: {
        fadeUp:  "fadeUp 0.55s ease both",
        fadeIn:  "fadeIn 0.4s ease both",
        slideIn: "slideIn 0.4s ease both",
        pulse2:  "pulse2 2s infinite",
        bounce2: "bounce2 1.2s infinite",
        shimmer: "shimmer 2s infinite linear",
        float:   "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};