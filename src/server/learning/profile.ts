import "server-only";
import { database } from "@/server/db/database";

export async function getClass(owner: string): Promise<number | null> {
  const sql = database();
  const rows =
    await sql`SELECT class_number FROM learner_profiles WHERE kinde_subject = ${owner}`;

  return rows.length ? Number(rows[0].class_number) : null;
}

export async function setClass(owner: string, selectedClass: number) {
  const sql = database();

  await sql`INSERT INTO learner_profiles (kinde_subject, class_number) VALUES (${owner}, ${selectedClass})
    ON CONFLICT (kinde_subject) DO UPDATE SET class_number = EXCLUDED.class_number, updated_at = now()`;
}

export async function getActivity(owner: string, selectedClass: number) {
  const sql = database();
  const [totals, days] = await Promise.all([
    sql`SELECT count(DISTINCT question_id)::int AS attempted,
    count(DISTINCT question_id) FILTER (WHERE correct)::int AS correct,
    count(DISTINCT session_id)::int AS sessions
    FROM practice_checks WHERE kinde_subject = ${owner} AND class_number = ${selectedClass}`,
    sql`SELECT to_char(checked_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS day,
    count(*)::int AS checks FROM practice_checks
    WHERE kinde_subject = ${owner} AND class_number = ${selectedClass}
      AND checked_at >= (((CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date - 6)::timestamp AT TIME ZONE 'Asia/Kolkata')
    GROUP BY 1 ORDER BY 1`,
  ]);

  return {
    totals: {
      attempted: Number(totals[0].attempted),
      correct: Number(totals[0].correct),
      sessions: Number(totals[0].sessions),
    },
    days: days.map((row) => ({
      day: String(row.day),
      checks: Number(row.checks),
    })),
  };
}
