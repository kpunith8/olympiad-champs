import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

const lessons = new Map<string, Promise<string>>();

/**
 * Lesson files ship with the app and never change at runtime, so the read is
 * cached per process instead of hitting the filesystem on every view.
 * A failed read is evicted so a later request can retry.
 */
export function readLesson(folder: string, file: string) {
  const key = `${folder}/${file}`;
  const cached = lessons.get(key);

  if (cached) return cached;
  const pending = readFile(
    path.join(process.cwd(), "src/content/learning", folder, file),
    "utf8",
  ).catch((error: unknown) => {
    lessons.delete(key);
    throw error;
  });

  // Keep the cached promise handled even when a caller redirects before awaiting it.
  pending.catch(() => undefined);
  lessons.set(key, pending);

  return pending;
}
