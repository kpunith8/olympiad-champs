import { expect, test, type BrowserContext, type Page } from "@playwright/test";

const baseURL = "http://127.0.0.1:3101";
async function cookie(context: BrowserContext, name: string, value: string) {
  await context.addCookies([{ name, value, url: baseURL }]);
}
async function showAllAnswers(page: Page) {
  await page.getByRole("button", { name: /take a quiz/i }).click();
  for (let i = 0; i < 5; i++) {
    await page.getByRole("button", { name: "Show answer" }).click();
    if (i < 4)
      await page.getByRole("button", { name: /Next question/ }).click();
  }
}

test("completion belongs to the signed-in learner and remains separate by class", async ({
  page,
  context,
}) => {
  await cookie(context, "fixture-session", "signed-in");
  await cookie(context, "fixture-owner", `isolation-${Date.now()}`);
  const owner = (await context.cookies()).find(
    (item) => item.name === "fixture-owner",
  )!.value;
  await cookie(context, "fixture-class", "1");
  await page.goto("/learn/c1-maths-numbers");
  await showAllAnswers(page);
  await page.getByRole("button", { name: "Finish topic" }).click();
  await expect(
    page.getByRole("heading", { name: /Topic completed/ }),
  ).toBeVisible();
  await page.goto("/learn");
  await expect(
    page
      .getByRole("article")
      .filter({ hasText: "Numbers and place value" })
      .getByText("Completed"),
  ).toBeVisible();

  await cookie(context, "fixture-class", "2");
  await page.goto("/learn");
  await expect(
    page.getByRole("heading", { name: "Class 2 · Maths" }),
  ).toBeVisible();
  await expect(page.getByText("Completed")).toHaveCount(0);
  await page.goto("/learn/c1-maths-numbers");
  await expect(page).toHaveURL(/\/learn$/);
  await page.goto("/learn/c2-maths-numbers");
  await showAllAnswers(page);
  await page.getByRole("button", { name: "Finish topic" }).click();
  await expect(
    page.getByRole("heading", { name: /Topic completed/ }),
  ).toBeVisible();

  await cookie(context, "fixture-class", "1");
  await page.goto("/learn");
  await expect(
    page
      .getByRole("article")
      .filter({ hasText: "Numbers and place value" })
      .getByText("Completed"),
  ).toBeVisible();
  await cookie(context, "fixture-owner", `${owner}-other`);
  await page.goto("/learn");
  await expect(page.getByText("Completed")).toHaveCount(0);
  await cookie(context, "fixture-owner", owner);
  await cookie(context, "fixture-class", "2");
  await page.goto("/learn");
  await expect(
    page
      .getByRole("article")
      .filter({ hasText: "Numbers and place value" })
      .getByText("Completed"),
  ).toBeVisible();
});

test("a database error is visible and completion can be retried", async ({
  page,
  context,
}) => {
  await cookie(context, "fixture-session", "signed-in");
  await cookie(context, "fixture-owner", `retry-${Date.now()}`);
  await cookie(context, "fixture-db-fail", "yes");
  await page.goto("/learn");
  await expect(page.getByRole("status")).toContainText(
    "Saved progress is unavailable",
  );
  await page.goto("/learn/c1-maths-numbers");
  await showAllAnswers(page);
  await page.getByRole("button", { name: "Finish topic" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "couldn’t save" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /Topic completed/ }),
  ).toHaveCount(0);
  await cookie(context, "fixture-db-fail", "no");
  await page.getByRole("button", { name: "Finish topic" }).click();
  await expect(
    page.getByRole("heading", { name: /Topic completed/ }),
  ).toBeVisible();
  await page.goto("/learn");
  await expect(
    page
      .getByRole("article")
      .filter({ hasText: "Numbers and place value" })
      .getByText("Completed"),
  ).toBeVisible();
});
