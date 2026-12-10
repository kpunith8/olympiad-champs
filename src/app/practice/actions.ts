"use server";
import { subject as authenticatedSubject } from "@/server/auth/subject";
import { database } from "@/server/db/database";
import { checkQuestionVersion } from "@/lib/check-question-version";
import {
  loadPracticeQuestions,
  subjects,
  type Subject,
} from "@/lib/practice-questions";

const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function saveCheck(input: {
  id: string;
  session: string;
  classNumber: string;
  subject: string;
  question: string;
  questionVersion: number;
  answer: string;
}) {
  const owner = await authenticatedSubject();

  if (
    !input ||
    typeof input.id !== "string" ||
    typeof input.session !== "string" ||
    !uuid.test(input.id) ||
    !uuid.test(input.session) ||
    (input.classNumber !== "1" &&
      input.classNumber !== "2" &&
      input.classNumber !== "3") ||
    !subjects.includes(input.subject as Subject) ||
    typeof input.question !== "string" ||
    !Number.isSafeInteger(input.questionVersion) ||
    input.questionVersion < 1 ||
    typeof input.answer !== "string"
  )
    throw new Error("Invalid check");
  const sql = database();
  const existing =
    await sql`SELECT id FROM practice_checks WHERE id = ${input.id}::uuid AND kinde_subject = ${owner} AND class_number = ${Number(input.classNumber)} AND subject = ${input.subject} AND question_id = ${input.question} AND question_version = ${input.questionVersion} AND session_id = ${input.session}::uuid`;

  if (existing.length) return;
  const questions = await loadPracticeQuestions(
    input.classNumber,
    input.subject as Subject,
  );
  const question = checkQuestionVersion(
    questions,
    input.question,
    input.questionVersion,
    input.answer,
  );

  if (!question) throw new Error("Invalid check");
  const result =
    await sql`INSERT INTO practice_checks (id, kinde_subject, class_number, subject, question_id, question_version, session_id, correct)
    SELECT ${input.id}::uuid, kinde_subject, class_number, ${input.subject}, ${question.id}, ${question.version}, ${input.session}::uuid, ${input.answer === question.answer}
    FROM learner_profiles WHERE kinde_subject = ${owner} AND class_number = ${Number(input.classNumber)}
    ON CONFLICT (id) DO NOTHING RETURNING id`;

  if (!result.length) {
    const existing =
      await sql`SELECT id FROM practice_checks WHERE id = ${input.id}::uuid AND kinde_subject = ${owner} AND class_number = ${Number(input.classNumber)} AND subject = ${input.subject} AND question_id = ${question.id} AND question_version = ${question.version} AND session_id = ${input.session}::uuid AND correct = ${input.answer === question.answer}`;

    if (!existing.length) throw new Error("Class changed or check unavailable");
  }
}
