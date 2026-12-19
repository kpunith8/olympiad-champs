import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";

test("all six sample papers render their questions and illustrations for printing", async ({
  page,
}) => {
  await page.emulateMedia({ media: "print" });

  for (const grade of [4, 5]) {
    for (const subject of ["maths", "science", "english"]) {
      const bank = JSON.parse(
        await readFile(
          path.join("src/content/tests", `class-${grade}-${subject}.json`),
          "utf8",
        ),
      );

      await page.goto(`/learn/papers/${grade}/${subject}`);
      await expect(page.locator(".paper-questions > li")).toHaveCount(
        bank.questions.length,
      );
      await expect(page.locator(".sample-paper .learn-back")).toBeHidden();
      const images = page.locator(".paper-questions img");

      for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await expect
          .poll(() =>
            image.evaluate((el) => (el as HTMLImageElement).naturalWidth),
          )
          .toBeGreaterThan(0);
      }

      const pdf = await page.pdf({ format: "A4" });

      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    }
  }
});
