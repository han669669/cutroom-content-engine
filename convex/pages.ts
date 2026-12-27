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
  font-size: 15px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
a { color: inherit; }
.wrap {
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 24px;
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
.nav-text:hover { background: var(--hover); color: var(--ink); }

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
  background: linear-gradient(180deg, #dbe9f5 0%, #c9dff0 52%, #b59a58 100%);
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
  object-position: center 54%;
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
    background: linear-gradient(180deg, #1b222c 0%, #242b33 52%, #3a3322 100%);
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
.hero p.sub {
  margin: 18px auto 0;
  max-width: 520px;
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
  .hero { padding: 48px 20px 140px; }
  .shell { margin-top: -36px; }
  .artifact-bar { padding: 12px 16px; }
  .tab-group { width: 100%; justify-content: space-between; }
  .tab-btn { flex: 1; text-align: center; }
  .post-card { min-height: 500px; }
}

.connect-head {
  max-width: 600px;
  padding: 40px 0 28px;
}
.connect-head h1 {
  margin: 0;
  font-size: clamp(32px, 4.6vw, 44px);
  font-weight: 600;
  letter-spacing: -0.035em;
  line-height: 1.08;
}
.connect-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;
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
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--ink);
  white-space: pre-wrap;
  word-break: break-all;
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
.panel .cta-row { margin-top: auto; justify-content: flex-start; padding-top: 2px; }
.tools-list {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--ring);
}
.tools-list li {
  display: grid;
  grid-template-columns: minmax(0, 220px) minmax(0, 1fr);
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--ring);
  font-size: 13px;
}
.tools-list code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
  color: var(--ink);
}
.tools-list span { color: var(--ink-2); }
.tools-list.steps li { grid-template-columns: 24px 1fr; }
.connect-meta {
  font-size: 12px;
  color: var(--ink-3);
  margin: 20px 0 48px;
}
.connect-meta a { color: var(--ink); text-underline-offset: 3px; }
@media (max-width: 780px) {
  .connect-grid { grid-template-columns: 1fr; }
  .tools-list:not(.steps) li { grid-template-columns: 1fr; gap: 4px; }
}

footer {
  border-top: 1px solid var(--ring);
  padding: 28px 0 44px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--ink-3);
}
footer a {
  text-decoration: none;
  color: var(--ink-3);
  margin-left: 16px;
  transition: color var(--spring-fast);
}
footer a:first-child { margin-left: 0; }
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
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
      moveTo(btn, false);
      onSelect(btn);
    });
  });
  window.addEventListener("resize", function () { moveTo(activeBtn(), true); });
  requestAnimationFrame(function () { moveTo(activeBtn(), true); });
}
`;

export function renderLandingPage(): string {

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  ${FAVICON_LINK}
  <title>Cutroom: One video in, three drafts you'd actually post</title>
  <meta name="description" content="LinkedIn, X, and Contra drafts in your own voice. Connects to Claude or Grok Build over MCP. No API key, no autoposting." />
  <style>${SHARED_STYLES}</style>
</head>
<body>
  <div class="wrap">
    <header class="nav">
      <a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span>Cutroom</a>
      <nav class="nav-links" aria-label="Primary">
        <a class="nav-text" href="https://github.com/han669669/cutroom-content-engine" target="_blank" rel="noreferrer">GitHub</a>
        <a class="btn btn-secondary btn-sm" href="/connect">Connect MCP</a>
      </nav>
    </header>
  </div>

  <main>
    <section class="hero-band">
      <img
        class="hero-photo"
        src="https://images.pexels.com/photos/31934685/pexels-photo-31934685.jpeg?auto=compress&cs=tinysrgb&w=1920"
        width="1920"
        height="1440"
        alt=""
        loading="eager"
        decoding="async"
      />
      <div class="hero-scrim" aria-hidden="true"></div>
      <div class="hero">
        <h1>One video in. Three drafts you&rsquo;d actually post.</h1>
        <p class="sub">LinkedIn, X, and Contra. Connects to Claude or Grok Build over MCP.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/connect">Connect MCP</a>
          <a class="btn btn-hero-secondary" href="https://github.com/han669669/cutroom-content-engine" target="_blank" rel="noreferrer">View source</a>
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
              <button class="tab-btn" type="button" role="tab" aria-selected="true" data-ch="linkedin">LinkedIn</button>
              <button class="tab-btn" type="button" role="tab" aria-selected="false" data-ch="x">X</button>
              <button class="tab-btn" type="button" role="tab" aria-selected="false" data-ch="contra">Contra</button>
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
              <div class="post-card" id="art-card">
                <div class="post-head">
                  <div class="post-who">
                    <strong id="art-author">a11 Studio</strong>
                    <span id="art-channel">LinkedIn Company</span>
                  </div>
                </div>
                <div class="post-body" id="art-copy"></div>
              </div>
              <div class="post-foot">
                <span class="post-meta" id="art-meta">904 chars · No hashtags</span>
                <div class="cta-row">
                  <button class="btn btn-primary btn-sm copy-fixed" type="button" id="art-copy-btn">Copy post</button>
                  <a class="btn btn-secondary btn-sm" href="/connect">Connect MCP</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div>Cutroom</div>
        <div>
          <a href="/connect">MCP</a>
          <a href="/api/voice">Voice JSON</a>
          <a href="/llms.txt">llms.txt</a>
          <a href="/health">Health</a>
        </div>
      </footer>
    </div>
  </main>

  <script>
    (function () {
      ${CLICK_TAB_SCRIPT}
      var samples = {
        linkedin: {
          channel: "LinkedIn Company",
          meta: "904 chars · No hashtags",
          text: "For 41 years, he ordered the same breakfast. Then he saw a photo of the jam.\\n\\nI made that scene into a 15-second ad for Papa., my ad-photo tool.\\n\\nTwo regulars sit at a diner counter. One orders the usual, then adds the wild blueberry jam. He gives his reason in four words: \\"I saw the photograph.\\"\\n\\nHis friend says, \\"Make that two.\\"\\n\\nThe safe version was a screen recording of the app. I left the app out. The name appears only in the last three seconds, beside one line: \\"One really good photo.\\"\\n\\nThat has a cost. You can watch the whole ad and still not know how Papa. works. What you do see is what a good photo is for. A man changes his order after 41 years, and the man beside him copies it.\\n\\nI would try the same test on any product that looks dull on a screen. Find the moment when somebody does something different because of it. Film that moment first, and let the features wait for the website."
        },
        x: {
          channel: "X Company",
          meta: "259/280 chars · No link",
          text: "The only sales pitch in my ad for Papa. is four words: \\"I saw the photograph.\\"\\n\\nA man has ordered the same breakfast for 41 years. Today he adds the jam. That is his reason.\\n\\nHis friend says, \\"Make that two.\\"\\n\\nPapa. is an ad-photo tool. The app never appears."
        },
        contra: {
          channel: "Contra Community",
          meta: "815 chars · 4 tags",
          text: "I made a 15-second ad for an app and left the app out.\\n\\nThe goal was to explain Papa., an ad-photo tool, without another screen recording. The obvious route was to open on the dashboard. I wrote a scene in a small-town diner.\\n\\nA man has ordered the same breakfast for 41 years. He sees a photo of the jam and adds it. His friend says, \\"Make that two.\\" The name and one line, \\"One really good photo,\\" come in the last three seconds.\\n\\nOne thing you can use: before you list any features, write down what a customer does differently because of the product. Start the script there.\\n\\nI wrote, directed and edited it alone, with AI video tools and a manual edit.\\n\\nI make story-led commercials for brands. The first five projects are $490 each, for one 30-second spot or two 15-second spots. After that, the price is $990."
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
  const safeMcpUrl = escapeHtml(mcpUrl);
  const cliCmd = `claude mcp add --transport http cutroom ${mcpUrl}`;
  const safeCliCmd = escapeHtml(cliCmd);
  const addToClaudeUrl = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Cutroom&connectorUrl=${encodeURIComponent(mcpUrl)}`;
  const safeAddToClaudeUrl = escapeHtml(addToClaudeUrl);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  ${FAVICON_LINK}
  <title>Connect Cutroom MCP</title>
  <meta name="description" content="Connect Claude or ChatGPT to Cutroom." />
  <style>${SHARED_STYLES}</style>
</head>
<body>
  <div class="wrap">
    <header class="nav">
      <a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span>Cutroom</a>
      <nav class="nav-links" aria-label="Primary">
        <a class="nav-text" href="/">Home</a>
        <a class="nav-text" href="https://github.com/han669669/cutroom-content-engine" target="_blank" rel="noreferrer">GitHub</a>
      </nav>
    </header>

    <main>
      <div class="connect-head">
        <h1>Connect Claude or ChatGPT.</h1>
      </div>

      <div class="connect-grid">
        <div class="panel">
          <h2>Claude</h2>
          <ul class="tools-list steps">
            <li><code>1</code><span>Select Add to Claude, then confirm the name and address.</span></li>
            <li><code>2</code><span>Select Connect and create your private workspace.</span></li>
            <li><code>3</code><span>Start a chat and say &ldquo;Set up Cutroom and keep my drafts in one Claude Doc&rdquo;.</span></li>
          </ul>
          <div class="cta-row">
            <a class="btn btn-primary btn-sm" href="${safeAddToClaudeUrl}" target="_blank" rel="noreferrer">Add to Claude</a>
          </div>
        </div>

        <div class="panel">
          <h2>ChatGPT on the web</h2>
          <ul class="tools-list steps">
            <li><code>1</code><span>Select Add to ChatGPT. It copies the address and opens Plugins.</span></li>
            <li><code>2</code><span>Select plus, then Add custom MCP server. Paste the address and select OAuth.</span></li>
            <li><code>3</code><span>Select Create as a plugin, install it, and connect your workspace.</span></li>
            <li><code>4</code><span>Start a chat, type @, select Cutroom and say &ldquo;Set up Cutroom&rdquo;.</span></li>
          </ul>
          <div class="cta-row">
            <a class="btn btn-primary btn-sm" id="add-chatgpt" href="https://chatgpt.com/plugins" target="_blank" rel="noreferrer">Add to ChatGPT</a>
          </div>
          <p class="connect-meta" id="chatgpt-note" role="status">Your ChatGPT plan or workspace must allow custom MCP servers.</p>
        </div>
      </div>

      <div class="panel" style="margin-bottom:20px;">
        <h2>Server address</h2>
        <div class="code-wrap">
          <pre class="code-box" id="mcp-url">${safeMcpUrl}</pre>
          <button class="copy-icon-btn" type="button" data-copy="mcp-url" aria-label="Copy MCP URL">${COPY_ICON_SVG}</button>
        </div>
        <h2>Claude Code</h2>
        <div class="code-wrap">
          <pre class="code-box" id="cli-cmd">${safeCliCmd}</pre>
          <button class="copy-icon-btn" type="button" data-copy="cli-cmd" aria-label="Copy command">${COPY_ICON_SVG}</button>
        </div>
      </div>

      <div class="panel">
        <h2>What happens next</h2>
        <ul class="tools-list steps">
          <li><code>1</code><span>Your assistant asks about your brand and 3 to 5 things you wrote. It saves your writing rules.</span></li>
          <li><code>2</code><span>Cutroom gives you a prompt. Run it with your video in your own Gemini tab, then paste the reply in the chat.</span></li>
          <li><code>3</code><span>Your LinkedIn, X and Contra drafts appear on one Cutroom page. The page updates itself, so you do not search the chat. In Claude, you can also keep them in one Claude Doc.</span></li>
          <li><code>4</code><span>You copy each post and publish it yourself.</span></li>
        </ul>
      </div>

      <p class="connect-meta">
        Disconnect an app, use another browser or delete your drafts: <a href="/connect/settings">workspace settings</a>. Raw spec: <a href="/mcp">/mcp</a> · <a href="/llms.txt">/llms.txt</a>
      </p>
    </main>

    <footer>
      <div>Cutroom</div>
      <div>
        <a href="/">Home</a>
        <a href="/api/voice">Voice JSON</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="/health">Health</a>
      </div>
    </footer>
  </div>

  <script>
    (function () {
      var copySvg = ${JSON.stringify(COPY_ICON_SVG)};
      var tickSvg = ${JSON.stringify(TICK_ICON_SVG)};
      document.getElementById("add-chatgpt").addEventListener("click", function () {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(document.getElementById("mcp-url").textContent || "").then(function () {
          document.getElementById("chatgpt-note").textContent = "Address copied. Paste it as the Server URL in ChatGPT.";
        });
      });
      Array.prototype.slice.call(document.querySelectorAll("[data-copy]")).forEach(function (btn) {
        var timer = null;
        btn.addEventListener("click", function () {
          var target = document.getElementById(btn.getAttribute("data-copy"));
          if (!target || !navigator.clipboard) return;
          navigator.clipboard.writeText(target.textContent || "").then(function () {
            btn.innerHTML = tickSvg;
            btn.setAttribute("data-copied", "true");
            btn.setAttribute("aria-label", "Copied");
            if (timer) clearTimeout(timer);
            timer = setTimeout(function () {
              btn.innerHTML = copySvg;
              btn.removeAttribute("data-copied");
              btn.setAttribute("aria-label", btn.getAttribute("data-copy") === "mcp-url" ? "Copy MCP URL" : "Copy command");
            }, 1600);
          });
        });
      });
    })();
  </script>
</body>
</html>`;
}
