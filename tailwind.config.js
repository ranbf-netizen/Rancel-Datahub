/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Neutral, slightly warm-cool greys. One accent blue. See globals.css.
        ink: "#15171C",     // primary text + the dark hero/section background
        paper: "#FFFFFF",   // page background
        primary: "#1F5BD8", // brand blue: primary buttons, links, selected states
        mist: "#F4F5F7",    // quiet section / inset background
        slate: "#5B616E",   // secondary text (AA on white and on mist)
        border: "#E3E5E9",  // hairlines

        // Real network brand colors, used deliberately (network dots, tabs, accents)
        mtn: "#FFCC08",
        telecel: "#E4032E",
        airteltigo: "#0033A0",

        // Ghana flag accent - used sparingly (footer only)
        // Status colours: only for state (errors, success, warnings)
        danger: "#C2261B",
        success: "#0F7B45",
        warning: "#B45309",

        ghRed: "#CE1126",
        ghGold: "#FCD116",
        ghGreen: "#006B3F",
      },
      maxWidth: { page: "72rem" },
      fontFamily: {
        body: ["var(--font-inter)", "Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
