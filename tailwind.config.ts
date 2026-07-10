import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        surface: {
          base: "#080a10",
          raised: "#11141d",
          soft: "#171b25",
          line: "#272c38"
        },
        dopamine: {
          pink: "#ff4fd8",
          violet: "#9b5cff",
          lime: "#bef264"
        }
      },
      boxShadow: {
        glow: "0 0 24px rgba(255, 79, 216, 0.14)"
      }
    }
  },
  plugins: []
};

export default config;
