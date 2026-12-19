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
  family?: string;
  retiredFromSelection?: boolean;
  image?: { src: string; alt: string };
  clock?: { hour: number; minute: number; description: string };
  figureSequence?: {
    shapes: DiagramShape[];
    choices: Record<string, DiagramShape>;
  };
};

export const subjects = ["maths", "science", "english"] as const;

export type Subject = (typeof subjects)[number];

export const practiceClasses = ["1", "2", "3", "4", "5"] as const;

export type PracticeClass = (typeof practiceClasses)[number];

export function isPracticeClass(value: string): value is PracticeClass {
  return (practiceClasses as readonly string[]).includes(value);
}

const questionLoaders: Record<
  PracticeClass,
  Record<Subject, () => Promise<{ default: { questions: PracticeQuestion[] } }>>
> = {
  "1": {
    maths: () => import("@/content/practice/class-1-maths.json"),
    science: () => import("@/content/practice/class-1-science.json"),
    english: () => import("@/content/practice/class-1-english.json"),
  },
  "2": {
    maths: () => import("@/content/practice/class-2-maths.json"),
    science: () => import("@/content/practice/class-2-science.json"),
    english: () => import("@/content/practice/class-2-english.json"),
  },
  "3": {
    maths: () => import("@/content/practice/class-3-maths.json"),
    science: () => import("@/content/practice/class-3-science.json"),
    english: () => import("@/content/practice/class-3-english.json"),
  },
  "4": {
    maths: () => import("@/content/practice/class-4-maths.json"),
    science: () => import("@/content/practice/class-4-science.json"),
    english: () => import("@/content/practice/class-4-english.json"),
  },
  "5": {
    maths: () => import("@/content/practice/class-5-maths.json"),
    science: () => import("@/content/practice/class-5-science.json"),
    english: () => import("@/content/practice/class-5-english.json"),
  },
};

export async function loadPracticeQuestions(
  classNumber: PracticeClass,
  subject: Subject,
) {
  return (await questionLoaders[classNumber][subject]()).default.questions;
}
