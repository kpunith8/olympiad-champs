# Olympiad Champs

A planned learning platform for children in India preparing for Olympiad exams in Classes 1–10. Learners choose Maths, Science or English, then learn concepts, practise worked questions and take sample tests. Progress should persist across visits and devices.

**Status:** Next.js foundation, landing page and draft practice previews for Classes 1–5 in Maths, Science and English. Guests can explore lessons and open practice for Classes 1 and 2; signed-in learners unlock Classes 3–5 for the class selected in settings. A practice session selects up to 35 questions from its chosen bank. Kinde authentication, a class setting and saved answer checks require configuration and the prepared database migration; they have not yet been integration tested with real services. Questions require educator review before publication. Full learning, tests and deployment are not implemented. Learning is intended to be free; premium practice and tests are under consideration.

**Stack:** Next.js App Router, React and TypeScript, with Kinde and Neon PostgreSQL integration scaffolding. Vercel deployment is planned.

## Development

Use Node.js 20.9 or newer. Run `npm ci`, configure `.env.local` as needed, then run `npm run dev` and open [localhost:3000](http://localhost:3000). The landing page and guest learning and practice for Classes 1 and 2 work without credentials. Never commit `.env.local` or secrets.

For authentication, set `KINDE_CLIENT_ID`, `KINDE_CLIENT_SECRET`, `KINDE_ISSUER_URL`, `KINDE_SITE_URL`, `KINDE_POST_LOGIN_REDIRECT_URL` and `KINDE_POST_LOGOUT_REDIRECT_URL` in `.env.local`. Register `http://localhost:3000/api/auth/kinde_callback` as an allowed callback URL and `http://localhost:3000` as an allowed logout redirect in Kinde. Configure matching site and redirect URLs for each environment. Restart the server after changing environment variables. Set `DATABASE_URL` to the intended Neon database when available. The migration in `db/migrations/001_learner_activity.sql` must be reviewed and run manually; the app never applies it automatically.

| Command                                                       | Purpose                                                        |
| ------------------------------------------------------------- | -------------------------------------------------------------- |
| `npm run dev` / `npm run build` / `npm run start`             | Develop, build or serve the production app                     |
| `npm run lint` / `npm run typecheck` / `npm run format:check` | Check lint, TypeScript and formatting                          |
| `npm run format`                                              | Format application and configuration files                     |
| `npm run lint:css`                                            | Check CSS blank-line and block formatting                      |
| `npm run test:e2e`                                            | Run Playwright browser tests against a production build        |
| `npm run test:auth`                                           | Run navigation tests with isolated Kinde and database fixtures |

Formatting is split by what each tool can express: Prettier handles layout, ESLint's `padding-line-between-statements` requires a blank line between JavaScript/TypeScript logical blocks (imports, declarations, control flow, functions and returns), and Stylelint requires a blank line between CSS rule and at-rule blocks. `npm run format` runs all three fixers; `npm run format:check` verifies Prettier and Stylelint (ESLint runs in `npm run lint`).

A Husky pre-commit hook runs `lint-staged`, which formats only the staged JavaScript, TypeScript, CSS and JSON files and re-stages the result. Install the hook with `npm ci` or `npm run prepare`. Use `git commit --no-verify` only for an emergency.

For browser tests, run `npx playwright install chromium` once, then `npm run build` and `npm test`. The production-preview tests use port 3100; the isolated authentication fixtures use port 3101. Neither reuses an existing server. Run a focused test with `npm run test:e2e -- tests/e2e/home.spec.ts`. The authentication fixtures simulate sessions and logout; real Kinde authentication, Neon persistence and deployment require separate integration testing. GitHub Actions runs lint, formatting, types, build and Chromium tests on pushes and pull requests.

Use `npm test -- --workers=1` to run both suites with one worker each. Options passed after `--` are forwarded to both Playwright runs. For a path or filter that applies to only one suite, use `npm run test:e2e -- ...` or `npm run test:auth -- ...` instead.

Start with the [roadmap](docs/plan.md); [AGENTS.md](AGENTS.md) routes development tasks to focused guidance. [Product context](PRODUCT.md) records the audience, and [market research](docs/research.md) covers monetization options.
