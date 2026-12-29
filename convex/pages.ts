import { appData, COST_QUESTIONS, DRAFT_QUESTIONS, faqData, GITHUB_URL, siteUrl, STUDIO_URL, type PricingLimits, type Question } from "./site";
import { BRAND_FILES, BRAND_MARK, BUTTON_TEXT, CUT, FAVICON_LINK, FULL_NAME, INK, MASCOT, NAME, PAPER, RIVER, SLOGAN } from "./brand";
import { LOGOS } from "./logos";
import { partnerMarks } from "./partnerMarks";
import { SOCIAL_LIMITS } from "./tregBudget";
import { MONTHLY_CREDITS, DAY_CREDITS, WORKSPACE_CREDITS, NETWORK_CREDITS, NETWORK_DAY_CREDITS, RUN_CREDITS } from "./researchBudget";

function provider(name: keyof typeof partnerMarks) {
  return `<h3><img width="28" height="28" alt="" src="${partnerMarks[name]}" />${name}</h3>`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const COPY_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
const TICK_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;

export const BRAND_LINK = `<a class="brand" href="/">${BRAND_MARK}<span>${NAME} <span class="by">by a11 Studio</span></span></a>`;

const SHARE_ALT = `${FULL_NAME}. One video in. Three drafts you’d actually post. Connects to Claude, ChatGPT, Grok Bot and Muse over MCP.`;
const SHARE_IMAGE = "/images/share-dodo.jpg";
const HOME_TITLE = `${FULL_NAME}: turn a video into LinkedIn, X and Contra posts`;

function siteHead(path: string, title: string, description: string): string {
  return `<meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  ${FAVICON_LINK}
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <link rel="canonical" href="${siteUrl(path)}" />
  <link rel="describedby" href="/llms.txt" type="text/markdown" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${FULL_NAME}" />
  <meta property="og:url" content="${siteUrl(path)}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${siteUrl(SHARE_IMAGE)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${SHARE_ALT}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image:alt" content="${SHARE_ALT}" />
  <style>${SHARED_STYLES}</style>`;
}

// Shows that a link leaves the site.
const OUT_ARROW = `<svg class="out" viewBox="0 0 12 12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l6-6M4 3h5v5"/></svg>`;

function siteNav(current?: "home" | "connect" | "pricing"): string {
  const here = (page: string) => (page === current ? ` aria-current="page"` : "");
  return `<div class="wrap">
    <header class="nav">
      ${BRAND_LINK}
      <nav class="nav-links" aria-label="Primary">
        <a class="nav-text" href="/pricing"${here("pricing")}><span class="btn-text">Pricing</span></a>
        <a class="nav-git" href="${GITHUB_URL}" target="_blank" rel="noreferrer" aria-label="Opens GitHub in a new tab">${LOGOS.github}${OUT_ARROW}<span class="tip" aria-hidden="true">Opens GitHub</span></a>
        <a class="btn btn-secondary btn-sm" href="/connect"${here("connect")}><span class="btn-text">Connect MCP</span></a>
      </nav>
    </header>
  </div>`;
}

const SITE_FOOTER = `<footer class="site-foot">
        <div class="foot-brand">
          <a class="foot-name" href="/">${BRAND_MARK}<span>${NAME} <span class="by">by a11 Studio</span></span></a>
          <p>${SLOGAN}</p>
        </div>
        <nav aria-label="Footer">
          <a href="/connect">Connect</a>
          <a href="/pricing">Pricing</a>
          <a href="/about">About</a>
          <a href="/connect/settings">Workspace settings</a>
          <a href="/subprocessors">Sub-processors</a>
          <a class="foot-git" href="${GITHUB_URL}" target="_blank" rel="noreferrer" aria-label="GitHub, opens in a new tab">${LOGOS.github}GitHub${OUT_ARROW}</a>
          <a href="/brand">Brand kit</a>
          <a href="/llms.txt">llms.txt</a>
        </nav>
      </footer>`;

function heroPhoto(name: "hills-wide" | "mist-wide" | "tree", position: string): string {
  const widths = name === "tree" ? [800, 1600, 2400] : [800, 1600, 2400, 3200];
  return `<img
        class="hero-photo"
        src="/images/${name}-1600.webp"
        srcset="${widths.map((w) => `/images/${name}-${w}.webp ${w}w`).join(", ")}"
        sizes="max(100vw, 720px)"
        style="object-position:${position}"
        alt=""
        fetchpriority="high"
        decoding="async"
      />
      <div class="hero-scrim${name === "tree" ? "" : " hero-scrim-clear"}" aria-hidden="true"></div>`;
}

const MORE_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`;

function copyBox(id: string, text: string, label: string, kind: "Message" | "Address" | "JSON" | "Terminal"): string {
  return `<div class="code-wrap">
            <span class="code-kind">${kind}</span>
            <code class="code-box" id="${id}">${escapeHtml(text)}</code>
            <button class="copy-icon-btn" type="button" data-copy="${id}" aria-label="${label}">${COPY_ICON_SVG}</button>
          </div>`;
}

/** The chat opens with the message filled in. The copy box stays, because only Claude Desktop documents this link. */
function startChat(app: string, url: string, id: string, message: string, help: string): string {
  return `<a class="btn btn-secondary step-btn" href="${escapeHtml(url + encodeURIComponent(message))}" target="_blank" rel="noreferrer"><span class="btn-text">Start in ${app}</span></a>
                <p>${help}</p>${copyBox(id, message, "Copy message", "Message")}`;
}

const HOW_IT_WORKS = `<section class="section">
        <h2>Voice. Video. Three drafts.</h2>
        <ol class="flow">
          <li>
            <div class="flow-art" aria-hidden="true"><span class="flow-field">yourbrand.com</span></div>
            <h3>Drop your website</h3><p>Or your LinkedIn or X profile. Or a post.</p>
          </li>
          <li>
            <div class="flow-art" aria-hidden="true"><span class="flow-video"></span><span class="logo">${LOGOS.gemini}</span></div>
            <h3>Show Gemini your video</h3><p>Paste back what it saw.</p>
          </li>
          <li>
            <div class="flow-art" aria-hidden="true"><span class="flow-post">${LOGOS.linkedin}</span><span class="flow-post">${LOGOS.x}</span><span class="flow-post">${LOGOS.contra}</span></div>
            <h3>Copy. Post. Done.</h3><p>Quick buttons change any draft.</p>
          </li>
        </ol>
      </section>`;

export const SHARED_STYLES = `
:root {
  --floor: ${PAPER};
  --sunken: #f4f4f4;
  --surface: #ffffff;
  --hover: rgba(20, 20, 20, 0.05);
  --ring: rgba(20, 20, 20, 0.08);
  --ring-strong: rgba(20, 20, 20, 0.16);
  --ink: ${INK};
  --ink-2: #525252;
  --ink-3: #595959;
  --cut: ${CUT.onLight};
  --cta-bg: ${INK};
  --cta-ink: #ffffff;
  --shadow-1: 0 1px 2px rgba(0, 0, 0, 0.04), 0 0 0 1px var(--ring);
  --shadow-2: 0 2px 6px rgba(0, 0, 0, 0.04), 0 12px 32px -12px rgba(0, 0, 0, 0.08), 0 0 0 1px var(--ring);
  --r-outer: 20px;
  --r-inner: 13px;
  --r-pill: 9999px;
  --spring-fast: 80ms cubic-bezier(0.23, 1, 0.32, 1);
  --spring-mod: 160ms cubic-bezier(0.23, 1, 0.32, 1);
}
@media (prefers-color-scheme: dark) {
  :root {
    --floor: ${INK};
    --sunken: #1b1b1b;
    --surface: #1f1f1f;
    --hover: rgba(255, 255, 255, 0.07);
    --ring: rgba(255, 255, 255, 0.09);
    --ring-strong: rgba(255, 255, 255, 0.18);
    --ink: ${PAPER};
    --ink-2: #b5b5b5;
    --ink-3: #a3a3a3;
    --cut: ${CUT.onDark};
    --cta-bg: ${PAPER};
    --cta-ink: ${INK};
    --shadow-1: 0 1px 2px rgba(0, 0, 0, 0.25), 0 0 0 1px var(--ring);
    --shadow-2: 0 2px 8px rgba(0, 0, 0, 0.3), 0 16px 36px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px var(--ring);
  }
}
*, *::before, *::after { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: var(--floor);
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, Roboto, Helvetica, Arial, sans-serif;
  font-size: 16px;
  line-height: 1.55;
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
a { color: inherit; }
[hidden] { display: none !important; }
:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.wrap {
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 clamp(16px, 4vw, 24px);
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
.nums { font-variant-numeric: tabular-nums; }

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 68px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  font-weight: 600;
  font-size: 15px;
  letter-spacing: -0.02em;
  white-space: nowrap;
}
.brand-mark { width: 26px; height: 26px; flex: none; }
.by { font-weight: 500; color: var(--ink-3); }
@media (max-width: 620px) { .nav .by { display: none; } }
.nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
}
.nav-text {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  color: var(--ink-2);
  padding: 0 12px;
  border-radius: var(--r-pill);
  transition: background-color var(--spring-fast), color var(--spring-fast);
  white-space: nowrap;
}
.nav-text:hover, .nav-text[aria-current] { color: var(--ink); }
.nav-text:hover { background: var(--hover); }
.nav-git {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-width: 52px;
  min-height: 44px;
  margin-right: 4px;
  border-radius: var(--r-pill);
  color: var(--ink-2);
  text-decoration: none;
  transition: background-color var(--spring-fast), color var(--spring-fast);
}
.nav-git > svg:first-child { width: 20px; height: 20px; }
.out { width: 11px; height: 11px; flex: none; transition: transform var(--spring-fast); }
a:hover > .out, a:focus-visible > .out { transform: translate(2px, -2px); }
.nav-git:hover { color: var(--ink); background: var(--hover); }
.tip {
  position: absolute;
  z-index: 5;
  top: calc(100% + 4px);
  left: 50%;
  padding: 6px 10px;
  border-radius: 8px;
  background: var(--cta-bg);
  color: var(--cta-ink);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transform: translate(-50%, -4px);
  transition: opacity var(--spring-fast), transform var(--spring-fast);
}
.nav-git:hover .tip, .nav-git:focus-visible .tip { opacity: 1; visibility: visible; transform: translate(-50%, 0); }


.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 20px;
  border-radius: var(--r-pill);
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: -0.01em;
  text-decoration: none;
  border: none;
  cursor: pointer;
  white-space: nowrap;
  transition: transform var(--spring-fast), background-color var(--spring-fast), opacity var(--spring-fast), box-shadow var(--spring-fast);
}
${BUTTON_TEXT}
.btn:active { transform: scale(0.97); }
.btn-primary { background: var(--cta-bg); color: var(--cta-ink); }
.btn-primary:hover { opacity: 0.88; }
.btn-secondary {
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-1);
}
.btn-secondary:hover { background: var(--sunken); }
.btn-sm { min-height: 36px; padding: 0 14px; font-size: 13px; }
@media (max-width: 640px) {
  .btn-sm { min-height: 44px; padding: 0 16px; font-size: 14px; }
}

.hero-band {
  position: relative;
  width: 100%;
  min-height: 540px;
  /* The card covers the last --lap pixels. The text sits in the middle of the photo that stays visible. */
  --lap: 56px;
  display: grid;
  align-items: center;
  overflow: hidden;
  background: linear-gradient(180deg, #eef0f2 0%, #dfe3e6 52%, #b9bfc2 100%);
  background-repeat: no-repeat;
  background-clip: padding-box;
  border-top: 1px solid var(--ring);
  border-bottom: 1px solid var(--ring);
}
.hero-photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(250, 250, 250, 0.90) 0%,
    rgba(250, 250, 250, 0.76) 52%,
    rgba(250, 250, 250, 0.24) 76%,
    rgba(250, 250, 250, 0.04) 100%
  );
  pointer-events: none;
}
/* Clear at the sides and below, pale only behind the headline. */
.hero-scrim-clear {
  background:
    radial-gradient(ellipse 900px 330px at 50% calc(50% - var(--lap) / 2), rgba(250, 250, 250, 0.72) 0%, rgba(250, 250, 250, 0.52) 50%, rgba(250, 250, 250, 0) 100%),
    linear-gradient(180deg, rgba(250, 250, 250, 0.5) 0%, rgba(250, 250, 250, 0) 65%);
}
@media (prefers-color-scheme: dark) {
  .hero-band {
    background: linear-gradient(180deg, #1b1b1b 0%, #232425 52%, #2f3132 100%);
    background-repeat: no-repeat;
    background-clip: padding-box;
  }
  .hero-scrim {
    background: linear-gradient(
      180deg,
      rgba(20, 20, 20, 0.86) 0%,
      rgba(20, 20, 20, 0.80) 56%,
      rgba(20, 20, 20, 0.28) 82%,
      rgba(20, 20, 20, 0.14) 100%
    );
  }
  .hero-scrim-clear {
    background:
      radial-gradient(ellipse 900px 330px at 50% calc(50% - var(--lap) / 2), rgba(20, 20, 20, 0.74) 0%, rgba(20, 20, 20, 0.6) 50%, rgba(20, 20, 20, 0) 100%),
      linear-gradient(180deg, rgba(20, 20, 20, 0.5) 0%, rgba(20, 20, 20, 0.12) 60%);
  }
}
.hero {
  position: relative;
  z-index: 1;
  text-align: center;
  box-sizing: border-box;
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  padding: 48px 24px calc(48px + var(--lap));
}
.hero h1 {
  margin: 0;
  font-size: clamp(36px, 5.8vw, 60px);
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1.04;
  text-wrap: balance;
  color: var(--ink);
}
.hero-title h1 { font-size: clamp(42px, 8vw, 84px); }
.hero-price {
  margin: 0 0 6px;
  font-size: clamp(88px, 17vw, 152px);
  font-weight: 600;
  letter-spacing: -0.06em;
  line-height: 0.95;
}
.hero p.sub {
  margin: 18px auto 0;
  max-width: 520px;
  text-wrap: balance;
  font-size: 17px;
  line-height: 1.5;
  color: #262626;
  letter-spacing: -0.01em;
}
@media (prefers-color-scheme: dark) {
  .hero p.sub { color: #e5e5e5; }
}
.cta-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-top: 26px;
}
.btn-hero-secondary {
  background: rgba(255, 255, 255, 0.86);
  color: ${INK};
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06), 0 0 0 1px rgba(20, 20, 20, 0.12);
  backdrop-filter: blur(8px);
}
.btn-hero-secondary:hover { background: #ffffff; }
@media (prefers-color-scheme: dark) {
  .btn-hero-secondary {
    background: rgba(20, 20, 20, 0.72);
    color: ${PAPER};
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.22);
  }
  .btn-hero-secondary:hover { background: rgba(20, 20, 20, 0.9); }
}

.shell {
  position: relative;
  z-index: 2;
  padding: 7px;
  border-radius: var(--r-outer);
  background: var(--sunken);
  box-shadow: var(--shadow-2);
  margin: -56px 0 48px;
}
/* Dodo stands on the edge of the sample card. */
.mascot { position: absolute; right: 44px; bottom: calc(100% - 4px); height: 170px; width: auto; pointer-events: none; }
@media (max-width: 760px) { .mascot { right: 12px; height: 72px; } }
.what-find .mascot { position: static; display: block; height: 132px; margin-bottom: 16px; }
.shell-inner {
  border-radius: var(--r-inner);
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--ring);
  overflow: hidden;
}
.artifact-chip, .artifact-tabs { display: flex; align-items: center; padding: 14px 20px; border-bottom: 1px solid var(--ring); }
.artifact-tabs { justify-content: flex-end; }
#hero-tabs svg, #app-tabs svg { width: 14px; height: 14px; flex: none; }
.file-chip { font-size: 12px; color: var(--ink-2); letter-spacing: -0.01em; }

.tab-group {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 3px;
  border-radius: var(--r-pill);
  background: var(--sunken);
  box-shadow: inset 0 0 0 1px var(--ring);
}
.tab-pill {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 0;
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08), 0 0 0 1px var(--ring);
  transition: transform var(--spring-mod), width var(--spring-mod);
  pointer-events: none;
}
.tab-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  z-index: 1;
  border: none;
  background: transparent;
  color: var(--ink-2);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  min-height: 30px;
  padding: 0 14px;
  border-radius: var(--r-pill);
  cursor: pointer;
  white-space: nowrap;
  transition: color var(--spring-fast);
}
.tab-btn[aria-selected="true"] { color: var(--ink); }
.tab-btn:hover:not([aria-selected="true"]) { color: var(--ink); }
@media (max-width: 640px) {
  .tab-btn { min-height: 38px; padding: 0 16px; }
}

.artifact-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  grid-template-areas: "chip tabs" "video post";
}
.artifact-chip { grid-area: chip; }
.artifact-tabs { grid-area: tabs; }
.col-in { grid-area: video; }
.col-out { grid-area: post; }
.col-in {
  padding: 24px;
  border-right: 1px solid var(--ring);
  background: var(--floor);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.spot-video {
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  display: block;
  border-radius: 10px;
  background: ${INK};
  object-fit: cover;
  box-shadow: 0 0 0 1px var(--ring);
}
.video-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.video-note {
  margin: 0;
  color: var(--ink-2);
  font-size: 13px;
  line-height: 1.5;
}
.spec-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin: auto 0 0;
  padding-top: 14px;
  border-top: 1px solid var(--ring);
  font-size: 12px;
}
.spec-row dt { color: var(--ink-3); font-size: 11px; margin-bottom: 2px; }
.spec-row dd { margin: 0; color: var(--ink); font-weight: 500; }

.col-out {
  padding: 24px 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  min-width: 0;
}
/* The card fits its post. The script moves the height smoothly when the tab changes. */
.post-card { transition: opacity var(--spring-mod), transform var(--spring-mod), height var(--spring-mod); }
.post-swap { opacity: 0; transform: translateY(4px); }
.post-head { margin-bottom: 14px; }
.post-who strong {
  display: block;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.post-who span {
  display: block;
  font-size: 12px;
  color: var(--ink-3);
}
.post-body {
  font-size: 15px;
  line-height: 1.62;
  max-width: 65ch;
  color: var(--ink);
  white-space: pre-wrap;
  letter-spacing: -0.005em;
  overflow-wrap: anywhere;
}
.post-tags { display: flex; flex-wrap: wrap; gap: 6px; margin: 16px 0 0; padding: 0; list-style: none; }
.post-tags[hidden] { display: none; }
.post-tags li { padding: 4px 10px; border-radius: var(--r-pill); background: var(--sunken); font-size: 13px; color: var(--ink-2); }
.post-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--ring);
  flex-wrap: wrap;
}
.post-meta {
  font-size: 12px;
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
  min-width: 150px;
}
.post-foot .cta-row { margin-top: 0; justify-content: flex-start; }
.copy-fixed { min-width: 96px; }

@media (max-width: 900px) {
  .artifact-grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: "video" "tabs" "post"; }
  /* One column: the tabs sit directly above the post that they change. */
  .artifact-chip { display: none; }
  .artifact-tabs { justify-content: flex-start; padding: 20px 20px 0; border-bottom: none; }
  .col-in { border-right: none; border-bottom: 1px solid var(--ring); padding: 20px; }
  .col-out { padding: 20px; }
}
@media (max-width: 640px) {
  .hero-band { min-height: 440px; --lap: 36px; }
  .hero { padding: 40px 20px calc(40px + var(--lap)); }
  .shell { margin-top: -36px; padding: 5px; }
  .tab-group { width: 100%; justify-content: space-between; }
  .tab-btn { flex: 1; text-align: center; }
}
/* A phone on its side is wide but short. */
@media (max-height: 480px) and (orientation: landscape) {
  .hero-band { min-height: 356px; }
  .hero { padding: 24px 24px calc(24px + var(--lap)); }
  .hero-price { font-size: 80px; }
}
@media (pointer: coarse) {
  .tab-btn, .btn-sm, .brand, .nav-text, footer a { min-width: 44px; min-height: 44px; }
}
@media (max-width: 480px) {
  .nav { gap: 8px; }
  .nav-git { display: none; }
}
@media (max-width: 359px) {
  .hero-band { min-height: 500px; }
  .nav .nav-text { padding: 8px; }
  .nav .btn { padding: 0 12px; }
  .tab-btn { padding: 0 8px; }
}

.shell-tabs { display: flex; justify-content: center; padding: 14px 20px; border-bottom: 1px solid var(--ring); }
@media (max-width: 480px) {
  .shell-tabs { padding: 12px 8px; }
  .shell-tabs .tab-btn { flex: 1 1 auto; padding: 0 4px; }
}
@media (max-width: 640px) {
  /* Five apps do not fit on one line with their logos, so each logo sits above its name. */
  #app-tabs, #app-tabs .tab-pill, #app-tabs .tab-btn { border-radius: 14px; }
  #app-tabs .tab-btn { flex-direction: column; gap: 5px; min-height: 58px; font-size: 12px; }
  #app-tabs svg { width: 20px; height: 20px; }
}
.setup-name { display: flex; align-items: center; gap: 12px; }
.setup-name .logo { width: 32px; height: 32px; }
.app-pick { display: grid; gap: 8px; }
.app-pick button {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0 14px;
  align-items: center;
  padding: 12px 14px;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: var(--ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color var(--spring-fast), box-shadow var(--spring-fast);
}
.app-pick button:hover { background: var(--hover); }
.app-pick button[aria-selected="true"] { background: var(--surface); box-shadow: 0 0 0 1px var(--ring-strong), 0 1px 2px rgba(0, 0, 0, 0.06); }
.app-pick .logo { grid-row: span 2; }
.app-pick strong { font-weight: 600; line-height: 1.3; }
.app-pick button > span:last-child { font-size: 14px; line-height: 1.3; color: var(--ink-2); }
.grok-steps { min-width: 0; }
.setup-note { margin: -12px 0 0; padding: 0 32px 28px 78px; }
.setup {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  min-height: 424px;
}
.setup-act {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 14px;
  padding: 32px;
  background: var(--floor);
  border-right: 1px solid var(--ring);
}
.setup-act h2, .section h2 { margin: 0; font-size: 26px; font-weight: 600; letter-spacing: -0.03em; line-height: 1.15; }
.setup-act p { margin: 0; color: var(--ink-2); }
.setup-act .small, .small { font-size: 14px; color: var(--ink-3); }
.step-btn { margin: 8px 0 10px; }
.setup-act .btn { min-height: 52px; font-size: 16px; margin-top: 8px; }
.steps {
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: step;
}
.setup-steps { padding: 32px; min-width: 0; }
.steps > li {
  position: relative;
  counter-increment: step;
  padding: 0 0 26px 46px;
}
.steps > li:last-child { padding-bottom: 0; }
.steps > li::before {
  content: counter(step);
  position: absolute;
  left: 0;
  top: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--ring-strong);
  font-size: 14px;
  font-weight: 600;
  line-height: 30px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.steps > li:not(:last-child)::after {
  content: "";
  position: absolute;
  left: 14.5px;
  top: 36px;
  bottom: 6px;
  width: 1px;
  background: var(--ring-strong);
}
.steps h3, .trio h3 { margin: 0; font-size: 16px; font-weight: 600; letter-spacing: -0.01em; line-height: 30px; }
.steps p, .trio p { margin: 0; color: var(--ink-2); }
.steps .code-wrap { margin-top: 10px; }
.section { margin: 0 0 56px; }
.section > h2 { margin-bottom: 20px; }
.trio {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
  gap: 24px 32px;
}
.doc { padding-top: 56px; }
.doc h1 { margin: 0 0 14px; font-size: clamp(32px, 6vw, 48px); line-height: 1.08; letter-spacing: -0.035em; font-weight: 600; }
.doc h1 + .lead { margin-bottom: 48px; }
.services { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
@media (max-width: 720px) { .services { grid-template-columns: 1fr; } }
.services > div { padding: 24px; border-radius: 16px; background: var(--surface); box-shadow: 0 0 0 1px var(--ring); }
.services h3 { display: flex; align-items: center; gap: 10px; margin: 0 0 8px; font-size: 20px; font-weight: 600; letter-spacing: -0.02em; }
.services h3 img { aspect-ratio: 1; border-radius: 6px; }
.services dl { margin: 0; }
.services dl > div { padding: 8px 0; }
.services dt { font-size: 13px; color: var(--ink-3); }
.services dd { margin: 2px 0 0; }
.services a { display: inline-block; padding: 11px 0; margin: -9px 0; color: var(--ink); text-underline-offset: 3px; }
.what-page { padding-top: clamp(48px, 9vw, 104px); }
.what-page h1 { margin: 0 0 18px; font-size: clamp(42px, 8vw, 84px); line-height: 1; letter-spacing: -0.045em; font-weight: 600; text-wrap: balance; }
.what-page .lead { max-width: 36em; font-size: clamp(18px, 2vw, 22px); line-height: 1.45; }
.what-page h2 { margin: 0; font-size: 26px; font-weight: 600; letter-spacing: -0.03em; line-height: 1.15; }
.what-show { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 6fr); align-items: center; gap: 20px; margin: clamp(28px, 4vw, 44px) 0; padding: 20px; border-radius: 24px; background: var(--sunken); }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.what-show video { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 14px; background: ${INK}; }
.what-show ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
.what-show li { display: flex; align-items: center; gap: 14px; padding: 18px; border-radius: 14px; background: var(--surface); font-size: 17px; font-weight: 500; line-height: 1.35; }
.what-show li svg { flex: none; width: 26px; height: 26px; }
.what-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px 40px; margin: 0; }
.what-facts dt { margin-bottom: 6px; font-size: 19px; font-weight: 600; letter-spacing: -0.015em; }
.what-facts dd { margin: 0; font-size: 17px; line-height: 1.5; color: var(--ink-2); text-wrap: pretty; }
.what-story { max-width: 720px; margin: clamp(48px, 6vw, 72px) 0; }
.what-story p { margin: 14px 0 0; font-size: clamp(20px, 2.4vw, 26px); line-height: 1.4; letter-spacing: -0.015em; color: var(--ink-2); text-wrap: pretty; }
@media (max-width: 860px) {
  .what-show { grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 12px; }
  .what-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .what-end p { width: 100%; }
  .what-facts { grid-template-columns: minmax(0, 1fr); gap: 24px; }
}
.what-find { padding: clamp(28px, 6vw, 72px) clamp(20px, 5vw, 64px); border-radius: 24px; background: ${INK}; color: #e5e5e5; font-size: clamp(18px, 2vw, 22px); line-height: 1.45; }
.what-find p { margin: 10px 0 0; }
.what-find .what-address { margin: 20px 0; font-size: clamp(26px, 8.4vw, 96px); line-height: 1; letter-spacing: -0.05em; font-weight: 600; color: #8f8f8f; }
.what-address span { white-space: nowrap; }
.what-address b { font-weight: 600; color: ${CUT.onDark}; }
.what-find h2 { color: ${PAPER}; }
@media (prefers-color-scheme: dark) { .what-find { background: var(--sunken); } }
.what-end { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 32px 0 64px; }
.what-end p { margin: 0 auto 0 0; font-size: clamp(20px, 2.4vw, 26px); font-weight: 600; letter-spacing: -0.02em; }

.lead { margin: 0; max-width: 62ch; font-size: 18px; line-height: 1.6; color: var(--ink-2); text-wrap: pretty; }
.page-links { margin: 0 0 48px; color: var(--ink-2); }
.page-links a, .faq a, .trio a { color: var(--ink); text-underline-offset: 3px; }

.bill { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); }
.bill dl { margin: 0; padding: 20px 32px; }
.bill dl > div {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 20px;
  padding: 13px 0;
  border-bottom: 1px solid var(--ring);
}
.bill dt { color: var(--ink-2); }
.bill dd { margin: 0; font-weight: 500; text-align: right; font-variant-numeric: tabular-nums; }
.bill dl > div:last-child { border-bottom: none; font-size: 22px; font-weight: 600; letter-spacing: -0.02em; padding-top: 18px; }
.bill dl > div:last-child > * { color: var(--ink); font-weight: 600; }
.bill-why { padding: 32px; background: var(--floor); border-left: 1px solid var(--ring); }
.bill-why { display: flex; flex-direction: column; justify-content: center; }
.bill-why h2 { margin: 0; font-size: 16px; font-weight: 500; color: var(--ink-2); }
.bill-why p { margin: 6px 0 28px; font-size: clamp(40px, 5vw, 60px); font-weight: 600; line-height: 1.08; letter-spacing: -0.035em; text-wrap: balance; }
.bill-why ul { display: flex; gap: 12px clamp(8px, 3vw, 20px); flex-wrap: wrap; margin: 0; padding: 0; list-style: none; }
.bill-why .logo { width: 36px; height: 36px; }

.logo { display: inline-flex; flex: none; width: 28px; height: 28px; }
.logo svg { width: 100%; height: 100%; }
.about { text-align: center; padding: 24px 0 8px; }
.about h2 { font-size: 16px; font-weight: 500; letter-spacing: -0.01em; color: var(--ink-2); }
.about > p { margin: 0 auto; max-width: 20ch; font-size: clamp(30px, 5.4vw, 48px); font-weight: 600; line-height: 1.1; letter-spacing: -0.035em; text-wrap: balance; }
.works-in { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px clamp(16px, 4vw, 32px); margin: 28px 0 0; padding: 0; list-style: none; font-weight: 500; }
.works-in li { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
.flow, .need-apps, .stats { margin: 0; padding: 0; list-style: none; display: grid; gap: 16px; }
.flow { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.flow > li { padding: 10px 10px 22px; border-radius: 20px; background: var(--surface); box-shadow: 0 0 0 1px var(--ring); }
.flow-art { display: flex; align-items: center; justify-content: center; gap: 8px; height: 148px; margin-bottom: 18px; border-radius: 12px; background: var(--sunken); font-size: 14px; font-weight: 500; }
.flow-field, .flow-post { padding: 9px 14px; border-radius: 10px; background: var(--surface); box-shadow: 0 0 0 1px var(--ring-strong); }
.flow-field::after { content: ""; display: inline-block; width: 1.5px; height: 15px; margin-left: 3px; vertical-align: -2px; background: var(--ink); }
.flow-post { display: grid; width: 52px; height: 52px; padding: 13px; border-radius: 14px; }
.flow-video { position: relative; width: 84px; aspect-ratio: 16 / 10; border-radius: 10px; background: var(--ink); }
.flow-video::after { content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-38%, -50%); border-left: 14px solid var(--surface); border-block: 9px solid transparent; }
.flow-art .logo { width: 40px; height: 40px; margin-left: 8px; }
.flow h3, .flow p { margin: 0; padding: 0 12px; }
.flow h3 { font-size: 19px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.3; }
.flow p { margin-top: 4px; color: var(--ink-2); }
.need { display: grid; grid-template-columns: minmax(0, 3fr) auto minmax(0, 1fr); align-items: stretch; gap: 16px; }
.need-box { padding: 20px; border-radius: 20px; background: var(--surface); box-shadow: 0 0 0 1px var(--ring); }
.need-box h3 { margin: 0 0 14px; font-size: 15px; font-weight: 500; color: var(--ink-2); }
.need-apps { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 10px; }
.need-apps li { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 26px 8px 22px; border-radius: 12px; background: var(--sunken); text-align: center; font-size: 14px; color: var(--ink-2); }
.need-apps .logo { width: 44px; height: 44px; margin-bottom: 12px; color: var(--ink); }
.need-apps strong { font-size: 17px; font-weight: 600; letter-spacing: -0.015em; color: var(--ink); }
.need-more { display: flex; flex-wrap: wrap; align-items: center; margin: 6px 0 -10px; font-size: 15px; color: var(--ink-2); }
.need-more .logo { width: 20px; height: 20px; }
.need-more a { gap: 7px; margin: 0 4px; display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; color: var(--ink); }
.need-plus { align-self: center; font-size: 32px; font-weight: 300; color: var(--ink-3); }
.stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.stats > div { display: flex; flex-direction: column-reverse; justify-content: flex-end; gap: 4px; }
.stats dt { color: var(--ink-2); }
.stats dd { margin: 0; font-size: clamp(30px, 4.4vw, 40px); font-weight: 600; line-height: 1.1; letter-spacing: -0.035em; font-variant-numeric: tabular-nums; }
.fine { margin-top: 18px; color: var(--ink-2); font-size: 15px; }
.fine summary { display: inline-flex; align-items: center; min-height: 44px; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; list-style: none; }
.fine summary::-webkit-details-marker { display: none; }
.fine ul, .plain { margin: 0; padding-left: 18px; line-height: 1.7; }
.plain { color: var(--ink-2); max-width: 65ch; }
.plain strong { font-weight: 500; color: var(--ink); }
.split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 44px 48px; }
.faq h3 { margin: 0 0 8px; font-size: 16px; font-weight: 500; color: var(--ink-2); }
.faq summary {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 48px;
  cursor: pointer;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.015em;
  list-style: none;
}
.faq summary::-webkit-details-marker { display: none; }
.faq summary::before {
  content: "+";
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--sunken);
  font-size: 18px;
  font-weight: 400;
  line-height: 25px;
  text-align: center;
  color: var(--ink-2);
}
.faq details[open] summary::before { content: "\\2212"; background: var(--ink); color: var(--surface); }
.faq p { margin: 0; padding: 0 0 16px 40px; color: var(--ink-2); max-width: 65ch; }
.studio { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: center; gap: 24px 48px; padding: 20px 20px 20px 40px; border-radius: 24px; background: var(--sunken); }
.studio-text p { margin: 14px 0 24px; font-size: 20px; line-height: 1.4; color: var(--ink-2); text-wrap: balance; }
.studio h2 { font-size: clamp(38px, 4.6vw, 56px); line-height: 1.04; letter-spacing: -0.04em; }
.studio figure { margin: 0; min-width: 0; }
.studio-films { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.studio-films img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 8px; }
.studio-films img:first-child { grid-column: 1 / -1; border-radius: 14px; }
@media (max-width: 860px) {
  .studio { grid-template-columns: minmax(0, 1fr); padding: 12px 12px 24px; }
  .studio figure { order: -1; }
  .studio-text { padding: 0 10px; }
}
@media (max-width: 780px) {
  .setup, .bill, .split { grid-template-columns: minmax(0, 1fr); }
  .setup { min-height: 0; }
  .setup-act { border-right: none; border-bottom: 1px solid var(--ring); }
  .bill-why { border-left: none; border-top: 1px solid var(--ring); }
  .setup-act, .setup-steps, .bill-why { padding: 24px 20px; }
  .setup-note { padding: 0 20px 24px 66px; }
  .bill dl { padding: 10px 20px; }
  .shell-tabs { padding: 12px; }
  .section { margin-bottom: 44px; }
  .flow { grid-template-columns: minmax(0, 1fr); }
  .flow-art { height: 120px; }
  .need { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .need-plus { justify-self: center; line-height: 1; }
  .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 16px; }
}
@media (max-width: 520px) {
  .need-apps { grid-auto-flow: row; }
  .need-apps li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 14px; padding: 14px; text-align: left; justify-items: start; }
  .need-apps .logo { width: 32px; height: 32px; margin: 0; grid-row: span 2; align-self: center; }
}

.panel {
  border-radius: 16px;
  background: var(--surface);
  box-shadow: var(--shadow-1);
  padding: 24px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.panel h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
}
.code-wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 2px;
  border-radius: 10px;
  background: var(--floor);
  box-shadow: inset 0 0 0 1px var(--ring);
  padding: 10px 48px 10px 14px;
  min-height: 44px;
}
.code-kind { font-size: 12px; line-height: 1.4; color: var(--ink-3); }
.code-box {
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
  line-height: 1.5;
  color: var(--ink);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.copy-icon-btn {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--ring);
  color: var(--ink-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color var(--spring-fast), color var(--spring-fast), transform var(--spring-fast);
}
.copy-icon-btn::after {
  content: "";
  position: absolute;
  inset: -6px;
}
.copy-icon-btn:hover { background: var(--hover); color: var(--ink); }
.copy-icon-btn:active { transform: translateY(-50%) scale(0.92); }
.copy-icon-btn[data-copied="true"] { color: var(--ink); }
.site-foot {
  --foot-ink: ${PAPER};
  --foot-ink-2: #b5b5b5;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 32px 64px;
  margin: 0 0 max(24px, env(safe-area-inset-bottom));
  padding: 40px 44px;
  border-radius: var(--r-outer);
  background: ${INK};
  color: var(--foot-ink);
}
.foot-name { display: inline-flex; align-items: center; gap: 12px; min-height: 44px; font-size: 20px; font-weight: 600; letter-spacing: -0.02em; color: var(--foot-ink); text-decoration: none; }
.site-foot .by { color: inherit; font-weight: 400; }
.site-foot .brand-mark { --cut: ${CUT.onDark}; width: 30px; height: 30px; }
.foot-brand p { margin: 10px 0 0; max-width: 11em; font-size: clamp(30px, 4.4vw, 46px); font-weight: 600; line-height: 1.06; letter-spacing: -0.04em; text-wrap: balance; }
.site-foot nav { display: grid; grid-template-columns: auto auto; grid-template-rows: repeat(4, auto); grid-auto-flow: column; gap: 0 44px; }
.site-foot nav a { display: inline-flex; align-items: center; min-height: 44px; font-size: 15px; color: var(--foot-ink-2); text-decoration: none; transition: color var(--spring-fast); }
.foot-git { gap: 7px; }
.foot-git > svg:first-child { width: 16px; height: 16px; }
.site-foot nav a:hover { color: var(--foot-ink); }
.site-foot :focus-visible { outline-color: var(--foot-ink); }
@media (max-width: 760px) {
  .site-foot { grid-template-columns: minmax(0, 1fr); gap: 20px; padding: 28px 24px 20px; }
  .site-foot nav { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 16px; }
}
@media (prefers-color-scheme: dark) {
  .site-foot { background: var(--surface); }
}

.kit { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.kit-small { grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: 16px; }
.kit figure { margin: 0; min-width: 0; }
.kit-art { display: grid; place-items: center; height: clamp(170px, 24vw, 260px); border-radius: 16px; background: ${PAPER}; box-shadow: inset 0 0 0 1px var(--ring); }
.kit-small .kit-art { height: clamp(130px, 17vw, 180px); }
.kit-dark { background: ${INK}; box-shadow: inset 0 0 0 1px var(--ring-strong); }
.kit-art img { display: block; width: min(66%, 320px); height: auto; }
.kit-small .kit-art img { width: 84px; }
.kit figcaption { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 12px; font-size: 14px; color: var(--ink-2); }
.files { display: inline-flex; gap: 4px; }
.files a, .files button { display: inline-flex; align-items: center; justify-content: flex-end; min-width: 44px; min-height: 44px; padding: 0; border: none; background: none; font: inherit; font-size: 14px; font-weight: 500; color: var(--ink); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.swatches { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); overflow: hidden; border-radius: 16px; box-shadow: 0 0 0 1px var(--ring-strong); }
.swatch { display: flex; flex-direction: column; justify-content: flex-end; min-height: 132px; padding: 16px; border: none; background: none; font: inherit; font-size: 14px; text-align: left; cursor: pointer; transition: box-shadow var(--spring-fast); }
.swatch b { font-size: 16px; font-weight: 600; }
.swatch:hover { box-shadow: inset 0 0 0 2px currentColor; }
.swatch:focus-visible { outline-color: currentColor; outline-offset: -6px; }
.river { overflow: hidden; border-radius: 16px; box-shadow: 0 0 0 1px var(--ring-strong); }
.river img { display: block; width: 100%; height: auto; aspect-ratio: 5 / 2; object-fit: cover; object-position: 100% 100%; }
.river .swatches { grid-template-columns: repeat(5, minmax(0, 1fr)); border-radius: 0; box-shadow: none; }
.river .swatch { min-height: 72px; font-variant-numeric: tabular-nums; }
.words { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 16px; }
.words > div { padding: 32px; border-radius: 16px; background: var(--surface); box-shadow: 0 0 0 1px var(--ring); }
.words p { margin: 0; color: var(--ink-2); }
.words .slogan { color: var(--ink); font-size: clamp(34px, 5vw, 56px); font-weight: 600; line-height: 1.05; letter-spacing: -0.04em; text-wrap: balance; }
.words .btn { margin-top: 22px; }
.words h3 { margin: 0 0 4px; font-size: 32px; font-weight: 600; letter-spacing: -0.03em; line-height: 1.15; }
.words h3:not(:first-child) { margin-top: 22px; }
.words a { color: var(--ink); text-underline-offset: 3px; }
.share-pic { display: block; width: 100%; height: auto; border-radius: 16px; }
.share-line { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; font-size: 14px; color: var(--ink-2); }
.feeds { display: grid; grid-template-columns: repeat(2, minmax(0, 390px)); justify-content: center; align-items: start; gap: 24px 40px; margin-top: 24px; }
.feeds figure { margin: 0; min-width: 0; }
.feeds figcaption { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; font-size: 14px; color: var(--ink-2); }
.feeds figcaption svg { width: 18px; height: 18px; color: var(--ink); }
.feed { overflow: hidden; border-radius: 18px; background: var(--surface); box-shadow: var(--shadow-2); font-size: 15px; line-height: 1.4; padding: 14px 0; }
.feed img { display: block; }
.feed-who { display: flex; align-items: center; gap: 10px; padding: 0 14px; }
.feed-who img { width: 42px; height: 42px; }
.feed-who span { display: block; font-size: 13px; color: var(--ink-3); }
.feed > p { margin: 0; padding: 10px 14px 12px; }
.feed-pic { width: 100%; height: auto; }
.feed-link { padding: 10px 14px; margin-bottom: -14px; background: var(--sunken); }
.feed-link b { display: block; font-size: 14px; font-weight: 600; }
.feed-link span, .feed-from { font-size: 13px; color: var(--ink-3); overflow-wrap: anywhere; }
.feed-x { position: relative; margin: 0 14px; overflow: hidden; border-radius: 16px; }
.feed-x span { position: absolute; left: 10px; right: 10px; bottom: 10px; width: fit-content; max-width: calc(100% - 20px); padding: 1px 6px; border-radius: 4px; background: rgba(0, 0, 0, 0.77); color: #ffffff; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.feed .feed-from { padding: 8px 14px 0; }
@media (max-width: 760px) {
  .kit-small, .swatches { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .words { grid-template-columns: minmax(0, 1fr); }
  .words > div { padding: 24px; }
  .feeds { grid-template-columns: minmax(0, 390px); }
  .swatch { min-height: 104px; }
}
@media (max-width: 560px) {
  .kit:not(.kit-small) { grid-template-columns: minmax(0, 1fr); }
  .river img { aspect-ratio: 3 / 2; }
  .kit-small figcaption { flex-direction: column; align-items: flex-start; padding-top: 8px; }
  .kit-small .files :is(a, button) { justify-content: flex-start; }
  .river .swatch { min-height: 60px; padding: 8px 4px; align-items: center; justify-content: center; font-size: 12px; letter-spacing: -0.02em; }
}

@media (prefers-reduced-motion: reduce) {
  .swatch, .btn, .tab-btn, .tab-pill, .post-card, .copy-icon-btn, .nav-git, .out, .tip, .app-pick button { transition: none; }
  .post-swap { opacity: 1; transform: none; }
}
`;

// Pill stays strictly on the active clicked tab; never chases mouse hover.
const CLICK_TAB_SCRIPT = `
function wireTabs(groupEl, onSelect) {
  var pill = groupEl.querySelector(".tab-pill");
  var vertical = groupEl.getAttribute("aria-orientation") === "vertical";
  var buttons = Array.prototype.slice.call(groupEl.querySelectorAll("[role=tab]"));
  function moveTo(btn, instant) {
    if (!pill || !btn) return;
    if (instant) pill.style.transition = "none";
    pill.style.width = btn.offsetWidth + "px";
    pill.style.transform = "translateX(" + btn.offsetLeft + "px)";
    if (instant) {
      void pill.offsetWidth;
      pill.style.transition = "";
    }
  }
  function activeBtn() {
    return buttons.find(function (b) { return b.getAttribute("aria-selected") === "true"; }) || buttons[0];
  }
  buttons.forEach(function (btn, i) {
    btn.tabIndex = btn.getAttribute("aria-selected") === "true" ? 0 : -1;
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) {
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
        b.tabIndex = b === btn ? 0 : -1;
      });
      moveTo(btn, false);
      onSelect(btn);
    });
    btn.addEventListener("keydown", function (e) {
      var step = e.key === (vertical ? "ArrowDown" : "ArrowRight") ? 1 : e.key === (vertical ? "ArrowUp" : "ArrowLeft") ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      var next = buttons[(i + step + buttons.length) % buttons.length];
      next.focus();
      next.click();
    });
  });
  window.addEventListener("resize", function () { moveTo(activeBtn(), true); });
  requestAnimationFrame(function () { moveTo(activeBtn(), true); });
}
`;

const SAMPLES = {
  linkedin: {
    channel: "LinkedIn Company",
    meta: "547 chars · No hashtags",
    text: "For 41 years, he ordered the same breakfast. Then he saw a photo of the jam.\n\nThat is my 15-second ad for Papa., my ad-photo tool. Two regulars sit at a diner counter. One adds the wild blueberry jam to his usual order and gives his reason: \"I saw the photograph.\" His friend says, \"Make that two.\"\n\nI left the app out. You can watch the whole ad and still not know how Papa. works. You do see what a good photo is for.\n\nIf your product looks dull on a screen, find the moment when somebody does something different because of it. Film that first."
  },
  x: {
    channel: "X Company",
    meta: "259/280 chars · No link",
    text: "The only sales pitch in my ad for Papa. is four words: \"I saw the photograph.\"\n\nA man has ordered the same breakfast for 41 years. Today he adds the jam. That is his reason.\n\nHis friend says, \"Make that two.\"\n\nPapa. is an ad-photo tool. The app never appears."
  },
  contra: {
    channel: "Contra Community",
    meta: "310 chars · 4 tags",
    tags: ["VideoProduction", "Commercials", "AIVideo", "Storytelling"],
    text: "I made a 15-second ad for an app and left the app out.\n\nThe obvious route for Papa., an ad-photo tool, was a screen recording. I wrote a diner scene instead. After 41 years, a man changes his breakfast order because he saw a photo.\n\nI wrote, directed and edited it alone, with AI video tools and a manual edit."
  }
};

export function renderLandingPage(): string {

  return `<!doctype html>
<html lang="en">
<head>
  ${siteHead("/", HOME_TITLE, "Start with a video or a public topic. Check recent sources and draft LinkedIn, X and Contra posts in your voice. You post by hand.")}
  ${appData()}
</head>
<body>
  ${siteNav("home")}

  <main>
    <section class="hero-band">
      ${heroPhoto("hills-wide", "center 52%")}
      <div class="hero">
        <h1>One video in. Three drafts you&rsquo;d actually post.</h1>
        <p class="sub">LinkedIn, X, and Contra. Connects to Claude, ChatGPT or Grok Build over MCP.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/connect"><span class="btn-text">Connect MCP</span></a>
          <a class="btn btn-hero-secondary" href="/pricing"><span class="btn-text">Free, no account</span></a>
        </div>
      </div>
    </section>

    <div class="wrap">
      <section class="shell" aria-label="Sample output from Make That Two">
        ${MASCOT}
        <div class="shell-inner">
          <div class="artifact-grid">
            <div class="artifact-chip"><span class="file-chip mono">Make That Two</span></div>
            <div class="col-in">
              <video
                class="spot-video"
                src="https://commercial.a11studio.pro/media/make-that-two.mp4"
                width="1280"
                height="720"
                autoplay
                muted
                loop
                playsinline
                controls
                preload="metadata"
              ></video>
              <div class="video-title">Make That Two</div>
              <p class="video-note">Launch spot for Papa. (heypapa.pro). Two friends talk over coffee at a small-town diner; the name waits for the end card.</p>
              <dl class="spec-row">
                <div><dt>Runtime</dt><dd class="nums">15s</dd></div>
                <div><dt>Format</dt><dd class="nums">16:9</dd></div>
                <div><dt>Brand</dt><dd>Papa.</dd></div>
              </dl>
            </div>

            <div class="artifact-tabs">
              <div class="tab-group" role="tablist" aria-label="Channel preview" id="hero-tabs">
                <div class="tab-pill" aria-hidden="true"></div>
                <button class="tab-btn" type="button" role="tab" aria-controls="art-card" aria-selected="true" data-ch="linkedin">${LOGOS.linkedin}<span class="btn-text">LinkedIn</span></button>
                <button class="tab-btn" type="button" role="tab" aria-controls="art-card" aria-selected="false" aria-label="X" data-ch="x">${LOGOS.x}</button>
                <button class="tab-btn" type="button" role="tab" aria-controls="art-card" aria-selected="false" data-ch="contra">${LOGOS.contra}<span class="btn-text">Contra</span></button>
              </div>
            </div>

            <div class="col-out">
              <div class="post-card" id="art-card" role="tabpanel" aria-label="Sample post">
                <div class="post-head">
                  <div class="post-who">
                    <strong id="art-author">a11 Studio</strong>
                    <span id="art-channel">LinkedIn Company</span>
                  </div>
                </div>
                <div class="post-body" id="art-copy">${escapeHtml(SAMPLES.linkedin.text)}</div>
                <ul class="post-tags" id="art-tags" aria-label="Tags" hidden>${SAMPLES.contra.tags.map((tag) => `<li>${tag}</li>`).join("")}</ul>
              </div>
              <div class="post-foot">
                <span class="post-meta" id="art-meta">${SAMPLES.linkedin.meta}</span>
                <div class="cta-row">
                  <button class="btn btn-primary btn-sm copy-fixed" type="button" id="art-copy-btn"><span class="btn-text">Copy post</span></button>
                  <a class="btn btn-secondary btn-sm" href="/connect"><span class="btn-text">Connect MCP</span></a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section about">
        <h2>What is Dodo?</h2>
        <p>A free MCP server that turns a video or topic into posts that sound like you.</p>
        <ul class="works-in" aria-label="Works in">
          <li><span class="logo">${LOGOS.claude}</span>Claude</li>
          <li><span class="logo">${LOGOS.chatgpt}</span>ChatGPT</li>
          <li><span class="logo">${LOGOS.grokBuild}</span>Grok Build</li>
          <li><span class="logo">${LOGOS.grokBot}</span>Grok Bot</li>
          <li><span class="logo">${LOGOS.muse}</span>Muse</li>
        </ul>
      </section>

      ${HOW_IT_WORKS}

      <p class="page-links">Got questions? <a href="/pricing#questions">Quick answers</a></p>

      ${SITE_FOOTER}
    </div>
  </main>

  <script>
    (function () {
      ${CLICK_TAB_SCRIPT}
      var samples = ${JSON.stringify(SAMPLES).replace(/</g, "\\u003c")};

      var currentKey = "linkedin";
      var card = document.getElementById("art-card");
      var chEl = document.getElementById("art-channel");
      var metaEl = document.getElementById("art-meta");
      var copyEl = document.getElementById("art-copy");
      var copyBtn = document.getElementById("art-copy-btn");

      var tagsEl = document.getElementById("art-tags");
      var swapTimer, heightTimer;

      function fill(s) {
        chEl.textContent = s.channel;
        metaEl.textContent = s.meta;
        copyEl.textContent = s.text;
        tagsEl.hidden = !s.tags;
      }

      function render(key) {
        currentKey = key;
        clearTimeout(swapTimer);
        clearTimeout(heightTimer);
        card.classList.add("post-swap");
        swapTimer = setTimeout(function () {
          var from = card.offsetHeight;
          card.style.height = "auto";
          fill(samples[key]);
          var to = card.offsetHeight;
          card.style.height = from + "px";
          card.style.overflow = "hidden";
          void card.offsetHeight;
          card.style.height = to + "px";
          card.classList.remove("post-swap");
          heightTimer = setTimeout(function () { card.style.height = card.style.overflow = ""; }, 500);
        }, 80);
      }

      wireTabs(document.getElementById("hero-tabs"), function (btn) {
        var next = btn.getAttribute("data-ch");
        if (next !== currentKey) render(next);
      });

      copyBtn.addEventListener("click", function () {
        var text = samples[currentKey].text;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.firstElementChild.textContent = "Copied";
            setTimeout(function () { copyBtn.firstElementChild.textContent = "Copy post"; }, 1400);
          });
        }
      });

    })();
  </script>
</body>
</html>`;
}

export function renderConnectPage(mcpUrl: string): string {
  const addToClaudeUrl = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Dodo&connectorUrl=${encodeURIComponent(mcpUrl)}`;

  return `<!doctype html>
<html lang="en">
<head>
  ${siteHead("/connect", "Connect Dodo by a11 Studio to Claude, ChatGPT or Grok", "Add the Dodo by a11 Studio MCP server to Claude, ChatGPT, Grok, Muse or Claude Code. Clear steps for each app, with no email and no account.")}
  <noscript><style>.setup[hidden] { display: grid !important; } .grok-steps[hidden] { display: block !important; } .shell-tabs { position: absolute; visibility: hidden; }</style></noscript>
</head>
<body>
  ${siteNav("connect")}

  <main>
    <section class="hero-band">
      ${heroPhoto("mist-wide", "center 52%")}
      <div class="hero hero-title">
        <h1>Connect Dodo.</h1>
        <p class="sub">Pick your app. No email, no account.</p>
      </div>
    </section>

    <div class="wrap">
      <section class="shell" aria-label="Setup">
        <div class="shell-inner">
          <div class="shell-tabs">
            <div class="tab-group" role="tablist" aria-label="Your app" id="app-tabs">
              <div class="tab-pill" aria-hidden="true"></div>
              <button class="tab-btn" type="button" role="tab" id="tab-claude" aria-controls="claude" aria-selected="true">${LOGOS.claude}<span class="btn-text">Claude</span></button>
              <button class="tab-btn" type="button" role="tab" id="tab-chatgpt" aria-controls="chatgpt" aria-selected="false">${LOGOS.chatgpt}<span class="btn-text">ChatGPT</span></button>
              <button class="tab-btn" type="button" role="tab" id="tab-grok" aria-controls="grok" aria-selected="false">${LOGOS.grokBot}<span class="btn-text">Grok</span></button>
              <button class="tab-btn" type="button" role="tab" id="tab-muse" aria-controls="muse" aria-selected="false">${LOGOS.muse}<span class="btn-text">Muse</span></button>
              <button class="tab-btn" type="button" role="tab" id="tab-other" aria-controls="other" aria-selected="false">${MORE_ICON}<span class="btn-text">Other</span></button>
            </div>
          </div>

          <div class="setup" id="claude" role="tabpanel" aria-labelledby="tab-claude">
            <div class="setup-act">
              <div class="setup-name"><span class="logo">${LOGOS.claude}</span><h2>Claude</h2></div>
              <p>Works on every plan. Free allows one custom connector. On Team and Enterprise, an owner adds it first.</p>
              <a class="btn btn-primary" href="${escapeHtml(addToClaudeUrl)}" target="_blank" rel="noreferrer"><span class="btn-text">Add to Claude</span></a>
              <p class="small">Opens Claude with the address filled in.</p>
            </div>
            <ol class="steps setup-steps">
              <li><h3>Add it</h3><p>Select Add to Claude, then confirm the name and address.</p></li>
              <li><h3>Approve once</h3><p>Select Connect. Dodo creates your private workspace.</p></li>
              <li><h3>Start your first draft</h3>${startChat("Claude", "https://claude.ai/new?q=", "say-claude", "Set up Dodo", "The message is filled in. Select Send. If the box is empty, copy this:")}</li>
            </ol>
          </div>

          <div class="setup" id="chatgpt" role="tabpanel" aria-labelledby="tab-chatgpt" hidden>
            <div class="setup-act">
              <div class="setup-name"><span class="logo">${LOGOS.chatgpt}</span><h2>ChatGPT</h2></div>
              <p>Use a computer. OpenAI lists custom MCP servers for Business, Enterprise and Edu. Other plans can differ.</p>
              <a class="btn btn-primary" id="add-chatgpt" href="https://chatgpt.com/plugins" target="_blank" rel="noreferrer"><span class="btn-text">Add to ChatGPT</span></a>
              <p class="small" id="chatgpt-note" role="status">Copies the address and opens ChatGPT.</p>
              ${copyBox("chatgpt-url", mcpUrl, "Copy server address", "Address")}
            </div>
            <ol class="steps setup-steps">
              <li><h3>Add a server</h3><p>In Plugins, select plus, then Add custom MCP server.</p></li>
              <li><h3>Paste the address</h3><p>Name it Dodo. Paste the address under Connection and select OAuth.</p></li>
              <li><h3>Create and approve</h3><p>Read the warning, select Create as a plugin, install it, then connect your workspace.</p></li>
              <li><h3>Start your first draft</h3>${startChat("ChatGPT", "https://chatgpt.com/?prompt=", "say-chatgpt", "Set up Dodo", "The message is filled in. Type @, select Dodo, then select Send. If the box is empty, copy this:")}</li>
            </ol>
          </div>

          <div class="setup" id="grok" role="tabpanel" aria-labelledby="tab-grok" hidden>
            <div class="setup-act">
              <h2>Which Grok?</h2>
              <div class="app-pick" role="tablist" aria-orientation="vertical" aria-label="Your Grok app" id="grok-tabs">
                <button type="button" role="tab" id="tab-grok-bot" aria-controls="grok-bot" aria-selected="true"><span class="logo">${LOGOS.grokBot}</span><strong>Grok Bot</strong><span>Paid plans</span></button>
                <button type="button" role="tab" id="tab-grok-build" aria-controls="grok-build" aria-selected="false"><span class="logo">${LOGOS.grokBuild}</span><strong>Grok Build</strong><span>Desktop app</span></button>
                <button type="button" role="tab" id="tab-grok-terminal" aria-controls="grok-terminal" aria-selected="false"><span class="logo">${LOGOS.grokBuild}</span><strong>Grok Build</strong><span>Terminal</span></button>
              </div>
            </div>
            <div class="grok-steps" id="grok-bot" role="tabpanel" aria-labelledby="tab-grok-bot">
              <ol class="steps setup-steps">
                <li><h3>Add it</h3><p>Send this in a chat, then confirm the connector.</p>${copyBox("grok-add", `Add MCP for ${mcpUrl}`, "Copy Grok Bot message", "Message")}</li>
                <li><h3>Approve once</h3><p>Tap Authorize.</p></li>
                <li><h3>Send this</h3>${copyBox("say-grok-bot", "Set up Dodo", "Copy message", "Message")}</li>
              </ol>
              <p class="small setup-note">Needs Premium, Super or Ultra, or a paid SuperGrok or Cursor plan.</p>
            </div>
            <div class="grok-steps" id="grok-build" role="tabpanel" aria-labelledby="tab-grok-build" hidden>
              <ol class="steps setup-steps">
                <li><h3>Add it</h3><p>Paste this in <code>~/.cursor/mcp.json</code>. Already have servers? Add only the dodo part.</p>${copyBox("grok-json", JSON.stringify({ mcpServers: { dodo: { url: mcpUrl } } }, null, 2), "Copy Grok Build app settings", "JSON")}</li>
                <li><h3>Approve once</h3><p>Restart Grok Build, then sign in to Dodo.</p></li>
                <li><h3>Send this</h3>${copyBox("say-grok-build", "Set up Dodo", "Copy message", "Message")}</li>
              </ol>
            </div>
            <div class="grok-steps" id="grok-terminal" role="tabpanel" aria-labelledby="tab-grok-terminal" hidden>
              <ol class="steps setup-steps">
                <li><h3>Add it</h3><p>Run one command.</p>${copyBox("grok-cmd", `grok mcp add --transport http dodo ${mcpUrl}`, "Copy Grok Build command", "Terminal")}</li>
                <li><h3>Approve once</h3><p>Open <code>/mcps</code>, select dodo and press <code>i</code>.</p></li>
                <li><h3>Send this</h3>${copyBox("say-grok-terminal", "Set up Dodo", "Copy message", "Message")}</li>
              </ol>
            </div>
          </div>

          <div class="setup" id="muse" role="tabpanel" aria-labelledby="tab-muse" hidden>
            <div class="setup-act">
              <div class="setup-name"><span class="logo">${LOGOS.muse}</span><h2>Muse</h2></div>
              <p>Meta's app. Works on the free plan, but not in every country. Your drafts come as text in the chat.</p>
              ${copyBox("muse-add", `Set up Dodo MCP using ${siteUrl("/llms.txt")}`, "Copy Muse message", "Message")}
            </div>
            <ol class="steps setup-steps">
              <li><h3>Add it</h3><p>Send the message in a Muse chat. Tap Add on the card.</p></li>
              <li><h3>Approve once</h3><p>For Client ID, enter <code>muse</code>. Tap Add again, then approve in the browser.</p></li>
              <li><h3>Then send this</h3>${copyBox("say-muse", "Set up Dodo", "Copy message", "Message")}</li>
            </ol>
          </div>

          <div class="setup" id="other" role="tabpanel" aria-labelledby="tab-other" hidden>
            <div class="setup-act">
              <h2>Other apps</h2>
              <p>Use this address in any app that supports remote MCP servers with OAuth.</p>
              ${copyBox("mcp-url", mcpUrl, "Copy server address", "Address")}
            </div>
            <ol class="steps setup-steps">
              <li><h3>Run one command</h3>
                <p>Claude Code</p>${copyBox("cli-cmd", `claude mcp add --transport http dodo ${mcpUrl}`, "Copy Claude Code command", "Terminal")}
              </li>
              <li><h3>Approve once</h3><p>Sign in from <code>/mcp</code> in Claude Code. Your browser opens the approval page.</p></li>
              <li><h3>Send this</h3>${copyBox("say-other", "Set up Dodo", "Copy message", "Message")}</li>
            </ol>
          </div>
        </div>
      </section>

      ${HOW_IT_WORKS}

      <p class="page-links">Already connected? <a href="/connect/settings">Open your settings</a></p>

      ${SITE_FOOTER}
    </div>
  </main>

  <script>
    (function () {
      ${CLICK_TAB_SCRIPT}
      var copySvg = ${JSON.stringify(COPY_ICON_SVG)};
      var tickSvg = ${JSON.stringify(TICK_ICON_SVG)};
      var group = document.getElementById("app-tabs");
      wireTabs(group, function (btn) {
        var id = btn.getAttribute("aria-controls");
        Array.prototype.slice.call(document.querySelectorAll(".setup")).forEach(function (panel) { panel.hidden = panel.id !== id; });
        history.replaceState(null, "", "#" + id);
      });
      wireTabs(document.getElementById("grok-tabs"), function (btn) {
        Array.prototype.slice.call(document.querySelectorAll(".grok-steps")).forEach(function (panel) { panel.hidden = panel.id !== btn.getAttribute("aria-controls"); });
        history.replaceState(null, "", "#" + btn.getAttribute("aria-controls"));
      });
      var linked = document.getElementById("tab-" + location.hash.slice(1));
      var outer = linked && linked.closest(".setup");
      if (outer) document.getElementById(outer.getAttribute("aria-labelledby")).click();
      if (linked) linked.click();

      document.getElementById("add-chatgpt").addEventListener("click", function () {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(document.getElementById("chatgpt-url").textContent || "").then(function () {
          document.getElementById("chatgpt-note").textContent = "Address copied. Paste it in ChatGPT.";
        });
      });
      Array.prototype.slice.call(document.querySelectorAll("[data-copy]")).forEach(function (btn) {
        var timer = null;
        var label = btn.getAttribute("aria-label");
        btn.addEventListener("click", function () {
          if (!navigator.clipboard) return;
          navigator.clipboard.writeText(document.getElementById(btn.getAttribute("data-copy")).textContent || "").then(function () {
            btn.innerHTML = tickSvg;
            btn.setAttribute("data-copied", "true");
            btn.setAttribute("aria-label", "Copied");
            if (timer) clearTimeout(timer);
            timer = setTimeout(function () {
              btn.innerHTML = copySvg;
              btn.removeAttribute("data-copied");
              btn.setAttribute("aria-label", label);
            }, 1600);
          });
        });
      });
    })();
  </script>
</body>
</html>`;
}

function questions(title: string, items: Question[]): string {
  return `<div class="faq">
            <h3>${title}</h3>
            ${items.map(({ q, a }) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("\n            ")}
          </div>`;
}

export function renderPricingPage(limits: PricingLimits): string {
  return `<!doctype html>
<html lang="en">
<head>
  ${siteHead("/pricing", "Dodo by a11 Studio pricing: free video to post drafts, no account", "Dodo is free. No email, no account and no payment card. See why, what you need, the limits, and answers about voice, editing and privacy.")}
  ${faqData()}
</head>
<body>
  ${siteNav("pricing")}

  <main>
    <section class="hero-band">
      ${heroPhoto("tree", "82% 100%")}
      <div class="hero">
        <p class="hero-price nums" aria-hidden="true">$0</p>
        <h1>Dodo is free.</h1>
        <p class="sub">No email, no account, no payment card.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/connect"><span class="btn-text">Connect MCP</span></a>
        </div>
      </div>
    </section>

    <div class="wrap">
      <section class="shell" aria-label="The full bill">
        <div class="shell-inner bill">
          <dl>
            <div><dt>Brand voice, video notes and drafts</dt><dd>$0</dd></div>
            <div><dt>Email address</dt><dd>Not asked</dd></div>
            <div><dt>Account and password</dt><dd>None</dd></div>
            <div><dt>Payment card</dt><dd>Not asked</dd></div>
            <div><dt>Posts published without you</dt><dd>None</dd></div>
            <div><dt>Total</dt><dd>$0</dd></div>
          </dl>
          <div class="bill-why">
            <h2>Why is it free?</h2>
            <p>Your AI apps do the heavy work.</p>
            <ul aria-hidden="true">
              <li><span class="logo">${LOGOS.claude}</span></li>
              <li><span class="logo">${LOGOS.chatgpt}</span></li>
              <li><span class="logo">${LOGOS.grokBuild}</span></li>
              <li><span class="logo">${LOGOS.grokBot}</span></li>
              <li><span class="logo">${LOGOS.muse}</span></li>
              <li><span class="logo">${LOGOS.gemini}</span></li>
            </ul>
          </div>
        </div>
      </section>

      <section class="section">
        <h2>What you need</h2>
        <div class="need">
          <div class="need-box">
            <h3>Pick one</h3>
            <ul class="need-apps">
              <li><span class="logo">${LOGOS.claude}</span><strong>Claude</strong><span>Any plan, even Free</span></li>
              <li><span class="logo">${LOGOS.chatgpt}</span><strong>ChatGPT</strong><span>Business, Enterprise, Edu</span></li>
              <li><span class="logo">${LOGOS.grokBuild}</span><strong>Grok Build</strong><span>One command</span></li>
            </ul>
            <p class="need-more">Or use <a href="/connect#grok"><span class="logo">${LOGOS.grokBot}</span>Grok Bot</a> or <a href="/connect#muse"><span class="logo">${LOGOS.muse}</span>Muse</a></p>
          </div>
          <div class="need-plus" aria-hidden="true">+</div>
          <div class="need-box">
            <h3>Gemini or a transcript</h3>
            <ul class="need-apps">
              <li><span class="logo">${LOGOS.gemini}</span><strong>Gemini</strong><span>Free plan works</span></li>
            </ul>
          </div>
        </div>
      </section>

      <section class="section">
        <h2>What free includes</h2>
        <dl class="stats">
          <div><dt>Storage</dt><dd>${limits.totalMb} MB</dd></div>
          <div><dt>Storage each day</dt><dd>${limits.dayMb} MB</dd></div>
          <div><dt>Changes each minute</dt><dd>${limits.writesPerMinute}</dd></div>
          <div><dt>Web pages read each day</dt><dd>${limits.dayPages}</dd></div>
          <div><dt>Topic credits per 31 days</dt><dd>${WORKSPACE_CREDITS}</dd></div>
          <div><dt>Social lookups each day</dt><dd>${SOCIAL_LIMITS.workspace.day}</dd></div>
        </dl>
        <details class="fine">
          <summary>Fine print</summary>
          <ul>
            <li>1 MB is about 70,000 English words. Each saved edit counts.</li>
            <li>All free users share ${limits.allDayMb} MB a day and ${limits.allTotalMb} MB in total.</li>
            <li>All free users share ${limits.allDayPages} web pages a day and ${limits.allMonthPages} a month.</li>
            <li>Topic research uses up to ${RUN_CREDITS} credits per request. One network shares ${NETWORK_DAY_CREDITS} credits a day and ${NETWORK_CREDITS} over 31 days. Everyone shares ${DAY_CREDITS} a day and ${MONTHLY_CREDITS} over 31 days. No top-ups.</li>
            <li>Reading your profile is 1 social lookup. A search on X and Reddit is 2. One workspace has ${SOCIAL_LIMITS.workspace.month} over 31 days. One network shares ${SOCIAL_LIMITS.network.day} a day and ${SOCIAL_LIMITS.network.month} over 31 days. Everyone shares ${SOCIAL_LIMITS.everyone.day} a day and ${SOCIAL_LIMITS.everyone.month} over 31 days.</li>
            <li>Storage full? You can still read and copy your drafts.</li>
          </ul>
        </details>
      </section>

      <section class="section studio">
        <div class="studio-text">
          <h2>No video yet?</h2>
          <p>We write and make the commercial for you.</p>
          <a class="btn btn-primary" href="${STUDIO_URL}" target="_blank" rel="noopener" aria-label="Get a commercial made (opens in a new tab)"><span class="btn-text">Get a commercial made</span></a>
        </div>
        <figure>
          <div class="studio-films">
            <img src="/images/film-portrait-day.webp" width="960" height="540" alt="Two firefighters in dress uniform smile at a table" loading="lazy" />
            <img src="/images/film-just-a-photo.webp" width="480" height="270" alt="A man holds four cans in a corner shop" loading="lazy" />
            <img src="/images/film-make-that-two.webp" width="480" height="270" alt="Two men drink coffee at a diner counter" loading="lazy" />
            <img src="/images/film-this-just-in.webp" width="480" height="270" alt="Two radio hosts look at each other" loading="lazy" />
          </div>
        </figure>
      </section>

      <section class="section" id="questions">
        <h2>Quick answers</h2>
        <div class="split">
          ${questions("Your drafts", DRAFT_QUESTIONS)}
          ${questions("Cost and privacy", COST_QUESTIONS)}
        </div>
      </section>

      ${SITE_FOOTER}
    </div>
  </main>
</body>
</html>`;
}

/** How the name was found. Replace this one block if the name changes. */
const ABOUT_NAME = `<section class="what-find">
        ${MASCOT}
        <h2>Why Dodo?</h2>
        <p>It sounds funny. Then I looked at the web address I was given on the first day:</p>
        <p class="what-address"><span>colorless-</span><wbr /><span><b>dodo</b>-671</span></p>
        <p>It was there the whole time.</p>
      </section>`;

/** The product first, in words that need no context, then Han's story. Every line is a fact that Han told us or that the project log shows. */
export function renderAboutPage(): string {
  return `<!doctype html>
<html lang="en">
<head>
  ${siteHead("/about", `About ${FULL_NAME}: made by Han`, "What it is, who it is for and how it works, in plain words. And who made it.")}
</head>
<body>
  ${siteNav()}

  <main>
    <div class="wrap what-page">
      <h1>One video in. Three posts out.</h1>
      <p class="lead">You made a video. Now you have to write about it, again and again. This writes the first drafts for you.</p>

      <div class="what-show">
        <video src="${STUDIO_URL}/media/make-that-two.mp4" poster="/images/film-make-that-two-1120.webp" width="1280" height="720" controls playsinline preload="none" aria-label="Make That Two, a 15-second commercial"></video>
        <ul>
          <li>${LOGOS.linkedin}<span><span class="sr-only">LinkedIn: </span>For 41 years, he ordered the same breakfast.</span></li>
          <li>${LOGOS.x}<span><span class="sr-only">X: </span>The only sales pitch in my ad is four words.</span></li>
          <li>${LOGOS.contra}<span><span class="sr-only">Contra: </span>I made a 15-second ad for an app and left the app out.</span></li>
        </ul>
      </div>

      <dl class="what-facts">
        <div><dt>Who is it for?</dt><dd>People who make videos and also have to write the posts.</dd></div>
        <div><dt>Where does it work?</dt><dd>Inside your AI chat app: Claude on any plan, ChatGPT on a work or school plan, Grok or Muse.</dd></div>
        <div><dt>What do I do?</dt><dd>Show it a post you wrote, so that it sounds like you. Then let Google’s Gemini watch your video, and paste its notes.</dd></div>
        <div><dt>What do I get?</dt><dd>Three drafts: for LinkedIn, for X, and for Contra, a site where freelancers find work.</dd></div>
        <div><dt>Does it post for me?</dt><dd>No. You change what you like, then you post.</dd></div>
        <div><dt>What does it cost?</dt><dd>Nothing. There is no account to make.</dd></div>
      </dl>

      <section class="what-story">
        <h2>Why I made it</h2>
        <p>I’m Han. I make commercials at a11 Studio in Singapore. I had the videos. I wanted the posts. So I built this for myself, with AI agents, and put it online on 25 December 2026.</p>
      </section>

      ${ABOUT_NAME}

      <div class="what-end">
        <p>Got a video?</p>
        <a class="btn btn-secondary" href="${STUDIO_URL}" target="_blank" rel="noreferrer" aria-label="See my commercials (opens in a new tab)"><span class="btn-text">See my commercials</span></a>
        <a class="btn btn-primary" href="/connect"><span class="btn-text">Try it free</span></a>
      </div>

      ${SITE_FOOTER}
    </div>
  </main>
</body>
</html>`;
}

/** Checked against every outside request in convex/ on 29 December 2026. Change it when a service is added or removed. */
export function renderSubprocessorsPage(): string {
  return `<!doctype html>
<html lang="en">
<head>
  ${siteHead("/subprocessors", "Dodo by a11 Studio sub-processors: who handles your data", "Who handles your data, what each service receives and when. Also: the apps you choose yourself, and what a page visit loads.")}
</head>
<body>
  ${siteNav()}

  <main>
    <div class="wrap doc">
      <h1>Sub-processors</h1>
      <p class="lead">What each service receives and when. Optional services need configuration.</p>

      <section class="section">
        <h2>Services that Dodo uses</h2>
        <div class="services">
          <div>
            ${provider("Convex")}
            <dl>
              <div><dt>Job</dt><dd>Runs Dodo and stores your workspace.</dd></div>
              <div><dt>Receives</dt><dd>Your voice, video notes, drafts, connected app names and network address.</dd></div>
              <div><dt>When</dt><dd>Each time you use Dodo.</dd></div>
              <div><dt>Their pages</dt><dd><a href="https://www.convex.dev/security">Security</a> and <a href="https://www.convex.dev/legal/subprocessors">sub-processors</a></dd></div>
            </dl>
          </div>
          <div>
            ${provider("Anchor Browser")}
            <dl>
              <div><dt>Job</dt><dd>Reads public web pages. Researches questions for the site owner.</dd></div>
              <div><dt>Receives</dt><dd>Page addresses, such as your website or a published post. From the owner, also the question. Never your saved voice, notes or drafts.</dd></div>
              <div><dt>When</dt><dd>When your assistant reads a page or checks a published post.</dd></div>
              <div><dt>Their pages</dt><dd><a href="https://docs.anchorbrowser.io/security">Security</a> and <a href="https://trust.anchorbrowser.io/">trust portal</a></dd></div>
            </dl>
          </div>
          <div>
            ${provider("Firecrawl")}
            <dl>
              <div><dt>Job</dt><dd>Optional topic search and one page read.</dd></div>
              <div><dt>Receives</dt><dd>The search words, time window and selected public address. Keep private details out.</dd></div>
              <div><dt>When</dt><dd>When you ask for topic research. Dodo caches the latest results for 30 minutes.</dd></div>
              <div><dt>Their pages</dt><dd><a href="https://www.firecrawl.dev/privacy-policy">Privacy</a></dd></div>
            </dl>
          </div>
          <div>
            ${provider("Treg")}
            <dl>
              <div><dt>Job</dt><dd>Optional. Reads your public LinkedIn or X posts, and searches public posts on X and Reddit. Treg passes each request to a data provider that it picks.</dd></div>
              <div><dt>Receives</dt><dd>Your profile address or the search words, and your random workspace number. Never your saved voice, notes or drafts.</dd></div>
              <div><dt>When</dt><dd>When you give a LinkedIn or X profile, or ask what people say about a topic.</dd></div>
              <div><dt>Kept</dt><dd>We keep your workspace number, the tool, the time, the cost and a call number, until you delete your workspace. Treg keeps its own call records and can keep a copy of the posts. Deleting your workspace does not delete those.</dd></div>
              <div><dt>Their pages</dt><dd><a href="https://treg.to/privacy">Privacy</a> and <a href="https://treg.to/terms">terms</a></dd></div>
            </dl>
          </div>
          <div>
            ${provider("Sentry")}
            <dl>
              <div><dt>Job</dt><dd>Optional error reporting.</dd></div>
              <div><dt>Receives</dt><dd>Error category, time, environment and technical identifiers. No drafts, user IDs or request content.</dd></div>
              <div><dt>When</dt><dd>Selected server or research failures, if enabled.</dd></div>
              <div><dt>Their pages</dt><dd><a href="https://sentry.io/privacy/">Privacy</a></dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section class="section">
        <h2>Apps that you choose</h2>
        <div class="trio">
          <div><h3>Your assistant</h3><p>Claude, ChatGPT, Grok or Muse sees the chat, your voice and your notes. Your account, their terms.</p></div>
          <div><h3>Gemini</h3><p>Your video goes to your own Google account. We never get the file.</p></div>
          <div><h3>LinkedIn, X and Contra</h3><p>You post there yourself. We never sign in to them. When you check or read an X post, X receives its public address.</p></div>
        </div>
      </section>

      <section class="section">
        <h2>What a page visit loads</h2>
        <ul class="plain">
          <li><strong>Pages and photos:</strong> Convex.</li>
          <li><strong>Sample video:</strong> commercial.a11studio.pro, hosted on Render.</li>
          <li><strong>Analytics and ads on Dodo:</strong> none.</li>
          <li><strong>Our other sites count visits:</strong> commercial.a11studio.pro uses Umami, and a11studio.pro uses Vercel Web Analytics. That starts only if you open them.</li>
        </ul>
      </section>

      <p class="page-links">Want out? <a href="/connect/settings">Delete your data</a></p>

      ${SITE_FOOTER}
    </div>
  </main>
</body>
</html>`;
}

function brandFile(name: string, label: string, dark = false): string {
  const file = `/brand/${name}.svg`;
  const [, width, height] = BRAND_FILES[`${name}.svg`].match(/width='(\d+)' height='(\d+)'/)!;
  return `<figure>
            <div class="kit-art${dark ? " kit-dark" : ""}"><img src="${file}" width="${width}" height="${height}" alt="${NAME} ${label.toLowerCase()}" /></div>
            <figcaption>${label}<span class="files"><a href="${file}" download="${NAME.toLowerCase()}-${name}.svg" aria-label="Download SVG: ${label}">SVG</a><button type="button" data-png="${file}" data-name="${NAME.toLowerCase()}-${name}.png" aria-label="Download PNG: ${label}">PNG</button></span></figcaption>
          </figure>`;
}

function swatch(hex: string, ink: string, label = ""): string {
  return `<button class="swatch" type="button" data-hex="${hex}" style="background:${hex};color:${ink}" aria-label="Copy ${label ? `${label}, ` : ""}${hex}">${label ? `<b>${label}</b>` : ""}<span>${hex}</span></button>`;
}

/** Everything here comes from brand.ts and the live link preview, so the page changes with the brand. */
export function renderBrandPage(): string {
  const host = new URL(siteUrl()).host;
  const who = `<div class="feed-who"><img src="/brand/app-icon.svg" width="42" height="42" alt="" /><div><b>${NAME}</b><span>Now</span></div></div>
              <p>${SLOGAN}</p>`;
  const picture = `<img class="feed-pic" src="${SHARE_IMAGE}" width="1200" height="630" alt="" loading="lazy" />`;
  return `<!doctype html>
<html lang="en">
<head>
  ${siteHead("/brand", `${FULL_NAME} brand kit: logo, colours and link preview`, `The ${NAME} logo, app icon, colours, slogan and link preview, ready to copy or download.`)}
</head>
<body>
  ${siteNav()}

  <main>
    <div class="wrap doc">
      <h1>Brand kit</h1>
      <p class="lead">Writing about ${NAME}? Take what you need.</p>

      <section class="section">
        <h2>Logo</h2>
        <div class="kit">
          ${brandFile("logo-on-light", "Logo on light")}
          ${brandFile("logo-on-dark", "Logo on dark", true)}
        </div>
        <div class="kit kit-small">
          ${brandFile("mark-on-light", "Mark on light")}
          ${brandFile("mark-on-dark", "Mark on dark", true)}
          ${brandFile("mark-one-colour", "One colour")}
          ${brandFile("app-icon", "App icon")}
        </div>
      </section>

      <section class="section">
        <h2>Three rules</h2>
        <div class="trio">
          <div><h3>Give it room</h3><p>Half the mark's width, on every side.</p></div>
          <div><h3>Keep the green cut</h3><p>Or use the one-colour mark.</p></div>
          <div><h3>Leave it as it is</h3><p>No stretch, tilt or new colours.</p></div>
        </div>
      </section>

      <section class="section">
        <h2>Colours</h2>
        <div class="swatches">
          ${swatch(INK, PAPER, "Ink")}
          ${swatch(PAPER, INK, "Paper")}
          ${swatch(CUT.onLight, INK, "Cut on light")}
          ${swatch(CUT.onDark, INK, "Cut on dark")}
        </div>
      </section>

      <section class="section">
        <h2>Light River</h2>
        <div class="river">
          <img src="/images/light-river.jpg" width="1200" height="630" alt="A soft gradient of deep green, lime, river blue and pale sky" loading="lazy" />
          <div class="swatches">
            ${RIVER.map((hex, index) => swatch(hex, index < 4 ? "#000000" : "#ffffff")).join("\n            ")}
          </div>
        </div>
        <div class="share-line">For link previews and social posts.<span class="files"><a href="/images/light-river.jpg" download="${NAME.toLowerCase()}-light-river.jpg" aria-label="Download JPG: Light River">JPG</a></span></div>
      </section>

      <section class="section">
        <h2>Words and type</h2>
        <div class="words">
          <div>
            <p class="slogan">${SLOGAN}</p>
            <button class="btn btn-secondary" type="button" data-hex="${SLOGAN}"><span class="btn-text">Copy slogan</span></button>
          </div>
          <div>
            <h3 style="font-family:Inter,system-ui,sans-serif">Inter</h3>
            <p>Logo and pictures. <a href="https://rsms.me/inter/" target="_blank" rel="noreferrer">Get the font${OUT_ARROW}</a></p>
            <h3>System font</h3>
            <p>Website and chat card.</p>
          </div>
        </div>
      </section>

      <section class="section">
        <h2>Link preview</h2>
        <img class="share-pic" src="${SHARE_IMAGE}" width="1200" height="630" alt="${SHARE_ALT}" loading="lazy" />
        <div class="share-line">App logos belong to their owners.<span class="files"><a href="${SHARE_IMAGE}" download="${NAME.toLowerCase()}-link-preview.jpg" aria-label="Download JPG: link preview">JPG</a></span></div>
        <div class="feeds">
          <figure>
            <figcaption>${LOGOS.linkedin}Example on LinkedIn</figcaption>
            <div class="feed">
              ${who}
              ${picture}
              <div class="feed-link"><b>${HOME_TITLE}</b><span>${host}</span></div>
            </div>
          </figure>
          <figure>
            <figcaption>${LOGOS.x}Example on X</figcaption>
            <div class="feed">
              ${who}
              <div class="feed-x">${picture}<span>${HOME_TITLE}</span></div>
              <div class="feed-from">From ${host}</div>
            </div>
          </figure>
        </div>
      </section>

      ${SITE_FOOTER}
    </div>
  </main>
  <script>
    (function () {
      document.querySelectorAll("[data-hex]").forEach(function (btn) {
        var text = btn.querySelector("span");
        var label = text.textContent;
        var name = btn.getAttribute("aria-label") || label;
        var timer;
        btn.addEventListener("click", function () {
          function say(result) {
            text.textContent = result;
            btn.setAttribute("aria-label", result);
            clearTimeout(timer);
            timer = setTimeout(function () { text.textContent = label; btn.setAttribute("aria-label", name); }, 1600);
          }
          if (!navigator.clipboard) return say("Copy failed");
          navigator.clipboard.writeText(btn.getAttribute("data-hex")).then(function () { say("Copied"); }, function () { say("Copy failed"); });
        });
      });
      // The PNG is drawn from the live SVG, so there is no second file to keep up to date.
      document.querySelectorAll("[data-png]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var img = new Image();
          img.onload = function () {
            var canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            canvas.getContext("2d").drawImage(img, 0, 0);
            var link = document.createElement("a");
            link.href = canvas.toDataURL("image/png");
            link.download = btn.getAttribute("data-name");
            link.click();
          };
          img.src = btn.getAttribute("data-png");
        });
      });
    })();
  </script>
</body>
</html>`;
}
