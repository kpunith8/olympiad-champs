import { expect, test } from "@playwright/test";
import { createRequire } from "node:module";
import path from "node:path";

test("the installed Kinde handler uses the configured logout URL without a trailing slash", async () => {
  const previousSite = process.env.KINDE_SITE_URL;
  const previousLogout = process.env.KINDE_POST_LOGOUT_REDIRECT_URL;

  process.env.KINDE_SITE_URL = "http://localhost:3000/";
  process.env.KINDE_POST_LOGOUT_REDIRECT_URL = "http://localhost:3000/";

  try {
    const require = createRequire(path.resolve("package.json"));
    const { logout } = require(
      path.resolve(
        "node_modules/@kinde-oss/kinde-auth-nextjs/dist/src/handlers/logout.cjs.js",
      ),
    );
    const destination: string = await logout({
      req: { headers: new Headers() },
      kindeClient: {
        logout: async () => new URL("https://example.kinde.com/logout"),
      },
      sessionManager: {},
      getSearchParam: () => null,
      redirect: (url: string) => url,
    });

    expect(new URL(destination).searchParams.get("redirect")).toBe(
      "http://localhost:3000",
    );
  } finally {
    if (previousSite === undefined) delete process.env.KINDE_SITE_URL;
    else process.env.KINDE_SITE_URL = previousSite;
    if (previousLogout === undefined)
      delete process.env.KINDE_POST_LOGOUT_REDIRECT_URL;
    else process.env.KINDE_POST_LOGOUT_REDIRECT_URL = previousLogout;
  }
});
