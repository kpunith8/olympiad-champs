export function neon() {
  return async (strings) => {
    const query = strings.join(" ");
    if (query.includes("SELECT class_number")) return [{ class_number: 1 }];
    if (query.includes("count(DISTINCT question_id)")) return [{ attempted: 0, correct: 0, sessions: 0 }];
    if (query.includes("to_char(checked_at")) return [{ day: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()), checks: 3 }];
    return [];
  };
}
