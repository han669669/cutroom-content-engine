// The one source for the Cutroom brand. The header, footer, browser icon, chat card and /brand page all read it.
// Two pictures in imageData.ts are drawn from it by hand: share-cut.jpg (link preview) and light-river.jpg (its background). Make them again after a change here.

export const NAME = "Cutroom";
export const SLOGAN = "Your written content that made the cut.";

export const INK = "#141414";
export const PAPER = "#fafafa";
/** The green cut piece. */
export const CUT = { onLight: "#3c9a22", onDark: "#7fd64a" };
/** Light River, the gradient behind the link preview. */
export const RIVER = ["#e5f1f9", "#9ac44b", "#5fa1cf", "#5e8647", "#193924"];

const LETTER = "M47.87 11.41A26 26 0 1 0 29.11 57.84L35.07 43.08A11.5 11.5 0 1 1 41.91 26.16Z";
const PIECE = "M52.49 15.99A26 26 0 0 1 35.62 57.75Z";
// The icon has a wider cut, so that it stays clear at 16 pixels.
const ICON_PIECE = "M53.19 16.93A26 26 0 0 1 36.77 57.56Z";
/** NAME in Inter SemiBold, as outlines. A new name needs new outlines. */
export const WORDMARK = { text: "Cutroom", path: "M94.78 50.3C103.2 50.3 108.85 44.78 109.83 37.96H103.37C102.56 42.17 99.11 44.58 94.85 44.58C89.06 44.58 84.88 40.21 84.88 32.02C84.88 23.94 89.04 19.42 94.88 19.42C99.14 19.42 102.58 21.83 103.37 26.04H109.81C108.68 18.24 102.61 13.7 94.78 13.7C85.47 13.7 78.46 20.49 78.46 32.02C78.46 43.51 85.4 50.3 94.78 50.3ZM123.59 50.16C127.47 50.16 130.26 48.29 131.87 44.47L131.92 49.82H137.83V23.08H131.58V38.75C131.58 42.62 129.19 44.87 125.89 44.87C122.63 44.87 120.65 42.72 120.65 39.13V23.08H114.43V40.09C114.43 46.52 118.09 50.16 123.59 50.16ZM155.82 23.08H150.65V16.71H144.43V23.08H140.63V27.96H144.43V42.81C144.43 47.55 147.28 50.18 152.4 50.18C153.71 50.18 155.2 50.02 156.56 49.61L155.58 44.8C154.98 44.94 153.88 45.11 153.31 45.11C151.42 45.11 150.65 44.23 150.65 42.29V27.96H155.82ZM159.77 49.82H165.99V34.08C165.99 30.68 168.55 28.29 172.02 28.29C173.12 28.29 174.43 28.46 174.96 28.6V22.88C174.36 22.79 173.38 22.72 172.69 22.72C169.62 22.72 167.04 24.46 166.08 27.55H165.8V23.08H159.77ZM189.84 50.38C197.64 50.38 202.64 44.82 202.64 36.59C202.64 28.27 197.64 22.74 189.84 22.74C182.04 22.74 177.07 28.27 177.07 36.59C177.07 44.82 182.04 50.38 189.84 50.38ZM189.84 45.33C185.51 45.33 183.41 41.45 183.41 36.57C183.41 31.64 185.51 27.79 189.84 27.79C194.2 27.79 196.33 31.64 196.33 36.57C196.33 41.45 194.2 45.33 189.84 45.33ZM218.7 50.38C226.5 50.38 231.5 44.82 231.5 36.59C231.5 28.27 226.5 22.74 218.7 22.74C210.9 22.74 205.92 28.27 205.92 36.59C205.92 44.82 210.9 50.38 218.7 50.38ZM218.7 45.33C214.37 45.33 212.26 41.45 212.26 36.57C212.26 31.64 214.37 27.79 218.7 27.79C223.05 27.79 225.18 31.64 225.18 36.57C225.18 41.45 223.05 45.33 218.7 45.33ZM235.95 49.82H242.17V33.44C242.17 29.87 244.42 27.96 247.15 27.96C249.78 27.96 251.67 29.73 251.67 32.45V49.82H257.75V33.03C257.75 30.04 259.59 27.96 262.6 27.96C265.16 27.96 267.22 29.44 267.22 32.74V49.82H273.47V31.78C273.47 25.85 269.78 22.65 264.97 22.65C261.22 22.65 257.87 24.61 256.43 28.46C255.28 24.65 253.01 22.65 249.56 22.65C246.38 22.65 243.37 24.37 241.98 28.17L241.79 23.08H235.95Z" };

/**
 * The one rule for words in a button, on the pages and on the chat card. It cuts the empty space that a font keeps
 * above its capitals and below its baseline, so that a flex container centres the letters and not the line box.
 */
export const BUTTON_TEXT = ".btn-text { display: block; line-height: 1.25; text-align: center; text-box: trim-both cap alphabetic; }";

/** The logo, "the cut C". The letter takes the text colour, and the cut piece takes --cut. */
export const BRAND_MARK = `<svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="${LETTER}"/><path fill="var(--cut)" d="${PIECE}"/></svg>`;

const svg = (width: number, height: number, viewBox: string, body: string) =>
  `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='${viewBox}'>${body}</svg>`;
const mark = (letter: string, piece: string) => `<path fill='${letter}' d='${LETTER}'/><path fill='${piece}' d='${PIECE}'/>`;
const markFile = (letter: string, piece: string) => svg(1024, 1024, "0 0 64 64", mark(letter, piece));
const logoFile = (letter: string, piece: string) => svg(1632, 336, "4 4 272 56", `${mark(letter, piece)}<path fill='${letter}' d='${WORDMARK.path}'/>`);
const ICON = `<rect width='64' height='64' rx='15' fill='${INK}'/><g transform='translate(32 32) scale(.78) translate(-32 -32)'><path fill='${PAPER}' d='${LETTER}'/><path fill='${CUT.onDark}' d='${ICON_PIECE}'/></g>`;

/** Served at /brand/<name>. */
export const BRAND_FILES: Record<string, string> = {
  "logo-on-light.svg": logoFile(INK, CUT.onLight),
  "logo-on-dark.svg": logoFile(PAPER, CUT.onDark),
  "mark-on-light.svg": markFile(INK, CUT.onLight),
  "mark-on-dark.svg": markFile(PAPER, CUT.onDark),
  "mark-one-colour.svg": markFile(INK, INK),
  "app-icon.svg": svg(1024, 1024, "0 0 64 64", ICON),
};

const iconUrl = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>${ICON}</svg>`.replace(/[<>#]/g, encodeURIComponent);
export const FAVICON_LINK = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${iconUrl}" />`;
