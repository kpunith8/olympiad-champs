import maths from "@/content/learning/math/manifest.json";
import science from "@/content/learning/science/manifest.json";
import english from "@/content/learning/english/manifest.json";
import quizzes from "@/content/learning/quizzes.json";

export type LearningTopic = {
  id: string;
  classNumber: number;
  subject: string;
  title: string;
  practiceTopics: string[];
  lesson: string;
};
export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  difficulty: string;
};
export const topics: LearningTopic[] = [...maths, ...science, ...english];
export const quizBank: Record<string, QuizQuestion[]> = quizzes;
export function findTopic(id: string) {
  return topics.find((topic) => topic.id === id);
}
