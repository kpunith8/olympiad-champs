import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { goto } from "./goto";

const baseURL = "http://127.0.0.1:3101";

async function cookie(context: BrowserContext, name: string, value: string) {
  await context.addCookies([{ name, value, url: baseURL }]);
}

async function showAllAnswers(page: Page) {
  await page.getByRole("button", { name: /take a quiz/i }).click();

  for (let i = 0; i < 5; i++) {
    await page.getByRole("button", { name: "Show answer" }).click();
    if (i < 4)
      await page.getByRole("button", { name: "Next", exact: true }).click();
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
  await goto(page, "/learn/c1-maths-numbers");
  await showAllAnswers(page);
  await page.getByRole("button", { name: "Finish topic" }).click();
  await expect(
    page.getByRole("heading", { name: /Topic completed/ }),
  ).toBeVisible();
  await goto(page, "/learn");
  await expect(
    page
      .getByRole("article")
      .filter({ hasText: "Numbers and place value" })
      .getByText("Completed"),
  ).toBeVisible();

  await cookie(context, "fixture-class", "2");
  await goto(page, "/learn");
  await expect(
    page.getByRole("heading", { name: "Class 2 · Maths" }),
  ).toBeVisible();
  await expect(page.getByText("Completed")).toHaveCount(0);
  await goto(page, "/learn/c1-maths-numbers");
  await expect(page).toHaveURL(/\/learn$/);
  await goto(page, "/learn/c2-maths-numbers");
  await showAllAnswers(page);
  await page.getByRole("button", { name: "Finish topic" }).click();
  await expect(
    page.getByRole("heading", { name: /Topic completed/ }),
  ).toBeVisible();

  await cookie(context, "fixture-class", "1");
  await goto(page, "/learn");
  await expect(
    page
      .getByRole("article")
      .filter({ hasText: "Numbers and place value" })
      .getByText("Completed"),
  ).toBeVisible();
  await cookie(context, "fixture-owner", `${owner}-other`);
  await goto(page, "/learn");
  await expect(page.getByText("Completed")).toHaveCount(0);
  await cookie(context, "fixture-owner", owner);
  await cookie(context, "fixture-class", "2");
  await goto(page, "/learn");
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
  await goto(page, "/learn");
  await expect(page.getByRole("status")).toContainText(
    "Saved progress is unavailable",
  );
  await goto(page, "/learn/c1-maths-numbers");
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
  await goto(page, "/learn");
  await expect(
    page
      .getByRole("article")
      .filter({ hasText: "Numbers and place value" })
      .getByText("Completed"),
  ).toBeVisible();
});

test("quiz drafts stay separate for each signed-in learner in one tab", async ({
  page,
  context,
}) => {
  await cookie(context, "fixture-session", "signed-in");
  await cookie(context, "fixture-owner", "draft-owner-a");
  await goto(page, "/learn/c1-maths-numbers");
  await page.getByRole("button", { name: /take a quiz/i }).click();
  await page.getByRole("button", { name: "Show answer" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await cookie(context, "fixture-owner", "draft-owner-b");
  await goto(page, "/learn/c1-maths-numbers");
  await page.getByRole("button", { name: /take a quiz/i }).click();
  await expect(
    page.getByRole("heading", { name: /question 1:/i }),
  ).toBeVisible();
  await cookie(context, "fixture-owner", "draft-owner-a");
  await goto(page, "/learn/c1-maths-numbers");
  await page.getByRole("button", { name: /resume quiz/i }).click();
  await expect(
    page.getByRole("heading", { name: /question 2:/i }),
  ).toBeVisible();
});

test("slow authentication keeps the signed-in navigation visible without a guest header flash", async ({
  page,
  context,
}) => {
  await cookie(context, "fixture-session", "signed-in");
  await goto(page, "/dashboard");
  await cookie(context, "fixture-auth-delay", "yes");
  await page
    .getByRole("navigation", { name: "Dashboard navigation" })
    .getByRole("link", { name: "Learning & tests" })
    .click();
  await page.waitForTimeout(500);
  await expect(
    page.getByRole("navigation", { name: "Dashboard navigation" }),
  ).toBeVisible();
  await expect(page.locator(".learn-guest-header")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Let’s learn something new" }),
  ).toBeVisible({ timeout: 15000 });
  await expect(
    page.getByRole("navigation", { name: "Dashboard navigation" }),
  ).toBeVisible();
});

test("equations render accessibly without overflowing on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await goto(page, "/test-math");
  await expect(page.locator(".katex")).toHaveCount(2);
  await expect(page.locator(".katex-display math")).toHaveCount(1);
  expect(
    await page
      .locator(".katex-display")
      .evaluate((el) => el.scrollWidth > el.clientWidth),
  ).toBe(true);
  await expect(page.locator(".learn-lesson script")).toHaveCount(0);
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __unsafeMathHtml?: boolean }).__unsafeMathHtml,
    ),
  ).toBeUndefined();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("sample papers follow the signed-in learner’s selected class", async ({
  page,
  context,
}) => {
  await cookie(context, "fixture-session", "signed-in");
  await cookie(context, "fixture-class", "5");
  await goto(page, "/learn/papers/4/english");
  await expect(page).toHaveURL(/\/learn$/);
  await expect(
    page.getByRole("heading", { name: "Class 5 · Maths" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Open sample paper" }).click();
  await expect(
    page.getByRole("heading", { name: "Class 5 · Maths sample paper" }),
  ).toBeVisible();
});

test("signed-in learners can open lessons for their selected upper-primary class", async ({
  page,
  context,
}) => {
  await cookie(context, "fixture-session", "signed-in");
  await cookie(context, "fixture-owner", `lesson-${Date.now()}`);
  await cookie(context, "fixture-class", "3");
  await goto(page, "/learn?class=3&subject=english");
  await expect(
    page.getByRole("heading", { name: "Class 3 · English" }),
  ).toBeVisible();
  await page.getByRole("link", { name: /homophones in context/i }).click();
  await expect(
    page.getByRole("heading", { name: "Homophones in context" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /take a quiz/i }).click();
  await expect(page.getByText("Question 1 of 5")).toBeVisible();
});
