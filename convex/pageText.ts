// Turns fetched HTML into plain text that an assistant can read, without a DOM or a dependency.

const NAMED: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "\u2019", lsquo: "\u2018",
  rdquo: "\u201d", ldquo: "\u201c", hellip: "\u2026", ndash: "\u2013", mdash: "\u2014", copy: "\u00a9",
};

function decode(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] !== "#") return NAMED[code.toLowerCase()] ?? whole;
    const point = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : whole;
  });
}

// One pass with indexOf. A lazy regex rescans the page for each unclosed tag, which a hostile page can use to stall it.
function withoutCode(html: string): string {
  const lower = html.toLowerCase();
  const opener = /<!--|<(script|style|noscript|svg|template)\b/g;
  let kept = "";
  let from = 0;
  for (let open = opener.exec(lower); open; open = opener.exec(lower)) {
    const closer = open[1] ? `</${open[1]}` : "-->";
    kept += `${html.slice(from, open.index)} `;
    const close = lower.indexOf(closer, open.index);
    const end = close < 0 ? -1 : lower.indexOf(">", close);
    if (end < 0) return kept;
    from = end + 1;
    opener.lastIndex = from;
  }
  return kept + html.slice(from);
}

function toText(html: string): string {
  const withBreaks = withoutCode(html)
    .replace(/\s+/g, " ")
    .replace(/<(br|\/?(p|div|section|article|li|ul|ol|h[1-6]|tr|header|footer|nav|main|blockquote))\b[^<>]*>/gi, "\n")
    .replace(/<[^<>]+>/g, " ");
  return decode(withBreaks)
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function metaContent(html: string, names: string[]): string {
  for (const tag of html.match(/<meta\b[^<>]*>/gi) ?? []) {
    const name = /\b(?:name|property)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1].toLowerCase();
    const content = /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    if (name && names.includes(name) && content) return decode(content[1] ?? content[2] ?? "").trim();
  }
  return "";
}

export function parsePage(html: string): { title: string; description: string; text: string } {
  const lower = html.toLowerCase();
  const titleOpen = lower.search(/<title[\s>]/);
  const titleStart = titleOpen < 0 ? -1 : html.indexOf(">", titleOpen) + 1;
  const titleEnd = titleStart > 0 ? lower.indexOf("</title", titleStart) : -1;
  const headEnd = lower.indexOf("</head");
  return {
    title: titleEnd < 0 ? metaContent(html, ["og:title"]) : decode(html.slice(titleStart, titleEnd)).replace(/\s+/g, " ").trim(),
    description: metaContent(html, ["description", "og:description"]),
    text: toText(headEnd < 0 ? html : html.slice(headEnd)),
  };
}

const BLOCK = /just a moment|attention required|access (?:to this page has been )?denied|\bforbidden\b|verify (?:that )?you are (?:a )?human|robot check|captcha|unusual traffic/i;
const SIGN_IN_TITLE = /^(?:sign|log) ?(?:in|up)(?: (?:to|or)\b|\s*(?:[|,:\u2013\u2014\u2022\u00b7-]|$))|\b(?:login|sign in)\s*(?:[|\u2013\u2014\u2022\u00b7-]|$)/i;
const SIGN_IN_TEXT = /\b(?:sign|log) ?(?:in|up) (?:to|or) (?:continue|view|see|read)\b|\bplease (?:sign|log) ?in\b/i;
const MISSING = /\b404\b|\bnot found\b|\bpage (?:does not|doesn['\u2019]t) exist\b/i;

// Many normal pages have a sign-in link, so the text counts only when there is little else on the page.
export function pageProblem(page: { title: string; text: string }): "blocked" | "missing" | null {
  const title = page.title.trim();
  const text = page.text.length < 600 ? page.text : "";
  if (BLOCK.test(title) || SIGN_IN_TITLE.test(title) || BLOCK.test(text) || SIGN_IN_TEXT.test(text)) return "blocked";
  return MISSING.test(title) || MISSING.test(text) ? "missing" : null;
}

function comparable(text: string): string {
  return text.toLowerCase().replace(/https?:\/\/\S+/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// X replaces a bare domain such as a11studio.pro with its own t.co link, so the words are gone from the page.
function withoutDomains(text: string): string {
  return text.split(/\s+/).filter((word) => !/^[("'\u201c\u2018]*(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[/?#]\S*|[^\p{L}\p{N}]*)$/iu.test(word)).join(" ");
}

type Comparison = { match: "same" | "different" | "not_found"; missingLines: string[]; linksNotSeen: string[] };

// Compares line by line, because sites add their own words around a post.
// Links are reported apart: LinkedIn and X replace them with short links of their own.
export function comparePost(draftBody: string, html: string): Comparison {
  const page = parsePage(html);
  const plain = (text: string) => comparable(html.includes("https://t.co/") ? withoutDomains(text) : text);
  const haystack = ` ${plain(`${page.title}\n${page.description}\n${page.text}`)} `;
  const lines = draftBody.split(/\n+|(?<=[.!?])\s+/).map((line) => line.trim()).filter((line) => plain(line));
  const missingLines = lines.filter((line) => !haystack.includes(` ${plain(line)} `));
  const links = (draftBody.match(/https?:\/\/[^\s)]+/g) ?? []).map((link) => link.replace(/[.,!?]+$/, ""));
  const decoded = decode(html);
  const linksNotSeen = links.filter((link) => !decoded.includes(link.replace(/^https?:\/\//, "")));
  const missing = lines.length ? missingLines.length : linksNotSeen.length;
  // A sign-in page can repeat the start of a post in its title or description, so a difference needs proof in the
  // text of a normal page: more than half of the lines, or one longer line.
  const text = ` ${plain(page.text)} `;
  const seen = lines.map(plain).filter((line) => text.includes(` ${line} `));
  const proven = !pageProblem(page) && (seen.length > lines.length / 2 || seen.some((line) => line.length >= 20));
  const match = missing === 0 ? "same" : proven ? "different" : "not_found";
  return { match, missingLines: match === "different" ? missingLines : [], linksNotSeen };
}
