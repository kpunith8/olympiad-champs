const key = "learning-completions:v1";

export type GuestProgress = {
  available: boolean;
  completed: string[];
};

const unavailable = "\u0000unavailable";

let cachedRaw = "\u0000none";
let cachedProgress: GuestProgress = { available: true, completed: [] };

export function subscribeGuestProgress(onChange: () => void) {
  window.addEventListener("storage", onChange);

  return () => window.removeEventListener("storage", onChange);
}

/**
 * Returns a stable snapshot (same object until localStorage changes) so it can
 * be used with useSyncExternalStore without re-rendering on every read.
 */
export function guestProgressSnapshot(): GuestProgress {
  let raw: string;

  try {
    raw = localStorage.getItem(key) ?? "[]";
  } catch {
    raw = unavailable;
  }

  if (raw === cachedRaw) return cachedProgress;
  cachedRaw = raw;

  if (raw === unavailable) {
    cachedProgress = { available: false, completed: [] };

    return cachedProgress;
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (
      !Array.isArray(parsed) ||
      parsed.some((value) => typeof value !== "string")
    )
      throw new Error("Invalid guest progress");
    cachedProgress = { available: true, completed: parsed };
  } catch {
    cachedProgress = { available: false, completed: [] };
  }

  return cachedProgress;
}

const serverProgress: GuestProgress = { available: true, completed: [] };

export function guestServerSnapshot() {
  return serverProgress;
}

export function saveGuestCompletion(id: string): boolean {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) || "[]");

    if (!Array.isArray(data) || data.some((value) => typeof value !== "string"))
      return false;
    localStorage.setItem(key, JSON.stringify([...new Set([...data, id])]));

    return true;
  } catch {
    return false;
  }
}
