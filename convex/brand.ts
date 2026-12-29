// The one source for the Dodo brand. The header, footer, browser icon, chat card and /brand page all read it.
// Two pictures in imageData.ts follow it: share-dodo.jpg (link preview) and light-river.jpg (its background). After a change here, draw the preview again with scripts/share-picture.ts.

export const NAME = "Dodo";
/** Use this where a person meets the name without the logo, because other products are also named Dodo. */
export const FULL_NAME = "Dodo by a11 Studio";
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
/** NAME in Inter SemiBold, as outlines. A new name needs new outlines: scripts/outline-name.py. */
export const WORDMARK = { text: "Dodo", path: "M91.65 49.82C102.51 49.82 108.9 43.1 108.9 31.95C108.9 20.87 102.51 14.18 91.89 14.18H79.59V49.82ZM85.98 44.3V19.7H91.5C98.8 19.7 102.61 23.79 102.61 31.95C102.61 40.18 98.8 44.3 91.34 44.3ZM125.31 50.38C133.11 50.38 138.11 44.82 138.11 36.59C138.11 28.27 133.11 22.74 125.31 22.74C117.51 22.74 112.54 28.27 112.54 36.59C112.54 44.82 117.51 50.38 125.31 50.38ZM125.31 45.33C120.98 45.33 118.88 41.45 118.88 36.57C118.88 31.64 120.98 27.79 125.31 27.79C129.67 27.79 131.8 31.64 131.8 36.57C131.8 41.45 129.67 45.33 125.31 45.33ZM152.42 50.3C157.04 50.3 159.1 47.53 160.08 45.59H160.46V49.82H166.56V14.18H160.34V27.5H160.08C159.12 25.61 157.16 22.74 152.4 22.74C146.22 22.74 141.39 27.6 141.39 36.5C141.39 45.28 146.08 50.3 152.42 50.3ZM154.12 45.18C149.96 45.18 147.76 41.5 147.76 36.47C147.76 31.5 149.91 27.86 154.12 27.86C158.21 27.86 160.46 31.26 160.46 36.47C160.46 41.69 158.16 45.18 154.12 45.18ZM183.76 50.38C191.56 50.38 196.56 44.82 196.56 36.59C196.56 28.27 191.56 22.74 183.76 22.74C175.96 22.74 170.99 28.27 170.99 36.59C170.99 44.82 175.96 50.38 183.76 50.38ZM183.76 45.33C179.43 45.33 177.33 41.45 177.33 36.57C177.33 31.64 179.43 27.79 183.76 27.79C188.12 27.79 190.25 31.64 190.25 36.57C190.25 41.45 188.12 45.33 183.76 45.33Z" };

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
const logoFile = (letter: string, piece: string) => svg(1194, 336, "4 4 199 56", `${mark(letter, piece)}<path fill='${letter}' d='${WORDMARK.path}'/>`);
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

/** Dodo the writer, the mascot that Han chose on 28 December 2026. It is a picture for pages, never the logo or the icon. */
export const MASCOT = `<svg class="mascot" viewBox="-4 -2 148 154" aria-hidden="true"><g fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M52 24C74 22 88 38 88 56 88 66 92 72 98 80 112 100 104 136 64 136 26 136 10 112 20 86 26 70 24 62 24 52 24 36 34 25 52 24Z"/><path d="M44 27C36 22 33 14 37 7 42 12 47 13 50 18 53 12 58 9 64 10 61 16 60 21 58 27Z"/><path d="M80 40C100 34 122 44 121 64 120 74 113 80 105 78 108 71 103 68 95 69 84 70 74 66 73 56 72 49 74 42 80 40Z"/><path d="M20 92C8 92 2 82 6 73 11 79 17 78 24 80Z"/><path d="M82 126L124 84" stroke-width="20"/></g><path d="M48 132v10M39 146q2-6 9-6t9 6" fill="none" stroke="#3c9a22" stroke-width="5.5" stroke-linecap="round"/><path d="M76 132v10M67 146q2-6 9-6t9 6" fill="none" stroke="#3c9a22" stroke-width="5.5" stroke-linecap="round"/><path fill="#141414" d="M20 92C8 92 2 82 6 73 11 79 17 78 24 80Z"/><path fill="#141414" d="M44 27C36 22 33 14 37 7 42 12 47 13 50 18 53 12 58 9 64 10 61 16 60 21 58 27Z"/><path fill="#141414" d="M52 24C74 22 88 38 88 56 88 66 92 72 98 80 112 100 104 136 64 136 26 136 10 112 20 86 26 70 24 62 24 52 24 36 34 25 52 24Z"/><path fill="#3c9a22" d="M80 40C100 34 122 44 121 64 120 74 113 80 105 78 108 71 103 68 95 69 84 70 74 66 73 56 72 49 74 42 80 40Z"/><path fill="none" stroke="#2c7418" stroke-width="2.6" stroke-linecap="round" d="M80 58Q92 63 106 60"/><circle cx="60" cy="50" r="13" fill="#fff"/><circle cx="62.5" cy="50.5" r="8.06" fill="#141414"/><circle cx="65.36" cy="47.14" r="2.86" fill="#fff"/><g transform="translate(76 128) rotate(-45)"><path fill="#7fd64a" d="M12-7H56V7H12Z"/><path fill="#3c9a22" d="M12-2.300H56V2.300H12Z"/><path fill="#f3dfb8" d="M12-7L-1 0 12 7Z"/><path fill="#141414" d="M4-2.700L-1 0 4 2.700Z"/><path fill="#fff" stroke="#141414" stroke-width="1" d="M56-7h5V7h-5Z"/><path fill="#f08a8a" d="M61-7h4a5 5 0 0 1 5 5V2a5 5 0 0 1-5 5h-4Z"/></g><path fill="#141414" stroke="#fff" stroke-width="4" stroke-linejoin="round" d="M38 90C52 86 76 90 98 102 104 106 101 114 94 114 70 120 42 112 38 90Z"/></svg>`;
