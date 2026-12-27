import { appData, COST_QUESTIONS, DRAFT_QUESTIONS, faqData, GITHUB_URL, siteUrl, WHAT_IT_IS, WHO_IT_IS_FOR, type PricingLimits, type Question } from "./site";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const FAVICON_LINK = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141414'/%3E%3Crect x='7' y='9' width='18' height='14' rx='2.5' fill='none' stroke='%23fafafa' stroke-width='2'/%3E%3Ccircle cx='22' cy='10' r='2.8' fill='%23fafafa'/%3E%3C/svg%3E" />`;

const COPY_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
const TICK_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;

export const BRAND_LINK = `<a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span>Cutroom</a>`;

function siteHead(path: string, title: string, description: string): string {
  return `<meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  ${FAVICON_LINK}
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <link rel="canonical" href="${siteUrl(path)}" />
  <link rel="describedby" href="/llms.txt" type="text/markdown" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Cutroom" />
  <meta property="og:url" content="${siteUrl(path)}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${siteUrl("/images/share.jpg")}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="Sunlight on dark green hills" />
  <meta name="twitter:card" content="summary_large_image" />
  <style>${SHARED_STYLES}</style>`;
}

function siteNav(current?: "home" | "connect" | "pricing"): string {
  const here = (page: string) => (page === current ? ` aria-current="page"` : "");
  return `<div class="wrap">
    <header class="nav">
      ${BRAND_LINK}
      <nav class="nav-links" aria-label="Primary">
        <a class="nav-text nav-wide" href="${GITHUB_URL}" target="_blank" rel="noreferrer">GitHub</a>
        <a class="nav-text" href="/pricing"${here("pricing")}>Pricing</a>
        <a class="btn btn-secondary btn-sm" href="/connect"${here("connect")}>Connect MCP</a>
      </nav>
    </header>
  </div>`;
}

const SITE_FOOTER = `<footer>
        <div>Cutroom</div>
        <nav aria-label="Footer">
          <a href="/connect">Connect</a>
          <a href="/pricing">Pricing</a>
          <a href="/subprocessors">Sub-processors</a>
          <a href="/connect/settings">Workspace settings</a>
          <a href="${GITHUB_URL}" target="_blank" rel="noreferrer">GitHub</a>
          <a href="/llms.txt">llms.txt</a>
        </nav>
      </footer>`;

function heroPhoto(name: "hills" | "mist" | "tree", position: string): string {
  return `<img
        class="hero-photo"
        src="/images/${name}-1600.webp"
        srcset="${[800, 1600, 2400].map((w) => `/images/${name}-${w}.webp ${w}w`).join(", ")}"
        sizes="100vw"
        style="object-position:${position}"
        alt=""
        fetchpriority="high"
        decoding="async"
      />
      <div class="hero-scrim" aria-hidden="true"></div>`;
}

function copyBox(id: string, text: string, label: string): string {
  return `<div class="code-wrap">
            <code class="code-box" id="${id}">${escapeHtml(text)}</code>
            <button class="copy-icon-btn" type="button" data-copy="${id}" aria-label="${label}">${COPY_ICON_SVG}</button>
          </div>`;
}

/** The chat opens with the message filled in. The copy box stays, because only Claude Desktop documents this link. */
function startChat(app: string, url: string, id: string, message: string, help: string): string {
  return `<a class="btn btn-secondary step-btn" href="${escapeHtml(url + encodeURIComponent(message))}" target="_blank" rel="noreferrer">Start in ${app}</a>
                <p>${help}</p>${copyBox(id, message, "Copy message")}`;
}

const HOW_IT_WORKS = `<section class="section">
        <h2>From your video to three drafts</h2>
        <div class="trio">
          <div><h3>Your voice</h3><p>Paste 3 to 5 things you wrote. Cutroom saves your writing rules.</p></div>
          <div><h3>Your video</h3><p>Run our prompt with your video in your own Gemini tab. Paste the reply.</p></div>
          <div><h3>Your drafts</h3><p>LinkedIn, X and Contra drafts appear on one card in the chat. You copy and post them yourself.</p></div>
        </div>
      </section>`;

export const SHARED_STYLES = `
:root {
  --floor: #fafafa;
  --sunken: #f4f4f4;
  --surface: #ffffff;
  --hover: rgba(20, 20, 20, 0.05);
  --ring: rgba(20, 20, 20, 0.08);
  --ring-strong: rgba(20, 20, 20, 0.16);
  --ink: #141414;
  --ink-2: #525252;
  --ink-3: #595959;
  --cta-bg: #141414;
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
    --floor: #141414;
    --sunken: #1b1b1b;
    --surface: #1f1f1f;
    --hover: rgba(255, 255, 255, 0.07);
    --ring: rgba(255, 255, 255, 0.09);
    --ring-strong: rgba(255, 255, 255, 0.18);
    --ink: #fafafa;
    --ink-2: #b5b5b5;
    --ink-3: #a3a3a3;
    --cta-bg: #fafafa;
    --cta-ink: #141414;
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
.brand-mark {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: var(--cta-bg);
  position: relative;
  display: inline-block;
  flex: none;
}
.brand-mark::after {
  content: "";
  position: absolute;
  inset: 6px 5px;
  border: 1.6px solid var(--cta-ink);
  border-radius: 2px;
}
.nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
}
.nav-text {
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  color: var(--ink-2);
  padding: 8px 12px;
  border-radius: var(--r-pill);
  transition: background-color var(--spring-fast), color var(--spring-fast);
  white-space: nowrap;
}
.nav-text:hover, .nav-text[aria-current] { color: var(--ink); }
.nav-text:hover { background: var(--hover); }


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
    rgba(250, 250, 250, 0.78) 40%,
    rgba(250, 250, 250, 0.24) 70%,
    rgba(250, 250, 250, 0.04) 100%
  );
  pointer-events: none;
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
      rgba(20, 20, 20, 0.72) 42%,
      rgba(20, 20, 20, 0.28) 72%,
      rgba(20, 20, 20, 0.14) 100%
    );
  }
}
.hero {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 68px 24px 190px;
  max-width: 760px;
  margin: 0 auto;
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
  color: #141414;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06), 0 0 0 1px rgba(20, 20, 20, 0.12);
  backdrop-filter: blur(8px);
}
.btn-hero-secondary:hover { background: #ffffff; }
@media (prefers-color-scheme: dark) {
  .btn-hero-secondary {
    background: rgba(20, 20, 20, 0.72);
    color: #fafafa;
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
.shell-inner {
  border-radius: var(--r-inner);
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--ring);
  overflow: hidden;
}
.artifact-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--ring);
  flex-wrap: wrap;
}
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
}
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
  background: #141414;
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
/* Reserved height prevents tab switching from shifting Copy post or footer. */
.post-card {
  min-height: 368px;
  transition: opacity var(--spring-mod), transform var(--spring-mod);
}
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
  .artifact-grid { grid-template-columns: 1fr; }
  .col-in { border-right: none; border-bottom: 1px solid var(--ring); padding: 20px; }
  .col-out { padding: 20px; }
  .post-card { min-height: 410px; }
}
@media (max-width: 640px) {
  .hero { padding: 48px 20px 110px; }
  .shell { margin-top: -36px; padding: 5px; }
  .artifact-bar { padding: 12px 16px; }
  .tab-group { width: 100%; justify-content: space-between; }
  .tab-btn { flex: 1; text-align: center; }
  .post-card { min-height: 500px; }
}
/* A phone on its side is wide but short. */
@media (max-height: 480px) and (orientation: landscape) {
  .hero { padding: 28px 24px 84px; }
  .hero-price { font-size: 80px; }
}
@media (pointer: coarse) {
  .tab-btn, .btn-sm, .brand, .nav-text, footer a { min-width: 44px; min-height: 44px; }
  .nav-text { display: inline-flex; align-items: center; }
}
@media (max-width: 480px) {
  .nav { gap: 8px; }
  .nav-text.nav-wide { display: none; }
}
@media (max-width: 359px) {
  .nav .nav-text { padding: 8px; }
  .nav .btn { padding: 0 12px; }
  .tab-btn { padding: 0 8px; }
}

.hero-short { padding-bottom: 132px; }
.shell-tabs { display: flex; justify-content: center; padding: 14px 20px; border-bottom: 1px solid var(--ring); }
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
.trio > div { border-top: 1px solid var(--ring-strong); padding-top: 14px; }
.doc { padding-top: 56px; }
.doc h1 { margin: 0 0 14px; font-size: clamp(32px, 6vw, 48px); line-height: 1.08; letter-spacing: -0.035em; font-weight: 600; }
.doc h1 + .lead { margin-bottom: 48px; }
.services { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 20px; }
.services > div { padding: 24px; border-radius: 16px; background: var(--surface); box-shadow: 0 0 0 1px var(--ring); }
.services h3 { margin: 0 0 8px; font-size: 20px; font-weight: 600; letter-spacing: -0.02em; }
.services dl { margin: 0; }
.services dl > div { padding: 12px 0; border-top: 1px solid var(--ring); }
.services dt { font-size: 13px; color: var(--ink-3); }
.services dd { margin: 2px 0 0; }
.services a { display: inline-block; padding: 11px 0; margin: -9px 0; color: var(--ink); text-underline-offset: 3px; }
.lead { margin: 0; max-width: 62ch; font-size: 18px; line-height: 1.6; color: var(--ink-2); text-wrap: pretty; }
.page-links { margin: 0 0 48px; color: var(--ink-2); }
.page-links a, .faq a, .trio a { color: var(--ink); text-underline-offset: 3px; }

.bill { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); }
.bill dl { margin: 0; padding: 20px 32px; }
.bill dl > div, .limits > div {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 20px;
  padding: 13px 0;
  border-bottom: 1px solid var(--ring);
}
.bill dt, .limits dt { color: var(--ink-2); }
.bill dd, .limits dd { margin: 0; font-weight: 500; text-align: right; font-variant-numeric: tabular-nums; }
.bill dl > div:last-child { border-bottom: none; font-size: 22px; font-weight: 600; letter-spacing: -0.02em; padding-top: 18px; }
.bill dl > div:last-child > * { color: var(--ink); font-weight: 600; }
.bill-why { padding: 32px; background: var(--floor); border-left: 1px solid var(--ring); }
.bill-why h2 { margin: 0 0 12px; font-size: 20px; font-weight: 600; letter-spacing: -0.02em; }
.bill-why p { margin: 0 0 12px; color: var(--ink-2); }
.bill-why p:last-child { margin: 0; }
.limits { margin: 0 0 16px; border-top: 1px solid var(--ring-strong); }
.split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 44px 48px; }
.faq h3 { margin: 0 0 14px; font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
.faq details { border-bottom: 1px solid var(--ring); }
.faq details:first-of-type { border-top: 1px solid var(--ring-strong); }
.faq summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 52px;
  padding: 10px 0;
  font-weight: 500;
  cursor: pointer;
  list-style: none;
}
.faq summary::-webkit-details-marker { display: none; }
.faq summary::after { content: "+"; font-size: 20px; font-weight: 400; color: var(--ink-3); }
.faq details[open] summary::after { content: "\\2212"; }
.faq p { margin: 0; padding: 0 32px 18px 0; color: var(--ink-2); max-width: 65ch; }
@media (max-width: 780px) {
  .setup, .bill, .split { grid-template-columns: minmax(0, 1fr); }
  .setup { min-height: 0; }
  .setup-act { border-right: none; border-bottom: 1px solid var(--ring); }
  .bill-why { border-left: none; border-top: 1px solid var(--ring); }
  .setup-act, .setup-steps, .bill-why { padding: 24px 20px; }
  .bill dl { padding: 10px 20px; }
  .shell-tabs { padding: 12px; }
  .section { margin-bottom: 44px; }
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
  align-items: center;
  border-radius: 10px;
  background: var(--floor);
  box-shadow: inset 0 0 0 1px var(--ring);
  padding: 10px 48px 10px 14px;
  min-height: 44px;
}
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
  background: transparent;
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
footer {
  border-top: 1px solid var(--ring);
  padding: 16px 0 max(32px, env(safe-area-inset-bottom));
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--ink-3);
}
footer nav { display: flex; flex-wrap: wrap; gap: 0 20px; }
footer a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  text-decoration: none;
  color: var(--ink-3);
  transition: color var(--spring-fast);
}
footer a:hover { color: var(--ink); }

@media (prefers-reduced-motion: reduce) {
  .btn, .tab-btn, .tab-pill, .post-card, .copy-icon-btn { transition: none; }
  .post-swap { opacity: 1; transform: none; }
}
`;

// Pill stays strictly on the active clicked tab; never chases mouse hover.
const CLICK_TAB_SCRIPT = `
function wireTabs(groupEl, onSelect) {
  var pill = groupEl.querySelector(".tab-pill");
  var buttons = Array.prototype.slice.call(groupEl.querySelectorAll(".tab-btn"));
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
      var step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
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
    meta: "602 chars · No hashtags",
    text: "Most software ads give away the worst part in the first two seconds: the interface.\n\nWhen I made a 15-second ad for Papa., I left the product out until the very end. No screen recordings or cursors gliding across a dashboard. Two old friends at a diner, talking like real people.\n\nThat felt risky when you only have 15 seconds to explain what you sell.\n\nOnce you stop explaining every button, people actually stay to the end. A quick end card lands harder after a story than a walkthrough ever does.\n\nIf your product looks boring on a screen, what scene in your customer's week would you shoot instead?"
  },
  x: {
    channel: "X Company",
    meta: "229/280 chars · No link",
    text: "Everyone wants their software ad to show the dashboard in the first second.\n\nFor Papa., we hid the app until the last three seconds and let two regulars talk over coffee instead.\n\nPeople skip feature tours. They stay for a scene."
  },
  contra: {
    channel: "Contra Community",
    meta: "600 chars · 4 tags",
    text: "New 15s commercial for Papa. (heypapa.pro).\n\nThe brief was simple: explain an ad-photo tool without making another forgettable screen recording.\n\nAlmost every app commercial plays it safe and shows the dashboard immediately. We went the other way and spent the spot on a small-town diner conversation, holding the product reveal for the final three seconds.\n\nMade solo using AI video tools and careful manual editing so every frame, label, and line holds up on a real feed. If your brand needs a story-led 30s spot or a pair of 15s ads, I am opening five founding slots at $490 before moving to $990."
  }
};

export function renderLandingPage(): string {

  return `<!doctype html>
<html lang="en">
<head>
  ${siteHead("/", "Cutroom: turn a video into LinkedIn, X and Contra posts", "One video in, three drafts you'd actually post, in your own voice. Works in Claude, ChatGPT or Grok Build. Free, with no account.")}
  ${appData()}
</head>
<body>
  ${siteNav("home")}

  <main>
    <section class="hero-band">
      ${heroPhoto("hills", "center 45%")}
      <div class="hero">
        <h1>One video in. Three drafts you&rsquo;d actually post.</h1>
        <p class="sub">LinkedIn, X, and Contra. Connects to Claude, ChatGPT or Grok Build over MCP.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/connect">Connect MCP</a>
          <a class="btn btn-hero-secondary" href="/pricing">Free, no account</a>
        </div>
      </div>
    </section>

    <div class="wrap">
      <section class="shell" aria-label="Sample output from Make That Two">
        <div class="shell-inner">
          <div class="artifact-bar">
            <span class="file-chip mono">Make That Two</span>
            <div class="tab-group" role="tablist" aria-label="Channel preview" id="hero-tabs">
              <div class="tab-pill" aria-hidden="true"></div>
              <button class="tab-btn" type="button" role="tab" aria-controls="art-card" aria-selected="true" data-ch="linkedin">LinkedIn</button>
              <button class="tab-btn" type="button" role="tab" aria-controls="art-card" aria-selected="false" data-ch="x">X</button>
              <button class="tab-btn" type="button" role="tab" aria-controls="art-card" aria-selected="false" data-ch="contra">Contra</button>
            </div>
          </div>
          <div class="artifact-grid">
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
              <p class="video-note">Launch spot for Papa. (heypapa.pro). Two friends talk over coffee at a small-town diner; the app waits for the end card.</p>
              <dl class="spec-row">
                <div><dt>Runtime</dt><dd class="nums">15s</dd></div>
                <div><dt>Format</dt><dd class="nums">16:9</dd></div>
                <div><dt>Brand</dt><dd>Papa.</dd></div>
              </dl>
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
              </div>
              <div class="post-foot">
                <span class="post-meta" id="art-meta">${SAMPLES.linkedin.meta}</span>
                <div class="cta-row">
                  <button class="btn btn-primary btn-sm copy-fixed" type="button" id="art-copy-btn">Copy post</button>
                  <a class="btn btn-secondary btn-sm" href="/connect">Connect MCP</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <h2>What is Cutroom?</h2>
        <p class="lead">${WHAT_IT_IS} ${WHO_IT_IS_FOR}</p>
      </section>

      ${HOW_IT_WORKS}

      <p class="page-links">Will it sound like you? How long can the video be? Read the <a href="/pricing#questions">questions and answers</a>.</p>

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

      function render(key, animate) {
        currentKey = key;
        var s = samples[key] || samples.linkedin;
        if (animate) {
          card.classList.add("post-swap");
          setTimeout(function () {
            chEl.textContent = s.channel;
            metaEl.textContent = s.meta;
            copyEl.textContent = s.text;
            card.classList.remove("post-swap");
          }, 80);
        } else {
          chEl.textContent = s.channel;
          metaEl.textContent = s.meta;
          copyEl.textContent = s.text;
        }
      }

      wireTabs(document.getElementById("hero-tabs"), function (btn) {
        var next = btn.getAttribute("data-ch");
        if (next !== currentKey) render(next, true);
      });

      copyBtn.addEventListener("click", function () {
        var text = (samples[currentKey] || samples.linkedin).text;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.textContent = "Copied";
            setTimeout(function () { copyBtn.textContent = "Copy post"; }, 1400);
          });
        }
      });

      render("linkedin", false);
    })();
  </script>
</body>
</html>`;
}

export function renderConnectPage(mcpUrl: string): string {
  const addToClaudeUrl = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Cutroom&connectorUrl=${encodeURIComponent(mcpUrl)}`;

  return `<!doctype html>
<html lang="en">
<head>
  ${siteHead("/connect", "Connect Cutroom to Claude, ChatGPT or Grok Build", "Add the Cutroom MCP server to Claude, ChatGPT, Claude Code or Grok Build. Clear steps for each app, with no email and no account.")}
  <noscript><style>.setup[hidden] { display: grid !important; } .shell-tabs { display: none; }</style></noscript>
</head>
<body>
  ${siteNav("connect")}

  <main>
    <section class="hero-band">
      ${heroPhoto("mist", "center 45%")}
      <div class="hero hero-short">
        <h1>Connect Cutroom.</h1>
        <p class="sub">Pick your app. No email, no account.</p>
      </div>
    </section>

    <div class="wrap">
      <section class="shell" aria-label="Setup">
        <div class="shell-inner">
          <div class="shell-tabs">
            <div class="tab-group" role="tablist" aria-label="Your app" id="app-tabs">
              <div class="tab-pill" aria-hidden="true"></div>
              <button class="tab-btn" type="button" role="tab" id="tab-claude" aria-controls="claude" aria-selected="true">Claude</button>
              <button class="tab-btn" type="button" role="tab" id="tab-chatgpt" aria-controls="chatgpt" aria-selected="false">ChatGPT</button>
              <button class="tab-btn" type="button" role="tab" id="tab-other" aria-controls="other" aria-selected="false">Other apps</button>
            </div>
          </div>

          <div class="setup" id="claude" role="tabpanel" aria-labelledby="tab-claude">
            <div class="setup-act">
              <h2>Claude</h2>
              <p>Works on every plan. Free allows one custom connector. On Team and Enterprise, an owner adds it first.</p>
              <a class="btn btn-primary" href="${escapeHtml(addToClaudeUrl)}" target="_blank" rel="noreferrer">Add to Claude</a>
              <p class="small">Opens Claude with the address filled in.</p>
            </div>
            <ol class="steps setup-steps">
              <li><h3>Add it</h3><p>Select Add to Claude, then confirm the name and address.</p></li>
              <li><h3>Approve once</h3><p>Select Connect. Cutroom creates your private workspace.</p></li>
              <li><h3>Start your first draft</h3>${startChat("Claude", "https://claude.ai/new?q=", "say-claude", "Set up Cutroom", "The message is filled in. Select Send. If the box is empty, copy this:")}</li>
            </ol>
          </div>

          <div class="setup" id="chatgpt" role="tabpanel" aria-labelledby="tab-chatgpt" hidden>
            <div class="setup-act">
              <h2>ChatGPT</h2>
              <p>Use a computer. OpenAI lists custom MCP servers for Business, Enterprise and Edu. Other plans can differ.</p>
              <a class="btn btn-primary" id="add-chatgpt" href="https://chatgpt.com/plugins" target="_blank" rel="noreferrer">Add to ChatGPT</a>
              <p class="small" id="chatgpt-note" role="status">Copies the address and opens ChatGPT.</p>
              ${copyBox("chatgpt-url", mcpUrl, "Copy server address")}
            </div>
            <ol class="steps setup-steps">
              <li><h3>Add a server</h3><p>In Plugins, select plus, then Add custom MCP server.</p></li>
              <li><h3>Paste the address</h3><p>Name it Cutroom. Paste the address under Connection and select OAuth.</p></li>
              <li><h3>Create and approve</h3><p>Read the warning, select Create as a plugin, install it, then connect your workspace.</p></li>
              <li><h3>Start your first draft</h3>${startChat("ChatGPT", "https://chatgpt.com/?prompt=", "say-chatgpt", "Set up Cutroom", "The message is filled in. Type @, select Cutroom, then select Send. If the box is empty, copy this:")}</li>
            </ol>
          </div>

          <div class="setup" id="other" role="tabpanel" aria-labelledby="tab-other" hidden>
            <div class="setup-act">
              <h2>Other apps</h2>
              <p>Use this address in any app that supports remote MCP servers with OAuth.</p>
              ${copyBox("mcp-url", mcpUrl, "Copy server address")}
            </div>
            <ol class="steps setup-steps">
              <li><h3>Run one command</h3>
                <p>Claude Code</p>${copyBox("cli-cmd", `claude mcp add --transport http cutroom ${mcpUrl}`, "Copy Claude Code command")}
                <p style="margin-top:14px">Grok Build</p>${copyBox("grok-cmd", `grok mcp add --transport http cutroom ${mcpUrl}`, "Copy Grok Build command")}
              </li>
              <li><h3>Approve once</h3><p>Sign in from <code>/mcp</code> in Claude Code or <code>/mcps</code> in Grok Build. Your browser opens the approval page.</p></li>
              <li><h3>Send this</h3>${copyBox("say-other", "Set up Cutroom", "Copy message")}</li>
            </ol>
          </div>
        </div>
      </section>

      ${HOW_IT_WORKS}

      <p class="page-links">Already connected? Open your <a href="/connect/settings">workspace settings</a> to see your key, disconnect an app or delete your drafts.</p>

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
      var linked = document.getElementById("tab-" + location.hash.slice(1));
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
  ${siteHead("/pricing", "Cutroom pricing: free video to post drafts, no account", "Cutroom is free. No email, no account and no payment card. See why, what you need, the limits, and answers about voice, editing and privacy.")}
  ${faqData()}
</head>
<body>
  ${siteNav("pricing")}

  <main>
    <section class="hero-band">
      ${heroPhoto("tree", "82% 100%")}
      <div class="hero">
        <p class="hero-price nums" aria-hidden="true">$0</p>
        <h1>Cutroom is free.</h1>
        <p class="sub">No email, no account, no payment card.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/connect">Connect MCP</a>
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
            <p>The expensive work happens in apps you already use. Your assistant writes the drafts. Your own Gemini tab watches the video.</p>
            <p>Cutroom gives them the instructions and keeps your voice and drafts together. That needs only a small database, and a11 Studio runs it.</p>
          </div>
        </div>
      </section>

      <section class="section">
        <h2>What you need</h2>
        <div class="trio">
          <div><h3>An assistant</h3><p>Claude works on every plan, Free included. ChatGPT needs custom MCP servers, which OpenAI lists for Business, Enterprise and Edu. Grok Build also works.</p></div>
          <div><h3>A Google account</h3><p>You open Gemini in your own browser to watch the video.</p></div>
          <div><h3>Your own words</h3><p>Paste 3 to 5 posts, emails or messages, so the drafts sound like you.</p></div>
        </div>
        <p class="small" style="margin:20px 0 0">Those apps have their own prices and limits. You pay them directly, or use their free plans.</p>
      </section>

      <section class="section split" style="row-gap:20px">
        <h2>What free includes</h2>
        <div>
          <dl class="limits">
            <div><dt>Storage each day</dt><dd>${limits.dayMb} MB</dd></div>
            <div><dt>Storage in total</dt><dd>${limits.totalMb} MB</dd></div>
            <div><dt>Changes each minute</dt><dd>${limits.writesPerMinute}</dd></div>
            <div><dt>Web pages read each day</dt><dd>${limits.dayPages}</dd></div>
          </dl>
          <p class="small">1 MB holds about 70,000 English words, because search needs a second copy of your text. Each saved edit counts. All free workspaces also share ${limits.allDayMb} MB a day, ${limits.allTotalMb} MB in total, and ${limits.allDayPages} web pages a day or ${limits.allMonthPages} a month. If storage is full you cannot save, but you can still read and copy your drafts.</p>
        </div>
      </section>

      <section class="section" id="questions">
        <h2>Questions creators ask</h2>
        <div class="split">
          ${questions("Your drafts", DRAFT_QUESTIONS)}
          ${questions("Cost, privacy and leaving", COST_QUESTIONS)}
        </div>
      </section>

      ${SITE_FOOTER}
    </div>
  </main>
</body>
</html>`;
}

/** Checked against every outside request in convex/ on 27 December 2026. Change it when a service is added or removed. */
export function renderSubprocessorsPage(): string {
  return `<!doctype html>
<html lang="en">
<head>
  ${siteHead("/subprocessors", "Cutroom sub-processors: who handles your data", "The two services that handle Cutroom data, what each one receives and when. Also: the apps you choose yourself, and what a page visit loads.")}
</head>
<body>
  ${siteNav()}

  <main>
    <div class="wrap doc">
      <h1>Sub-processors</h1>
      <p class="lead">Two services handle data for Cutroom: Convex and Anchor Browser. This list was checked against the code on 27 December 2026.</p>

      <section class="section">
        <h2>Services that Cutroom uses</h2>
        <div class="services">
          <div>
            <h3>Convex</h3>
            <dl>
              <div><dt>Job</dt><dd>Runs Cutroom, stores your workspace and serves these pages.</dd></div>
              <div><dt>Receives</dt><dd>Your brand voice, video notes, drafts, the names of the apps you connect, and your network address with each request.</dd></div>
              <div><dt>When</dt><dd>Each time you or your assistant uses Cutroom.</dd></div>
              <div><dt>Their pages</dt><dd><a href="https://www.convex.dev/security">Security</a> and <a href="https://www.convex.dev/legal/subprocessors">sub-processors</a></dd></div>
            </dl>
          </div>
          <div>
            <h3>Anchor Browser</h3>
            <dl>
              <div><dt>Job</dt><dd>Opens public web pages, so your assistant can read them. Also researches questions for the owner of this site.</dd></div>
              <div><dt>Receives</dt><dd>The addresses of those pages, such as your website or a post you published. For the owner, also the research question. Cutroom does not send it your saved voice, notes or drafts.</dd></div>
              <div><dt>When</dt><dd>Only when your assistant reads a web page or checks a published post. Research is for the owner only.</dd></div>
              <div><dt>Their pages</dt><dd><a href="https://docs.anchorbrowser.io/security">Security</a> and <a href="https://trust.anchorbrowser.io/">trust portal</a></dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section class="section">
        <h2>Apps that you choose</h2>
        <div class="trio">
          <div><h3>Your assistant</h3><p>Claude, ChatGPT or Grok Build writes the drafts and sees the chat, your voice and your notes. You use your own account, under that company's terms.</p></div>
          <div><h3>Gemini</h3><p>You add the video to your own Google account. Cutroom does not connect to Gemini and does not receive the video file.</p></div>
          <div><h3>LinkedIn, X and Contra</h3><p>You post there yourself. Cutroom does not connect to these accounts.</p></div>
        </div>
      </section>

      <section class="section">
        <h2>What a page visit loads</h2>
        <p class="lead">Convex serves the pages and photos. The sample video on the home page comes from commercial.a11studio.pro, the website of a11 Studio, which runs on Render. The pages have no advertising or analytics scripts.</p>
      </section>

      <p class="page-links">To delete your data, open your <a href="/connect/settings">workspace settings</a>.</p>

      ${SITE_FOOTER}
    </div>
  </main>
</body>
</html>`;
}
