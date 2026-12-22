import { expect, test } from "@playwright/test";

test("visitors can explore the sample and navigate the page", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Log In" })).toHaveAttribute(
    "href",
    /\/api\/auth\/login/,
  );
  await expect(page.getByRole("link", { name: "Sign Up" })).toHaveAttribute(
    "href",
    /\/api\/auth\/register/,
  );
  await expect(
    page.getByRole("heading", { name: /build olympiad ready skills/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: /a grid with three rows/i }),
  ).toBeVisible();
  const check = page.getByRole("button", { name: "Check answer" });

  await expect(check).toBeDisabled();
  await page.getByRole("radio", { name: "Triangle" }).check();
  await check.click();
  await expect(page.getByRole("status")).toContainText("Not quite");
  await page.getByRole("radio", { name: "Circle" }).check();
  await check.click();
  await expect(page.getByRole("status")).toContainText("That’s right");
  await page.getByRole("link", { name: /explore how it works/i }).click();
  await expect(
    page.getByRole("heading", { name: /the learning journey/i }),
  ).toBeVisible();
  await page.getByText("Classes", { exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Class 2", exact: true }),
  ).toBeVisible();
  await expect(page.locator('a[href="/learn?class=3"]')).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "For Parents", exact: true }),
  ).toHaveCount(0);
});

test("the sample remains usable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("radio", { name: "Circle" }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("That’s right");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("landing content remains centered on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/");
  const main = await page.locator("main.landing-page").boundingBox();

  expect(main).not.toBeNull();
  expect(main!.width).toBeLessThanOrEqual(1200);
  expect(Math.abs(main!.x - (1920 - main!.width) / 2)).toBeLessThan(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("dashboard requires authentication", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).not.toHaveURL(/\/dashboard/);
});

test("activity week uses India dates and fills days without checks", async () => {
  const { activityWeek } = await import("../../src/lib/activity-week");
  const week = activityWeek(
    [{ day: "2026-12-02", checks: 3 }],
    new Date("2026-12-01T20:00:00Z"),
  );

  expect(week.map(({ day }) => day)).toEqual([
    "2026-11-26",
    "2026-11-27",
    "2026-11-28",
    "2026-11-29",
    "2026-11-30",
    "2026-12-01",
    "2026-12-02",
  ]);
  expect(week.map(({ checks }) => checks)).toEqual([0, 0, 0, 0, 0, 0, 3]);
});

test("landing class and subject menus open the selected learning content", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Classes", { exact: true }).click();
  await page.getByRole("link", { name: "Class 2", exact: true }).click();
  await expect(page).toHaveURL(/\/learn\?class=2/);
  await expect(
    page.getByRole("heading", { name: /class 2 · maths/i }),
  ).toBeVisible();
  await page.goto("/");
  await page.getByText("Subjects", { exact: true }).click();
  await page.getByRole("link", { name: "Science", exact: true }).click();
  await expect(page).toHaveURL(/\/learn\?subject=science/);
  await expect(
    page.getByRole("heading", { name: /class 1 · science/i }),
  ).toBeVisible();
});

test("mobile landing navigation opens from a sticky menu button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeHidden();
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("button", { name: "Close menu" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "For Parents", exact: true }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Subjects" }).click();
  await page.getByRole("link", { name: "Science", exact: true }).click();
  await expect(page).toHaveURL(/\/learn\?subject=science/);

  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.evaluate(() => window.scrollTo(0, 500));
  expect(
    await page
      .locator(".site-header")
      .evaluate((element) => Math.round(element.getBoundingClientRect().top)),
  ).toBe(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
});

test("guest practice menu offers only class 1 and 2 subjects", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Practice", { exact: true }).click();
  await expect(page.locator('a[href^="/practice/"]')).toHaveCount(6);

  for (const grade of [1, 2]) {
    for (const subject of ["Maths", "Science", "English"]) {
      await expect(
        page.getByRole("link", {
          name: `Class ${grade} ${subject}`,
          exact: true,
        }),
      ).toBeVisible();
    }
  }

  await expect(
    page.getByRole("link", { name: "Class 3 Maths", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByText("Sign in to unlock Classes 3–5.")).toBeVisible();
  await expect(
    page.getByText(/Guests can explore lessons and practise Maths/),
  ).toBeVisible();
});
