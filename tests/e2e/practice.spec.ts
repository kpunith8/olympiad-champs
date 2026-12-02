import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.999999;
  });
});

test("class 1 practice offers feedback and a worked example", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Practice", { exact: true }).click();
  await page.getByRole("link", { name: "Class 1 Maths" }).click();
  await expect(
    page.getByText(/guest answers are not saved to an account/i),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.getByText(/8 red counters/i)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Next question" }),
  ).toBeDisabled();
  await page.getByRole("radio", { name: "12", exact: true }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("Not quite");
  await expect(
    page.getByRole("radio", { name: "12", exact: true }).locator(".."),
  ).toHaveClass(/incorrect/);
  await expect(
    page.getByRole("button", { name: "Next question" }),
  ).toBeEnabled();
  await expect(page.getByText("8 + 2 = 10")).not.toBeVisible();
  await expect(page.locator(".practice-confetti")).toHaveCount(0);
  await page.getByRole("radio", { name: "13", exact: true }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("That’s right");
  await expect(
    page.getByRole("radio", { name: "13", exact: true }).locator(".."),
  ).toHaveClass(/correct/);
  await expect(page.getByText("8 + 2 = 10")).toBeVisible();
  await expect(page.locator(".practice-confetti")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByText(/4, 6, 8, 10/)).toBeVisible();
});

test("class 2 has its own worked maths examples on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/practice/2");
  await page.getByRole("button", { name: "Start practice" }).click();
  await page.getByRole("radio", { name: "72", exact: true }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("60 + 12 = 72")).toBeVisible();
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByText(/3 hundreds, 4 tens and 6 ones/i)).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("science and English previews select the right class and subject", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Practice", { exact: true }).click();
  await page.getByRole("link", { name: "Class 1 Science" }).click();
  await expect(
    page.getByRole("heading", { name: /Class 1 science/i }),
  ).toBeVisible();
  await expect(page.getByText(/10 sample questions/)).toBeVisible();
  await page.getByRole("button", { name: "Start practice" }).click();
  await page.getByRole("radio", { name: "Root" }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("That’s right");
  await expect(page.getByText(/Roots usually grow underground/)).toBeVisible();
  await page.goto("/practice/2?subject=english");
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.getByText(/Asha has a book/)).toBeVisible();
  await page.getByRole("button", { name: "Show solution" }).click();
  await expect(page.getByText(/She.*replace Asha/)).toBeVisible();
});

test("practice sets have the expected number of uniquely identified, answerable examples", async () => {
  const { practiceQuestions } =
    await import("../../src/lib/practice-questions");
  const ids = new Set<string>();
  for (const classSets of Object.values(practiceQuestions)) {
    for (const [subject, questions] of Object.entries(classSets)) {
      expect(questions).toHaveLength(subject === "maths" ? 20 : 10);
      for (const question of questions) {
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

test("solution unlocks navigation and the last question must be opened before finishing", async ({
  page,
}) => {
  await page.goto("/practice/1");
  await page.getByRole("button", { name: "Start practice" }).click();
  for (let i = 1; i <= 20; i++) {
    const next = page.getByRole("button", {
      name: i === 20 ? "Finish practice" : "Next question",
    });
    await expect(next).toBeDisabled();
    await page.getByRole("button", { name: "Show solution" }).click();
    await expect(next).toBeEnabled();
    if (i < 20) await next.click();
  }
  await page.getByRole("button", { name: "Finish practice" }).click();
  await expect(
    page.getByRole("heading", { name: "Practice complete!" }),
  ).toBeVisible();
  await expect(page.getByText(/20 solutions opened/)).toBeVisible();
});

test("Class 2 visual analogy has accessible choices and a worked solution", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/practice/2");
  await page.getByRole("button", { name: "Start practice" }).click();
  for (let i = 0; i < 2; i++) {
    await page.getByRole("button", { name: "Show solution" }).click();
    await page.getByRole("button", { name: "Next question" }).click();
  }
  await expect(
    page.getByRole("heading", { name: /same change to the triangle/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: /filled square.*outline square/i }),
  ).toBeVisible();
  await page.getByRole("radio", { name: /C.*outline triangle/i }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("That’s right");
  await expect(page.getByText(/triangle stays a triangle/i)).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Previous question" }).click();
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByRole("status")).toContainText("That’s right");
});

test("each session shuffles its order while keeping the visual example near the start", async ({
  page,
}) => {
  const firstQuestions: string[] = [];
  for (const random of [0, 0.999999]) {
    await page.goto("/practice/2");
    await page.evaluate((value) => {
      sessionStorage.clear();
      Math.random = () => value;
    }, random);
    await page.getByRole("button", { name: "Start practice" }).click();
    firstQuestions.push(await page.locator("#question-title").innerText());
    await page.getByRole("button", { name: "Show solution" }).click();
    await page.getByRole("button", { name: "Next question" }).click();
    if (
      !(await page
        .getByRole("heading", { name: /same change to the triangle/i })
        .isVisible())
    ) {
      await page.getByRole("button", { name: "Show solution" }).click();
      await page.getByRole("button", { name: "Next question" }).click();
    }
    await expect(
      page.getByRole("heading", { name: /same change to the triangle/i }),
    ).toBeVisible();
  }
  expect(firstQuestions[0]).not.toEqual(firstQuestions[1]);
});

test("an interrupted preview resumes its question and checked answer in the same tab", async ({
  page,
}) => {
  await page.goto("/practice/1");
  await page.getByRole("button", { name: "Start practice" }).click();
  await page.getByRole("button", { name: "Show solution" }).click();
  await page.getByRole("button", { name: "Next question" }).click();
  const prompt = await page.locator("#question-title").innerText();
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Check answer" }).click();
  const feedback = await page.getByRole("status").innerText();
  await page.reload();
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.locator("#question-title")).toHaveText(prompt);
  await expect(page.getByRole("status")).toHaveText(feedback);
  await expect(page.getByRole("radio").first()).toBeChecked();
});
