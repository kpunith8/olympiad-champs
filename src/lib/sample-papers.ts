import {
  type PracticeQuestion,
  type Subject,
  subjects,
} from "@/lib/practice-questions";

export type SamplePaperQuestion = PracticeQuestion & { section?: string };

export const paperClasses = ["4", "5"] as const;

export type PaperClass = (typeof paperClasses)[number];

const papers: Record<
  PaperClass,
  Record<
    Subject,
    () => Promise<{ default: { questions: SamplePaperQuestion[] } }>
  >
> = {
  "4": {
    maths: () => import("@/content/tests/class-4-maths.json"),
    science: () => import("@/content/tests/class-4-science.json"),
    english: () => import("@/content/tests/class-4-english.json"),
  },
  "5": {
    maths: () => import("@/content/tests/class-5-maths.json"),
    science: () => import("@/content/tests/class-5-science.json"),
    english: () => import("@/content/tests/class-5-english.json"),
  },
};

export function isPaperClass(value: string): value is PaperClass {
  return (paperClasses as readonly string[]).includes(value);
}

export function isPaperSubject(value: string): value is Subject {
  return (subjects as readonly string[]).includes(value);
}

export async function loadSamplePaper(grade: PaperClass, subject: Subject) {
  return (await papers[grade][subject]()).default.questions;
}
