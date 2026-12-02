import class1Maths from "@/content/practice/class-1-maths.json";
import class2Maths from "@/content/practice/class-2-maths.json";
import class1Science from "@/content/practice/class-1-science.json";
import class2Science from "@/content/practice/class-2-science.json";
import class1English from "@/content/practice/class-1-english.json";
import class2English from "@/content/practice/class-2-english.json";

export type DiagramShape = { shape: string; filled: boolean };

export type PracticeQuestion = {
  id: string;
  version: number;
  topic: string;
  type: string;
  prompt: string;
  options: string[];
  answer: string;
  steps: string[];
  visual: { groups: { label: string; icon: string; count: number }[] };
  diagram?: {
    kind: string;
    first: DiagramShape;
    second: DiagramShape;
    third: DiagramShape;
    choices: Record<string, DiagramShape>;
  };
  reviewStatus: string;
};

export const subjects = ["maths", "science", "english"] as const;
export type Subject = (typeof subjects)[number];
export const practiceQuestions: Record<
  "1" | "2",
  Record<Subject, PracticeQuestion[]>
> = {
  "1": {
    maths: class1Maths.questions,
    science: class1Science.questions,
    english: class1English.questions,
  },
  "2": {
    maths: class2Maths.questions,
    science: class2Science.questions,
    english: class2English.questions,
  },
};
