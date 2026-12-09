import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B0914",
        panel: "#151120",
        elevated: "#211832",
        violet: "#8B5CF6",
        lavender: "#A78BFA",
        muted: "#A99FBB"
      },
      boxShadow: {
        glow: "0 0 50px rgba(139,92,246,.16)"
      }
    }
  },
  plugins: []
};
export default config;
