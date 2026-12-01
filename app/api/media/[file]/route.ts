import { readFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { ALLOWED_TYPES, uploadDir } from "@/lib/uploads";

const TYPES = Object.fromEntries(Object.entries(ALLOWED_TYPES).map(([type, ext]) => [ext, type]));

// Serves images uploaded through /admin from UPLOAD_DIR.
export async function GET(_req: Request, ctx: RouteContext<"/api/media/[file]">) {
  await connection();
  const { file } = await ctx.params;
  // Only plain generated file names: no path separators or traversal.
  if (!/^[a-z0-9-]+\.(jpg|png|webp|avif)$/.test(file)) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const data = await readFile(path.join(uploadDir(), file));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
