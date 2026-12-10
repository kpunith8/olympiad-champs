import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { checkQuestionVersion } from "../../src/lib/check-question-version";
import {
  subjects,
  type PracticeClass,
  type PracticeQuestion,
  type Subject,
} from "../../src/lib/practice-questions";

async function readQuestionBank(
  classNumber: PracticeClass,
  subject: Subject,
): Promise<PracticeQuestion[]> {
  const file = path.join(
    process.cwd(),
    "src",
    "content",
    "practice",
    `class-${classNumber}-${subject}.json`,
  );

  return JSON.parse(await readFile(file, "utf8")).questions;
}

test("answer checks reject changed versions and invalid options", async () => {
  const bank = await readQuestionBank("2", "maths");
  const question = bank.find((item) => item.id === "c2-maths-picture-03")!;

  expect(
    checkQuestionVersion(bank, question.id, question.version, question.answer),
  ).toEqual(question);
  expect(
    checkQuestionVersion(
      bank,
      question.id,
      question.version - 1,
      question.answer,
    ),
  ).toBeNull();
  expect(
    checkQuestionVersion(bank, question.id, question.version, "not an option"),
  ).toBeNull();
  expect(
    checkQuestionVersion(bank, "missing", question.version, question.answer),
  ).toBeNull();
});

test("practice sets have the expected number of uniquely identified, answerable examples", async () => {
  const ids = new Set<string>();

  for (const classNumber of ["1", "2", "3"] as const) {
    for (const subject of subjects) {
      const questions = await readQuestionBank(classNumber, subject);

      expect(questions.length).toBeGreaterThanOrEqual(35);

      for (const question of questions) {
        if (!question.retiredFromSelection)
          expect(question.family).toBeTruthy();
        expect(ids.has(question.id)).toBe(false);
        ids.add(question.id);
        expect(new Set(question.options).size).toBe(question.options.length);
        expect(
          question.options.filter((option) => option === question.answer),
        ).toHaveLength(1);
        expect(question.steps.length).toBeGreaterThan(0);
        expect(
          question.visual.groups.every(
            (group) => group.label && group.count > 0 && group.count <= 10,
          ),
        ).toBe(true);
      }
    }
  }
});

test("new sessions choose distinct families and include visual questions", async () => {
  const { selectPracticeQuestions } =
    await import("../../src/lib/select-practice-questions");

  for (const classNumber of ["1", "2", "3"] as const) {
    for (const subject of subjects) {
      const bank = await readQuestionBank(classNumber, subject);

      for (const random of [() => 0, () => 0.5, () => 0.999999]) {
        const selected = selectPracticeQuestions(bank, random);

        expect(selected).toHaveLength(35);
        expect(
          new Set(selected.map((item) => item.family ?? item.id)).size,
        ).toBe(35);
        expect(
          selected.filter((item) => item.image).length,
        ).toBeGreaterThanOrEqual(3);
        expect(selected.some((item) => item.retiredFromSelection)).toBe(false);
        expect(
          new Set(selected.map((item) => item.prompt.trim().toLowerCase()))
            .size,
        ).toBe(35);

        if (subject !== "english") {
          const figure = selected.find((item) => item.figureSequence);

          expect(figure).toBeDefined();
          expect(Object.keys(figure!.figureSequence!.choices)).toEqual(
            figure!.options,
          );
        }
      }
    }
  }
});

test("different random choices change the session order without moving the shape example far from the start", async () => {
  const { selectPracticeQuestions } =
    await import("../../src/lib/select-practice-questions");
  const bank = await readQuestionBank("2", "maths");
  const first = selectPracticeQuestions(bank, () => 0);
  const second = selectPracticeQuestions(bank, () => 0.999999);

  expect(first.map(({ id }) => id)).not.toEqual(second.map(({ id }) => id));

  for (const session of [first, second]) {
    const index = session.findIndex(({ id }) => id === "c2-maths-21");

    expect(index).toBeGreaterThanOrEqual(1);
    expect(index).toBeLessThanOrEqual(2);
  }
});

test("seed germination variants belong to the same family", async () => {
  const bank = await readQuestionBank("1", "science");
  const variants = bank.filter(({ id }) =>
    ["c1-science-14", "c1-science-audit-02"].includes(id),
  );

  expect(variants).toHaveLength(2);
  expect(variants[0].family).toBe("seed-germination");
  expect(variants[1].family).toBe(variants[0].family);
});
