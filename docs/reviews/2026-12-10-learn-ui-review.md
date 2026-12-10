# Learning UI review — findings and resolutions

- **Scope:** `feature/add-learn-ui` (Class 1–3 lessons and quizzes)
- **Reviewed:** 9 December 2026
- **Lens:** performance and correctness review against the Vercel React/Next.js best-practices rules
- **Baseline:** the working-tree changes reviewed here were later committed as `03a7e96`; the fixes below are the follow-up changes on top of that commit
- **Status:** all findings addressed; full test suite green (see [Validation](#validation))

Legend: **P1** high impact, **P2** medium, **P3** low / cleanup.

## Summary

| # | Finding | Severity | Status |
| - | ------- | -------- | ------ |
| 1 | Lesson route waited on auth before reading a static file; no loading boundary on `/learn` or `/learn/[id]` | P1 | Fixed |
| 2 | Lesson Markdown read from disk on every request with no tracing guarantee for deploys | P1 | Fixed |
| 3 | Unused KaTeX / remark-math / rehype-katex stack shipped on every lesson page | P1 | Fixed |
| 4 | Whole topic list was a client component for one guest-state boolean | P2 | Fixed |
| 5 | `/learn` made sequential DB round trips for class and completions | P2 | Fixed |
| 6 | Guest `?class=` param was unvalidated and could render “Class NaN” | P2 | Fixed |
| 7 | “Question X of Y” progress removed from practice (and absent in the quiz) | P2 | Fixed |
| 8 | Nav linked to `/dashboard/learning` (redirect hop); auth fixture re-exported a removed `dynamic` | P2 | Fixed |
| 9 | Quiz live region was only mounted when the answer was revealed | P3 | Fixed |
| 10 | Quiz used two booleans (`checked` + `revealed`) for a three-state UI | P3 | Fixed |
| 11 | Topic metadata and the answer key lived in one module, with answers passed to the client | P3 | Fixed |
| 12 | Lesson pages had no metadata (all shared the root title) | P3 | Fixed |
| 13 | Markdown plugin arrays recreated on every render | P3 | Fixed |
| 14 | Learn quiz silently depended on `practice.css` being imported by the page | P3 | Fixed (documented) |
| 15 | External lesson links opened in the same tab | P3 | Fixed |
| 16 | `quizzes.json` had `id` last in every question object | P3 | Fixed |
| 17 | Docs claimed “math support” although no formula renderer was installed | P3 | Fixed |
| 18 | Follow-up: loading state replaced the whole page, hiding the nav | — | Fixed |

---

## P1 — Loading and waterfalls

### 1. Sequential auth-then-file read on the lesson route; no loading boundaries

**Files:** `src/app/learn/[id]/page.tsx`, `src/app/learn/loading.tsx`, `src/app/learn/[id]/loading.tsx`

**What was found**

`learningViewer()` (Kinde check, user fetch and class lookup) was awaited before `readFile`, although the file read does not depend on it. The two routes also had no `loading.tsx`, so a dynamic route had no prefetchable loading shell and tapping a topic showed nothing until auth, DB and disk I/O finished.

**Why it matters**

Every lesson view paid for two independent waits back to back, and navigation had no perceived-speed feedback (`async-parallel`, `async-suspense-boundaries`).

**Fix**

- The cached file read now starts before `learningViewer()` and is awaited after the class redirect.
- Added loading boundaries for `/learn` and `/learn/[id]` so the route streams a fallback immediately.

### 2. Static lesson content read from disk per request, with a deploy tracing risk

**Files:** `src/app/learn/[id]/page.tsx`, `src/server/learning/lesson-file.ts` (new), `next.config.ts`

**What was found**

Lesson Markdown is static but was read with `readFile(path.join(process.cwd(), "src/content/learning", ...))` on every request behind `force-dynamic`. The path is not statically analyzable, so Next's output file tracing had no reason to include the Markdown files — a common “works locally, 500s in a traced/serverless deploy” failure.

**Why it matters**

Repeated disk I/O plus a production availability risk (`server-hoist-static-io`, `bundle-analyzable-paths`).

**Fix**

- `readLesson()` caches reads per process by `folder/file`, evicting failed reads so a retry is possible.
- `next.config.ts` adds `outputFileTracingIncludes` for `/learn/[id]` and `./src/content/learning/**/*.md`.
- Verified the files appear in `.next/server/app/learn/[id]/page.js.nft.json`.

### 3. Unused math rendering stack

**Files:** `src/app/learn/[id]/page.tsx`, `src/app/learn/learning.css`, `package.json`

**What was found**

No lesson file contains a single `$...$` expression (checked all 54), yet the route imported `remark-math`, `rehype-katex` and `katex/dist/katex.min.css` (24.8 KB CSS plus 60 font declarations) and carried three extra dependencies.

**Fix**

Removed `katex`, `rehype-katex`, `remark-math`, the KaTeX CSS import, the `.katex-display` rule and the plugin arrays. `npm install` pruned 23 packages. Documented that a math renderer should be added only when content needs it.

---

## P2 — Client and data loading

### 4. Topic list was fully client-side for guest completion state

**Files:** `src/components/learning-topics.tsx`, `src/components/guest-progress.tsx` (new), `src/lib/learning-storage.ts`

**What was found**

`LearningTopics` was `"use client"` only to read guest completions from `localStorage`. That hydrated the whole list, re-parsed `localStorage` JSON on every render, and scanned `completed.includes(...)` per topic.

**Fix**

- `LearningTopics` is now a server component; signed-in badges are rendered from the server-provided set.
- Only `GuestCompletionBadge` and `GuestProgressNotice` are client components.
- `learning-storage.ts` caches the parsed snapshot by raw value and exposes a stable snapshot for `useSyncExternalStore`, so reads are not re-parsed per render and `includes` runs over a small list only in the badge.

### 5. Sequential DB round trips on `/learn`

**Files:** `src/app/learn/page.tsx`, `src/server/learning/viewer.ts`, `src/server/learning/completion.ts`

**What was found**

After auth, the page awaited `getClass()` and then `getCompletions(owner, class)`, which are independent reads.

**Fix**

- `learningIdentity()` was split out of `learningViewer()` and wrapped in React `cache()` so the learning layout and page share one auth check per request.
- `/learn` now runs `getClass()` and an owner-wide `getCompletions()` in `Promise.allSettled` and filters completions by class in memory. Error isolation is preserved: a completions failure still surfaces the “Saved progress is unavailable” notice, while a missing profile still prompts the learner to choose a class.
- The auth fixture was updated for the new query shape.

### 6. Unvalidated guest class parameter

**Files:** `src/app/learn/page.tsx`

**What was found**

`Number(query.class || 1)` allowed `/learn?class=abc` to render “Class NaN · Maths”, and fractional or out-of-range values produced nonsense headings.

**Fix**

The guest class is validated against `[1, 2, 3]` and falls back to 1. A regression test covers `/learn?class=abc&subject=maths`.

### 7. Progress counter removed from practice

**Files:** `src/components/practice-session.tsx`, `src/components/learning-quiz.tsx`

**What was found**

The `Question X of Y` span was removed from the practice header; the count remained only inside the Next button, only after revealing, and never on the first or last question. The learn quiz had the same gap.

**Fix**

Restored the counter in `.practice-progress` and added it to the quiz header (the header CSS already had a `span` style and `space-between` layout for it). Added an assertion for “Question 1 of 2” in the practice test.

### 8. Stale nav href and stale fixture export

**Files:** `src/components/dashboard-header.tsx`, `tests/auth-fixture/app/dashboard/learning/page.js`

**What was found**

The “Learning & tests” nav item still pointed at `/dashboard/learning`, which now only redirects to `/learn`, so every navigation paid an extra hop. The auth fixture also re-exported `dynamic`, which the redirect page no longer exports, producing a dev-server warning (`export 'dynamic' … was not found`).

**Fix**

The nav points directly at `/learn`; the fixture re-exports only `default`.

---

## P3 — Accessibility and cleanup

### 9. Live region mounted only when the answer is revealed

**Files:** `src/components/learning-quiz.tsx`, `src/app/learn/learning.css`

**What was found**

`<p role="status">` was conditionally rendered together with its text, so many screen readers would not announce the feedback (the practice page already used the correct always-mounted pattern).

**Fix**

The feedback paragraph is always mounted. While empty it is visually clipped (`.learn-feedback:empty`) so it stays in the accessibility tree without taking space; the text change is then announced when the answer is checked or shown.

### 10. Redundant quiz state

**Files:** `src/components/learning-quiz.tsx`

**What was found**

`checked` and `revealed` encoded three states across two booleans and drove nested ternaries in the render.

**Fix**

Replaced with a single `Phase = "answering" | "checked" | "hint"` state; `revealed` and `checked` are derived.

### 11. Answer key in the same module as metadata; answers sent to the client

**Files:** `src/lib/learning-content.ts`, `src/lib/learning-quizzes.ts` (new)

**What was found**

`learning-content.ts` merged `topics` with the ~88 KB quiz bank. Every client import today is type-only, but a single value import from a client component would have shipped the whole answer key. The five questions for the current topic — including `answer` and `explanation` — are intentionally passed to the client because the quiz reveals them immediately and has no score.

**Fix**

- Split the quiz bank into `learning-quizzes.ts` with `import "server-only"` and an explicit comment that the answer key must stay server-side.
- Correctness note kept in the module: if a score is ever added, the answer key must not be passed to the client.
- The content test now reads `quizzes.json` with `fs` instead of importing the server-only module.

### 12. Missing lesson metadata

**Files:** `src/app/learn/[id]/page.tsx`

**What was found**

All 54 lessons shared the root `<title>`.

**Fix**

Added `generateMetadata` using the topic title (`<title> · Olympiad Champs`) and a test that asserts the browser tab title.

### 13. Recreated Markdown plugin arrays

**Files:** `src/app/learn/[id]/page.tsx`

**Fix**

Obsolete after the math stack removal. The Markdown `components` map is now hoisted to module scope.

### 14. Hidden dependency on `practice.css`

**Files:** `src/app/learn/[id]/page.tsx`, `src/components/learning-quiz.tsx`

**What was found**

The quiz uses `.practice-card`, `.practice-question`, `.practice-board`, `.practice-confetti` and related classes, which live in `practice.css` and were only present because the lesson page imported them.

**Fix**

Documented the coupling next to the import (`// The quiz reuses the practice card/board/confetti classes from this file.`). Moving the rules remains an option if the two pages diverge.

### 15. External links same tab

**Files:** `src/app/learn/[id]/page.tsx`

**What was found**

All 54 curiosity links (gov.uk, Cambridge Dictionary, NASA, CDC, EPA, USGS, Smithsonian, National Geographic) navigated children away from the app in the same tab.

**Fix**

A hoisted Markdown `a` component adds `target="_blank"` and `rel="noopener noreferrer"` for `http(s)` links only.

### 16. `quizzes.json` key order

**Files:** `src/content/learning/quizzes.json`

**What was found**

`id` was last in every question object, making diffs noisy.

**Fix**

Normalized key order (`id` first) across all 54 banks / 270 questions; content validated by the content test.

### 17. Docs claimed math support that did not exist

**Files:** `docs/features/learning-and-ui.md`

**Fix**

The implemented-status paragraph now says lessons use a restricted Markdown renderer and trusted diagrams, that no formulas are used yet, and that a math renderer should be added only when needed.

### 18. Follow-up: loading state replaced the whole page

**Files:** `src/app/learn/layout.tsx` (new), `src/app/learn/page.tsx`, `src/app/learn/[id]/page.tsx`, `src/app/learn/loading.tsx`, `src/app/learn/[id]/loading.tsx`, `src/app/learn/learning.css`, `tests/auth-fixture/app/learn/layout.js` (new)

**What was found**

The first loading fallback rendered a bare page shell, so the nav disappeared while content loaded.

**Fix**

- The shared chrome moved into `src/app/learn/layout.tsx`: `DashboardHeader` for signed-in learners, the guest header otherwise. The layout wraps both the list and lesson pages, so the header persists across navigation and while the page streams.
- Pages now render only `<main className="learn-main">`.
- Both loading files render the same centered `Loading…`, styled with `.learn-loading` (ink colour, `font-weight: 600`, centered, roughly viewport-height minus the header).
- `learningIdentity()` is memoized with React `cache()` so the layout and page do not repeat the auth check.
- The auth fixture re-exports the new layout so the signed-in navigation tests exercise it.

---

## What was already good

- Server actions authorize user-scoped writes: `saveTopic` re-derives the current class and rejects mismatches.
- `completeTopic` uses `INSERT … SELECT` so class and subject cannot be spoofed by the client, and `ON CONFLICT … DO UPDATE … RETURNING` with a one-row check makes completion idempotent and class-safe.
- Lesson file access is protected by a strict `^[a-z0-9-]+\.md$` check, preventing path traversal.
- `skipHtml` plus ReactMarkdown’s default URL transform removes raw HTML and unsafe URLs; content contains no raw HTML.
- Guest storage is validated both when read and when written.
- Content invariants are enforced by tests: one lesson per practice topic, five answerable questions per topic, answers present exactly once in options, every practice label mapped.

---

## Validation

Executed after the fixes:

| Check | Result |
| ----- | ------ |
| `npm run typecheck` | Pass |
| `npm run lint` (`--max-warnings=0`) | Pass |
| `npm run format:check` | Pass |
| `npm run build` | Pass; `/learn` and `/learn/[id]` render as dynamic (`ƒ`) |
| `npm test` — e2e | 29 passed |
| `npm test` — auth | 8 passed |
| Output tracing | `src/content/learning/**/*.md` present in the lesson route's `page.js.nft.json` |
| Loading state | Verified against `next start` with a temporary artificial delay: nav stayed visible and `Loading…` was centered; delay removed afterwards |

New/updated tests:

- Invalid `?class=` falls back to Class 1.
- Lesson pages set the topic title in the browser tab.
- Practice exposes “Question 1 of 2” in the progress header.

### Observed flake (not a regression)

One cold dev-server run produced a single `net::ERR_ABORTED` on `page.goto` during the first compile of the new route. It did not reproduce in subsequent runs, including with `tests/auth-fixture/.next` deleted to force a cold start. Treated as the existing dev-server compile race.

---

## Notes for future work

- Content has not been reviewed by an educator and does not cover the full curriculum; it is labeled introductory in the docs.
- Completing a quiz records completion, not a score or individual answers. If scoring is added, keep grading server-side and stop sending the answer key to the browser.
- Migration `002_learning_completion.sql` must be applied manually to each environment; the docs note it was applied to the locally configured Neon database only.
- Many curiosity links are UK-focused (gov.uk, Cambridge Dictionary) for an Indian audience; worth revisiting during content review.

## Follow-up after review

- Restored inline and display math rendering with `remark-math`, `rehype-katex` and KaTeX because equation support is a product requirement. The renderer keeps raw HTML disabled and produces MathML; representative mobile rendering is covered by the browser fixture.
- Moved the authentication-dependent learning header behind its own Suspense boundary so the route loading UI can appear while authentication is pending. A fixture test exercises delayed authentication.
- Kept the visible question counter and removed question counts from the Next buttons as requested.
- The dependency override uses KaTeX 0.19.1 for the direct and transitive consumers to avoid the older vulnerable version and keep CSS and renderer versions aligned. The override is outside the transitive packages' declared `^0.16.0` range; retain equation coverage when upgrading either package.
