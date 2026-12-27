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

function toText(html: string): string {
  const withoutCode = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1\s*>/gi, " ");
  const withBreaks = withoutCode
    .replace(/\s+/g, " ")
    .replace(/<(br|\/?(p|div|section|article|li|ul|ol|h[1-6]|tr|header|footer|nav|main|blockquote))\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  return decode(withBreaks)
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function metaContent(html: string, names: string[]): string {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const name = /\b(?:name|property)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1].toLowerCase();
    const content = /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    if (name && names.includes(name) && content) return decode(content[1] ?? content[2] ?? "").trim();
  }
  return "";
}

export function parsePage(html: string): { title: string; description: string; text: string } {
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "";
  return {
    title: decode(title).replace(/\s+/g, " ").trim() || metaContent(html, ["og:title"]),
    description: metaContent(html, ["description", "og:description"]),
    text: toText(html.replace(/<head\b[\s\S]*?<\/head>/i, " ")),
  };
}

function comparable(text: string): string {
  return text.toLowerCase().replace(/https?:\/\/\S+/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// Compares line by line, because sites add their own words around a post.
export function comparePost(draftBody: string, html: string): { match: "same" | "different" | "not_found"; missingLines: string[] } {
  const page = parsePage(html);
  const haystack = ` ${comparable(`${page.title}\n${page.description}\n${page.text}`)} `;
  const lines = draftBody.split(/\n+|(?<=[.!?])\s+/).map((line) => line.trim()).filter((line) => comparable(line));
  const missingLines = lines.filter((line) => !haystack.includes(` ${comparable(line)} `));
  const match = missingLines.length === 0 ? "same" : missingLines.length === lines.length ? "not_found" : "different";
  return { match, missingLines: match === "different" ? missingLines : [] };
}
