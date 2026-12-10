import type { QuizQuestion } from "@/lib/learning-content";

export type QuizDraft = {
  version: 1;
  questionIds: string[];
  fingerprint: string;
  index: number;
  choice: string;
  phase: "answering" | "checked" | "hint";
};

export function quizFingerprint(questions: QuizQuestion[]): string {
  let hash = 2166136261;
  const content = JSON.stringify(questions);

  for (let i = 0; i < content.length; i++)
    hash = Math.imul(hash ^ content.charCodeAt(i), 16777619);

  return (hash >>> 0).toString(16);
}

export function validateQuizDraft(
  raw: string | null,
  questions: QuizQuestion[],
): QuizDraft | null {
  if (!raw) return null;

  try {
    const draft: unknown = JSON.parse(raw);

    if (!draft || typeof draft !== "object") return null;
    const value = draft as Partial<QuizDraft>;

    if (
      value.version !== 1 ||
      value.fingerprint !== quizFingerprint(questions) ||
      !Array.isArray(value.questionIds) ||
      value.questionIds.length !== questions.length ||
      !value.questionIds.every((id, i) => id === questions[i].id) ||
      !Number.isInteger(value.index) ||
      value.index! < 0 ||
      value.index! >= questions.length ||
      typeof value.choice !== "string" ||
      (value.choice !== "" &&
        !questions[value.index!].options.includes(value.choice)) ||
      !["answering", "checked", "hint"].includes(value.phase ?? "") ||
      (value.phase === "checked" && !value.choice)
    )
      return null;

    return value as QuizDraft;
  } catch {
    return null;
  }
}
