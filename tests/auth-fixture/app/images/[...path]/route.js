import { readFile } from "node:fs/promises";
import path from "node:path";

const types = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

export async function GET(_request, { params }) {
  const { path: segments } = await params;

  if (!segments.every((segment) => /^[a-zA-Z0-9._-]+$/.test(segment)))
    return new Response("Not found", { status: 404 });

  const candidates = [
    path.join(process.cwd(), "public", "images", ...segments),
    path.join(process.cwd(), "..", "..", "public", "images", ...segments),
  ];

  for (const file of candidates) {
    try {
      const data = await readFile(file);

      return new Response(data, {
        headers: {
          "content-type":
            types[path.extname(file).toLowerCase()] ??
            "application/octet-stream",
        },
      });
    } catch {
      // Try the next candidate path.
    }
  }

  return new Response("Not found", { status: 404 });
}
