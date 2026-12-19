import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { splitLessonFact } from "../../src/lib/learning-lesson";
import { topics } from "../../src/lib/learning-content";

const root = path.join(process.cwd(), "src/content");
const normalizeQuestion = (question: string) =>
  question
    .toLocaleLowerCase("en")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

test("each practice topic has one lesson and each lesson has five answerable questions", async () => {
  const quizBank: Record<
    string,
    {
      id: string;
      question: string;
      options: string[];
      answer: string;
      explanation: string;
      difficulty: string;
    }[]
  > = JSON.parse(
    await readFile(path.join(root, "learning/quizzes.json"), "utf8"),
  );
  const ids = new Set<string>();
  const prompts = new Map<string, string>();

  for (const topic of topics) {
    expect(ids.has(topic.id)).toBe(false);
    ids.add(topic.id);
    const folder = topic.subject === "maths" ? "math" : topic.subject;
    const lesson = await readFile(
      path.join(root, "learning", folder, topic.lesson),
      "utf8",
    );

    expect(lesson.length).toBeGreaterThan(100);
    const { fact, lessonBody } = splitLessonFact(lesson);

    expect(fact, topic.id).toBeTruthy();
    expect(lessonBody).not.toContain("Did you know?");
    const quiz = quizBank[topic.id];

    expect(quiz).toHaveLength(5);
    expect(new Set(quiz.map((q) => q.id)).size).toBe(5);
    // A quiz should not ask the same question twice, even with case or punctuation differences.
    const normalizedQuestions = quiz.map((q) => normalizeQuestion(q.question));

    expect(normalizedQuestions.every(Boolean), topic.id).toBe(true);

    for (const prompt of normalizedQuestions) {
      expect(
        prompts.get(prompt),
        `${topic.id} repeats "${prompt}"`,
      ).toBeUndefined();
      prompts.set(prompt, topic.id);
    }

    expect(
      new Set(quiz.map((q) => q.difficulty)).size,
      topic.id,
    ).toBeGreaterThan(1);

    for (const q of quiz) {
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.options.filter((option) => option === q.answer)).toHaveLength(1);
      expect(q.explanation.length).toBeGreaterThan(5);
      expect(["easy", "medium", "hard"]).toContain(q.difficulty);
    }
  }

  expect(Object.keys(quizBank).sort()).toEqual([...ids].sort());

  for (const classNumber of [1, 2, 3, 4, 5]) {
    for (const subject of ["maths", "science", "english"]) {
      const bank = JSON.parse(
        await readFile(
          path.join(root, "practice", `class-${classNumber}-${subject}.json`),
          "utf8",
        ),
      );

      const practicePrompts = new Set<string>(
        bank.questions.map((q: { prompt: string }) =>
          normalizeQuestion(q.prompt),
        ),
      );

      for (const topic of topics.filter(
        (t) => t.classNumber === classNumber && t.subject === subject,
      )) {
        for (const item of quizBank[topic.id])
          expect(
            practicePrompts.has(normalizeQuestion(item.question)),
            `${topic.id}: ${item.question}`,
          ).toBe(false);
      }

      for (const question of bank.questions) {
        expect(
          topics.filter(
            (t) =>
              t.classNumber === classNumber &&
              t.subject === subject &&
              t.practiceTopics.includes(question.topic),
          ),
          `${classNumber} ${subject}: ${question.topic}`,
        ).toHaveLength(1);
      }
    }
  }
});

test("multiline curiosity facts remain together", () => {
  const { fact, lessonBody } = splitLessonFact(
    "Introduction\n\n## 💡 Did you know?\n\nFirst line\nsecond line\n\n## Try it\n\nLook around.",
  );

  expect(fact).toBe("First line\nsecond line");
  expect(lessonBody).toContain("## Try it");
});

test("upper-primary sample papers use separate, answerable questions and local illustrations", async () => {
  const ids = new Set<string>();

  for (const grade of [4, 5]) {
    for (const subject of ["maths", "science", "english"]) {
      const filename = `class-${grade}-${subject}.json`;
      const [practice, paper] = await Promise.all(
        ["practice", "tests"].map(async (folder) =>
          JSON.parse(await readFile(path.join(root, folder, filename), "utf8")),
        ),
      );
      const prompts = new Set<string>();

      for (const bank of [practice, paper]) {
        expect(bank.class).toBe(grade);
        expect(bank.subject).toBe(subject);
        expect(bank.questions.length).toBeGreaterThan(0);
        expect(bank.questions.some((q: { image?: unknown }) => q.image)).toBe(
          true,
        );

        for (const question of bank.questions) {
          expect(ids.has(question.id), question.id).toBe(false);
          ids.add(question.id);
          const prompt = normalizeQuestion(question.prompt);

          expect(prompts.has(prompt), question.id).toBe(false);
          prompts.add(prompt);
          expect(new Set(question.options).size).toBe(question.options.length);
          expect(
            question.options.filter((opt: string) => opt === question.answer),
          ).toHaveLength(1);
          expect(question.steps.length).toBeGreaterThan(0);

          if (question.image) {
            expect(question.image.alt.trim()).toBeTruthy();
            expect(question.image.src).toMatch(
              /^\/images\/practice\/[\w-]+\.svg$/,
            );
            expect(
              await readFile(
                path.join(process.cwd(), "public", question.image.src),
                "utf8",
              ),
            ).toContain("<svg");
          }
        }
      }
    }
  }
});
