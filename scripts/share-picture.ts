// Draws the link preview, /images/share-dodo.jpg, from the brand files. Run: npx tsx scripts/share-picture.ts new.jpg
// It needs Chromium and the Inter font. Then add the picture to convex/imageData.ts as base64, under a new file name.
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "playwright";
import { BRAND_MARK, CUT, MASCOT, NAME, PAPER } from "../convex/brand";
import { LOGOS } from "../convex/logos";

const out = process.argv[2] ?? "share.jpg";
const river = readFileSync("convex/imageData.ts", "utf8").match(/"light-river\.jpg": "([^"]+)"/)![1];
const local = process.env.CHROMIUM_PATH ?? "/opt/pw-browsers/chromium";
const browser = await chromium.launch(existsSync(local) ? { executablePath: local } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// X covers the bottom 100 pixels with the page title, so keep them empty.
await page.setContent(`<!doctype html><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}
body{--cut:${CUT.onDark};position:relative;width:1200px;height:630px;padding:54px 80px;background:url(data:image/jpeg;base64,${river}) 0 0/1200px 630px;color:${PAPER};font-family:Inter}
.name{display:flex;align-items:center;gap:16px;font-size:46px;font-weight:600;letter-spacing:-.02em}
.name span{font-weight:500;opacity:.72}
.brand-mark{width:60px;height:60px;margin-left:-5px}
h1{margin-top:28px;font:700 86px/1.03 "Inter Display",Inter;letter-spacing:-.03em}
.apps{display:flex;align-items:center;gap:14px;margin-top:32px;font-size:34px;font-weight:500;letter-spacing:-.01em}
.apps i{width:66px;height:66px;border-radius:19px;background:${PAPER};color:#141414;display:grid;place-items:center}
.apps i svg{width:42px;height:42px}
.apps b{margin-left:12px;font-weight:500}
.mascot{position:absolute;right:62px;top:252px;height:280px;width:auto}
</style><div class="name">${BRAND_MARK}<div>${NAME} <span>by a11 Studio</span></div></div>
<h1>One video in.<br>Three drafts you’d<br>actually post.</h1>
<div class="apps"><i style="color:#d97757">${LOGOS.claude}</i><i>${LOGOS.chatgpt}</i><i>${LOGOS.grokBot}</i><i>${LOGOS.muse}</i><b>Connects over MCP</b></div>${MASCOT}`);
await page.evaluate(() => document.fonts.ready);
// A missing font changes the picture without an error. Its text then has the width of the fallback font.
const widths = await page.evaluate(() => {
  const pen = document.createElement("canvas").getContext("2d")!;
  return ["monospace", '"Inter", monospace', '"Inter Display", monospace'].map((font) => {
    pen.font = `40px ${font}`;
    return pen.measureText("Dodo ill").width;
  });
});
const missing = ["Inter", "Inter Display"].filter((_, i) => widths[i + 1] === widths[0]);
if (missing.length) throw new Error(`Install ${missing.join(" and ")} from https://rsms.me/inter/ first.`);
await page.screenshot({ path: out, type: "jpeg", quality: 88 });
await browser.close();
console.log(`Saved ${out}`);
