export type ActivityDay = { day: string; checks: number };

/** The chart uses India calendar days, matching the activity query. */
export function activityWeek(days: ActivityDay[], now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);
  const today = Date.UTC(get("year"), get("month") - 1, get("day"));
  const counts = new Map(days.map(({ day, checks }) => [day, checks]));
  const weekday = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    timeZone: "UTC",
  });
  const dateLabel = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const fullDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today - (6 - index) * 86_400_000);
    const day = date.toISOString().slice(0, 10);

    return {
      day,
      weekday: weekday.format(date),
      dateLabel: dateLabel.format(date),
      fullDate: fullDate.format(date),
      checks: counts.get(day) ?? 0,
    };
  });
}
