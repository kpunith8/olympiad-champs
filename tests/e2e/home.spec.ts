import { expect, test } from "@playwright/test";

test("visitors can explore the sample and navigate the page", async ({
  page,
}) => {
  await page.goto("/");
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
