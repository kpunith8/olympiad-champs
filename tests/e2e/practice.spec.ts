import { expect, test, type Page } from "@playwright/test";

async function restoreQuestions(
  page: Page,
  classNumber: number,
  subject: string,
  ids: string[],
) {
  await page.evaluate(
    ({ classNumber, subject, ids }) => {
      sessionStorage.setItem(
        `practice-draft:v1:guest:${classNumber}:${subject}`,
        JSON.stringify({
          version: 1,
          order: ids.map((id) => ({ id, version: 1 })),
          index: 0,
          responses: {},
          sessionId: "",
          pending: null,
        }),
      );
    },
    { classNumber, subject, ids },
  );
}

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
  await restoreQuestions(page, 1, "maths", ["c1-maths-01", "c1-maths-02"]);
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.getByText(/8 red counters/i)).toBeVisible();
  await expect(page.locator(".practice-progress")).toContainText(
    "Question 1 of 2",
  );
  await expect(
    page.getByRole("button", { name: "Next question" }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Next question" }),
  ).not.toContainText("2 of 2");
  await page.getByRole("radio", { name: "12", exact: true }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("Not quite");
  await expect(page.locator(".practice-feedback")).toHaveAttribute(
    "data-state",
    "try",
  );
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
  await restoreQuestions(page, 2, "maths", ["c2-maths-01", "c2-maths-02"]);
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
  await expect(page.getByText(/35 sample questions/)).toBeVisible();
  await restoreQuestions(page, 1, "science", ["c1-science-01"]);
  await page.getByRole("button", { name: "Start practice" }).click();
  await page.getByRole("radio", { name: "Root" }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("That’s right");
  await expect(page.getByText(/Roots usually grow underground/)).toBeVisible();
  await page.goto("/practice/2?subject=english");
  await restoreQuestions(page, 2, "english", ["c2-english-01"]);
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.getByText(/Asha has a book/)).toBeVisible();
  await page.getByRole("button", { name: "Show solution" }).click();
  await expect(page.getByText(/She.*replace Asha/)).toBeVisible();
});

test("figure sequence answers have visible shapes and accessible descriptions", async ({
  page,
}) => {
  await page.goto("/practice/3?subject=science");
  await restoreQuestions(page, 3, "science", ["c3-science-visual-sequence-01"]);
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(
    page.getByRole("img", { name: /filled circle.*outline circle/i }),
  ).toBeVisible();
  await page.getByRole("radio", { name: /C.*filled circle/i }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText(/next figure is a filled circle/i)).toBeVisible();
});

test("a new session displays a visible picture with an accessible description", async ({
  page,
}) => {
  await page.goto("/practice/3");
  await page.getByRole("button", { name: "Start practice" }).click();
  const picture = page.locator(".practice-question img");

  await expect(picture).toBeVisible();
  await expect(picture).toHaveAttribute("alt", /.+/);
  expect(
    await picture.evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(0);
});

test("Class 3 displays an accessible clock and its worked answer", async ({
  page,
}) => {
  await page.goto("/practice/3");
  await page.evaluate(() => {
    sessionStorage.setItem(
      "practice-draft:v1:guest:3:maths",
      JSON.stringify({
        version: 1,
        order: [{ id: "c3-maths-clock-01", version: 1 }],
        index: 0,
        responses: {},
        sessionId: "",
        pending: null,
      }),
    );
  });
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(
    page.getByRole("img", { name: /short hand is just past 8/i }),
  ).toBeVisible();
  await page.getByRole("radio", { name: "8:15" }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText(/15 minutes past the hour/)).toBeVisible();
});

test("solution unlocks navigation and the last question must be opened before finishing", async ({
  page,
}) => {
  await page.goto("/practice/1");
  await page.getByRole("button", { name: "Start practice" }).click();

  for (let i = 1; i <= 35; i++) {
    const next = page.getByRole("button", {
      name: i === 35 ? "Finish practice" : "Next question",
    });

    await expect(next).toBeDisabled();
    await page.getByRole("button", { name: "Show solution" }).click();
    await expect(next).toBeEnabled();
    if (i < 35) await next.click();
  }

  await page.getByRole("button", { name: "Finish practice" }).click();
  await expect(
    page.getByRole("heading", { name: "Practice complete!" }),
  ).toBeVisible();
  await expect(page.getByText(/35 solutions opened/)).toBeVisible();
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
  const questionOrders: string[][] = [];

  for (const random of [0, 0.999999]) {
    await page.goto("/practice/2");
    await page.evaluate((value) => {
      sessionStorage.clear();
      Math.random = () => value;
    }, random);
    await page.getByRole("button", { name: "Start practice" }).click();
    await expect
      .poll(async () =>
        page.evaluate(() =>
          sessionStorage.getItem("practice-draft:v1:guest:2:maths"),
        ),
      )
      .not.toBeNull();
    questionOrders.push(
      await page.evaluate(() => {
        const draft = JSON.parse(
          sessionStorage.getItem("practice-draft:v1:guest:2:maths")!,
        );

        return draft.order.map((item: { id: string }) => item.id);
      }),
    );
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

  expect(questionOrders[0]).toHaveLength(35);
  expect(questionOrders[1]).toHaveLength(35);
  expect(questionOrders[0]).not.toEqual(questionOrders[1]);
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

test("the lesson link aligns to the right of the practice topic on desktop and mobile", async ({
  page,
}) => {
  for (const width of [1200, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/practice/1");
    await restoreQuestions(page, 1, "maths", ["c1-maths-01", "c1-maths-02"]);
    await page.getByRole("button", { name: "Start practice" }).click();
    const row = await page.locator(".practice-topic-row").boundingBox();
    const link = page.getByRole("link", { name: /learn this topic/i });
    const box = await link.boundingBox();

    expect(row).not.toBeNull();
    expect(box).not.toBeNull();
    expect(Math.abs(row!.x + row!.width - (box!.x + box!.width))).toBeLessThan(
      2,
    );
    expect(await link.getAttribute("href")).toMatch(/^\/learn\//);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
