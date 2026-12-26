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
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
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
.btn-primary {
  background: var(--cta-bg);
  color: var(--cta-ink);
}
.btn-primary:hover { opacity: 0.88; }
.btn-secondary {
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-1);
}
.btn-secondary:hover { background: var(--sunken); }
.btn-ghost {
  background: transparent;
  color: var(--ink-2);
}
.btn-ghost:hover { background: var(--hover); color: var(--ink); }
.btn-sm {
  min-height: 36px;
  padding: 0 14px;
  font-size: 13px;
}
@media (max-width: 640px) {
  .btn-sm { min-height: 44px; padding: 0 16px; font-size: 14px; }
}

.hero-band {
  position: relative;
  width: 100%;
  overflow: hidden;
  background:
    linear-gradient(180deg, #dbe9f5 0%, #c9dff0 52%, #b59a58 100%);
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
.file-chip {
  font-size: 12px;
  color: var(--ink-2);
  letter-spacing: -0.01em;
}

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
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.35fr);
}
.col-in {
  padding: 28px;
  border-right: 1px solid var(--ring);
  background: var(--floor);
}
.col-out {
  padding: 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  min-width: 0;
}
.kicker {
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ink-3);
}
.video-title {
  margin: 6px 0 8px;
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
}
.post-foot .cta-row { margin-top: 0; justify-content: flex-start; }

@media (max-width: 820px) {
  .hero { padding: 48px 20px 140px; }
  .shell { margin-top: -36px; }
  .artifact-grid { grid-template-columns: 1fr; }
  .col-in { border-right: none; border-bottom: 1px solid var(--ring); padding: 20px; }
  .col-out { padding: 20px; }
  .artifact-bar { padding: 12px 16px; }
  .tab-group { width: 100%; justify-content: space-between; }
  .tab-btn { flex: 1; text-align: center; }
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
.connect-head p {
  margin: 12px 0 0;
  color: var(--ink-2);
  font-size: 16px;
}
.connect-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}
.panel {
  border-radius: 16px;
  background: var(--surface);
  box-shadow: var(--shadow-1);
  padding: 24px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.panel h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
}
.panel p {
  margin: 0;
  font-size: 13px;
  color: var(--ink-2);
}
.code-box {
  margin: 0;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--floor);
  box-shadow: inset 0 0 0 1px var(--ring);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--ink);
  white-space: pre-wrap;
  word-break: break-all;
}
.panel .cta-row { margin-top: auto; justify-content: flex-start; padding-top: 4px; }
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
.connect-meta {
  font-size: 12px;
  color: var(--ink-3);
  margin: 20px 0 48px;
}
.connect-meta a { color: var(--ink); text-underline-offset: 3px; }
@media (max-width: 780px) {
  .connect-grid { grid-template-columns: 1fr; }
  .tools-list li { grid-template-columns: 1fr; gap: 4px; }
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
  .btn, .tab-btn, .tab-pill, .post-card { transition: none; }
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

export function renderLandingPage(data: LandingContextData): string {
  void data;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  ${FAVICON_LINK}
  <title>Cutroom: One video in, three drafts you'd actually post</title>
  <meta name="description" content="LinkedIn, X, and Contra drafts in your own voice. Connects to Claude or Grok Build over MCP. No API key, no autoposting." />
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
        alt=""
        loading="eager"
        decoding="async"
      />
      <div class="hero-scrim" aria-hidden="true"></div>
      <div class="hero">
        <h1>One video in. Three drafts you&rsquo;d actually post.</h1>
        <p class="sub">LinkedIn, X, and Contra. Connects to Claude or Grok Build over MCP. No API key, no autoposting.</p>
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
              <div class="kicker">Source video</div>
              <div class="video-title">Make That Two</div>
              <p style="margin:0;color:var(--ink-2);font-size:13px;">Launch spot for Papa. (heypapa.pro). Two friends talk over coffee at a small-town diner; the app waits for the end card.</p>

              <div class="timeline" aria-label="Video beats">
                <div class="seg">
                  <div class="seg-t">Beat 01</div>
                  <div class="seg-l">Setup</div>
                </div>
                <div class="seg">
                  <div class="seg-t">Beat 02</div>
                  <div class="seg-l">The turn</div>
                </div>
                <div class="seg">
                  <div class="seg-t">Beat 03</div>
                  <div class="seg-l">End card</div>
                </div>
              </div>

              <dl class="spec-row">
                <div><dt>Runtime</dt><dd class="nums">15s</dd></div>
                <div><dt>Format</dt><dd class="nums">16:9</dd></div>
                <div><dt>Product</dt><dd>Papa.</dd></div>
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
                <span class="post-meta" id="art-meta">602 chars · No hashtags</span>
                <div class="cta-row">
                  <button class="btn btn-primary btn-sm" type="button" id="art-copy-btn">Copy post</button>
                  <a class="btn btn-secondary btn-sm" href="/connect">Connect MCP</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div>Cutroom. Written content that made the cut.</div>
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
          meta: "602 chars · No hashtags",
          text: "Most software ads give away the worst part in the first two seconds: the interface.\\n\\nWhen I made a 15-second ad for Papa., I left the product out until the very end. No screen recordings or cursors gliding across a dashboard. Two old friends at a diner, talking like real people.\\n\\nThat felt risky when you only have 15 seconds to explain what you sell.\\n\\nOnce you stop explaining every button, people actually stay to the end. A quick end card lands harder after a story than a walkthrough ever does.\\n\\nIf your product looks boring on a screen, what scene in your customer's week would you shoot instead?"
        },
        x: {
          channel: "X Company",
          meta: "229/280 chars · No link",
          text: "Everyone wants their software ad to show the dashboard in the first second.\\n\\nFor Papa., we hid the app until the last three seconds and let two regulars talk over coffee instead.\\n\\nPeople skip feature tours. They stay for a scene."
        },
        contra: {
          channel: "Contra Community",
          meta: "600 chars · 4 tags",
          text: "New 15s commercial for Papa. (heypapa.pro).\\n\\nThe brief was simple: explain an ad-photo tool without making another forgettable screen recording.\\n\\nAlmost every app commercial plays it safe and shows the dashboard immediately. We went the other way and spent the spot on a small-town diner conversation, holding the product reveal for the final three seconds.\\n\\nMade solo using AI video tools and careful manual editing so every frame, label, and line holds up on a real feed. If your brand needs a story-led 30s spot or a pair of 15s ads, I am opening five founding slots at $490 before moving to $990."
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
  <meta name="description" content="Connect Claude or Grok Build to Cutroom over MCP in one click." />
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
        <a class="nav-text" href="/">Home</a>
        <a class="nav-text" href="https://github.com/han669669/cutroom-content-engine" target="_blank" rel="noreferrer">GitHub</a>
      </nav>
    </header>

    <main>
      <div class="connect-head">
        <h1>Connect Claude or Grok Build.</h1>
        <p>Add Cutroom in one click, paste a command, or copy the server URL. No API key needed.</p>
        <div class="cta-row" style="justify-content:flex-start;margin-top:20px;">
          <a class="btn btn-primary" href="${safeAddToClaudeUrl}" target="_blank" rel="noreferrer">Add to Claude</a>
          <button class="btn btn-secondary" type="button" data-copy="mcp-url">Copy MCP URL</button>
        </div>
      </div>

      <div class="connect-grid">
        <div class="panel">
          <h2>claude.ai, ChatGPT, or Grok Build</h2>
          <p>Use Add to Claude above, or paste this URL in Settings under Connectors.</p>
          <pre class="code-box" id="mcp-url">${safeMcpUrl}</pre>
          <div class="cta-row">
            <button class="btn btn-primary btn-sm" type="button" data-copy="mcp-url">Copy URL</button>
          </div>
        </div>

        <div class="panel">
          <h2>Claude Code</h2>
          <p>Run this in your terminal to add Cutroom over Streamable HTTP.</p>
          <pre class="code-box" id="cli-cmd">${safeCliCmd}</pre>
          <div class="cta-row">
            <button class="btn btn-primary btn-sm" type="button" data-copy="cli-cmd">Copy command</button>
          </div>
        </div>
      </div>

      <div class="panel" style="margin-bottom:20px;">
        <h2>After connecting</h2>
        <ul class="tools-list">
          <li><code>Step 1</code><span>Open a chat and say &ldquo;Set up Cutroom&rdquo;. Claude checks your workspace status automatically.</span></li>
          <li><code>Step 2</code><span>Share your brand details and 3 to 5 writing samples. Cutroom distils style rules without storing private notes verbatim.</span></li>
          <li><code>Step 3</code><span>Paste a video transcript, .srt/.vtt captions, story notes, or attach 3 to 4 key frames. (Claude chat cannot watch raw .mp4 files directly.)</span></li>
          <li><code>Step 4</code><span>Get LinkedIn, X, and Contra drafts shaped around one core idea. Copy and post manually.</span></li>
        </ul>
      </div>

      <div class="panel">
        <h2>Available tools (12)</h2>
        <ul class="tools-list">
          <li><code>get_onboarding_status</code><span>Checks setup progress and returns the next step for Claude to guide.</span></li>
          <li><code>get_brand_voice</code><span>Returns your distilled voice rules, proof points, and banned phrases.</span></li>
          <li><code>save_brand_voice</code><span>Saves or updates your brand voice profile for this workspace.</span></li>
          <li><code>list_skills</code><span>Lists the active taste, editing, and morning routine playbooks.</span></li>
          <li><code>update_skill_playbook</code><span>Saves learned editing and taste rules back to your playbooks.</span></li>
          <li><code>ingest_video_source</code><span>Stores a video transcript, captions, story notes, or public URL and strips fillers.</span></li>
          <li><code>list_media</code><span>Lists ingested video sources saved in this workspace.</span></li>
          <li><code>list_drafts</code><span>Lists drafts saved for LinkedIn, X, and Contra.</span></li>
          <li><code>save_content_drafts</code><span>Saves drafts with checks against em dashes, clichés, timestamps, and export specs.</span></li>
          <li><code>update_draft_status</code><span>Approves, requests edits, or records a manual post URL.</span></li>
          <li><code>extract_url_with_anchor</code><span>Reads a public page with Anchor Browser and closes the session.</span></li>
          <li><code>record_morning_tick</code><span>Writes a morning check entry to the outbox.</span></li>
        </ul>
      </div>

      <p class="connect-meta">
        Publishing stays manual. Permissions: <code>cutroom:read</code> and <code>cutroom:write</code>.
        Raw agent instructions live at <a href="/mcp">/mcp</a> and <a href="/llms.txt">/llms.txt</a>.
      </p>
    </main>

    <footer>
      <div>Cutroom. Written content that made the cut.</div>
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
      Array.prototype.slice.call(document.querySelectorAll("[data-copy]")).forEach(function (btn) {
        btn.addEventListener("click", function () {
          var target = document.getElementById(btn.getAttribute("data-copy"));
          if (!target || !navigator.clipboard) return;
          var label = btn.textContent;
          navigator.clipboard.writeText(target.textContent || "").then(function () {
            btn.textContent = "Copied";
            setTimeout(function () { btn.textContent = label; }, 1400);
          });
        });
      });
    })();
  </script>
</body>
</html>`;
}
