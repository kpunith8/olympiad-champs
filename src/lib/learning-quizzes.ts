import "server-only";
import quizzes from "@/content/learning/quizzes.json";
import type { QuizQuestion } from "@/lib/learning-content";

/**
 * The answer key lives on the server only. Importing this module from a client
 * component would ship every answer and explanation to the browser; the quiz
 * currently sends only the five questions for one topic as props.
 */
export const quizBank: Record<string, QuizQuestion[]> = quizzes;
