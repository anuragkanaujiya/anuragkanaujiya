/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║  ALL PROFILE IMAGES — customise everything in this ONE file  ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * 1. Drop your image into the `assets/` folder (jpg, png or webp).
 * 2. Put its file name below.
 * 3. Run:  npm run build      (or just push; then ask Claude to rebuild)
 *
 * `focus` decides which part of the picture stays visible when it is cropped
 * to fit its frame:
 *    "xMidYMin"  keep the TOP (faces)      "xMidYMid"  keep the CENTER
 *    "xMidYMax"  keep the BOTTOM           "xMinYMid" / "xMaxYMid"  keep LEFT / RIGHT
 * `fit`:  "slice" = fill the frame (crops)   "meet" = show the whole image (may leave gaps)
 */
export const images = {
  // Top banner — right-hand photo (blends into the background)
  hero:    { file: "anurag-hero.jpg",     focus: "xMidYMin", fit: "slice" },

  // "Hello" section — round photo next to the bio
  about:   { file: "anurag-portrait.jpg", focus: "xMidYMin", fit: "slice" },

  // ID badge photo (the card on the left of the credentials panel)
  idCard:  { file: "anurag-portrait.jpg", focus: "xMidYMin", fit: "slice" },

  // "Got something worth building?" — right side (dark: blue-tinted fade, light: round photo)
  connect: { file: "anurag-portrait.jpg", focus: "xMidYMin", fit: "slice" },

  // Footer — small round photo above your name
  footer:  { file: "anurag-portrait.jpg", focus: "xMidYMin", fit: "slice" },
};

/**
 * Project card screenshots (the browser-window preview on each card).
 * Use one file for both themes:      key: "shots/name.jpg"
 * or a different one per theme:      key: { dark: "shots/a-dark.jpg", light: "shots/a-light.jpg" }
 * Paths are relative to `assets/`. A key that is missing falls back to
 * shots/<key>-dark.jpg / shots/<key>-light.jpg.
 */
export const projects = {
  pankhuri:        "shots/pankhuri.jpg",
  karmaadhar:      "shots/karmaadhar.jpg",
  "chatverce-new": "shots/chatverce-new.jpg",
  acadma:          { dark: "shots/acadma-dark.jpg",      light: "shots/acadma-light.jpg" },
  "ak-atelier":    { dark: "shots/ak-atelier-dark.jpg",  light: "shots/ak-atelier-light.jpg" },
  foodii:          { dark: "shots/foodii-dark.jpg",      light: "shots/foodii-light.jpg" },
  "intellix-ai":   { dark: "shots/intellix-ai-dark.jpg", light: "shots/intellix-ai-light.jpg" },
  "k72-clone":     { dark: "shots/k72-clone-dark.jpg",   light: "shots/k72-clone-light.jpg" },
  siharilabs:      { dark: "shots/siharilabs-dark.jpg",  light: "shots/siharilabs-light.jpg" },
};
