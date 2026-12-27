export const DRAFTS_APP_URI = "ui://cutroom/drafts.html";

// One MCP Apps view for Claude and ChatGPT. It talks to the host over the
// standard ui/* postMessage bridge and needs no network access of its own.
export function draftsAppResource() {
  return {
    uri: DRAFTS_APP_URI,
    mimeType: "text/html;profile=mcp-app",
    text: DRAFTS_APP_HTML,
    _meta: {
      // Do not set ui.domain. Claude and ChatGPT expect different values and Claude refuses a wrong one.
      ui: { permissions: { clipboardWrite: {} }, preferredDisplayMode: "fullscreen", prefersBorder: true },
      "openai/ui": { availableDisplayModes: ["inline", "fullscreen"] },
    },
  };
}

const DRAFTS_APP_HTML = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Cutroom drafts</title>
<style>
:root { --floor:#fafafa; --sunken:#f4f4f4; --surface:#fff; --ring:rgba(20,20,20,.12); --ink:#141414; --ink-2:#525252; --ink-3:#595959; --cta:#141414; --cta-ink:#fff; --warn:#8a4b00; color-scheme: light; }
:root[data-theme="dark"] { --floor:#141414; --sunken:#1b1b1b; --surface:#1f1f1f; --ring:rgba(255,255,255,.14); --ink:#fafafa; --ink-2:#b5b5b5; --ink-3:#a3a3a3; --cta:#fafafa; --cta-ink:#141414; --warn:#f0b35c; color-scheme: dark; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
body { margin: 0; background: var(--floor); color: var(--ink); -webkit-text-size-adjust: 100%; text-size-adjust: 100%; font: 16px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, Roboto, Helvetica, Arial, sans-serif; }
#app { max-width: 760px; margin: 0 auto; padding: clamp(12px, 4vw, 24px); min-height: 420px; }
header { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 40px; }
h1 { font-size: 18px; font-weight: 600; letter-spacing: -.02em; margin: 0; overflow-wrap: anywhere; }
h2 { font-size: 20px; font-weight: 600; letter-spacing: -.02em; line-height: 1.25; margin: 0 0 8px; }
p { margin: 0 0 12px; color: var(--ink-2); }
.tabs { display: flex; gap: 2px; padding: 3px; margin: 12px 0; background: var(--sunken); border-radius: 999px; box-shadow: inset 0 0 0 1px var(--ring); }
.tabs button { flex: 1; min-height: 44px; border: 0; background: transparent; color: var(--ink-3); border-radius: 999px; padding: 0 6px; font-size: 15px; white-space: nowrap; }
.tabs button[aria-selected="true"] { background: var(--surface); color: var(--ink); box-shadow: 0 0 0 1px var(--ring); }
button, select, textarea { font: inherit; color: inherit; }
button { cursor: pointer; font-weight: 550; }
button:disabled { opacity: .55; cursor: default; }
:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.btn { min-height: 44px; font-size: 15px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--ring); background: var(--surface); }
.primary { background: var(--cta); color: var(--cta-ink); border-color: transparent; }
.card { background: var(--surface); border-radius: 16px; box-shadow: 0 0 0 1px var(--ring); padding: clamp(16px, 4vw, 24px); margin-bottom: 12px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.meta { display: flex; justify-content: space-between; gap: 12px; color: var(--ink-3); font-size: 13px; margin-bottom: 10px; font-variant-numeric: tabular-nums; }
.meta span:last-child { flex: none; }
.body { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 16px; }
.issues { margin: 12px 0 0; padding-left: 18px; color: var(--warn); font-size: 13px; }
textarea { width: 100%; min-height: 180px; padding: 12px; border: 1px solid var(--ring); border-radius: 12px; background: var(--sunken); resize: vertical; font-size: 16px; }
select { width: 100%; min-height: 44px; border-radius: 12px; border: 1px solid var(--ring); background: var(--surface); padding: 0 12px; margin-bottom: 12px; }
label { display: block; margin: 12px 0 6px; font-weight: 550; }
ul { padding-left: 18px; color: var(--ink-2); }
@media (max-width: 480px) { .row .btn { flex: 1 1 auto; } .row .primary { flex-basis: 100%; } }
#note { min-height: 22px; color: var(--ink-3); font-size: 13px; }
</style>
</head>
<body>
<div id="app">
  <header><h1 id="name">Cutroom</h1><button class="btn" id="expand" type="button" hidden>Open larger</button></header>
  <div class="tabs" role="tablist" id="steps" aria-label="Cutroom steps"></div>
  <div id="note" role="status">Loading your workspace.</div>
  <main id="view"></main>
</div>
<script>
(function () {
  "use strict";
  var CHANNELS = [["linkedin_company", "LinkedIn"], ["x_company", "X"], ["contra_community", "Contra"]];
  var STEPS = [["voice", "1. Voice"], ["video", "2. Video"], ["drafts", "3. Drafts"]];
  var STATUS = { draft: "Draft", in_review: "To review", approved: "Approved", scheduled: "Scheduled", published: "Posted", rejected: "Rejected", needs_changes: "Changes asked" };
  var state = null, snapshot = "", context = {}, step = "voice", followed = "", channel = CHANNELS[0][0], sourceId = null;
  var texts = {}, editing = null, busy = false, connected = false, pages = 1, isChatGpt = false;

  // Host bridge
  var nextId = 1, waiting = {};
  function post(message) { message.jsonrpc = "2.0"; window.parent.postMessage(message, "*"); }
  function request(method, params) {
    return new Promise(function (resolve, reject) {
      var id = nextId++;
      var timer = setTimeout(function () { delete waiting[id]; reject(new Error("The chat did not answer.")); }, 60000);
      waiting[id] = function (reply) {
        clearTimeout(timer);
        if (reply.error) reject(new Error(reply.error.message || "The chat refused the request.")); else resolve(reply.result || {});
      };
      post({ id: id, method: method, params: params });
    });
  }
  window.addEventListener("message", function (event) {
    if (event.source !== window.parent) return;
    var m = event.data;
    if (!m || m.jsonrpc !== "2.0") return;
    if (!m.method) { var done = waiting[m.id]; if (done) { delete waiting[m.id]; done(m); } return; }
    if (m.method === "ui/notifications/tool-result") { if (m.params && !m.params.isError) { if (pages > 1) refresh(); else accept(m.params.structuredContent); } }
    else if (m.method === "ui/notifications/host-context-changed") applyContext(m.params);
    else if (m.id !== undefined) {
      if (m.method === "ui/resource-teardown") connected = false;
      if (m.method === "ping" || m.method === "ui/resource-teardown") post({ id: m.id, result: {} });
      else post({ id: m.id, error: { code: -32601, message: "Method not found" } });
    }
  });
  function callTool(name, args) {
    return request("tools/call", { name: name, arguments: args }).then(function (result) {
      if (result.isError) throw new Error(result.content && result.content[0] && result.content[0].text || "Cutroom refused the request.");
      return result;
    });
  }
  function say(text) {
    return request("ui/message", { role: "user", content: [{ type: "text", text: text }] }).then(function (result) {
      if (result.isError) throw new Error("The chat did not accept the message.");
      note("Passed to the chat. If it waits in the message box, press send.");
    });
  }

  function applyContext(change) {
    Object.assign(context, change || {});
    document.documentElement.dataset.theme = context.theme === "dark" ? "dark" : "light";
    var inset = context.safeAreaInsets || {};
    document.body.style.padding = [inset.top, inset.right, inset.bottom, inset.left].map(function (n) { return (n || 0) + "px"; }).join(" ");
    byId("expand").hidden = context.displayMode === "fullscreen" || (context.availableDisplayModes || []).indexOf("fullscreen") < 0;
  }

  // Data
  function accept(next) {
    if (!next || !Array.isArray(next.drafts)) return;
    var text = JSON.stringify(next);
    if (text === snapshot) return;
    var first = !state;
    var before = {};
    if (state) state.drafts.forEach(function (d) { before[d.externalId] = d.updatedAt; });
    var newest = state ? state.drafts.reduce(function (at, d) { return d.updatedAt > at ? d.updatedAt : at; }, "") : "";
    var changed = next.drafts.filter(function (d) { return before[d.externalId] !== d.updatedAt && d.updatedAt > newest; })[0];
    var newSource = state && next.sources[0] && (!state.sources[0] || state.sources[0].id !== next.sources[0].id);
    snapshot = text; state = next; lastChange = Date.now();
    var target = next.nextStep === "capture_brand_voice" ? "voice" : next.nextStep === "add_video" ? "video" : "drafts";
    if (!editing && target !== followed && !(texts[step] || "").trim()) step = target;
    followed = target;
    if (!editing && newSource) sourceId = next.sources[0].id;
    var isNew = changed && !before[changed.externalId];
    if (!editing && !first && changed) { sourceId = changed.mediaItemId || ""; if (!isNew) channel = changed.channel; }
    if (first) note(""); else if (changed && !editing) note(isNew ? "New drafts are ready." : "Updated: " + channelName(changed.channel) + " draft.");
    render();
  }
  var lastChange = Date.now(), lastPoll = 0;
  function load(before, left) {
    return callTool("open_drafts", before ? { before: before } : {}).then(function (r) {
      var page = r.structuredContent;
      if (left < 2 || !page.hasOlder) return page;
      return load(page.drafts[page.drafts.length - 1].externalId, left - 1).then(function (older) {
        var known = page.sources.map(function (s) { return s.id; });
        page.sources = page.sources.concat(older.sources.filter(function (s) { return known.indexOf(s.id) < 0; }));
        page.drafts = page.drafts.concat(older.drafts);
        page.hasOlder = older.hasOlder;
        return page;
      });
    });
  }
  function refresh() {
    if (busy || !connected || document.hidden) return;
    busy = true; lastPoll = Date.now();
    load("", pages).then(accept).catch(function (e) {
      note(state ? "Updates paused: " + e.message : "Could not load: " + e.message);
    }).then(function () { busy = false; });
  }
  setInterval(function () {
    var wait = Date.now() - lastChange < 120000 ? 5000 : 20000;
    if (Date.now() - lastPoll >= wait) refresh();
  }, 1000);
  document.addEventListener("visibilitychange", refresh);

  // View
  function byId(id) { return document.getElementById(id); }
  function note(text) { byId("note").textContent = text; }
  function channelName(id) { return CHANNELS.filter(function (c) { return c[0] === id; })[0][1]; }
  function el(tag, props, children) {
    var node = Object.assign(document.createElement(tag), props || {});
    (children || []).forEach(function (c) { node.append(c); });
    return node;
  }
  function button(text, action, primary) {
    var node = el("button", { type: "button", className: "btn" + (primary ? " primary" : ""), textContent: text });
    node.addEventListener("click", function () {
      node.disabled = true;
      Promise.resolve().then(action).catch(function (e) { note(e.message); }).then(function () { node.disabled = false; });
    });
    return node;
  }
  function tabs(host, items, selected, pick) {
    host.replaceChildren.apply(host, items.map(function (item) {
      var node = el("button", { type: "button", textContent: item[1] });
      node.setAttribute("role", "tab");
      node.setAttribute("aria-selected", String(item[0] === selected));
      node.addEventListener("click", function () { pick(item[0]); });
      return node;
    }));
  }
  function input(id, text, placeholder, max) {
    var area = el("textarea", { id: id, value: texts[id] || "", placeholder: placeholder, maxLength: max });
    area.addEventListener("input", function () { texts[id] = area.value; });
    return [el("label", { htmlFor: id, textContent: text }), area];
  }
  function copy(text) {
    function fallback() {
      var area = el("textarea", { value: text });
      document.body.append(area); area.select();
      var ok = document.execCommand("copy"); area.remove();
      if (!ok) throw new Error("Copy is blocked here. Select the text and copy it.");
    }
    return Promise.resolve().then(function () { return navigator.clipboard.writeText(text); }).catch(fallback).then(function () { note("Copied."); });
  }

  function voiceView() {
    var card = el("section", { className: "card" });
    if (state.voice) {
      card.append(el("h2", { textContent: "Your brand voice" }));
      card.append(el("p", { textContent: state.voice.toneTraits.join(", ") }));
      card.append(el("ul", {}, state.voice.writingRules.map(function (r) { return el("li", { textContent: r }); })));
    } else {
      card.append(el("h2", { textContent: "Show Cutroom how you write" }));
      card.append(el("p", { textContent: "Say what your brand sells. Then paste 3 to 5 posts, emails or messages that you wrote." }));
    }
    input("voice", state.voice ? "Add samples or corrections" : "Your brand and your writing", "We sell... I usually write like this:", 7000).forEach(function (n) { card.append(n); });
    card.append(el("div", { className: "row" }, [button("Save my voice", function () {
      var text = (texts.voice || "").trim();
      if (!text) throw new Error("Write something first.");
      return say("Learn my brand voice from this text. Ask me if the brand name or an important rule is missing, then save it to Cutroom.\n\n" + text).then(function () { texts.voice = ""; render(); });
    }, true)]));
    return [card];
  }

  function videoView() {
    var card = el("section", { className: "card" }, [
      el("h2", { textContent: "Add your video" }),
      el("p", { textContent: "Copy the prompt, run it with your video in your own Gemini tab, and paste the reply here. A transcript or captions also work." }),
      el("div", { className: "row" }, [
        button("Copy the Gemini prompt", function () { return copy(state.videoPrompt); }),
        button("Open Gemini", function () { return request("ui/open-link", { url: "https://gemini.google.com" }); })
      ])
    ]);
    input("video", "Gemini reply, transcript or captions", "TITLE: ...", 40000).forEach(function (n) { card.append(n); });
    card.append(el("div", { className: "row" }, [button("Save and write my drafts", function () {
      var text = (texts.video || "").trim();
      if (!text) throw new Error("Paste the reply, transcript or captions first.");
      var found = /^\W*TITLE\W*:\W*(.+)$/m.exec(text);
      var title = (found && found[1].trim() !== "UNKNOWN" ? found[1] : text.split("\n")[0]).trim().slice(0, 100);
      return callTool("ingest_video_source", { title: title, rawText: text }).then(function (r) {
        var saved = JSON.parse(r.content[0].text);
        texts.video = ""; sourceId = saved.mediaItemId; step = "drafts"; render(); refresh();
        return say(draftRequest(saved.mediaItemId, saved.title));
      });
    }, true)]));
    return [card];
  }
  function draftRequest(id, title) {
    return "Write my LinkedIn, X and Contra drafts for the video \"" + title + "\". Read Cutroom source " + id + " and my brand voice first, then save the drafts.";
  }

  function draftCard(d) {
    var card = el("article", { className: "card" });
    var mine = editing && editing.id === d.externalId;
    var count = el("span");
    function showCount(text) { count.textContent = text.length + " / " + d.charLimit; }
    showCount(mine ? editing.text : d.body);
    card.append(el("div", { className: "meta" }, [el("span", { textContent: (STATUS[d.status] || d.status) + ", " + new Date(d.updatedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) }), count]));
    if (mine) {
      var area = el("textarea", { value: editing.text, maxLength: 3500 });
      area.setAttribute("aria-label", "Draft text");
      area.addEventListener("input", function () { editing.text = area.value; showCount(area.value); });
      card.append(area);
      if (editing.updatedAt !== d.updatedAt) card.append(el("p", { textContent: "This draft changed in the chat while you were editing. Save keeps your text. Cancel shows the new one." }));
      card.append(el("div", { className: "row" }, [button("Save", function () {
        var body = editing.text.trim();
        if (!body) throw new Error("The draft is empty.");
        var item = { externalId: d.externalId, channel: d.channel, title: d.title, topHook: body.split("\n")[0].slice(0, 500), body: body };
        if (d.mediaItemId) item.mediaItemId = d.mediaItemId;
        return callTool("save_content_drafts", { drafts: [item] }).then(function () { editing = null; d.body = body; note(state.documentUrl && !isChatGpt ? "Saved here. Select Update my Claude Doc to change it there too." : "Saved."); render(); refresh(); });
      }, true), button("Cancel", function () { editing = null; render(); })]));
      return card;
    }
    card.append(el("div", { className: "body", textContent: d.body }));
    if (d.issues.length) card.append(el("ul", { className: "issues" }, d.issues.map(function (i) { return el("li", { textContent: i }); })));
    var actions = [
      button("Copy post", function () { return copy(d.body); }, true),
      button("Edit", function () { editing = { id: d.externalId, text: d.body, updatedAt: d.updatedAt }; render(); }),
      button("Ask for another version", function () { return say("Rewrite my " + channelName(d.channel) + " draft \"" + d.title + "\" (Cutroom draft " + d.externalId + ") with a different angle. Update the same draft."); })
    ];
    if (d.status !== "published") actions.push(button("Mark as posted", function () {
      return callTool("update_draft_status", { externalId: d.externalId, status: "published" }).then(function () { d.status = "published"; note("Marked as posted."); render(); refresh(); });
    }));
    card.append(el("div", { className: "row" }, actions));
    return card;
  }
  // The click is the user's own request, so the assistant may use its document tool.
  function documentRow() {
    if (isChatGpt || !state.drafts.length) return [];
    var url = state.documentUrl;
    var create = "Create one Claude Doc with all my current Cutroom drafts. Read them with list_drafts first. Save its link with save_drafts_document. Update that same doc after every change to my drafts.";
    var row = url ? [
      button("Update my Claude Doc", function () { return say("Update my drafts document " + url + " with my current Cutroom drafts. Read them with list_drafts first. Do not create a new document."); }),
      button("Open my Claude Doc", function () { return request("ui/open-link", { url: url }); }),
      button("Start a new Claude Doc", function () { return say(create); })
    ] : [button("Keep my drafts in a Claude Doc", function () { return say(create); })];
    return [el("div", { className: "row" }, row)];
  }
  function draftsView() {
    var out = [], sources = state.sources.map(function (s) { return [s.id, s.title]; });
    var known = {}; sources.forEach(function (s) { known[s[0]] = true; });
    function groupOf(d) { return d.mediaItemId && known[d.mediaItemId] ? d.mediaItemId : ""; }
    if (state.drafts.some(function (d) { return !groupOf(d); })) sources.push(["", "Other drafts"]);
    if (!sources.length) return [el("section", { className: "card" }, [el("h2", { textContent: "No drafts yet" }), el("p", { textContent: "Add your voice and a video first. Your drafts then appear here." })])];
    if (!sources.some(function (s) { return s[0] === sourceId; })) sourceId = sources[0][0];
    if (sources.length > 1) {
      var select = el("select", {}, sources.map(function (s) { return el("option", { value: s[0], textContent: s[1] }); }));
      select.setAttribute("aria-label", "Video"); select.value = sourceId;
      select.addEventListener("change", function () { sourceId = select.value; render(); });
      out.push(select);
    }
    out = out.concat(documentRow());
    var bar = el("div", { className: "tabs" }); bar.setAttribute("role", "tablist"); bar.setAttribute("aria-label", "Channel");
    tabs(bar, CHANNELS, channel, function (id) { channel = id; render(); });
    out.push(bar);
    var shown = state.drafts.filter(function (d) { return groupOf(d) === sourceId && d.channel === channel; });
    var older = state.hasOlder ? [button("Show older drafts", function () {
      return load("", pages + 1).then(function (page) { pages += 1; accept(page); });
    })] : [];
    if (shown.length) return out.concat(shown.map(draftCard), older);
    var title = sources.filter(function (s) { return s[0] === sourceId; })[0][1];
    out.push(el("section", { className: "card" }, [
      el("h2", { textContent: "No " + channelName(channel) + " draft yet" }),
      el("p", { textContent: "It appears here when your assistant saves it." }),
      button("Write my drafts", function () { return say(sourceId ? draftRequest(sourceId, title) : "Write a " + channelName(channel) + " draft and save it to Cutroom."); }, true)
    ]));
    return out.concat(older);
  }

  function render() {
    if (!state) return;
    byId("name").textContent = state.workspaceName ? state.workspaceName + " drafts" : "Cutroom";
    tabs(byId("steps"), STEPS, step, function (id) { step = id; render(); });
    var active = document.activeElement, id = active && active.tagName === "TEXTAREA" ? active.id || "draft" : null;
    var at = id ? [active.selectionStart, active.selectionEnd] : null;
    byId("view").replaceChildren.apply(byId("view"), step === "voice" ? voiceView() : step === "video" ? videoView() : draftsView());
    var again = id && (id === "draft" ? byId("view").querySelector("article textarea") : byId(id));
    if (again) { again.focus(); again.setSelectionRange(at[0], at[1]); }
  }

  byId("expand").addEventListener("click", function () { request("ui/request-display-mode", { mode: "fullscreen" }).catch(function (e) { note(e.message); }); });
  new ResizeObserver(function () {
    if (connected) post({ method: "ui/notifications/size-changed", params: { height: Math.ceil(byId("app").getBoundingClientRect().height) } });
  }).observe(byId("app"));

  request("ui/initialize", {
    protocolVersion: "2026-01-26",
    appInfo: { name: "Cutroom", version: "0.4.0" },
    appCapabilities: { availableDisplayModes: ["inline", "fullscreen"] }
  }).then(function (result) {
    applyContext(result.hostContext);
    isChatGpt = /chatgpt|openai/i.test((result.hostInfo || {}).name || "");
    connected = true;
    post({ method: "ui/notifications/initialized", params: {} });
    lastPoll = Date.now() - 3000; // The host normally sends the first result. Ask for it only if it does not come.
  }).catch(function (e) { note(e.message); });
})();
</script>
</body>
</html>`;
