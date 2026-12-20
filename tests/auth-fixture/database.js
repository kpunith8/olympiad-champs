import { cookies } from "next/headers";

const state = (globalThis.__learningFixture ||= new Map());

export function neon() {
  return async (strings, ...values) => {
    const query = strings.join(" ");

    if (query.includes("learner_topic_completions")) {
      if ((await cookies()).get("fixture-db-fail")?.value === "yes")
        throw new Error("Database unavailable");

      if (query.includes("SELECT topic_id")) {
        const [owner] = values;

        return [...state.values()]
          .filter((row) => row.owner === owner)
          .map((row) => ({
            topic_id: row.topicId,
            class_number: row.classNumber,
          }));
      }

      if (query.includes("INSERT INTO learner_topic_completions")) {
        const [subject, topicId, owner, classNumber] = values;

        if (
          classNumber !==
          Number((await cookies()).get("fixture-class")?.value || 1)
        )
          return [];
        state.set(`${owner}:${classNumber}:${subject}:${topicId}`, {
          owner,
          classNumber,
          subject,
          topicId,
        });

        return [{ topic_id: topicId }];
      }
    }

    if (query.includes("SELECT class_number"))
      return [
        {
          class_number: Number(
            (await cookies()).get("fixture-class")?.value || 1,
          ),
        },
      ];
    if (query.includes("count(DISTINCT question_id)"))
      return [{ attempted: 0, correct: 0, sessions: 0 }];
    if (query.includes("to_char(checked_at"))
      return [
        {
          day: new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).format(new Date()),
          checks: 3,
        },
      ];

    if (query.includes("practice_checks")) {
      if (query.includes("INSERT INTO practice_checks"))
        return [{ id: values[0] }];

      return [];
    }

    return [];
  };
}
