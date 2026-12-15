import maths from "@/content/learning/math/manifest.json";
import science from "@/content/learning/science/manifest.json";
import english from "@/content/learning/english/manifest.json";

export type LearningTopic = {
  id: string;
  classNumber: number;
  subject: string;
  title: string;
  emoji: string;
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

export function findTopic(id: string) {
  return topics.find((topic) => topic.id === id);
}
