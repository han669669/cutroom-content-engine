import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";

/** The photo data is in a module of its own, so that no other request loads it. */
export const serveImage = httpAction(async (ctx, req) => {
  const name = new URL(req.url).pathname.slice("/images/".length);
  const bytes: ArrayBuffer | null = await ctx.runAction(internal.imageData.read, { name });
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(bytes, {
    headers: {
      "Content-Type": name.endsWith(".webp") ? "image/webp" : "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
});
