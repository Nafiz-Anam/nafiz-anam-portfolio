/**
 * Faded text (text-foreground/35 and the like) was tuned on navy. The same alpha is far
 * fainter on cream, so a light theme can raise it with --fade-scale, --fade-floor and
 * --fade-slope. Unset, the alpha is used as written.
 */
const fadedText = (token) =>
  `hsl(var(${token}) / min(calc(<alpha-value> * var(--fade-scale, 1)), calc(var(--fade-floor, 0) + <alpha-value> * var(--fade-slope, 1))))`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  theme: {
    extend: {
      textColor: {
        foreground: fadedText("--foreground"),
        panel: { foreground: fadedText("--panel-foreground") },
        // Text needs a darker coral than fills do on light backgrounds.
        accent: { DEFAULT: fadedText("--accent-text") },
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        surface: "hsl(var(--surface))",
        muted: "hsl(var(--muted))",
        border: "hsl(var(--border))",
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          soft: "hsl(var(--accent-soft))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        panel: {
          DEFAULT: "hsl(var(--panel))",
          foreground: "hsl(var(--panel-foreground))",
          muted: "hsl(var(--panel-muted))",
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
};
