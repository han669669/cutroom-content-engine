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
  font: 15px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", sans-serif;
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; }
.wrap { max-width: 960px; margin: 0 auto; padding: 0 20px; }
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 0;
  border-bottom: 1px solid var(--border);
  flex-wrap: wrap;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  font-weight: 700;
  font-size: 16px;
  letter-spacing: -0.01em;
}
.brand-mark {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: var(--ink);
  position: relative;
  display: inline-block;
}
.brand-mark::after {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: var(--accent);
  position: absolute;
  top: 5px;
  right: 5px;
}
.nav-links { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
.nav-links a { text-decoration: none; font-size: 14px; color: var(--muted); }
.nav-links a:hover { color: var(--ink); }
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
  transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), opacity 140ms ease, background-color 140ms ease;
}
.btn:active { transform: scale(0.97); }
.btn-primary {
  background: var(--accent);
  color: var(--accent-ink);
}
.btn-primary:hover { opacity: 0.92; }
.btn-secondary {
  background: var(--surface);
  border-color: var(--border);
  color: var(--ink);
}
.btn-secondary:hover { background: var(--subtle); }
.btn-link {
  padding: 0 6px;
  color: var(--muted);
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.hero { padding: 56px 0 36px; }
.hero h1 {
  margin: 0;
  font-size: clamp(32px, 5vw, 48px);
  line-height: 1.08;
  letter-spacing: -0.03em;
  max-width: 18ch;
}
.hero p.sub {
  margin: 18px 0 28px;
  font-size: 17px;
  line-height: 1.5;
  color: var(--muted);
  max-width: 48ch;
}
.cta-row { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.artifact {
  margin: 12px 0 56px;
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
  padding: 12px 18px;
  border-bottom: 1px solid var(--border);
  background: var(--subtle);
  flex-wrap: wrap;
}
.artifact-label { font-size: 12px; font-weight: 600; color: var(--muted); }
.tabs { display: flex; gap: 6px; flex-wrap: wrap; }
.tab {
  min-height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.tab[aria-selected="true"] {
  background: var(--ink);
  color: var(--surface);
  border-color: var(--ink);
}
.artifact-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
}
@media (max-width: 760px) {
  .artifact-grid { grid-template-columns: 1fr; }
}
.artifact-in {
  padding: 20px;
  border-right: 1px solid var(--border);
}
@media (max-width: 760px) {
  .artifact-in { border-right: none; border-bottom: 1px solid var(--border); }
}
.artifact-out { padding: 20px; }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.meta-list {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 8px;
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
  padding: 40px 0;
  border-top: 1px solid var(--border);
}
section.band h2 {
  margin: 0 0 12px;
  font-size: 24px;
  letter-spacing: -0.02em;
}
section.band p.lead {
  margin: 0;
  color: var(--muted);
  max-width: 58ch;
  font-size: 16px;
}
.steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  margin-top: 22px;
}
@media (max-width: 720px) {
  .steps { grid-template-columns: 1fr; }
}
.step h3 { margin: 0 0 6px; font-size: 16px; }
.step p { margin: 0; color: var(--muted); font-size: 14px; }
.faq { display: grid; gap: 18px; margin-top: 20px; max-width: 68ch; }
.faq h3 { margin: 0 0 4px; font-size: 15px; }
.faq p { margin: 0; color: var(--muted); font-size: 14px; }
footer {
  padding: 28px 0 48px;
  border-top: 1px solid var(--border);
  font-size: 13px;
  color: var(--muted);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
}
footer a { text-decoration: none; margin-right: 14px; }
footer a:hover { color: var(--ink); text-decoration: underline; }
.dropzone {
  border: 1.5px dashed var(--border);
  border-radius: 14px;
  background: var(--surface);
  padding: 28px 20px;
  text-align: center;
  transition: background-color 140ms ease, border-color 140ms ease;
}
.dropzone.drag {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.demo-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 20px;
  margin-top: 22px;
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
  .btn { transition: none; }
}
`;

export function renderLandingPage(data: LandingContextData): string {
  const safeDomain = escapeHtml(data.domain);
  const safeThesis = escapeHtml(data.coreThesis);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Cutroom — Your written content that made the cut</title>
  <meta name="description" content="Drop a video, note, or link and get brand-voice posts for LinkedIn, X, and Contra using your own Claude or Grok Build subscription." />
  <style>${SHARED_STYLES}</style>
</head>
<body>
  <div class="wrap">
    <header class="nav">
      <a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span>Cutroom</a>
      <nav class="nav-links" aria-label="Primary">
        <a href="#how">How it works</a>
        <a href="#faq">FAQ</a>
        <a href="/mcp">MCP</a>
        <a class="btn btn-primary" href="/demo">Try the demo</a>
      </nav>
    </header>

    <main>
      <section class="hero">
        <h1>Turn the work you already film into posts that sound like you.</h1>
        <p class="sub">Drop a video, note, or link. Review drafts in your voice. Post manually with no extra LLM bill.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/demo">Try the demo</a>
          <a class="btn btn-link" href="/mcp">Connect MCP</a>
        </div>
      </section>

      <section class="artifact" aria-label="Sample breakdown from Make That Two">
        <div class="artifact-bar">
          <span class="artifact-label">Sample · From Make That Two (15s, 16:9) · commercial.a11studio.pro</span>
          <div class="tabs" role="tablist" aria-label="Channel preview">
            <button class="tab" type="button" role="tab" aria-selected="true" data-ch="linkedin">LinkedIn</button>
            <button class="tab" type="button" role="tab" aria-selected="false" data-ch="x">X</button>
            <button class="tab" type="button" role="tab" aria-selected="false" data-ch="contra">Contra</button>
          </div>
        </div>
        <div class="artifact-grid">
          <div class="artifact-in">
            <div class="mono" style="font-size:12px;color:var(--muted);">SOURCE FILM</div>
            <h2 style="margin:6px 0 4px;font-size:17px;">Make That Two</h2>
            <p style="margin:0;font-size:13px;color:var(--muted);">Two older men at a quiet diner counter. One talks. One stirs his coffee. Punch-in at 00:07. Papa. end card at 00:12.</p>
            <ul class="meta-list">
              <li><strong>Specs:</strong> 15s · 1920x1080 (16:9) · 24fps</li>
              <li><strong>Opening text:</strong> HALVORSEN FALLS, MINNESOTA</li>
              <li><strong>Turn:</strong> Tight cut at 00:07 before the deadpan reply</li>
              <li><strong>End card:</strong> Papa. · ONE REALLY GOOD PHOTO. · heypapa.pro</li>
            </ul>
          </div>
          <div class="artifact-out">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span class="mono" id="art-channel" style="font-size:12px;color:var(--muted);">LINKEDIN COMPANY · SAMPLE</span>
              <span class="pill pill-ok" id="art-meta">Voice 100/100</span>
            </div>
            <div class="copy-box" id="art-copy"></div>
            <div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <a class="btn btn-secondary" href="/demo">Drop your own video</a>
              <span style="font-size:12px;color:var(--muted);">Copy-ready manual posting kit</span>
            </div>
          </div>
        </div>
      </section>

      <section class="band">
        <h2>Posting stops when writing feels like a second job.</h2>
        <p class="lead">You already shoot the commercial, ship the update, or record the walkthrough. What eats your week is turning that raw work into crisp posts for LinkedIn, X, and Contra without sounding like generic AI copy.</p>
      </section>

      <section class="band" id="how">
        <h2>One film in. Three manual posting kits out.</h2>
        <div class="steps">
          <div class="step">
            <h3>1. Drop a video or note</h3>
            <p>Inspect duration, aspect ratio, keyframe beats, fillers, and pauses directly in the demo or via MCP.</p>
          </div>
          <div class="step">
            <h3>2. Keep your own voice</h3>
            <p>Rules match ${safeDomain}: &ldquo;${safeThesis}&rdquo; Short sentences, banned clichés caught, zero external LLM API keys.</p>
          </div>
          <div class="step">
            <h3>3. Copy, open, post</h3>
            <p>Review each draft once, copy the clean text and tags, open the channel composer, and post on your own terms.</p>
          </div>
        </div>
      </section>

      <section class="band">
        <h2>Free MVP. Built for one person first.</h2>
        <p class="lead">No subscriptions, no token markups, no fake enterprise tiers. Cutroom runs on Convex (<code>@convex-dev/mcp</code>) and Anchor Browser free tiers, using your existing Claude or Grok Build subscription for writing. Currently loaded with ${data.draftCount} starter drafts and ${data.skillCount} active playbooks.</p>
      </section>

      <section class="band" id="faq">
        <h2>Questions</h2>
        <div class="faq">
          <div>
            <h3>Does Cutroom post automatically to LinkedIn or X?</h3>
            <p>No. You review and post manually using copy-ready kits, checklists, and direct compose links. Auto-publishing and analytics stay in the backlog.</p>
          </div>
          <div>
            <h3>Do I need an OpenAI or Anthropic API key?</h3>
            <p>No. Copywriting and hook refinement run inside your own Claude or Grok Build subscription via the MCP server.</p>
          </div>
          <div>
            <h3>What happens to a video I drop on the demo page?</h3>
            <p>It stays inside your browser. The demo reads metadata and captures preview frames locally on your device without uploading the file.</p>
          </div>
          <div>
            <h3>Is Cutroom affiliated with Anthropic, LinkedIn, X, or Contra?</h3>
            <p>No. Cutroom is an independent tool built for a11 Studio and compatible with standard MCP clients.</p>
          </div>
        </div>
      </section>

      <section class="band" style="padding-bottom:56px;">
        <h2>Test it on your own footage now.</h2>
        <p class="lead" style="margin-bottom:20px;">Drop an .mp4 or load Make That Two to generate channel-ready kits in seconds.</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="/demo">Try the demo</a>
          <a class="btn btn-link" href="https://github.com/han669669/cutroom-content-engine" target="_blank" rel="noreferrer">View source</a>
        </div>
      </section>
    </main>

    <footer>
      <div>Cutroom, your written content that made the cut.</div>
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
          meta: "Voice 100/100 · 357 chars",
          text: "Most launch videos show a menu or a chat box.\\n\\nIn Make That Two, two old friends sit at a diner counter for six full seconds. One talks. One stirs his coffee.\\n\\nAt 00:07, the camera punches in. One deadpan line carries the spot.\\n\\nThe logo only shows up for the final three seconds.\\n\\nSend your website. Worst case, you leave with an idea for your next ad."
        },
        x: {
          label: "X COMPANY · SAMPLE",
          meta: "Voice 100/100 · 164/280 chars",
          text: "Two friends at a diner counter.\\nSix quiet seconds.\\nOne punch-in at 00:07.\\n\\nThe logo waits for the last three seconds.\\n\\nYour product is not the story. Your customer is."
        },
        contra: {
          label: "CONTRA COMMUNITY · SAMPLE",
          meta: "Voice 100/100 · Add work to profile",
          text: "Made That Two — 15-second launch film for Papa. (heypapa.pro).\\n\\nStatic diner wide shot, deadpan pacing, one tight punch-in at 00:07, and a clean 3-second end card.\\n\\nWritten, directed, and edited by one person in Singapore using AI video tools. Zero middlemen.\\n\\nTags: VideoProduction, Commercials, AIVideo, Storytelling"
        }
      };
      var tabs = document.querySelectorAll(".tab[data-ch]");
      var chEl = document.getElementById("art-channel");
      var metaEl = document.getElementById("art-meta");
      var copyEl = document.getElementById("art-copy");
      function render(key) {
        var s = samples[key] || samples.linkedin;
        chEl.textContent = s.label;
        metaEl.textContent = s.meta;
        copyEl.textContent = s.text;
        tabs.forEach(function (btn) {
          btn.setAttribute("aria-selected", btn.getAttribute("data-ch") === key ? "true" : "false");
        });
      }
      tabs.forEach(function (btn) {
        btn.addEventListener("click", function () {
          render(btn.getAttribute("data-ch"));
        });
      });
      render("linkedin");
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
  <title>Cutroom Demo — Drop a video, get posting kits</title>
  <meta name="description" content="Drop a video file locally in your browser to extract keyframe beats, lint copy in your brand voice, and build LinkedIn, X, and Contra posting kits." />
  <style>${SHARED_STYLES}</style>
</head>
<body>
  <div class="wrap">
    <header class="nav">
      <a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span>Cutroom</a>
      <nav class="nav-links" aria-label="Primary">
        <a href="/">Overview</a>
        <a href="/mcp">MCP</a>
        <a href="/api/voice">Voice JSON</a>
        <a href="/llms.txt">llms.txt</a>
      </nav>
    </header>

    <main style="padding:36px 0 56px;">
      <h1 style="margin:0;font-size:clamp(26px,4vw,36px);letter-spacing:-0.025em;">Interactive Demo</h1>
      <p style="margin:8px 0 22px;color:var(--muted);max-width:58ch;">
        Drop a video (such as <code>Make That Two</code>) to inspect specs and keyframes locally, run Edit Skill QA, lint against <strong>${escapeHtml(data.domain)}</strong>, and copy manual posting kits. Your video never leaves your browser.
      </p>

      <div class="dropzone" id="dropzone">
        <p style="margin:0 0 6px;font-weight:600;">Drop an .mp4, .mov, or .webm video here</p>
        <p style="margin:0 0 14px;font-size:13px;color:var(--muted);">Or pick a file from disk, or load the verified Make That Two sample (15s, 16:9).</p>
        <div class="cta-row" style="justify-content:center;">
          <label class="btn btn-primary" for="file-input">Choose video file</label>
          <input class="hidden" id="file-input" type="file" accept="video/*,image/*" />
          <button class="btn btn-secondary" type="button" id="load-sample">Load Make That Two sample</button>
        </div>
      </div>

      <div class="demo-grid">
        <div class="panel">
          <h2>1. Video &amp; Edit QA Input</h2>
          <div id="video-area" class="hidden">
            <video id="video-preview" class="preview" controls playsinline muted></video>
            <div id="thumbs" class="thumbs"></div>
          </div>
          <ul class="meta-list" id="video-meta">
            <li><strong>Status:</strong> Waiting for a video file or sample load.</li>
          </ul>
          <div id="aspect-note" class="hidden"></div>

          <label class="field">
            <span>Film or post title</span>
            <input id="in-title" type="text" placeholder="e.g. Make That Two" />
          </label>
          <label class="field">
            <span>Top hook (5 words or fewer for vertical clips)</span>
            <input id="in-hook" type="text" placeholder="e.g. One quiet diner cut." />
          </label>
          <label class="field">
            <span>Transcript / scene notes (supports um, uh fillers &amp; [pause 1.0s])</span>
            <textarea id="in-notes" rows="5" placeholder="Describe what happens in the first 3 seconds, the turning point, and the end card..."></textarea>
          </label>
          <div class="cta-row" style="margin-top:14px;">
            <button class="btn btn-primary" type="button" id="btn-generate">Generate posting kits</button>
            <button class="btn btn-secondary" type="button" id="btn-copy-prompt">Copy Claude / Grok prompt</button>
          </div>
          <div id="qa-box"></div>
        </div>

        <div class="panel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h2 style="margin:0;">2. Manual Posting Kits</h2>
            <span class="pill pill-ok" id="voice-pill">Ready</span>
          </div>
          <div class="tabs" role="tablist" aria-label="Output channel">
            <button class="tab" type="button" role="tab" aria-selected="true" data-out="linkedin_company">LinkedIn Company</button>
            <button class="tab" type="button" role="tab" aria-selected="false" data-out="x_company">X Company</button>
            <button class="tab" type="button" role="tab" aria-selected="false" data-out="contra_community">Contra Community</button>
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
      <div>Cutroom, your written content that made the cut.</div>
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
            "Copy the post text above.",
            "Open LinkedIn and switch posting identity to a11 Studio company page.",
            "Confirm the first line reads cleanly before '...see more'.",
            "Attach your video file and post manually."
          ]
        },
        x_company: {
          label: "X Company",
          limit: 280,
          url: "https://x.com/compose/post",
          tags: "No hashtags recommended (keeps tone calm).",
          steps: [
            "Confirm the post stays at or under 280 characters.",
            "Open X on your professional company account.",
            "Attach your video clip, put any URL in a reply if you want cleaner reach, and post manually."
          ]
        },
        contra_community: {
          label: "Contra Community",
          limit: 2000,
          url: "https://contra.com/community/for-you",
          tags: "Tags: VideoProduction, Commercials, AIVideo, Storytelling",
          steps: [
            "Copy the post text and tags above.",
            "Open Contra Community and click 'What are you working on'.",
            "Toggle 'Add work to profile' for finished commercials, then post manually."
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
        if (text.indexOf("!") >= 0) { warnings.push("Exclamation mark detected; keep tone calm."); score -= 4; }
        var sentences = text.split(/(?<=[.!?])\\s+|\\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
        var words = sentences.map(function (s) { var m = s.match(/[A-Za-z0-9'’-]+/g); return m ? m.length : 0; });
        var avg = words.length ? words.reduce(function (a, b) { return a + b; }, 0) / words.length : 0;
        if (avg > (VOICE.maxAvgSentenceWords || 14)) {
          warnings.push("Average sentence is " + avg.toFixed(1) + " words (target <= " + VOICE.maxAvgSentenceWords + ").");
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
        var hook = (inHook.value || "Your product is not the story.").trim();
        var rawNotes = (inNotes.value || "").trim();
        var qa = stripFillers(rawNotes);
        var cleanNotes = qa.cleaned || "Opens on the customer moment. Product gets the last three seconds.";
        var firstBeat = cleanNotes.split(/(?<=[.!?])\\s+|\\n+/)[0] || cleanNotes;
        var specsLine = videoSpecs.durationSec ? " (" + Math.round(videoSpecs.durationSec) + "s, " + videoSpecs.width + "x" + videoSpecs.height + ")" : "";
        var hookWords = hook.match(/[A-Za-z0-9'’-]+/g) || [];

        drafts.linkedin_company = [
          hook,
          "",
          "Most launches film a menu or a chat box. " + title + specsLine + " takes the opposite route.",
          "",
          cleanNotes,
          "",
          "Your product gets the final three seconds. Send your website. Worst case, you leave with an idea for your next ad."
        ].join("\\n");

        var xCandidate = [
          hook,
          "",
          firstBeat,
          "",
          "Your product gets the last 3 seconds."
        ].join("\\n");
        drafts.x_company = xCandidate.length > 280 ? xCandidate.slice(0, 277) + "..." : xCandidate;

        drafts.contra_community = [
          title + specsLine + " — built for a11 Studio / Papa.",
          "",
          cleanNotes,
          "",
          "Written, directed, and edited by one person in Singapore using AI video tools. Zero middlemen."
        ].join("\\n");

        qaBox.textContent = "";
        var box = document.createElement("div");
        var issues = [];
        if (hookWords.length > 5) issues.push("Top hook has " + hookWords.length + " words (Edit Skill target is 5 or fewer).");
        if (qa.removed.length) issues.push("Stripped " + qa.removed.length + " filler word(s): " + Array.from(new Set(qa.removed)).join(", ") + ".");
        if (/\\[pause\\s+[\\d.]+s\\]/i.test(rawNotes)) issues.push("Preserved explicit landing pause marker.");
        box.className = hookWords.length > 5 ? "notice" : "ok-note";
        box.textContent = issues.length ? issues.join(" ") : "Edit QA clean: top hook <= 5 words, zero fillers detected.";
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
        function next() {
          if (idx >= points.length) {
            video.currentTime = 0;
            return;
          }
          var p = points[idx++];
          video.onseeked = function () {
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

      function handleFile(file) {
        if (!file) return;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = URL.createObjectURL(file);
        var sizeMb = (file.size / (1024 * 1024)).toFixed(1) + " MB";
        var baseName = file.name.replace(/\\.[^.]+$/, "").replace(/[-_]+/g, " ");
        inTitle.value = baseName;
        if (!inHook.value) inHook.value = "Show the human moment first.";
        if (!inNotes.value) inNotes.value = "Opens on the main scene from " + file.name + ". Punch-in reframes the tension halfway through. Brand appears on the final end card.";

        metaEl.textContent = "";
        addMetaRow("File", file.name + " (" + sizeMb + ")");
        if (file.type.indexOf("video/") === 0) {
          videoArea.classList.remove("hidden");
          videoEl.src = objectUrl;
          videoEl.onloadedmetadata = function () {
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
              aspectNote.textContent = "Landscape 16:9 detected. Good for X, YouTube, and LinkedIn. Cutroom Edit Skill suggests a 9:16 centre-crop re-edit only if you want vertical Shorts/Reels.";
            } else {
              aspectNote.className = "ok-note";
              aspectNote.textContent = "Vertical framing ready for mobile-first clips.";
            }
            captureKeyframes(videoEl);
            generateDrafts();
          };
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
        addMetaRow("00:00–00:06", "Static wide diner shot. Caption: HALVORSEN FALLS, MINNESOTA. One talks, one stirs coffee.");
        addMetaRow("00:07–00:11", "Tight punch-in cut before the deadpan reply.");
        addMetaRow("00:12–00:15", "Papa. · ONE REALLY GOOD PHOTO. · heypapa.pro");
        aspectNote.className = "notice";
        aspectNote.classList.remove("hidden");
        aspectNote.textContent = "16:9 landscape film. Ready for X, LinkedIn, and Contra.";
        inTitle.value = "Make That Two";
        inHook.value = "Six quiet diner seconds.";
        inNotes.value = "Two older men sit side by side at an old diner counter under a HALVORSEN FALLS, MINNESOTA caption. One talks while the other stirs his coffee. At 00:07, the camera punches in for the deadpan turn. The Papa. logo (heypapa.pro) waits until the final three seconds.";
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
            btnCopyPost.textContent = "Copied post";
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
            setTimeout(function () { btnCopyPrompt.textContent = "Copy Claude / Grok prompt"; }, 1400);
          });
        }
      });

      // Pre-load the verified Make That Two sample so the demo is immediately useful.
      loadSampleBtn.click();
    })();
  </script>
</body>
</html>`;
}
