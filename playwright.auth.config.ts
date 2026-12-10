import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/auth",
  reporter: "list",
  // The suite runs against `next dev`, so the first request to a route pays
  // for a compile. Leave room for that instead of racing the dev server.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: { baseURL: "http://127.0.0.1:3101", ...devices["Desktop Chrome"] },
  webServer: {
    command:
      "KINDE_CLIENT_ID=fixture KINDE_CLIENT_SECRET=fixture KINDE_ISSUER_URL=https://example.test DATABASE_URL=postgres://fixture:fixture@example.test/fixture next dev tests/auth-fixture --webpack --hostname 127.0.0.1 --port 3101",
    url: "http://127.0.0.1:3101",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
