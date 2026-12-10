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
        page.getByRole("button", { name: /Next question/ }),
      ).toContainText(`${index + 2} of 5`);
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

test("quiz is a separate view and learners can return to the lesson", async ({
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
  await page.getByRole("button", { name: "Show answer" }).click();
  await page.getByRole("button", { name: /back to lesson/i }).click();
  await expect(fact).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /quick quiz/i }),
  ).not.toBeVisible();
  await page.getByRole("button", { name: /take a quiz/i }).click();
  await expect(page.getByText(/the answer is/i)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /let’s work it out/i }),
  ).toBeFocused();
});
