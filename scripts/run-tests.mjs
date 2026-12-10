import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const playwright = require.resolve("@playwright/test/cli");
const forwardedArgs = process.argv.slice(2);

for (const config of ["playwright.config.ts", "playwright.auth.config.ts"]) {
  const result = spawnSync(
    process.execPath,
    [playwright, "test", "--config", config, ...forwardedArgs],
    { stdio: "inherit" },
  );

  if (result.error) {
    console.error(`Could not run ${config}:`, result.error.message);
    process.exit(1);
  }

  if (result.status !== 0) process.exit(result.status ?? 1);
}
