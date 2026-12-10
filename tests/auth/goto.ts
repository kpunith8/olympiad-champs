import type { Page } from "@playwright/test";

const ABORTED_NAVIGATION = "net::ERR_ABORTED";

/**
 * Navigate with a short retry.
 *
 * The auth suite runs against `next dev`. When a route is compiled for the
 * first time the dev server can reload the page, which aborts an in-flight
 * document navigation and makes Playwright report `net::ERR_ABORTED`.
 * Production builds serve compiled routes, so a user never sees this.
 */
export async function goto(
  page: Page,
  url: string,
  options?: Parameters<Page["goto"]>[1],
) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await page.goto(url, options);
    } catch (error) {
      if (attempt >= 2 || !isAbortedNavigation(error)) throw error;
      // The dev-server reload may still be committing; let it settle first.
      await page.waitForLoadState("domcontentloaded").catch(() => {});
    }
  }
}

function isAbortedNavigation(error: unknown) {
  return error instanceof Error && error.message.includes(ABORTED_NAVIGATION);
}
