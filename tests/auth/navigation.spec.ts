import { expect, test } from "@playwright/test";
import { goto } from "./goto";

test("signed-in visitors land on the dashboard and cannot navigate to home", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "fixture-session",
      value: "signed-in",
      url: "http://127.0.0.1:3101",
    },
  ]);
  await goto(page, "/");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page
      .getByRole("list", { name: "Answer checks by day" })
      .getByRole("listitem"),
  ).toHaveCount(7);
  await expect(page.getByText("3 checks in 7 days")).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "Dashboard navigation" })
      .getByRole("link", { name: "Home" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /Olympiad Champs/ }),
  ).toHaveAttribute("href", "/dashboard");
  await expect(page.getByRole("link", { name: "Log Out" })).toHaveAttribute(
    "href",
    "/api/auth/logout",
  );
  await page.getByRole("link", { name: "Log Out" }).click();
  await expect(page).toHaveURL("http://127.0.0.1:3101/");
  await expect(page.getByRole("link", { name: "Log In" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Dashboard", exact: true }),
  ).toHaveCount(0);
});

test("guests stay on the landing page with sign-in and sign-up", async ({
  page,
}) => {
  await goto(page, "/");
  await expect(page).toHaveURL("http://127.0.0.1:3101/");
  await expect(page.getByRole("link", { name: "Log In" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign Up" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "For Parents", exact: true }),
  ).toHaveCount(0);
});

test("settings offers classes 1 to 5 and disables classes 6 to 10", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "fixture-session",
      value: "signed-in",
      url: "http://127.0.0.1:3101",
    },
  ]);
  await goto(page, "/settings");
  await expect(
    page.getByText(
      "Lessons, practice and sample papers are available for Classes 1 to 5. Classes 6 to 10 are coming soon.",
    ),
  ).toBeVisible();
  await page.getByRole("combobox", { name: "Your class" }).click();

  for (const grade of [1, 2, 3, 4, 5]) {
    await expect(
      page.getByRole("option", { name: `Class ${grade}`, exact: true }),
    ).not.toHaveAttribute("aria-disabled", "true");
  }

  for (const grade of [6, 7, 8, 9, 10]) {
    await expect(
      page.getByRole("option", {
        name: `Class ${grade} · coming soon`,
        exact: true,
      }),
    ).toHaveAttribute("aria-disabled", "true");
  }
});

test("logout from settings returns to the landing page", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "fixture-session",
      value: "signed-in",
      url: "http://127.0.0.1:3101",
    },
  ]);
  await goto(page, "/settings");
  await expect(
    page.getByRole("link", { name: "Olympiad Champs dashboard", exact: true }),
  ).toHaveAttribute("href", "/dashboard");
  await expect(page.getByRole("link", { name: "Log Out" })).toHaveAttribute(
    "href",
    "/api/auth/logout",
  );
  await page.getByRole("link", { name: "Log Out" }).click();
  await expect(page).toHaveURL("http://127.0.0.1:3101/");
  await expect(page.getByRole("link", { name: "Sign Up" })).toBeVisible();
});

test("signed-in pages share navigation and show the selected page", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "fixture-session",
      value: "signed-in",
      url: "http://127.0.0.1:3101",
    },
  ]);

  // Compile both destinations before opening the browser page. Next dev can
  // otherwise reload the current route while a link click is in flight.
  for (const path of ["/dashboard/practice", "/learn"]) {
    const response = await page.request.get(path);

    await expect(response).toBeOK();
  }

  await goto(page, "/settings");
  const nav = page.getByRole("navigation", { name: "Dashboard navigation" });

  for (const label of ["Dashboard", "Practice", "Learning & tests", "Settings"])
    await expect(
      nav.getByRole("link", { name: label, exact: true }),
    ).toBeVisible();
  await expect(nav.getByRole("link", { name: "Settings" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const picker = page.getByRole("combobox", { name: "Your class" });

  expect((await picker.boundingBox())?.width).toBeLessThanOrEqual(240);
  await nav.getByRole("link", { name: "Practice", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/practice$/);
  await expect(
    nav.getByRole("link", { name: "Practice", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await expect(
    page.getByRole("heading", { name: "Find your next question" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Practice Maths" }),
  ).toHaveAttribute("href", "/practice/1?subject=maths");
  await nav.getByRole("link", { name: "Learning & tests" }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(
    nav.getByRole("link", { name: "Learning & tests" }),
  ).toHaveAttribute("aria-current", "page");
  await expect(
    page.getByRole("heading", { name: "Let’s learn something new" }),
  ).toBeVisible();
});

test("the whole practice subject card opens practice", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "fixture-session",
      value: "signed-in",
      url: "http://127.0.0.1:3101",
    },
  ]);
  await goto(page, "/dashboard/practice");
  const card = page.getByRole("link", { name: "Practice Maths" });

  await expect(card).toHaveCSS("text-decoration-line", "none");
  await card.click({ position: { x: 10, y: 10 } });
  await expect(page).toHaveURL(/\/practice\/1\?subject=maths/);
});

test("an expired session opens the public landing page without starting login", async ({
  page,
  context,
}) => {
  await context.addCookies([
    { name: "fixture-session", value: "expired", url: "http://127.0.0.1:3101" },
  ]);
  const loginRequests: string[] = [];

  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/auth/login")
      loginRequests.push(request.url());
  });
  await goto(page, "/");
  await expect(page.getByRole("link", { name: "Log In" })).toBeVisible();
  await expect(page).toHaveURL("http://127.0.0.1:3101/");
  expect(loginRequests).toEqual([]);
});
