import { describe, expect, it } from "vitest";
import { COPY_GUIDE, checkCopy, sameTextWarnings } from "../server/src/domain/copy-craft.js";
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

  it("finds quotes that the source does not contain", () => {
    const source = "SPOKEN_TRANSCRIPT:\n12\n00:01.000 --> 00:03.000\nI saw the\n13\n00:03.000 --> 00:05.000\nphotograph. Don't you want it, after forty-one years?";
    const quotes = (body: string) => checkCopy(body, source).filter((w) => w.startsWith("Check the quote"));
    expect(quotes('He said, "This jam changed my life."')).toEqual([expect.stringContaining("This jam changed my life.")]);
    expect(quotes("He said, “Best jam in town.” She said, “I saw the photograph.”")).toEqual([expect.stringContaining("Best jam in town.")]);
    expect(quotes('"I saw the photo," he said.')).toHaveLength(1);
    for (const real of ['"I saw the photograph," he said.', "“Don’t you want it … after 41 years?”", 'We call it "the jam".']) expect(quotes(real)).toEqual([]);
    expect(checkCopy('He said, "This jam changed my life."')).toEqual([]);
    expect(checkCopy('"We sold 1200 jars at the café."', "<v Tom>We sold 1,200\n<v Tom>jars at the cafe\u0301.")).toEqual([]);
    expect(checkCopy('"Um, I saw the photograph."', "00:01.000 --> 00:03.000 align:start position:0%\nI saw\n\n00:03.000 --> 00:05.000 align:start position:0%\nthe photograph.")).toEqual([]);
  });

  it("warns when two channels get almost the same post for one video", () => {
    const post = "Mina burned her first batch, then sold out by noon. She bakes 12 loaves a day. She put one loaf beside the window and let the light do the work.";
    const d = (externalId: string, channel: "linkedin_company" | "x_company" | "contra_community", body: string, extra = {}) => ({ externalId, channel, body, status: "in_review", mediaItemId: "m1", ...extra });
    const link = "https://example.com/news/2026/12/how-a-small-bakery-sold-out-by-noon-with-one-video";
    const li = d("li", "linkedin_company", `${post}\n\nThe burned batch stayed in the video, because it is true. ${link}`);
    expect([...sameTextWarnings([li, d("x", "x_company", post.toUpperCase())]).keys()]).toEqual(["li", "x"]);
    expect(sameTextWarnings([li, d("x", "x_company", post)]).get("x")).toContain("LinkedIn draft");
    for (const other of [
      d("x", "x_company", "The first batch burned. By noon the shelf was empty. Mina bakes 12 loaves a day, and she filmed one of them."),
      d("x", "x_company", "Mina bakes 12 loaves a day."),
      d("x", "x_company", post, { mediaItemId: "m2" }),
      d("x", "x_company", post, { status: "rejected" }),
      d("li2", "linkedin_company", post),
      d("x", "x_company", `Bread at noon. ${link}`),
    ]) expect(sameTextWarnings([li, other]).size).toBe(0);
    expect(sameTextWarnings([{ ...li, mediaItemId: undefined }, d("x", "x_company", post, { mediaItemId: undefined })]).size).toBe(0);
    expect([...sameTextWarnings([li, d("x", "x_company", post, { status: "published" })]).keys()]).toEqual(["li"]);
    expect(sameTextWarnings(buildSeedDatabase().drafts.map((s) => ({ ...s, externalId: s.id }))).size).toBe(0);
  });

  it.each([
    "The shop was not open. It was Sunday.",
    "The film isn't finished yet. We are still grading.",
    '"Who ordered the jam?"\n\nNobody answered.',
    "He wrote a comment below the video.",
    "What we did:\n\n1. Wrote it.\n2. Shot it.\n3) Cut it.\n\nThe diner is open 24/7.",
  ])("does not warn about: %s", (body) => {
    expect(checkCopy(body, "No numbers here. Who ordered the jam?")).toEqual([]);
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
