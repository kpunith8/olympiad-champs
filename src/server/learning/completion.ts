import "server-only";
import { database } from "@/server/db/database";

export async function getCompletions(owner: string, classNumber: number) {
  const sql = database();
  const rows =
    await sql`SELECT topic_id FROM learner_topic_completions WHERE kinde_subject = ${owner} AND class_number = ${classNumber}`;
  return rows.map((row) => String(row.topic_id));
}

export async function completeTopic(
  owner: string,
  classNumber: number,
  subject: string,
  topicId: string,
) {
  const sql = database();
  const rows =
    await sql`INSERT INTO learner_topic_completions (kinde_subject, class_number, subject, topic_id)
    SELECT kinde_subject, class_number, ${subject}, ${topicId} FROM learner_profiles
    WHERE kinde_subject = ${owner} AND class_number = ${classNumber}
    ON CONFLICT (kinde_subject, class_number, subject, topic_id) DO UPDATE SET topic_id = EXCLUDED.topic_id
    RETURNING topic_id`;
  if (rows.length !== 1) throw new Error("Class changed");
}
