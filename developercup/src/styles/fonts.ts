import localFont from "next/font/local";

// Self-hosted woff2 (cyrillic + latin) so next build never depends on
// fonts.googleapis.com being reachable from the Docker build environment.
export const manrope = localFont({
  src: [
    {
      path: "./fonts/manrope-cyrillic.woff2",
      weight: "400 800",
      style: "normal",
      declarations: [
        {
          prop: "unicode-range",
          value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116",
        },
      ],
    },
    {
      path: "./fonts/manrope-latin.woff2",
      weight: "400 800",
      style: "normal",
      declarations: [
        {
          prop: "unicode-range",
          value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
        },
      ],
    },
  ],
  variable: "--font-manrope",
  display: "swap",
});

export const mono = localFont({
  src: [
    {
      path: "./fonts/jetbrains-mono-cyrillic.woff2",
      weight: "400 500",
      style: "normal",
      declarations: [
        {
          prop: "unicode-range",
          value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116",
        },
      ],
    },
    {
      path: "./fonts/jetbrains-mono-latin.woff2",
      weight: "400 500",
      style: "normal",
      declarations: [
        {
          prop: "unicode-range",
          value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
        },
      ],
    },
  ],
  variable: "--font-mono",
  display: "swap",
});
