import { describe, expect, it } from "vitest";
import { COPY_GUIDE, checkCopy } from "../server/src/domain/copy-craft.js";
import { buildSeedDatabase } from "../server/src/domain/seed-data.js";

describe("copy checks", () => {
  it.each([
    ["question", "Is your ad boring?\n\nMine was."],
    ["stock phrase", "Unpopular opinion: ads need jam."],
    ["stock phrase", "Here’s why the jam sold."],
    ["it's not X", "We made an ad. It's not a demo, it's a story."],
    ["it's not X", "We made an ad. The product isn’t the hero. It’s the customer."],
    ["asks for reactions", "He ordered the jam.\n\nAgree?"],
    ["asks for reactions", 'He ordered the jam.\n\nComment "JAM" to get the script.'],
  ])("warns about: %s", (expected, body) => {
    expect(checkCopy(body).join(" ")).toContain(expected);
  });

  it("finds numbers that the source does not support", () => {
    const source = "SPOKEN_TRANSCRIPT: For forty-one years, the same breakfast. Price $1,800. Fifteen seconds.";
    expect(checkCopy("The same breakfast for 41 years.\n\n15 seconds, $1800.", source)).toEqual([]);
    expect(checkCopy("Sales rose 37% after 41 years.", source)).toEqual([expect.stringContaining("Check 37:")]);
    expect(checkCopy("Sales rose 37%.")).toEqual([]);
    expect(checkCopy("Twenty clients switched after one ad.", source)).toEqual([expect.stringContaining("Check 20:")]);
    expect(checkCopy("7 clients switched.", "00:07.000 --> 00:09.000\nMake that two.")).toEqual([expect.stringContaining("Check 7:")]);
    expect(checkCopy("Read it: https://example.com/2026/99", source)).toEqual([]);
  });

  it.each([
    "The shop was not open. It was Sunday.",
    "The film isn't finished yet. We are still grading.",
    '"Who ordered the jam?"\n\nNobody answered.',
    "He wrote a comment below the video.",
    "What we did:\n\n1. Wrote it.\n2. Shot it.\n3) Cut it.\n\nThe diner is open 24/7.",
  ])("does not warn about: %s", (body) => {
    expect(checkCopy(body, "no numbers here")).toEqual([]);
  });

  it("stays quiet on plain copy", () => {
    const body = 'For 41 years, he ordered the same breakfast. Then he saw a photo of the jam.\n\nIt was not on the menu when he started. His friend looked over and said, "Make that two."';
    expect(checkCopy(body)).toEqual([]);
  });

  it("warns about a post that is too long for its channel, and never blocks it", () => {
    const words = (n: number) => Array(n).fill("jam").join(" ");
    expect(checkCopy(words(120), undefined, "linkedin_company")).toEqual([]);
    expect(checkCopy(words(121), undefined, "linkedin_company")).toEqual([expect.stringContaining("121 words")]);
    expect(checkCopy(words(60), undefined, "contra_community")).toEqual([]);
    expect(checkCopy(words(61), undefined, "contra_community")).toEqual([expect.stringContaining("61 words")]);
    expect(checkCopy(words(200))).toEqual([]);
  });

  it("gives no warnings for the sample drafts", () => {
    const samples = buildSeedDatabase().drafts;
    expect(samples).toHaveLength(3);
    for (const d of samples) expect(checkCopy(d.body, undefined, d.channel)).toEqual([]);
  });

  it("keeps the guide inside the rules that it teaches", () => {
    expect(COPY_GUIDE).not.toContain("\u2014");
    expect(COPY_GUIDE.length).toBeLessThan(6_000);
  });
});
