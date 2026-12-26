export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface LandingContextData {
  tagline: string;
  coreThesis: string;
  domain: string;
  bannedCliches: string[];
  prohibitedVerticals: string[];
  maxAvgSentenceWords: number;
  draftCount: number;
  skillCount: number;
}

const FAVICON_LINK = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141414'/%3E%3Crect x='7' y='9' width='18' height='14' rx='2.5' fill='none' stroke='%23fafafa' stroke-width='2'/%3E%3Ccircle cx='22' cy='10' r='2.8' fill='%23fafafa'/%3E%3C/svg%3E" />`;

// Design system: Fluid Functionalism surface ladder, concentric radii, spring tiers,
// fluid sliding hover highlight, and Mobbin monochrome high-contrast restraint.
const SHARED_STYLES = `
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
  --warn-bg: #f5f5f5;
  --warn-ink: #3d3d3d;
  --shadow-1: 0 1px 2px rgba(0, 0, 0, 0.04), 0 0 0 1px var(--ring);
  --shadow-2: 0 2px 6px rgba(0, 0, 0, 0.04), 0 12px 32px -12px rgba(0, 0, 0, 0.08), 0 0 0 1px var(--ring);
  --r-outer: 20px;
  --r-inner: 13px;
  --r-pill: 9999px;
  --spring-fast: 80ms cubic-bezier(0.23, 1, 0.32, 1);
  --spring-mod: 160ms cubic-bezier(0.23, 1, 0.32, 1);
  --exit-fast: 60ms ease-in;
  --exit-mod: 120ms ease-in;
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
    --warn-bg: #262626;
    --warn-ink: #e5e5e5;
    --shadow-1: 0 1px 2px rgba(0, 0, 0, 0.25), 0 0 0 1px var(--ring);
    --shadow-2: 0 12px 36px -12px rgba(0, 0, 0, 0.55), 0 0 0 1px var(--ring);
  }
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: var(--floor);
  color: var(--ink);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 14px;
  line-height: 20px;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
a { color: inherit; }
button, input, textarea { font: inherit; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 0 20px; }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.nums { font-variant-numeric: tabular-nums; }

/* Header */
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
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
  min-height: 44px;
}
.brand-mark {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.brand-mark::after {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 2px;
  border: 1.5px solid var(--surface);
}
.nav-links { display: flex; align-items: center; gap: 4px; }
.nav-links a.nav-text {
  text-decoration: none;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-2);
  min-height: 44px;
  padding: 0 12px;
  border-radius: var(--r-pill);
  display: inline-flex;
  align-items: center;
  transition: color var(--spring-fast), background-color var(--spring-fast);
}
@media (max-width: 560px) {
  .nav-hide-sm { display: none !important; }
}

/* Controls */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 20px;
  border-radius: var(--r-pill);
  font-size: 14px;
  font-weight: 500;
  letter-spacing: -0.01em;
  text-decoration: none;
  border: 1px solid transparent;
  cursor: pointer;
  background: transparent;
  color: var(--ink);
  transition: transform var(--spring-fast), opacity var(--spring-fast), background-color var(--spring-fast), border-color var(--spring-fast);
}
.btn:active:not(:disabled) { transform: scale(0.97); }
.btn-primary,
.nav-links a.btn-primary {
  background: var(--cta-bg);
  color: var(--cta-ink);
}
.btn-secondary,
.nav-links a.btn-secondary {
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-1);
}
.btn-ghost {
  color: var(--ink-2);
  padding: 0 12px;
}
.btn-sm {
  min-height: 36px;
  padding: 0 14px;
  font-size: 13px;
}
@media (max-width: 640px) {
  .btn-sm { min-height: 44px; }
}

/* Fluid Hover segmented tabs */
.tab-group {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding: 4px;
  border-radius: var(--r-pill);
  background: var(--sunken);
  box-shadow: inset 0 0 0 1px var(--ring);
  gap: 2px;
}
.tab-pill {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--shadow-1);
  pointer-events: none;
  transform: translateX(0);
  width: 0;
  transition: transform var(--spring-mod), width var(--spring-mod), opacity var(--spring-fast);
}
.tab-btn {
  position: relative;
  z-index: 1;
  min-height: 36px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--r-pill);
  background: transparent;
  color: var(--ink-2);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: color var(--spring-fast), transform var(--spring-fast);
}
.tab-btn:active { transform: scale(0.97); }
.tab-btn[aria-selected="true"] { color: var(--ink); }
@media (max-width: 640px) {
  .tab-group { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); width: 100%; }
  .tab-btn { min-height: 44px; padding: 0 8px; width: 100%; }
}

@media (hover: hover) and (pointer: fine) {
  .nav-links a.nav-text:hover { color: var(--ink); background: var(--hover); }
  .btn-primary:hover { opacity: 0.88; }
  .btn-secondary:hover { background: var(--sunken); }
  .btn-ghost:hover { color: var(--ink); background: var(--hover); }
  .tab-btn[aria-selected="false"]:hover { color: var(--ink); }
}

/* Hero (Mobbin generous whitespace + tight negative tracking) */
.hero {
  padding: 64px 0 40px;
  text-align: center;
  max-width: 720px;
  margin: 0 auto;
}
.hero h1 {
  margin: 0;
  font-size: clamp(36px, 6vw, 60px);
  font-weight: 600;
  line-height: 1.03;
  letter-spacing: -0.035em;
}
.hero p.sub {
  margin: 18px auto 28px;
  font-size: 17px;
  line-height: 1.48;
  color: var(--ink-2);
  max-width: 44ch;
  letter-spacing: -0.01em;
}
.cta-row {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}
@media (max-width: 640px) {
  .hero { padding: 40px 0 28px; text-align: left; }
  .hero p.sub { margin-left: 0; }
  .cta-row { justify-content: flex-start; }
}

/* Concentric Hero Artifact Shell */
.shell {
  padding: 6px;
  border-radius: var(--r-outer);
  background: var(--sunken);
  box-shadow: var(--shadow-2);
  margin: 8px 0 88px;
}
.shell-inner {
  border-radius: var(--r-inner);
  background: var(--surface);
  overflow: hidden;
  box-shadow: 0 0 0 1px var(--ring);
}
.artifact-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--ring);
  flex-wrap: wrap;
}
.file-chip {
  font-size: 12px;
  color: var(--ink-2);
  font-weight: 500;
}
.artifact-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.32fr);
}
@media (max-width: 820px) {
  .artifact-grid { grid-template-columns: 1fr; }
}
.col-in {
  padding: 24px;
  border-right: 1px solid var(--ring);
  background: var(--floor);
}
@media (max-width: 820px) {
  .col-in { border-right: 0; border-bottom: 1px solid var(--ring); }
}
.col-out {
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 18px;
}
.kicker {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--ink-3);
}
.film-title {
  margin: 6px 0 4px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.timeline {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  margin: 18px 0 14px;
}
.seg {
  padding: 10px 10px 9px;
  border-radius: 8px;
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--ring);
  min-width: 0;
}
.seg-t { font-size: 11px; color: var(--ink-3); font-variant-numeric: tabular-nums; white-space: nowrap; }
.seg-l { font-size: 12px; font-weight: 500; color: var(--ink); margin-top: 2px; white-space: nowrap; }
@media (max-width: 640px) {
  .seg { padding: 8px 6px; }
  .seg-t { font-size: 10px; }
  .seg-l { font-size: 11px; }
}
.spec-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding-top: 14px;
  border-top: 1px solid var(--ring);
  font-size: 12px;
}
.spec-row dt { color: var(--ink-3); font-size: 11px; margin-bottom: 2px; }
.spec-row dd { margin: 0; color: var(--ink); font-weight: 500; }

/* Post preview surface */
.post-card {
  transition: opacity var(--spring-mod), transform var(--spring-mod);
}
.post-swap { opacity: 0; transform: translateY(4px); }
.post-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.post-who strong { display: block; font-size: 13px; font-weight: 600; letter-spacing: -0.01em; }
.post-who span { display: block; font-size: 12px; color: var(--ink-3); }
.post-body {
  white-space: pre-wrap;
  font-size: 15px;
  line-height: 1.58;
  color: var(--ink);
  letter-spacing: -0.005em;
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
.post-meta { font-size: 12px; color: var(--ink-3); font-variant-numeric: tabular-nums; }

/* Open editorial sections (no wall of cards) */
.band {
  padding: 56px 0;
  border-top: 1px solid var(--ring);
}
.band-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: 32px;
  align-items: start;
}
@media (max-width: 760px) {
  .band { padding: 40px 0; }
  .band-grid { grid-template-columns: 1fr; gap: 16px; }
}
.band h2 {
  margin: 0;
  font-size: 28px;
  line-height: 1.12;
  letter-spacing: -0.03em;
  font-weight: 600;
}
.band p.lead {
  margin: 0;
  font-size: 16px;
  line-height: 1.58;
  color: var(--ink-2);
  max-width: 52ch;
}
.rules-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
}
.rules-list li {
  display: grid;
  grid-template-columns: 32px 1fr;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid var(--ring);
  align-items: baseline;
}
.rules-list li:first-child { padding-top: 0; }
.rules-list li:last-child { border-bottom: 0; padding-bottom: 0; }
.rules-list .idx { font-size: 12px; color: var(--ink-3); font-variant-numeric: tabular-nums; }
.rules-list strong { display: block; font-size: 15px; font-weight: 600; margin-bottom: 2px; }
.rules-list span { color: var(--ink-2); font-size: 14px; }

.faq-list { display: grid; }
.faq-item { padding: 16px 0; border-bottom: 1px solid var(--ring); }
.faq-item:first-child { padding-top: 0; }
.faq-item:last-child { border-bottom: 0; padding-bottom: 0; }
.faq-item h3 { margin: 0 0 4px; font-size: 15px; font-weight: 600; letter-spacing: -0.01em; }
.faq-item p { margin: 0; font-size: 14px; color: var(--ink-2); max-width: 56ch; }

.end-cta {
  padding: 64px 0;
  border-top: 1px solid var(--ring);
  text-align: center;
}
.end-cta h2 {
  margin: 0 0 20px;
  font-size: clamp(28px, 4vw, 40px);
  letter-spacing: -0.03em;
  line-height: 1.08;
}

footer {
  padding: 24px 0 48px;
  border-top: 1px solid var(--ring);
  font-size: 13px;
  color: var(--ink-3);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
footer a {
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 10px;
  border-radius: var(--r-pill);
  transition: color var(--spring-fast), background-color var(--spring-fast);
}
@media (hover: hover) and (pointer: fine) {
  footer a:hover { color: var(--ink); background: var(--hover); }
}

/* Demo page */
.demo-head { padding: 36px 0 24px; }
.demo-head h1 {
  margin: 0 0 8px;
  font-size: clamp(28px, 4.4vw, 40px);
  letter-spacing: -0.035em;
  line-height: 1.06;
}
.demo-head p { margin: 0; color: var(--ink-2); font-size: 15px; max-width: 56ch; }
.dropzone {
  padding: 6px;
  border-radius: var(--r-outer);
  background: var(--sunken);
  box-shadow: 0 0 0 1px var(--ring);
  transition: background-color var(--spring-fast), box-shadow var(--spring-fast);
}
.dropzone-inner {
  padding: 28px 20px;
  border-radius: var(--r-inner);
  background: var(--surface);
  border: 1px dashed var(--ring-strong);
  text-align: center;
}
.dropzone.drag .dropzone-inner {
  border-color: var(--ink);
  background: var(--hover);
}
.demo-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  gap: 20px;
  margin-top: 20px;
  align-items: start;
}
@media (max-width: 860px) {
  .demo-layout { grid-template-columns: 1fr; }
}
.panel {
  padding: 20px;
  border-radius: 16px;
  background: var(--surface);
  box-shadow: var(--shadow-1);
}
.panel h2 { margin: 0 0 14px; font-size: 15px; font-weight: 600; letter-spacing: -0.01em; }
.field { display: block; margin-top: 14px; }
.field span { display: block; font-size: 12px; font-weight: 500; color: var(--ink-2); margin-bottom: 6px; }
input[type="text"], textarea {
  width: 100%;
  min-height: 44px;
  border: 0;
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 14px;
  line-height: 1.5;
  background: var(--floor);
  color: var(--ink);
  box-shadow: inset 0 0 0 1px var(--ring);
  outline: none;
  transition: box-shadow var(--spring-fast), background-color var(--spring-fast);
}
input[type="text"]:focus, textarea:focus {
  box-shadow: inset 0 0 0 1.5px var(--ink);
  background: var(--surface);
}
textarea { resize: vertical; }
video.preview {
  width: 100%;
  border-radius: 10px;
  background: #000;
  display: block;
}
.thumbs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }
.thumb figure { margin: 0; }
.thumb img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 8px; display: block; box-shadow: 0 0 0 1px var(--ring); }
.thumb figcaption { font-size: 11px; color: var(--ink-3); margin-top: 4px; font-variant-numeric: tabular-nums; }
.meta-list {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 6px;
  font-size: 13px;
  color: var(--ink-2);
}
.meta-list strong { color: var(--ink); font-weight: 500; }
.note-bar {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--warn-bg);
  color: var(--warn-ink);
  font-size: 13px;
}
.checklist {
  margin: 14px 0 0;
  padding: 14px 0 0 18px;
  border-top: 1px solid var(--ring);
  font-size: 13px;
  color: var(--ink-2);
  display: grid;
  gap: 4px;
}
.hidden { display: none !important; }
@media (prefers-reduced-motion: reduce) {
  .btn, .tab-btn, .tab-pill, .post-card, .dropzone { transition: none; }
  .post-swap { opacity: 1; transform: none; }
}
`;

const FLUID_TAB_SCRIPT = `
function wireFluidTabs(groupEl, onSelect) {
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
  buttons.forEach(function (btn) {
    btn.addEventListener("mouseenter", function () { moveTo(btn, false); });
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
      moveTo(btn, false);
      onSelect(btn);
    });
  });
  groupEl.addEventListener("mouseleave", function () { moveTo(activeBtn(), false); });
  window.addEventListener("resize", function () { moveTo(activeBtn(), true); });
  requestAnimationFrame(function () { moveTo(activeBtn(), true); });
}
`;

export function renderLandingPage(data: LandingContextData): string {
  const safeDomain = escapeHtml(data.domain.replace(/^https?:\/\//, ""));
  const safeThesis = escapeHtml(data.coreThesis);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  ${FAVICON_LINK}
  <title>Cutroom: Content from films you already shoot</title>
  <meta name="description" content="Drop a finished film or note. Get LinkedIn, X, and Contra drafts written in your own voice, with zero extra LLM API bills." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600&display=swap" rel="stylesheet" />
  <style>${SHARED_STYLES}</style>
</head>
<body>
  <div class="wrap">
    <header class="nav">
      <a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span>Cutroom</a>
      <nav class="nav-links" aria-label="Primary">
        <a class="nav-text nav-hide-sm" href="#workflow">Workflow</a>
        <a class="nav-text nav-hide-sm" href="#faq">FAQ</a>
        <a class="nav-text" href="/mcp">MCP</a>
        <a class="btn btn-secondary btn-sm" href="/demo">Open demo</a>
      </nav>
    </header>

    <main>
      <section class="hero">
        <h1>Turn films into posts worth publishing.</h1>
        <p class="sub">Drop a video. Review three channel drafts in your voice. Post manually with zero API bills.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/demo">Try the demo</a>
          <a class="btn btn-ghost" href="/mcp">Connect MCP</a>
        </div>
      </section>

      <section class="shell" aria-label="Sample output from Make That Two">
        <div class="shell-inner">
          <div class="artifact-bar">
            <span class="file-chip mono">Make That Two · 15s · 16:9</span>
            <div class="tab-group" role="tablist" aria-label="Channel preview" id="hero-tabs">
              <div class="tab-pill" aria-hidden="true"></div>
              <button class="tab-btn" type="button" role="tab" aria-selected="true" data-ch="linkedin">LinkedIn</button>
              <button class="tab-btn" type="button" role="tab" aria-selected="false" data-ch="x">X</button>
              <button class="tab-btn" type="button" role="tab" aria-selected="false" data-ch="contra">Contra</button>
            </div>
          </div>
          <div class="artifact-grid">
            <div class="col-in">
              <div class="kicker">Source film</div>
              <div class="film-title">Make That Two</div>
              <p style="margin:0;color:var(--ink-2);font-size:13px;">Built for Papa. (heypapa.pro). Two men in a Minnesota diner. One talks while the other stirs coffee. Tight cut at 00:07. End card at 00:12.</p>

              <div class="timeline" aria-label="Film timeline">
                <div class="seg">
                  <div class="seg-t">00:00-00:06</div>
                  <div class="seg-l">Wide diner</div>
                </div>
                <div class="seg">
                  <div class="seg-t">00:07-00:11</div>
                  <div class="seg-l">Punch-in</div>
                </div>
                <div class="seg">
                  <div class="seg-t">00:12-00:15</div>
                  <div class="seg-l">End card</div>
                </div>
              </div>

              <dl class="spec-row">
                <div><dt>Runtime</dt><dd class="nums">15.0s</dd></div>
                <div><dt>Canvas</dt><dd class="nums">1920x1080</dd></div>
                <div><dt>Frame rate</dt><dd class="nums">24 fps</dd></div>
              </dl>
            </div>

            <div class="col-out">
              <div class="post-card" id="art-card">
                <div class="post-head">
                  <div class="post-who">
                    <strong id="art-author">a11 Studio</strong>
                    <span id="art-channel">LinkedIn Company Page · Sample draft</span>
                  </div>
                </div>
                <div class="post-body" id="art-copy"></div>
              </div>
              <div class="post-foot">
                <span class="post-meta" id="art-meta">501 chars · Story &amp; craft note</span>
                <div class="cta-row">
                  <button class="btn btn-primary btn-sm" type="button" id="art-copy-btn">Copy post</button>
                  <a class="btn btn-secondary btn-sm" href="/demo">Drop your video</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="band" id="workflow">
        <div class="band-grid">
          <h2>Built for solo studios that already ship.</h2>
          <ul class="rules-list">
            <li>
              <span class="idx">01</span>
              <div>
                <strong>Inspect in the browser</strong>
                <span>Drop an .mp4 to read specs, aspect ratio, and three preview frames locally. Nothing uploads.</span>
              </div>
            </li>
            <li>
              <span class="idx">02</span>
              <div>
                <strong>Write in your own voice</strong>
                <span>Grounded in ${safeDomain}. Core rule: &ldquo;${safeThesis}&rdquo; Zero external LLM keys.</span>
              </div>
            </li>
            <li>
              <span class="idx">03</span>
              <div>
                <strong>Format per platform</strong>
                <span>LinkedIn gets a craft story. X gets one sharp observation. Contra gets a project case note.</span>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section class="band" id="faq">
        <div class="band-grid">
          <h2>Questions</h2>
          <div class="faq-list">
            <div class="faq-item">
              <h3>Does Cutroom post for me?</h3>
              <p>No. You copy the final draft and post manually on LinkedIn, X, or Contra.</p>
            </div>
            <div class="faq-item">
              <h3>Do I need an OpenAI or Anthropic API key?</h3>
              <p>No. Claude or Grok Build connects over MCP and uses your existing subscription.</p>
            </div>
            <div class="faq-item">
              <h3>What happens to videos dropped on the demo?</h3>
              <p>They stay on your device. Cutroom reads metadata and frames inside your browser tab.</p>
            </div>
            <div class="faq-item">
              <h3>Is this free?</h3>
              <p>Yes. Cutroom is an open-source MVP running on Convex and Anchor Browser free tiers (${data.draftCount} drafts, ${data.skillCount} playbooks).</p>
            </div>
          </div>
        </div>
      </section>

      <section class="end-cta">
        <h2>Try it on your next film.</h2>
        <div class="cta-row">
          <a class="btn btn-primary" href="/demo">Try the demo</a>
          <a class="btn btn-secondary" href="https://github.com/han669669/cutroom-content-engine" target="_blank" rel="noreferrer">View source</a>
        </div>
      </section>
    </main>

    <footer>
      <div>Cutroom. Your written content that made the cut.</div>
      <div>
        <a href="/demo">Demo</a>
        <a href="/mcp">MCP</a>
        <a href="/api/voice">Voice JSON</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="/health">Health</a>
      </div>
    </footer>
  </div>

  <script>
    (function () {
      ${FLUID_TAB_SCRIPT}
      var samples = {
        linkedin: {
          channel: "LinkedIn Company Page · Sample draft",
          meta: "501 chars · Story & craft note",
          text: "I built a 15-second ad for Papa. and kept the app off screen until 00:12.\\n\\nStatic ad tools look identical in screen recordings. So the whole spot sits at a Minnesota diner counter: one symmetrical wide shot, one guy talking while his friend stirs coffee, and one punch-in cut at 00:07.\\n\\nThree seconds is plenty for a logo and a URL. Spend the other twelve giving people a scene they might watch twice.\\n\\nWritten, directed, and edited solo in Singapore. Script agreed before payment. $490 founding rate."
        },
        x: {
          channel: "X Company Account · Sample draft",
          meta: "202/280 chars · No links, no hashtags",
          text: "Put two guys at a Minnesota diner counter for the first 12 seconds of a software ad.\\n\\nNo screen recording. One punch-in at 00:07. End card at 00:12.\\n\\nProduct only needs three seconds if the scene holds."
        },
        contra: {
          channel: "Contra Community Feed · Sample draft",
          meta: "376 chars · Add work to profile",
          text: "15s launch spot for Papa. (heypapa.pro).\\n\\nBrief: explain an ad-photo tool without recording a browser walkthrough.\\n\\nCut: symmetrical wide shot at a Minnesota diner counter (00:00 to 00:06), punch-in cut at 00:07, end card at 00:12. Exported 16:9, 1920x1080, 24fps with Remotion and AI video tools.\\n\\nSolo writer, director, and editor in Singapore. Script agreed before payment."
        }
      };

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

      wireFluidTabs(document.getElementById("hero-tabs"), function (btn) {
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

export function renderDemoPage(data: LandingContextData): string {
  const voiceConfigJson = JSON.stringify({
    domain: data.domain,
    coreThesis: data.coreThesis,
    bannedCliches: data.bannedCliches,
    prohibitedVerticals: data.prohibitedVerticals,
    maxAvgSentenceWords: data.maxAvgSentenceWords,
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  ${FAVICON_LINK}
  <title>Cutroom Demo: Drop a video, get posting kits</title>
  <meta name="description" content="Drop a video locally to capture preview frames and draft LinkedIn, X, and Contra posts in your voice." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600&display=swap" rel="stylesheet" />
  <style>${SHARED_STYLES}</style>
</head>
<body>
  <div class="wrap">
    <header class="nav">
      <a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span>Cutroom</a>
      <nav class="nav-links" aria-label="Primary">
        <a class="nav-text nav-hide-sm" href="/">Overview</a>
        <a class="nav-text" href="/mcp">MCP</a>
        <a class="nav-text nav-hide-sm" href="/llms.txt">llms.txt</a>
      </nav>
    </header>

    <main style="padding-bottom:64px;">
      <div class="demo-head">
        <h1>Draft three posts from one film.</h1>
        <p>Drop a video below. It stays in your browser while Cutroom extracts metadata, preview frames, and platform-native drafts.</p>
      </div>

      <div class="dropzone" id="dropzone">
        <div class="dropzone-inner">
          <p style="margin:0 0 4px;font-weight:600;font-size:15px;">Drop an .mp4, .mov, or .webm file</p>
          <p style="margin:0 0 16px;font-size:13px;color:var(--ink-2);">Or pick a local file, or load Make That Two (15s, 16:9).</p>
          <div class="cta-row">
            <label class="btn btn-primary" for="file-input">Choose video file</label>
            <input class="hidden" id="file-input" type="file" accept="video/*,image/*" />
            <button class="btn btn-secondary" type="button" id="load-sample">Load Make That Two</button>
          </div>
        </div>
      </div>

      <div class="demo-layout">
        <div class="panel">
          <h2>Source film</h2>
          <div id="video-area" class="hidden">
            <video id="video-preview" class="preview" controls playsinline muted></video>
            <div id="thumbs" class="thumbs"></div>
          </div>
          <ul class="meta-list" id="video-meta">
            <li><strong>Status:</strong> Waiting for a video file or sample.</li>
          </ul>
          <div id="aspect-note" class="hidden"></div>

          <label class="field">
            <span>Film or project title</span>
            <input id="in-title" type="text" placeholder="Make That Two" />
          </label>
          <label class="field">
            <span>What problem made you shoot this?</span>
            <input id="in-problem" type="text" placeholder="Static ad tools look boring in screen recordings." />
          </label>
          <label class="field">
            <span>What happens on screen?</span>
            <textarea id="in-notes" rows="4" placeholder="Setting, the cut or turn, and where the logo lands."></textarea>
          </label>
          <label class="field">
            <span>Product or URL (optional)</span>
            <input id="in-product" type="text" placeholder="Papa. (heypapa.pro)" />
          </label>
          <div class="cta-row" style="margin-top:16px;justify-content:flex-start;">
            <button class="btn btn-primary" type="button" id="btn-generate">Refresh drafts</button>
            <button class="btn btn-secondary" type="button" id="btn-copy-prompt">Copy MCP prompt</button>
          </div>
          <div id="qa-box"></div>
        </div>

        <div class="panel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
            <h2 style="margin:0;">Platform draft</h2>
            <span class="post-meta" id="voice-status">Ready</span>
          </div>

          <div class="tab-group" role="tablist" aria-label="Output channel" id="demo-tabs" style="margin-bottom:8px;">
            <div class="tab-pill" aria-hidden="true"></div>
            <button class="tab-btn" type="button" role="tab" aria-selected="true" data-out="linkedin_company">LinkedIn</button>
            <button class="tab-btn" type="button" role="tab" aria-selected="false" data-out="x_company">X</button>
            <button class="tab-btn" type="button" role="tab" aria-selected="false" data-out="contra_community">Contra</button>
          </div>

          <div id="lint-notes"></div>

          <label class="field">
            <span id="out-label">LinkedIn Company Page (0/3000 chars)</span>
            <textarea id="out-copy" rows="10" placeholder="Drop a video or load Make That Two."></textarea>
          </label>

          <div class="cta-row" style="margin-top:14px;justify-content:flex-start;">
            <button class="btn btn-primary" type="button" id="btn-copy-post">Copy post</button>
            <a class="btn btn-secondary" id="out-open" href="https://www.linkedin.com/feed/?shareActive=true" target="_blank" rel="noreferrer">Open LinkedIn</a>
          </div>

          <p id="out-tags" style="margin:14px 0 0;font-size:12px;color:var(--ink-3);"></p>
          <ol id="out-steps" class="checklist"></ol>
        </div>
      </div>
    </main>

    <footer>
      <div>Cutroom. Your written content that made the cut.</div>
      <div>
        <a href="/">Overview</a>
        <a href="/mcp">MCP</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="https://github.com/han669669/cutroom-content-engine" target="_blank" rel="noreferrer">GitHub</a>
      </div>
    </footer>
  </div>

  <script>
    (function () {
      ${FLUID_TAB_SCRIPT}
      var VOICE = ${voiceConfigJson};
      var CHANNELS = {
        linkedin_company: {
          label: "LinkedIn Company Page",
          short: "Open LinkedIn",
          limit: 3000,
          url: "https://www.linkedin.com/feed/?shareActive=true",
          tags: "Hashtags: none needed (keeps the post human).",
          steps: [
            "Copy the post above.",
            "Switch LinkedIn posting identity to the a11 Studio company page.",
            "Read the first two lines to confirm they earn '...see more'.",
            "Attach the video and post manually."
          ]
        },
        x_company: {
          label: "X Company Account",
          short: "Open X",
          limit: 280,
          url: "https://x.com/compose/post",
          tags: "Links left out on purpose. Put the URL in a reply if needed.",
          steps: [
            "Keep length at 280 characters or fewer.",
            "Open X on the company brand account.",
            "Attach the video clip and post manually."
          ]
        },
        contra_community: {
          label: "Contra Community Feed",
          short: "Open Contra",
          limit: 2000,
          url: "https://contra.com/community/for-you",
          tags: "Tags: VideoProduction, Commercials, AIVideo, Storytelling",
          steps: [
            "Copy the post and listed tags.",
            "Click 'What are you working on' in Contra.",
            "Toggle 'Add work to profile' and post manually."
          ]
        }
      };

      var activeChannel = "linkedin_company";
      var videoSpecs = { name: "", durationSec: 0, width: 0, height: 0, sizeMb: "" };
      var drafts = { linkedin_company: "", x_company: "", contra_community: "" };
      var objectUrl = null;

      var dropzone = document.getElementById("dropzone");
      var fileInput = document.getElementById("file-input");
      var loadSampleBtn = document.getElementById("load-sample");
      var videoArea = document.getElementById("video-area");
      var videoEl = document.getElementById("video-preview");
      var thumbsEl = document.getElementById("thumbs");
      var metaEl = document.getElementById("video-meta");
      var aspectNote = document.getElementById("aspect-note");
      var inTitle = document.getElementById("in-title");
      var inProblem = document.getElementById("in-problem");
      var inNotes = document.getElementById("in-notes");
      var inProduct = document.getElementById("in-product");
      var qaBox = document.getElementById("qa-box");
      var outCopy = document.getElementById("out-copy");
      var outLabel = document.getElementById("out-label");
      var outOpen = document.getElementById("out-open");
      var outTags = document.getElementById("out-tags");
      var outSteps = document.getElementById("out-steps");
      var voiceStatus = document.getElementById("voice-status");
      var lintNotes = document.getElementById("lint-notes");
      var btnCopyPost = document.getElementById("btn-copy-post");
      var btnCopyPrompt = document.getElementById("btn-copy-prompt");

      function addMetaRow(label, value) {
        var li = document.createElement("li");
        var strong = document.createElement("strong");
        strong.textContent = label + ": ";
        li.appendChild(strong);
        li.appendChild(document.createTextNode(value));
        metaEl.appendChild(li);
      }

      function stripFillers(text) {
        var removed = [];
        var cleaned = text
          .replace(/,\\s*\\b(um+|uh+|erm|er)\\b\\s*,/gi, function (_m, f) { removed.push(f.toLowerCase()); return " "; })
          .replace(/\\b(um+|uh+|erm|er)\\b[,.\\s]*/gi, function (m) { removed.push(m.replace(/[,.\\s]+$/g, "").toLowerCase()); return ""; })
          .replace(/\\s{2,}/g, " ")
          .replace(/\\s+([,.!?])/g, "$1")
          .trim()
          .replace(/(^|[.!?]\\s+)([a-z])/g, function (_m, p, c) { return p + c.toUpperCase(); });
        return { cleaned: cleaned, removed: removed };
      }

      function lint(text) {
        var lower = text.toLowerCase();
        var warnings = [];
        var violations = [];
        (VOICE.prohibitedVerticals || []).forEach(function (v) {
          var re = new RegExp("\\\\b" + v.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&") + "\\\\b", "i");
          if (re.test(lower)) violations.push("Prohibited vertical: " + v);
        });
        (VOICE.bannedCliches || []).forEach(function (c) {
          var re = new RegExp("\\\\b" + c.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&") + "\\\\b", "i");
          if (re.test(lower)) warnings.push("Cut cliché: " + c);
        });
        if (text.indexOf("!") >= 0) warnings.push("Drop exclamation marks.");
        return { warnings: warnings, violations: violations };
      }

      function renderOutput() {
        var meta = CHANNELS[activeChannel];
        var text = drafts[activeChannel] || "";
        outCopy.value = text;
        outLabel.textContent = meta.label + " (" + text.length + "/" + meta.limit + " chars)";
        outOpen.href = meta.url;
        outOpen.textContent = meta.short;
        outTags.textContent = meta.tags;
        outSteps.textContent = "";
        meta.steps.forEach(function (step) {
          var li = document.createElement("li");
          li.textContent = step;
          outSteps.appendChild(li);
        });
        var l = lint(text);
        var over = text.length > meta.limit;
        var notes = l.violations.concat(over ? ["Exceeds " + meta.limit + " characters."] : [], l.warnings);
        voiceStatus.textContent = notes.length ? notes.length + " note(s)" : "Clean · No clichés";
        lintNotes.textContent = "";
        if (notes.length) {
          var div = document.createElement("div");
          div.className = "note-bar";
          div.textContent = notes.join(" ");
          lintNotes.appendChild(div);
        }
      }

      function buildPlatformDrafts(title, problem, scene, product, specs) {
        var isMakeThatTwo = /make that two/i.test(title) || /halvorsen falls/i.test(scene);
        if (isMakeThatTwo && /static ad/i.test(problem)) {
          return {
            linkedin_company: [
              "I built a 15-second ad for Papa. and kept the app off screen until 00:12.",
              "",
              "Static ad tools look identical in screen recordings. So the whole spot sits at a Minnesota diner counter: one symmetrical wide shot, one guy talking while his friend stirs coffee, and one punch-in cut at 00:07.",
              "",
              "Three seconds is plenty for a logo and a URL. Spend the other twelve giving people a scene they might watch twice.",
              "",
              "Written, directed, and edited solo in Singapore. Script agreed before payment. $490 founding rate."
            ].join("\\n"),
            x_company: [
              "Put two guys at a Minnesota diner counter for the first 12 seconds of a software ad.",
              "",
              "No screen recording. One punch-in at 00:07. End card at 00:12.",
              "",
              "Product only needs three seconds if the scene holds."
            ].join("\\n"),
            contra_community: [
              "15s launch spot for Papa. (heypapa.pro).",
              "",
              "Brief: explain an ad-photo tool without recording a browser walkthrough.",
              "",
              "Cut: symmetrical wide shot at a Minnesota diner counter (00:00 to 00:06), punch-in cut at 00:07, end card at 00:12. Exported 16:9, 1920x1080, 24fps with Remotion and AI video tools.",
              "",
              "Solo writer, director, and editor in Singapore. Script agreed before payment."
            ].join("\\n")
          };
        }

        var dur = specs.durationSec ? Math.round(specs.durationSec) + "-second" : "short";
        var res = specs.width && specs.height ? specs.width + "x" + specs.height : "16:9";
        var productBit = product ? " for " + product : "";
        var cleanProblem = problem.replace(/\\.+$/, "");
        var cleanScene = scene.replace(/\\.+$/, "");

        var li = [
          "I made a " + dur + " film (" + title + ")" + productBit + " to solve one problem: " + cleanProblem.toLowerCase() + ".",
          "",
          cleanScene + ".",
          "",
          "If your product is hard to show in a demo, start with a moment a buyer recognizes. Save the last three seconds for your name and link.",
          "",
          "Written, directed, and edited solo from Singapore. Script agreed before payment."
        ].join("\\n");

        var xRaw = title + productBit + " (" + dur + ").\\n\\n" + cleanScene + ".\\n\\nShow the moment first. Put the logo on the last three seconds.";
        var x = xRaw.length > 280 ? (title + productBit + ".\\n\\n" + cleanScene.slice(0, 140) + ".\\n\\nLogo waits for the last 3s.") : xRaw;
        if (x.length > 280) x = x.slice(0, 277) + "...";

        var contra = [
          title + productBit + " (" + dur + ", " + res + ").",
          "",
          "Brief: " + cleanProblem + ".",
          "",
          "Execution: " + cleanScene + ".",
          "",
          "Solo writer, director, and editor in Singapore. Script agreed before payment."
        ].join("\\n");

        return { linkedin_company: li, x_company: x, contra_community: contra };
      }

      function generateDrafts() {
        var title = (inTitle.value || "Untitled film").trim();
        var problem = (inProblem.value || "Product demos blur together in the feed").trim();
        var rawNotes = (inNotes.value || "").trim();
        var qa = stripFillers(rawNotes);
        var scene = qa.cleaned || "Opens on a quiet human moment and cuts to the brand card at the end";
        var product = (inProduct.value || "").trim();

        drafts = buildPlatformDrafts(title, problem, scene, product, videoSpecs);

        qaBox.textContent = "";
        if (qa.removed.length) {
          var note = document.createElement("div");
          note.className = "note-bar";
          note.textContent = "Removed filler words: " + Array.from(new Set(qa.removed)).join(", ") + ".";
          qaBox.appendChild(note);
        }
        renderOutput();
      }

      function captureKeyframes(video) {
        thumbsEl.textContent = "";
        if (!video.duration || !video.videoWidth) return;
        function fmtClock(sec) {
          var s = Math.max(0, Math.round(sec));
          var m = Math.floor(s / 60);
          var r = s % 60;
          return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
        }
        var t1 = Math.min(1, video.duration * 0.08);
        var t2 = video.duration * 0.5;
        var t3 = Math.max(0, video.duration * 0.88);
        var points = [
          { label: fmtClock(t1) + " · Hook", t: t1 },
          { label: fmtClock(t2) + " · Turn", t: t2 },
          { label: fmtClock(t3) + " · End card", t: t3 }
        ];
        var canvas = document.createElement("canvas");
        canvas.width = 480;
        canvas.height = Math.max(160, Math.round(480 * (video.videoHeight / video.videoWidth)));
        var ctx = canvas.getContext("2d");
        var idx = 0;
        var finished = false;
        function next() {
          if (finished) return;
          if (idx >= points.length || thumbsEl.children.length >= points.length) {
            finished = true;
            video.onseeked = null;
            video.currentTime = 0;
            return;
          }
          var p = points[idx++];
          video.onseeked = function () {
            if (finished) return;
            video.onseeked = null;
            try {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              var url = canvas.toDataURL("image/jpeg", 0.78);
              var wrap = document.createElement("div");
              wrap.className = "thumb";
              var fig = document.createElement("figure");
              var img = document.createElement("img");
              img.src = url;
              img.alt = p.label;
              var cap = document.createElement("figcaption");
              cap.textContent = p.label;
              fig.appendChild(img);
              fig.appendChild(cap);
              wrap.appendChild(fig);
              thumbsEl.appendChild(wrap);
            } catch (_e) {}
            next();
          };
          video.currentTime = p.t;
        }
        next();
      }

      function cleanFilmTitle(filename) {
        var stem = filename.replace(/\\.[^.]+$/, "").replace(/_[a-f0-9]{4,}$/i, "");
        if (/make[-_\\s]that[-_\\s]two/i.test(stem)) return "Make That Two";
        var words = stem
          .split(/[-_\\s]+/)
          .filter(Boolean)
          .filter(function (w) {
            return !/^(16x9|9x16|1x1|4x5|v\\d+|720p|1080p|4k|final|draft)$/i.test(w);
          });
        var cleaned = words.join(" ").trim() || "New film";
        return cleaned.replace(/\\b\\w/g, function (c) { return c.toUpperCase(); });
      }

      function handleFile(file) {
        if (!file) return;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = URL.createObjectURL(file);
        var sizeMb = (file.size / (1024 * 1024)).toFixed(1) + " MB";
        var baseName = cleanFilmTitle(file.name);
        inTitle.value = baseName;
        if (/make that two/i.test(baseName)) {
          inProblem.value = "Static ad tools are dull in screen recordings";
          inNotes.value = "Symmetrical wide shot at a Minnesota diner counter under HALVORSEN FALLS, MINNESOTA. One guy talks for 6s while the other stirs coffee. Tight punch-in at 00:07 for the turn. Papa. end card at 00:12.";
          inProduct.value = "Papa. (heypapa.pro)";
        } else {
          if (!inProblem.value) inProblem.value = "Product demos blur together in the feed";
          if (!inNotes.value) inNotes.value = "Opens on the main scene. Turns halfway through. Brand lands on the final end card.";
        }

        metaEl.textContent = "";
        addMetaRow("File", file.name + " (" + sizeMb + ")");
        if (file.type.indexOf("video/") === 0) {
          videoArea.classList.remove("hidden");
          videoEl.onloadedmetadata = function () {
            videoEl.onloadedmetadata = null;
            videoSpecs = {
              name: file.name,
              durationSec: videoEl.duration,
              width: videoEl.videoWidth,
              height: videoEl.videoHeight,
              sizeMb: sizeMb
            };
            var ratio = videoEl.videoWidth > videoEl.videoHeight ? "16:9" : videoEl.videoHeight > videoEl.videoWidth ? "9:16" : "1:1";
            metaEl.textContent = "";
            addMetaRow("File", file.name + " (" + sizeMb + ")");
            addMetaRow("Duration", videoEl.duration.toFixed(1) + "s");
            addMetaRow("Resolution", videoEl.videoWidth + "x" + videoEl.videoHeight + " (" + ratio + ")");
            aspectNote.classList.remove("hidden");
            aspectNote.className = "note-bar";
            aspectNote.textContent = ratio === "16:9"
              ? "16:9 landscape. Fits LinkedIn, X, and Contra directly."
              : "Vertical framing ready for mobile feeds.";
            captureKeyframes(videoEl);
            generateDrafts();
          };
          videoEl.src = objectUrl;
        } else {
          videoArea.classList.add("hidden");
          aspectNote.classList.add("hidden");
          generateDrafts();
        }
      }

      loadSampleBtn.addEventListener("click", function () {
        videoArea.classList.add("hidden");
        thumbsEl.textContent = "";
        videoSpecs = { name: "make-that-two.mp4", durationSec: 15, width: 1920, height: 1080, sizeMb: "7.0 MB" };
        metaEl.textContent = "";
        addMetaRow("Sample", "Make That Two (15.0s · 1920x1080 · 16:9 · 24fps)");
        addMetaRow("Beats", "00:00-00:06 diner wide · 00:07-00:11 punch-in · 00:12-00:15 Papa. end card");
        aspectNote.className = "note-bar";
        aspectNote.classList.remove("hidden");
        aspectNote.textContent = "16:9 landscape. Fits LinkedIn, X, and Contra directly.";
        inTitle.value = "Make That Two";
        inProblem.value = "Static ad tools are dull in screen recordings";
        inNotes.value = "Symmetrical wide shot at a Minnesota diner counter under HALVORSEN FALLS, MINNESOTA. One guy talks for 6s while the other stirs coffee. Tight punch-in at 00:07 for the turn. Papa. end card at 00:12.";
        inProduct.value = "Papa. (heypapa.pro)";
        generateDrafts();
      });

      fileInput.addEventListener("change", function (e) { handleFile(e.target.files[0]); });
      ["dragenter", "dragover"].forEach(function (ev) {
        dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.add("drag"); });
      });
      ["dragleave", "drop"].forEach(function (ev) {
        dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.remove("drag"); });
      });
      dropzone.addEventListener("drop", function (e) {
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          handleFile(e.dataTransfer.files[0]);
        }
      });

      document.getElementById("btn-generate").addEventListener("click", generateDrafts);
      outCopy.addEventListener("input", function () {
        drafts[activeChannel] = outCopy.value;
        var l = lint(outCopy.value);
        var meta = CHANNELS[activeChannel];
        outLabel.textContent = meta.label + " (" + outCopy.value.length + "/" + meta.limit + " chars)";
        var notes = l.violations.concat(outCopy.value.length > meta.limit ? ["Exceeds " + meta.limit + " characters."] : [], l.warnings);
        voiceStatus.textContent = notes.length ? notes.length + " note(s)" : "Clean · No clichés";
      });

      wireFluidTabs(document.getElementById("demo-tabs"), function (btn) {
        activeChannel = btn.getAttribute("data-out");
        renderOutput();
      });

      btnCopyPost.addEventListener("click", function () {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(outCopy.value).then(function () {
            btnCopyPost.textContent = "Copied";
            setTimeout(function () { btnCopyPost.textContent = "Copy post"; }, 1400);
          });
        }
      });

      btnCopyPrompt.addEventListener("click", function () {
        var prompt = [
          "Write 3 distinct, non-AI-sounding posts for " + VOICE.domain + " using ce-noslop rules (no setup-reversal, no dramatic fragment chains, no em dashes, no clichés).",
          "LinkedIn Company: founder craft story (problem -> decision -> takeaway -> soft offer).",
          "X Company (<=280 chars): one concrete visual beat, no link, no hashtags.",
          "Contra Community: project brief -> execution -> specs -> solo availability.",
          "Film: " + (inTitle.value || "Untitled") + (videoSpecs.durationSec ? " (" + videoSpecs.durationSec.toFixed(1) + "s, " + videoSpecs.width + "x" + videoSpecs.height + ")" : ""),
          "Problem: " + (inProblem.value || ""),
          "Scene: " + (inNotes.value || ""),
          "Product: " + (inProduct.value || ""),
          "Avoid: " + (VOICE.bannedCliches || []).join(", ") + "."
        ].join("\\n");
        if (navigator.clipboard) {
          navigator.clipboard.writeText(prompt).then(function () {
            btnCopyPrompt.textContent = "Copied prompt";
            setTimeout(function () { btnCopyPrompt.textContent = "Copy MCP prompt"; }, 1400);
          });
        }
      });

      loadSampleBtn.click();
    })();
  </script>
</body>
</html>`;
}
