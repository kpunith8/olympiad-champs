const key = "learning-completions:v1";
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
