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

const SHARED_STYLES = `
:root {
  --bg: #faf9f5;
  --surface: #ffffff;
  --subtle: #f2f0e8;
  --ink: #141413;
  --muted: #52514b;
  --border: rgba(20, 20, 19, 0.14);
  --accent: #b52f24;
  --accent-ink: #ffffff;
  --accent-soft: #faeae8;
  --ok-bg: #e9f1dc;
  --ok-ink: #215115;
  --warn-bg: #f6eedf;
  --warn-ink: #524112;
  --radius: 10px;
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #141413;
    --surface: #1e1e1c;
    --subtle: #262624;
    --ink: #faf9f5;
    --muted: #b5b3aa;
    --border: rgba(250, 249, 245, 0.16);
    --accent: #ff8a7a;
    --accent-ink: #141413;
    --accent-soft: rgba(255, 138, 122, 0.16);
    --ok-bg: #1b4614;
    --ok-ink: #9bd976;
    --warn-bg: #483a0f;
    --warn-ink: #e5be67;
  }
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: var(--bg);
  color: var(--ink);
  font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", sans-serif;
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; }
.wrap { max-width: 980px; margin: 0 auto; padding: 0 20px; }
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid var(--border);
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  text-decoration: none;
  font-weight: 700;
  font-size: 16px;
  letter-spacing: -0.015em;
  min-height: 44px;
}
.brand-mark {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: var(--ink);
  position: relative;
  display: inline-block;
  flex-shrink: 0;
}
.brand-mark::after {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--accent);
  position: absolute;
  top: 5px;
  right: 5px;
}
.nav-links { display: flex; align-items: center; gap: 16px; }
.nav-links a.nav-text {
  text-decoration: none;
  font-size: 14px;
  color: var(--muted);
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  transition: color 150ms ease;
}
@media (max-width: 520px) {
  .nav-hide-sm { display: none !important; }
  .nav-links { gap: 12px; }
}
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 18px;
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border: 1px solid transparent;
  cursor: pointer;
  background: transparent;
  color: var(--ink);
  transition: transform 160ms var(--ease-out), opacity 160ms ease, background-color 160ms ease, border-color 160ms ease;
}
.btn:active:not(:disabled) { transform: scale(0.97); }
.nav-links a.btn-primary,
.btn-primary {
  background: var(--accent);
  color: var(--accent-ink);
}
.btn-secondary {
  background: var(--surface);
  border-color: var(--border);
  color: var(--ink);
}
.btn-link {
  padding: 0 6px;
  color: var(--muted);
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.tab {
  min-height: 44px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 150ms var(--ease-out), background-color 150ms ease, color 150ms ease, border-color 150ms ease;
}
.tab:active { transform: scale(0.97); }
.tab[aria-selected="true"] {
  background: var(--ink);
  color: var(--surface);
  border-color: var(--ink);
}
@media (hover: hover) and (pointer: fine) {
  .nav-links a.nav-text:hover { color: var(--ink); }
  .btn-primary:hover { opacity: 0.92; }
  .btn-secondary:hover { background: var(--subtle); }
  .tab[aria-selected="false"]:hover { background: var(--bg); color: var(--ink); }
}
.hero {
  padding: 28px 0 20px;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) auto;
  align-items: end;
  gap: 20px;
}
@media (max-width: 720px) {
  .hero { grid-template-columns: 1fr; padding: 24px 0 18px; align-items: start; gap: 14px; }
}
.hero h1 {
  margin: 0;
  font-size: clamp(28px, 4.4vw, 42px);
  line-height: 1.06;
  letter-spacing: -0.03em;
  max-width: 18ch;
}
.hero p.sub {
  margin: 10px 0 0;
  font-size: 16px;
  line-height: 1.45;
  color: var(--muted);
  max-width: 44ch;
}
.cta-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.flow-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.flow-step {
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--subtle);
  color: var(--ink);
}
.flow-step.is-accent {
  background: var(--accent-soft);
  color: var(--accent);
}
.artifact {
  margin: 0 0 44px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  overflow: hidden;
}
.artifact-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--border);
  background: var(--subtle);
  flex-wrap: wrap;
}
.artifact-label { font-size: 12px; font-weight: 600; color: var(--muted); }
.tabs { display: flex; gap: 6px; flex-wrap: wrap; }
@media (max-width: 520px) {
  .artifact-bar { flex-direction: column; align-items: stretch; gap: 10px; }
  .tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; width: 100%; }
  .tab { padding: 0 6px; font-size: 12px; width: 100%; }
}
.artifact-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.35fr);
}
@media (max-width: 760px) {
  .artifact-grid { grid-template-columns: 1fr; }
}
.artifact-in {
  padding: 18px 20px;
  border-right: 1px solid var(--border);
}
@media (max-width: 760px) {
  .artifact-in { border-right: none; border-bottom: 1px solid var(--border); }
}
.artifact-out { padding: 18px 20px; }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.meta-list {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 6px;
  font-size: 13px;
  color: var(--muted);
}
.meta-list strong { color: var(--ink); font-weight: 600; }
.copy-box {
  margin-top: 10px;
  white-space: pre-wrap;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 14px;
  font-size: 14px;
  line-height: 1.5;
  transition: opacity 180ms var(--ease-out), transform 180ms var(--ease-out);
}
.copy-swap {
  opacity: 0;
  transform: translateY(4px);
}
.pill {
  display: inline-block;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.pill-ok { background: var(--ok-bg); color: var(--ok-ink); }
.pill-warn { background: var(--warn-bg); color: var(--warn-ink); }
section.band {
  padding: 32px 0;
  border-top: 1px solid var(--border);
}
section.band h2 {
  margin: 0 0 10px;
  font-size: 22px;
  letter-spacing: -0.02em;
}
section.band p.lead {
  margin: 0;
  color: var(--muted);
  max-width: 56ch;
  font-size: 15px;
}
.steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-top: 18px;
}
@media (max-width: 720px) {
  .steps { grid-template-columns: 1fr; }
}
.step-num {
  font-size: 12px;
  font-weight: 700;
  color: var(--accent);
  font-variant-numeric: tabular-nums;
  margin-bottom: 4px;
}
.step h3 { margin: 0 0 4px; font-size: 16px; }
.step p { margin: 0; color: var(--muted); font-size: 14px; }
.faq { display: grid; gap: 16px; margin-top: 16px; max-width: 64ch; }
.faq h3 { margin: 0 0 3px; font-size: 15px; }
.faq p { margin: 0; color: var(--muted); font-size: 14px; }
footer {
  padding: 24px 0 44px;
  border-top: 1px solid var(--border);
  font-size: 13px;
  color: var(--muted);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
}
footer a { text-decoration: none; margin-right: 12px; display: inline-flex; align-items: center; min-height: 44px; padding: 0 4px; }
footer a:hover { color: var(--ink); text-decoration: underline; }
.dropzone {
  border: 1.5px dashed var(--border);
  border-radius: 14px;
  background: var(--surface);
  padding: 24px 18px;
  text-align: center;
  transition: background-color 150ms ease, border-color 150ms ease;
}
.dropzone.drag {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.demo-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 20px;
  margin-top: 20px;
  align-items: start;
}
@media (max-width: 820px) {
  .demo-grid { grid-template-columns: 1fr; }
}
.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 18px;
}
.panel h2 { margin: 0 0 10px; font-size: 16px; }
label.field { display: block; margin-top: 12px; }
label.field span { display: block; font-size: 12px; font-weight: 600; color: var(--muted); margin-bottom: 4px; }
input[type="text"], textarea {
  width: 100%;
  min-height: 44px;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 12px;
  font: inherit;
  font-size: 14px;
  background: var(--bg);
  color: var(--ink);
}
textarea { resize: vertical; line-height: 1.45; }
.thumbs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
.thumb figure { margin: 0; }
.thumb img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 6px; border: 1px solid var(--border); display: block; }
.thumb figcaption { font-size: 11px; color: var(--muted); margin-top: 3px; font-variant-numeric: tabular-nums; }
video.preview { width: 100%; border-radius: 8px; border: 1px solid var(--border); margin-top: 12px; background: #000; }
.checklist { margin: 12px 0 0; padding-left: 18px; font-size: 13px; color: var(--muted); display: grid; gap: 4px; }
.notice { margin-top: 10px; padding: 10px 12px; border-radius: 8px; font-size: 13px; background: var(--warn-bg); color: var(--warn-ink); }
.ok-note { margin-top: 10px; padding: 10px 12px; border-radius: 8px; font-size: 13px; background: var(--ok-bg); color: var(--ok-ink); }
.hidden { display: none !important; }
@media (prefers-reduced-motion: reduce) {
  .btn, .tab, .copy-box { transition: none; }
  .copy-swap { opacity: 1; transform: none; }
}
`;

const FAVICON_LINK = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23141413'/%3E%3Crect x='7' y='8' width='18' height='16' rx='2' fill='none' stroke='%23faf9f5' stroke-width='2'/%3E%3Ccircle cx='22' cy='10' r='3.2' fill='%23b52f24'/%3E%3C/svg%3E" />`;

export function renderLandingPage(data: LandingContextData): string {
  const safeDomain = escapeHtml(data.domain.replace(/^https?:\/\//, ""));
  const safeThesis = escapeHtml(data.coreThesis);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  ${FAVICON_LINK}
  <title>Cutroom: Your written content that made the cut</title>
  <meta name="description" content="Turn videos into LinkedIn, X, and Contra posts in your own voice. Zero external LLM API bills." />
  <style>${SHARED_STYLES}</style>
</head>
<body>
  <div class="wrap">
    <header class="nav">
      <a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span>Cutroom</a>
      <nav class="nav-links" aria-label="Primary">
        <a class="nav-text nav-hide-sm" href="#how">How</a>
        <a class="nav-text nav-hide-sm" href="#faq">FAQ</a>
        <a class="nav-text" href="/mcp">MCP</a>
        <a class="btn btn-secondary" href="/demo">Try the demo</a>
      </nav>
    </header>

    <main>
      <section class="hero">
        <div>
          <h1>Turn films into posts in your voice.</h1>
          <p class="sub">Drop a video. Copy three drafts. Post without API bills.</p>
        </div>
        <div class="cta-row">
          <a class="btn btn-primary" href="/demo">Try the demo</a>
          <a class="btn btn-link" href="/mcp">Connect MCP</a>
        </div>
      </section>

      <div class="flow-strip" aria-label="How Cutroom works">
        <span class="flow-step">1. Film in</span>
        <span aria-hidden="true">&rarr;</span>
        <span class="flow-step">2. Your voice rules</span>
        <span aria-hidden="true">&rarr;</span>
        <span class="flow-step is-accent">3. Copy &amp; post</span>
      </div>

      <section class="artifact" aria-label="Sample breakdown from Make That Two">
        <div class="artifact-bar">
          <span class="artifact-label">Sample · Make That Two (15s, 16:9)</span>
          <div class="tabs" role="tablist" aria-label="Channel preview">
            <button class="tab" type="button" role="tab" aria-selected="true" data-ch="linkedin">LinkedIn</button>
            <button class="tab" type="button" role="tab" aria-selected="false" data-ch="x">X</button>
            <button class="tab" type="button" role="tab" aria-selected="false" data-ch="contra">Contra</button>
          </div>
        </div>
        <div class="artifact-grid">
          <div class="artifact-in">
            <div class="mono" style="font-size:11px;color:var(--muted);">INPUT FILM</div>
            <h2 style="margin:4px 0 6px;font-size:17px;">Make That Two</h2>
            <p style="margin:0;font-size:13px;color:var(--muted);">Two friends sit at a diner. One talks. One stirs coffee. Punch-in at 00:07. End card at 00:12.</p>
            <ul class="meta-list">
              <li><strong>Specs:</strong> 15s · 1920x1080 (16:9) · 24fps</li>
              <li><strong>Opener:</strong> HALVORSEN FALLS, MINNESOTA</li>
              <li><strong>Turn:</strong> Tight cut at 00:07</li>
              <li><strong>End card:</strong> Papa. · heypapa.pro</li>
            </ul>
          </div>
          <div class="artifact-out">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span class="mono" id="art-channel" style="font-size:11px;color:var(--muted);">LINKEDIN COMPANY · SAMPLE</span>
              <span class="pill pill-ok" id="art-meta">Voice 100/100</span>
            </div>
            <div class="copy-box" id="art-copy"></div>
            <div class="cta-row" style="margin-top:12px;">
              <button class="btn btn-primary" type="button" id="art-copy-btn">Copy post</button>
              <a class="btn btn-secondary" href="/demo">Drop your own video</a>
            </div>
          </div>
        </div>
      </section>

      <section class="band">
        <h2>You make the work. Writing it up stalls.</h2>
        <p class="lead">You film commercials and ship products. Writing daily posts steals hours. Generic AI drafts kill your voice.</p>
      </section>

      <section class="band" id="how">
        <h2>Three steps. No fluff.</h2>
        <div class="steps">
          <div class="step">
            <div class="step-num">01</div>
            <h3>Drop a file</h3>
            <p>Check length, crop, and key frames inside your browser. Nothing uploads.</p>
          </div>
          <div class="step">
            <div class="step-num">02</div>
            <h3>Keep your voice</h3>
            <p>Rules match ${safeDomain}: &ldquo;${safeThesis}&rdquo; Bad clichés get flagged fast.</p>
          </div>
          <div class="step">
            <div class="step-num">03</div>
            <h3>Copy and post</h3>
            <p>Grab clean text for LinkedIn, X, or Contra. Paste and publish yourself.</p>
          </div>
        </div>
      </section>

      <section class="band">
        <h2>Free MVP. Your own AI subscription.</h2>
        <p class="lead">No token markups. No fake tiers. Runs on Convex and Anchor Browser free plans. Loaded with ${data.draftCount} drafts and ${data.skillCount} playbooks.</p>
      </section>

      <section class="band" id="faq">
        <h2>FAQ</h2>
        <div class="faq">
          <div>
            <h3>Does it auto-post?</h3>
            <p>No. You copy the kit and post manually on LinkedIn, X, or Contra.</p>
          </div>
          <div>
            <h3>Do I pay for LLM API keys?</h3>
            <p>No. Claude or Grok Build writes using your existing subscription.</p>
          </div>
          <div>
            <h3>Do you store my dropped video?</h3>
            <p>No. Your video stays in your browser tab.</p>
          </div>
          <div>
            <h3>Who runs Cutroom?</h3>
            <p>Independent tool built for a11 Studio. Not affiliated with Anthropic, LinkedIn, X, or Contra.</p>
          </div>
        </div>
      </section>

      <section class="band" style="padding-bottom:44px;">
        <h2>Test it on your own clip.</h2>
        <div class="cta-row" style="margin-top:14px;">
          <a class="btn btn-primary" href="/demo">Try the demo</a>
          <a class="btn btn-link" href="https://github.com/han669669/cutroom-content-engine" target="_blank" rel="noreferrer">View source</a>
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
      var samples = {
        linkedin: {
          label: "LINKEDIN COMPANY · SAMPLE",
          meta: "Voice 100/100 · 344 chars",
          text: "Most launch films show a chat box.\\n\\nMake That Two holds on two friends in a diner. Six quiet seconds. One talks. One stirs coffee.\\n\\nAt 00:07, the camera punches in. One deadpan line carries it.\\n\\nThe logo waits for the final three seconds.\\n\\nSend your website. Worst case, you leave with an idea."
        },
        x: {
          label: "X COMPANY · SAMPLE",
          meta: "Voice 100/100 · 157/280 chars",
          text: "Two friends in a diner.\\nSix quiet seconds.\\nOne punch-in at 00:07.\\n\\nThe logo waits for the last three seconds.\\n\\nYour product is not the story. Your customer is."
        },
        contra: {
          label: "CONTRA COMMUNITY · SAMPLE",
          meta: "Voice 100/100 · Add work to profile",
          text: "Make That Two. 15-second launch film for Papa. (heypapa.pro).\\n\\nStatic diner wide shot. Tight cut at 00:07. Clean 3-second end card.\\n\\nWritten, directed, and edited by one person in Singapore. Zero middlemen.\\n\\nTags: VideoProduction, Commercials, AIVideo, Storytelling"
        }
      };
      var currentKey = "linkedin";
      var tabs = document.querySelectorAll(".tab[data-ch]");
      var chEl = document.getElementById("art-channel");
      var metaEl = document.getElementById("art-meta");
      var copyEl = document.getElementById("art-copy");
      var copyBtn = document.getElementById("art-copy-btn");

      function render(key, animate) {
        currentKey = key;
        var s = samples[key] || samples.linkedin;
        tabs.forEach(function (btn) {
          btn.setAttribute("aria-selected", btn.getAttribute("data-ch") === key ? "true" : "false");
        });
        if (animate) {
          copyEl.classList.add("copy-swap");
          setTimeout(function () {
            chEl.textContent = s.label;
            metaEl.textContent = s.meta;
            copyEl.textContent = s.text;
            copyEl.classList.remove("copy-swap");
          }, 90);
        } else {
          chEl.textContent = s.label;
          metaEl.textContent = s.meta;
          copyEl.textContent = s.text;
        }
      }

      tabs.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var next = btn.getAttribute("data-ch");
          if (next !== currentKey) render(next, true);
        });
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
  <meta name="description" content="Drop a video locally to inspect keyframes, lint brand voice, and copy LinkedIn, X, and Contra kits." />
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

    <main style="padding:28px 0 48px;">
      <h1 style="margin:0;font-size:clamp(26px,4vw,34px);letter-spacing:-0.025em;">Drop a video. Get three drafts.</h1>
      <p style="margin:8px 0 18px;color:var(--muted);max-width:56ch;">
        Runs in your browser against <strong>${escapeHtml(data.domain.replace(/^https?:\/\//, ""))}</strong> voice rules. Your file never leaves this tab.
      </p>

      <div class="dropzone" id="dropzone">
        <p style="margin:0 0 6px;font-weight:600;">Drop an .mp4, .mov, or .webm file</p>
        <p style="margin:0 0 14px;font-size:13px;color:var(--muted);">Or pick a file, or load Make That Two (15s, 16:9).</p>
        <div class="cta-row" style="justify-content:center;">
          <label class="btn btn-primary" for="file-input">Choose video file</label>
          <input class="hidden" id="file-input" type="file" accept="video/*,image/*" />
          <button class="btn btn-secondary" type="button" id="load-sample">Load Make That Two</button>
        </div>
      </div>

      <div class="demo-grid">
        <div class="panel">
          <h2>1. Video &amp; Edit QA</h2>
          <div id="video-area" class="hidden">
            <video id="video-preview" class="preview" controls playsinline muted></video>
            <div id="thumbs" class="thumbs"></div>
          </div>
          <ul class="meta-list" id="video-meta">
            <li><strong>Status:</strong> Waiting for a video or sample.</li>
          </ul>
          <div id="aspect-note" class="hidden"></div>

          <label class="field">
            <span>Film or post title</span>
            <input id="in-title" type="text" placeholder="Make That Two" />
          </label>
          <label class="field">
            <span>Top hook (5 words or fewer)</span>
            <input id="in-hook" type="text" placeholder="Six quiet diner seconds." />
          </label>
          <label class="field">
            <span>Scene notes or transcript</span>
            <textarea id="in-notes" rows="5" placeholder="First 3 seconds, turning point, and end card..."></textarea>
          </label>
          <div class="cta-row" style="margin-top:14px;">
            <button class="btn btn-primary" type="button" id="btn-generate">Generate posting kits</button>
            <button class="btn btn-secondary" type="button" id="btn-copy-prompt">Copy Claude prompt</button>
          </div>
          <div id="qa-box"></div>
        </div>

        <div class="panel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h2 style="margin:0;">2. Manual Posting Kits</h2>
            <span class="pill pill-ok" id="voice-pill">Ready</span>
          </div>
          <div class="tabs" role="tablist" aria-label="Output channel">
            <button class="tab" type="button" role="tab" aria-selected="true" data-out="linkedin_company">LinkedIn</button>
            <button class="tab" type="button" role="tab" aria-selected="false" data-out="x_company">X</button>
            <button class="tab" type="button" role="tab" aria-selected="false" data-out="contra_community">Contra</button>
          </div>

          <div id="lint-notes"></div>

          <label class="field">
            <span id="out-label">Editable post copy (0/3000 chars)</span>
            <textarea id="out-copy" rows="8" placeholder="Drop a video or click Generate posting kits."></textarea>
          </label>

          <div class="cta-row" style="margin-top:12px;">
            <button class="btn btn-primary" type="button" id="btn-copy-post">Copy post</button>
            <a class="btn btn-secondary" id="out-open" href="https://www.linkedin.com/feed/?shareActive=true" target="_blank" rel="noreferrer">Open channel</a>
          </div>

          <p id="out-tags" style="margin:12px 0 0;font-size:12px;color:var(--muted);"></p>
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
      var VOICE = ${voiceConfigJson};
      var CHANNELS = {
        linkedin_company: {
          label: "LinkedIn Company",
          limit: 3000,
          url: "https://www.linkedin.com/feed/?shareActive=true",
          tags: "#BrandStorytelling #ShortCommercials #LaunchFilm",
          steps: [
            "Copy the post text.",
            "Switch to the a11 Studio company page.",
            "Check line one before '...see more'.",
            "Attach the video and post."
          ]
        },
        x_company: {
          label: "X Company",
          limit: 280,
          url: "https://x.com/compose/post",
          tags: "No hashtags needed.",
          steps: [
            "Confirm length is 280 characters or fewer.",
            "Open X on the company account.",
            "Attach the clip and post."
          ]
        },
        contra_community: {
          label: "Contra Community",
          limit: 2000,
          url: "https://contra.com/community/for-you",
          tags: "Tags: VideoProduction, Commercials, AIVideo, Storytelling",
          steps: [
            "Copy the post text and tags.",
            "Click 'What are you working on' in Contra.",
            "Toggle 'Add work to profile' and post."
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
      var inHook = document.getElementById("in-hook");
      var inNotes = document.getElementById("in-notes");
      var qaBox = document.getElementById("qa-box");
      var outCopy = document.getElementById("out-copy");
      var outLabel = document.getElementById("out-label");
      var outOpen = document.getElementById("out-open");
      var outTags = document.getElementById("out-tags");
      var outSteps = document.getElementById("out-steps");
      var voicePill = document.getElementById("voice-pill");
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
        var score = 100;
        (VOICE.prohibitedVerticals || []).forEach(function (v) {
          var re = new RegExp("\\\\b" + v.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&") + "\\\\b", "i");
          if (re.test(lower)) { violations.push("Prohibited vertical: " + v); score -= 40; }
        });
        (VOICE.bannedCliches || []).forEach(function (c) {
          var re = new RegExp("\\\\b" + c.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&") + "\\\\b", "i");
          if (re.test(lower)) { warnings.push("Avoid cliché: " + c); score -= 10; }
        });
        if (text.indexOf("!") >= 0) { warnings.push("Remove exclamation marks."); score -= 4; }
        var sentences = text.split(/(?<=[.!?])\\s+|\\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
        var words = sentences.map(function (s) { var m = s.match(/[A-Za-z0-9'’-]+/g); return m ? m.length : 0; });
        var avg = words.length ? words.reduce(function (a, b) { return a + b; }, 0) / words.length : 0;
        if (avg > (VOICE.maxAvgSentenceWords || 14)) {
          warnings.push("Avg sentence is " + avg.toFixed(1) + " words (target <= " + VOICE.maxAvgSentenceWords + ").");
          score -= 12;
        }
        return { score: Math.max(0, score), warnings: warnings, violations: violations };
      }

      function renderOutput() {
        var meta = CHANNELS[activeChannel];
        var text = drafts[activeChannel] || "";
        outCopy.value = text;
        outLabel.textContent = "Editable " + meta.label + " copy (" + text.length + "/" + meta.limit + " chars)";
        outOpen.href = meta.url;
        outOpen.textContent = "Open " + meta.label;
        outTags.textContent = meta.tags;
        outSteps.textContent = "";
        meta.steps.forEach(function (step) {
          var li = document.createElement("li");
          li.textContent = step;
          outSteps.appendChild(li);
        });
        var l = lint(text);
        var over = text.length > meta.limit;
        voicePill.textContent = "Voice " + l.score + "/100";
        voicePill.className = "pill " + (l.violations.length || over ? "pill-warn" : "pill-ok");
        lintNotes.textContent = "";
        var notes = l.violations.concat(over ? ["Exceeds " + meta.limit + " char limit."] : [], l.warnings);
        if (notes.length) {
          var div = document.createElement("div");
          div.className = "notice";
          div.textContent = notes.join(" ");
          lintNotes.appendChild(div);
        }
      }

      function generateDrafts() {
        var title = (inTitle.value || "New film").trim();
        var hook = (inHook.value || "Show the customer first.").trim();
        var rawNotes = (inNotes.value || "").trim();
        var qa = stripFillers(rawNotes);
        var cleanNotes = qa.cleaned || "Opens on the human moment. Product waits for the last three seconds.";
        var firstBeat = cleanNotes.split(/(?<=[.!?])\\s+|\\n+/)[0] || cleanNotes;
        var specsLine = videoSpecs.durationSec ? " (" + Math.round(videoSpecs.durationSec) + "s, " + videoSpecs.width + "x" + videoSpecs.height + ")" : "";
        var hookWords = hook.match(/[A-Za-z0-9'’-]+/g) || [];

        drafts.linkedin_company = [
          hook,
          "",
          "Most launch films show a chat box. " + title + specsLine + " does the opposite.",
          "",
          cleanNotes,
          "",
          "The logo waits for the last three seconds. Send your website. Worst case, you leave with an idea."
        ].join("\\n");

        var xCandidate = [
          hook,
          "",
          firstBeat,
          "",
          "The logo waits for the last 3 seconds."
        ].join("\\n");
        drafts.x_company = xCandidate.length > 280 ? xCandidate.slice(0, 277) + "..." : xCandidate;

        drafts.contra_community = [
          title + specsLine + ". Built for a11 Studio and Papa.",
          "",
          cleanNotes,
          "",
          "Written, directed, and edited by one person in Singapore. Zero middlemen."
        ].join("\\n");

        qaBox.textContent = "";
        var box = document.createElement("div");
        var issues = [];
        if (hookWords.length > 5) issues.push("Top hook has " + hookWords.length + " words. Keep it at 5 or fewer.");
        if (qa.removed.length) issues.push("Removed " + qa.removed.length + " filler word(s): " + Array.from(new Set(qa.removed)).join(", ") + ".");
        if (/\\[pause\\s+[\\d.]+s\\]/i.test(rawNotes)) issues.push("Kept landing pause marker.");
        box.className = hookWords.length > 5 ? "notice" : "ok-note";
        box.textContent = issues.length ? issues.join(" ") : "Edit QA clean. Hook is 5 words or fewer.";
        qaBox.appendChild(box);
        renderOutput();
      }

      function captureKeyframes(video) {
        thumbsEl.textContent = "";
        if (!video.duration || !video.videoWidth) return;
        var points = [
          { label: "00:01 · Hook", t: Math.min(1, video.duration * 0.08) },
          { label: Math.round(video.duration * 0.5) + "s · Turn", t: video.duration * 0.5 },
          { label: Math.round(video.duration * 0.88) + "s · End card", t: Math.max(0, video.duration * 0.88) }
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
        if (!inHook.value) inHook.value = "Show the human moment.";
        if (!inNotes.value) inNotes.value = "Opens on the main scene from " + baseName + ". Punch-in reframes the tension halfway through. Brand appears on the final end card.";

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
            var ratio = videoEl.videoWidth && videoEl.videoHeight
              ? (videoEl.videoWidth > videoEl.videoHeight ? "16:9 landscape" : videoEl.videoHeight > videoEl.videoWidth ? "9:16 vertical" : "1:1 square")
              : "unknown";
            metaEl.textContent = "";
            addMetaRow("File", file.name + " (" + sizeMb + ")");
            addMetaRow("Duration", videoEl.duration.toFixed(1) + "s");
            addMetaRow("Resolution", videoEl.videoWidth + "x" + videoEl.videoHeight + " (" + ratio + ")");
            aspectNote.classList.remove("hidden");
            if (videoEl.videoWidth > videoEl.videoHeight) {
              aspectNote.className = "notice";
              aspectNote.textContent = "16:9 landscape. Good for X, LinkedIn, and Contra. Re-edit to 9:16 only for vertical Shorts.";
            } else {
              aspectNote.className = "ok-note";
              aspectNote.textContent = "Vertical framing ready for mobile clips.";
            }
            captureKeyframes(videoEl);
            generateDrafts();
          };
          videoEl.src = objectUrl;
        } else {
          videoArea.classList.add("hidden");
          aspectNote.classList.add("hidden");
          addMetaRow("Type", file.type || "file");
          generateDrafts();
        }
      }

      loadSampleBtn.addEventListener("click", function () {
        videoArea.classList.add("hidden");
        videoSpecs = { name: "papa-launch-film-16x9-v27-make-that-two.mp4", durationSec: 15, width: 1920, height: 1080, sizeMb: "7.0 MB" };
        metaEl.textContent = "";
        addMetaRow("Sample", "Make That Two (15.0s · 1920x1080 · 16:9 · 24fps)");
        addMetaRow("00:00 to 00:06", "Wide diner shot. Caption: HALVORSEN FALLS, MINNESOTA. One talks, one stirs coffee.");
        addMetaRow("00:07 to 00:11", "Tight punch-in cut before the deadpan reply.");
        addMetaRow("00:12 to 00:15", "Papa. · ONE REALLY GOOD PHOTO. · heypapa.pro");
        aspectNote.className = "notice";
        aspectNote.classList.remove("hidden");
        aspectNote.textContent = "16:9 landscape film. Ready for X, LinkedIn, and Contra.";
        inTitle.value = "Make That Two";
        inHook.value = "Six quiet diner seconds.";
        inNotes.value = "Two friends sit at a diner counter. Caption reads HALVORSEN FALLS, MINNESOTA. One talks while the other stirs coffee. At 00:07, the camera punches in for the turn. Papa. (heypapa.pro) waits until the final three seconds.";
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
        outLabel.textContent = "Editable " + meta.label + " copy (" + outCopy.value.length + "/" + meta.limit + " chars)";
        voicePill.textContent = "Voice " + l.score + "/100";
      });

      document.querySelectorAll(".tab[data-out]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeChannel = btn.getAttribute("data-out");
          document.querySelectorAll(".tab[data-out]").forEach(function (b) {
            b.setAttribute("aria-selected", b === btn ? "true" : "false");
          });
          renderOutput();
        });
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
          "Write LinkedIn Company, X Company (<=280 chars), and Contra Community posts in Han's voice for " + VOICE.domain + ".",
          "Core thesis: " + VOICE.coreThesis,
          "Title: " + (inTitle.value || "Untitled"),
          "Top hook (<=5 words): " + (inHook.value || ""),
          "Video specs: " + (videoSpecs.durationSec ? videoSpecs.durationSec.toFixed(1) + "s, " + videoSpecs.width + "x" + videoSpecs.height : "not provided"),
          "Notes: " + (inNotes.value || ""),
          "Avoid clichés: " + (VOICE.bannedCliches || []).join(", ") + ".",
          "Prohibited verticals: " + (VOICE.prohibitedVerticals || []).join(", ") + "."
        ].join("\\n");
        if (navigator.clipboard) {
          navigator.clipboard.writeText(prompt).then(function () {
            btnCopyPrompt.textContent = "Copied prompt";
            setTimeout(function () { btnCopyPrompt.textContent = "Copy Claude prompt"; }, 1400);
          });
        }
      });

      loadSampleBtn.click();
    })();
  </script>
</body>
</html>`;
}
