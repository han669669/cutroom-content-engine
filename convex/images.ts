import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";

/** The photo data is in a module of its own, so that no other request loads it. */
export const serveImage = httpAction(async (ctx, req) => {
  const name = new URL(req.url).pathname.slice("/images/".length);
  // Links that people shared before the rename still ask for the old picture.
  const file = name === "share-cut.jpg" ? "share-dodo.jpg" : name;
  const bytes: ArrayBuffer | null = await ctx.runAction(internal.imageData.read, { name: file });
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(bytes, {
    headers: {
      "Content-Type": name.endsWith(".webp") ? "image/webp" : "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
});
