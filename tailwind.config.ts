import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-cormorant)", "ui-serif", "Georgia", "serif"],
      },
      colors: {
        background: "var(--color-background)",
        foreground: "var(--color-foreground)",
        card: {
          DEFAULT: "var(--color-card)",
          foreground: "var(--color-card-foreground)",
        },
        popover: {
          DEFAULT: "var(--color-popover)",
          foreground: "var(--color-popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--color-primary)",
          foreground: "var(--color-primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--color-secondary)",
          foreground: "var(--color-secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--color-muted)",
          foreground: "var(--color-muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--color-accent)",
          foreground: "var(--color-accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--color-destructive)",
          foreground: "var(--color-destructive-foreground)",
        },
        border: "var(--color-border)",
        input: "var(--color-input)",
        ring: "var(--color-ring)",
        gold: {
          DEFAULT: "#B8975A",
          light: "#D4B06A",
          dark: "#8A6E3E",
        },
        haven: {
          white: "#FFFFFF",
          "off-white": "#F8F7F4",
          parchment: "#F0EDE6",
          "slate-50": "#F6F7F8",
          "slate-100": "#EDF0F3",
          "slate-200": "#E4E7EB",
          "slate-300": "#CBD2D9",
          "slate-400": "#9AA3AF",
          "slate-500": "#6B7280",
          "slate-600": "#4B5563",
          "slate-700": "#374151",
          "slate-800": "#1E2530",
          "slate-900": "#111827",
          "warm-neutral": "#C4B8A8",
          success: "#3D7A5F",
          error: "#B04040",
        },
        chart: {
          "1": "#B8975A",
          "2": "#3D7A5F",
          "3": "#C4B8A8",
          "4": "#8A6E3E",
          "5": "#4B5563",
        },
      },
      borderRadius: {
        lg: "var(--radius-lg)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        elevated: "var(--shadow-elevated)",
        "hero-card": "var(--shadow-hero-card)",
      },
      maxWidth: {
        "7xl": "80rem",
        "8xl": "90rem",
      },
      letterSpacing: {
        eyebrow: "0.12em",
        display: "-0.02em",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.4s ease-out",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
export default config;
