import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { goto } from "./goto";

const baseURL = "http://127.0.0.1:3101";
const sessionId = "11111111-1111-4111-8111-111111111111";

async function cookie(context: BrowserContext, name: string, value: string) {
  await context.addCookies([{ name, value, url: baseURL }]);
}

async function restoreQuestions(
  page: Page,
  owner: string,
  classNumber: number,
  subject: string,
  ids: string[],
) {
  await page.evaluate(
    ({ owner, classNumber, subject, ids, sessionId }) => {
      sessionStorage.setItem(
        `practice-draft:v1:${owner}:${classNumber}:${subject}`,
        JSON.stringify({
          version: 1,
          order: ids.map((id) => ({ id, version: 1 })),
          index: 0,
          responses: {},
          sessionId,
          pending: null,
        }),
      );
    },
    { owner, classNumber, subject, ids, sessionId },
  );
}

test.beforeEach(async ({ context }) => {
  await cookie(context, "fixture-session", "signed-in");
  await cookie(context, "fixture-owner", "practice-learner");
});

test("signed-in learners can open practice for their selected class", async ({
  page,
  context,
}) => {
  for (const grade of [4, 5]) {
    await cookie(context, "fixture-class", String(grade));
    await goto(page, `/practice/${grade}?subject=maths`);
    await page.getByRole("button", { name: "Start practice" }).click();
    await expect(page.getByRole("radio").first()).toBeVisible();
  }

  await cookie(context, "fixture-class", "4");
  await goto(page, "/practice/3?subject=maths");
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("class 3 figure sequence answers have visible shapes and accessible descriptions", async ({
  page,
  context,
}) => {
  await cookie(context, "fixture-class", "3");
  await goto(page, "/practice/3?subject=science");
  await restoreQuestions(page, "practice-learner", 3, "science", [
    "c3-science-visual-sequence-01",
  ]);
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(
    page.getByRole("img", { name: /filled circle.*outline circle/i }),
  ).toBeVisible();
  await page.getByRole("radio", { name: /C.*filled circle/i }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText(/next figure is a filled circle/i)).toBeVisible();
});

test("class 3 displays a visible picture with an accessible description", async ({
  page,
  context,
}) => {
  await cookie(context, "fixture-class", "3");
  await goto(page, "/practice/3");
  await page.getByRole("button", { name: "Start practice" }).click();
  const picture = page.locator(".practice-question img");

  await expect(picture).toBeVisible();
  await expect(picture).toHaveAttribute("alt", /.+/);
});

test("class 3 displays an accessible clock and its worked answer", async ({
  page,
  context,
}) => {
  await cookie(context, "fixture-class", "3");
  await goto(page, "/practice/3");
  await restoreQuestions(page, "practice-learner", 3, "maths", [
    "c3-maths-clock-01",
  ]);
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(
    page.getByRole("img", { name: /short hand is just past 8/i }),
  ).toBeVisible();
  await page.getByRole("radio", { name: "8:15" }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText(/15 minutes past the hour/)).toBeVisible();
});
