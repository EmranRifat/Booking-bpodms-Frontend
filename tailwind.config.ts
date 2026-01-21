import type { Config } from "tailwindcss";
import { heroui } from "@heroui/react";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    colors: {
      current: "currentColor",
      transparent: "transparent",
      white: "#FFFFFF",
      black: "#000000",
      postEnvelopeOne: "#fae1ca",
      postLightest: "#F4F4F5",
      postLighter: "rgb(244, 244, 245)",
      postLight: "#e4e4e7",
      postBorder: "rgba(17, 17, 17, 0.15)",
      postBorderDark: "rgba(255, 255, 255, 0.15)",
      postBorderOpaque: "rgb(228, 228, 231, .6)",
      postDark: "#71717A",
      postDarker: "#232326",
      postDarkest: "#18181B",
      postDarkShadeOne: "#505054",
      postDarkShadeTwo: "#353538",
      postRed: "#C41C22",
      postGreenLighter: "#D1F4E0",
      postGreenLightest: "rgb(23, 201, 100, .25)",
      postGreen: "#006A4E",
      postGreenLight: "#18C964",
      postGreenDark: "#00442D",
      postRedDark: "#B00F0A",
      postRedLight: "#D5170F",
      pdfLight: "rgb(238, 238, 238)",
      pdfLightHover: "rgba(0, 0, 0, 0.1)",
      pdfDark: "#091139",
      postDarkCard: "rgba(0, 0, 0, 0.7)",
      pdfDarker: "#090e34",
      pdfDarkHover: "#090e34",
      dgenYellow: "#f8ff00",
      dgenLight: "rgb(238, 238, 238)",
      dgenLightHover: "rgba(0, 0, 0, 0.1)",
      dgenDark: "#091139",
      dgenDarkBorder: "rgba(236, 237, 238, .2)",
      dgenDarker: "#090e34",
      dgenDarkest: "#060a23",
      dgenDarkHover: "#090e34",
      dgenBlueLight: "#22d3ee",
    },
    /* Add these styles to your global styles or Tailwind CSS configuration file */

    screens: {
      ss: "300px",
      // => @media (min-width: 400px) { ... }

      xxs: "380px",
      // => @media (min-width: 400px) { ... }

      xs: "450px",
      // => @media (min-width: 450px) { ... }

      sm: "575px",
      // => @media (min-width: 576px) { ... }

      md: "768px",
      // => @media (min-width: 768px) { ... }

      lg: "992px",
      // => @media (min-width: 992px) { ... }

      xl: "1200px",
      // => @media (min-width: 1200px) { ... }

      "2xl": "1400px",
      // => @media (min-width: 1400px) { ... }
    },
    extend: {

    },
  },
  plugins: [heroui({
    defaultTheme: "light",
  })],
};
export default config;
