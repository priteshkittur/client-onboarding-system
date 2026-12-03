import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#f7f8fa",
        foreground: "#17211d",
        primary: {
          DEFAULT: "#246b52",
          foreground: "#ffffff",
        },
        muted: {
          DEFAULT: "#f1f3f2",
          foreground: "#68746e",
        },
        border: "#e7ebe8",
      },
      boxShadow: {
        soft: "0 2px 12px rgba(29, 45, 37, 0.045)",
      },
    },
  },
  plugins: [],
};
export default config;
