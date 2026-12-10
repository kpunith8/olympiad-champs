import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { splitLessonFact } from "../../src/lib/learning-lesson";
import { topics } from "../../src/lib/learning-content";

const root = path.join(process.cwd(), "src/content");

test("each practice topic has one lesson and each lesson has five answerable questions", async () => {
  const quizBank: Record<
    string,
    {
      id: string;
      options: string[];
      answer: string;
      explanation: string;
      difficulty: string;
    }[]
  > = JSON.parse(
    await readFile(path.join(root, "learning/quizzes.json"), "utf8"),
  );
  const ids = new Set<string>();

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

    for (const q of quiz) {
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.options.filter((option) => option === q.answer)).toHaveLength(1);
      expect(q.explanation.length).toBeGreaterThan(5);
      expect(["easy", "medium", "hard"]).toContain(q.difficulty);
    }
  }

  expect(Object.keys(quizBank).sort()).toEqual([...ids].sort());

  for (const classNumber of [1, 2, 3]) {
    for (const subject of ["maths", "science", "english"]) {
      const bank = JSON.parse(
        await readFile(
          path.join(root, "practice", `class-${classNumber}-${subject}.json`),
          "utf8",
        ),
      );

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
