import { expect, test } from "@playwright/test";

test("guests can learn, finish five questions and revisit their completion", async ({
  page,
}) => {
  await page.goto("/learn?class=1&subject=maths");
  await expect(
    page.getByText(/sign in to save your progress to your account/i),
  ).toBeVisible();
  await page.getByRole("link", { name: /numbers and place value/i }).click();
  await expect(
    page.getByRole("heading", { name: /quick quiz/i }),
  ).not.toBeVisible();
  await expect(
    page.getByRole("heading", { name: /did you know/i }),
  ).toBeVisible();
  await page.getByRole("button", { name: /take a quiz/i }).click();
  await expect(
    page.getByRole("heading", { name: /quick quiz/i }),
  ).toBeVisible();

  for (let index = 0; index < 5; index++) {
    await page.getByRole("button", { name: "Show answer" }).click();
    await expect(page.locator(".learn-feedback")).toHaveAttribute(
      "data-state",
      "hint",
    );
    await expect(page.getByText(/the answer is/i)).toBeVisible();
    if (index < 4)
      await expect(
        page.getByRole("button", { name: "Next question →" }),
      ).toBeVisible();
    await page
      .getByRole("button", {
        name: index === 4 ? "Finish topic" : /Next question/,
      })
      .click();
  }

  await expect(page.getByText(/topic completed/i)).toBeVisible();
  await page
    .getByRole("link", { name: /all topics/i })
    .last()
    .click();
  await expect(
    page.getByText("✓ Completed", { exact: true }).first(),
  ).toBeVisible();
});

test("lesson pages use the topic title in the browser tab", async ({
  page,
}) => {
  await page.goto("/learn/c1-maths-numbers");
  await expect(page).toHaveTitle(/Numbers and place value · Olympiad Champs/);
});

test("an invalid class in the address falls back to class 1", async ({
  page,
}) => {
  await page.goto("/learn?class=abc&subject=maths");
  await expect(
    page.getByRole("heading", { name: "Class 1 · Maths" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /numbers and place value/i }),
  ).toBeVisible();
});

test("guest progress is separated by class", async ({ page }) => {
  await page.goto("/learn?class=1&subject=maths");
  await page.evaluate(() =>
    localStorage.setItem(
      "learning-completions:v1",
      JSON.stringify(["c1-maths-numbers"]),
    ),
  );
  await page.reload();
  await expect(page.getByText("✓ Completed", { exact: true })).toHaveCount(1);
  await page.getByRole("link", { name: "Class 2" }).click();
  await expect(page.getByText("✓ Completed", { exact: true })).toHaveCount(0);
});

test("unavailable browser storage shows a retryable error", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error("storage unavailable");
    };
  });
  await page.goto("/learn?class=1&subject=maths");
  await page.getByRole("link", { name: /numbers and place value/i }).click();
  await page.getByRole("button", { name: /take a quiz/i }).click();

  for (let index = 0; index < 5; index++) {
    await page.getByRole("button", { name: "Show answer" }).click();
    await page
      .getByRole("button", {
        name: index === 4 ? "Finish topic" : /Next question/,
      })
      .click();
  }

  await expect(page.locator("p[role=alert]")).toContainText("couldn’t save");
  await expect(
    page.getByRole("button", { name: "Finish topic" }),
  ).toBeEnabled();
});

test("correct answers reveal the working out and celebrate", async ({
  page,
}) => {
  await page.goto("/learn/c1-maths-numbers");
  await page.getByRole("button", { name: /take a quiz/i }).click();
  await page.getByRole("radio", { name: "24", exact: true }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByLabel("Working-out board")).toContainText(
    "The answer is 24",
  );
  await expect(page.locator(".learn-feedback")).toHaveAttribute(
    "data-state",
    "correct",
  );
  await expect(page.locator(".practice-confetti")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
});

test("quiz is a separate view without a back-to-lesson control", async ({
  page,
}) => {
  await page.goto("/learn/c1-maths-numbers");
  const fact = page.getByRole("heading", { name: /did you know/i });

  await expect(fact).toBeVisible();
  await page.getByRole("button", { name: /take a quiz/i }).click();
  await expect(fact).not.toBeVisible();
  await expect(
    page.getByRole("heading", { name: /quick quiz/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /back to lesson/i }),
  ).toHaveCount(0);
});

test("an interrupted quiz can be resumed in the same browser tab", async ({
  page,
}) => {
  await page.goto("/learn/c1-maths-numbers");
  await page.getByRole("button", { name: /take a quiz/i }).click();
  await page.getByRole("button", { name: "Show answer" }).click();
  await page.getByRole("button", { name: /next question/i }).click();
  await page.getByRole("radio").first().check();
  await page.reload();
  await expect(
    page.getByRole("button", { name: /resume quiz/i }),
  ).toBeVisible();
  await page.getByRole("button", { name: /resume quiz/i }).click();
  await expect(
    page.getByRole("heading", { name: /question 2:/i }),
  ).toBeVisible();
  await expect(page.getByRole("radio").first()).toBeChecked();
});

test("quiz feedback survives reload and a completed quiz can be repeated", async ({
  page,
}) => {
  await page.goto("/learn/c1-maths-numbers");
  await page.getByRole("button", { name: /take a quiz/i }).click();
  await page.getByRole("radio", { name: "24", exact: true }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.reload();
  await page.getByRole("button", { name: /resume quiz/i }).click();
  await expect(page.locator(".learn-feedback")).toHaveAttribute(
    "data-state",
    "correct",
  );

  for (let i = 0; i < 4; i++) {
    await page.getByRole("button", { name: /next question/i }).click();
    await page.getByRole("button", { name: "Show answer" }).click();
  }

  await page.getByRole("button", { name: "Finish topic" }).click();
  await page
    .getByRole("link", { name: /all topics/i })
    .last()
    .click();
  await page.getByRole("link", { name: /numbers and place value/i }).click();
  await page.getByRole("button", { name: /take a quiz/i }).click();
  await expect(
    page.getByRole("heading", { name: /question 1:/i }),
  ).toBeVisible();
});

test("an invalid saved quiz draft is ignored", async ({ page }) => {
  await page.goto("/learn/c1-maths-numbers");
  await page.evaluate(() =>
    sessionStorage.setItem(
      "learning-quiz-draft:v1:guest:c1-maths-numbers",
      "{invalid",
    ),
  );
  await page.reload();
  await page.getByRole("button", { name: /take a quiz/i }).click();
  await expect(
    page.getByRole("heading", { name: /question 1:/i }),
  ).toBeVisible();
});

test("completion explains when the tab draft could not be cleared", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const originalRemove = Storage.prototype.removeItem;

    Storage.prototype.removeItem = function (key: string) {
      if (key.startsWith("learning-quiz-draft:v1:"))
        throw new Error("unavailable");
      originalRemove.call(this, key);
    };
  });
  await page.goto("/learn/c1-maths-numbers");
  await page.getByRole("button", { name: /take a quiz/i }).click();

  for (let i = 0; i < 5; i++) {
    await page.getByRole("button", { name: "Show answer" }).click();
    await page
      .getByRole("button", {
        name: i === 4 ? "Finish topic" : /next question/i,
      })
      .click();
  }

  await expect(
    page.getByText(/completion is saved, but this tab may not have cleared/i),
  ).toBeVisible();
});

test("lesson ideas remain visible and readable on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/c1-maths-numbers");
  await expect(
    page.getByText(/7 has one left over, so it is odd/i),
  ).toBeVisible();
  await expect(page.locator("main h1")).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("students can open new class-specific lessons and start their quizzes", async ({
  page,
}) => {
  for (const [grade, subject, slug, title] of [
    [1, "maths", "jumps", "Addition on a number line"],
    [2, "science", "rocks", "Rocks and their mineral clues"],
    [3, "english", "homophones", "Homophones in context"],
  ] as const) {
    await page.goto(`/learn?class=${grade}&subject=${subject}`);
    await page.getByRole("link", { name: new RegExp(title) }).click();
    await expect(page).toHaveURL(`/learn/c${grade}-${subject}-${slug}`);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await page.getByRole("button", { name: /take a quiz/i }).click();
    await expect(page.getByText("Question 1 of 5")).toBeVisible();
  }
});

test("upper-primary learners can open a sample paper, lesson and practice session", async ({
  page,
}) => {
  for (const [grade, subject] of [
    [4, "maths"],
    [5, "science"],
  ] as const) {
    await page.goto(`/learn?class=${grade}&subject=${subject}`);
    await page.getByRole("link", { name: "Open sample paper" }).click();
    await expect(
      page.getByRole("heading", { name: /sample paper/i }),
    ).toBeVisible();
    await expect(page.locator(".paper-questions > li").first()).toBeVisible();
    await expect(page.locator(".paper-questions img").first()).toBeAttached();
    await page.getByRole("link", { name: /All topics/ }).click();
    await page.locator(".learn-topic-card").first().click();
    await page.getByRole("button", { name: /Take a quiz/i }).click();
    await expect(page.getByText("Question 1 of 5")).toBeVisible();
    await page.goto(`/practice/${grade}?subject=${subject}`);
    await page.getByRole("button", { name: "Start practice" }).click();
    await expect(page.getByRole("radio").first()).toBeVisible();
  }
});
