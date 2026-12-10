import type { PracticeQuestion } from "./practice-questions";

export function checkQuestionVersion(
  questions: PracticeQuestion[],
  id: string,
  version: number,
  answer: string,
) {
  const question = questions.find((item) => item.id === id);

  if (
    !question ||
    question.version !== version ||
    !question.options.includes(answer)
  )
    return null;

  return question;
}
