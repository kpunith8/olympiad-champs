import { activityWeek, type ActivityDay } from "@/lib/activity-week";

export function ActivityChart({ days }: { days: ActivityDay[] }) {
  const week = activityWeek(days);
  const max = Math.max(...week.map((day) => day.checks), 1);
  const total = week.reduce((sum, day) => sum + day.checks, 0);

  return (
    <div className="dashboard-activity">
      <div className="activity-heading">
        <div>
          <h3>Recent activity</h3>
          <p>Answer checks over the last seven days · India time</p>
        </div>
        <span className="activity-total">
          <strong>{total}</strong> {total === 1 ? "check" : "checks"} in 7 days
        </span>
      </div>
      {total > 0 ? (
        <ol className="activity-week" aria-label="Answer checks by day">
          {week.map((day, index) => (
            <li
              key={day.day}
              aria-label={`${day.fullDate}: ${day.checks} ${day.checks === 1 ? "check" : "checks"}`}
            >
              <span className="activity-count" aria-hidden="true">
                {day.checks}
              </span>
              <span className="activity-bar-area" aria-hidden="true">
                <span
                  className={
                    index === 6
                      ? "activity-bar activity-bar-today"
                      : "activity-bar"
                  }
                  style={{ height: `${(day.checks / max) * 100}%` }}
                />
              </span>
              <time dateTime={day.day} aria-hidden="true">
                <strong>{index === 6 ? "Today" : day.weekday}</strong>
                <span>{day.dateLabel}</span>
              </time>
            </li>
          ))}
        </ol>
      ) : (
        <p className="activity-empty">
          No saved checks yet. Try a practice question to get started.
        </p>
      )}
    </div>
  );
}
