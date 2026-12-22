# Identity, data and progress

Status: Kinde authentication, a class setting, class-scoped practice checks and an activity overview are implemented. The migration has been applied to the locally configured Neon database; other environments require their own migration, and real integration testing is still needed. Practice position and responses can be resumed from a user-scoped session-storage draft in the same browser tab; they are not synced to the account. Vercel deployment remains proposed.

Guests and visitors with expired sessions can open the landing page without starting login. Signed-in visitors to the landing route are redirected to the dashboard. Logout links return to the landing route; the root URL must be allowed as a logout redirect in each Kinde environment.

`db/migrations/001_learner_activity.sql` is prepared and must be applied manually only after the intended database is supplied and approved. A profile is keyed by Kinde subject and has exactly one current class; settings currently offer Classes 1–5 and show Classes 6–10 disabled until content exists. Checks retain the class and question version at the time of the check. Counts are distinct questions attempted, distinct questions answered correctly at least once, and sessions with a saved check. The seven-day activity chart counts checks by India calendar date, including retries. A reveal without a check is not recorded. Checks are server-graded, owner-scoped and idempotent by operation ID. Changing class does not erase previous activity; only the current class is shown. Learning and practice previews exist for classes 1–5. Guests can open only Classes 1 and 2; signed-in learners can open only the class selected in settings.

Learning topic completion is stored separately per owner, class, subject and topic after the five-question quiz. Individual quiz answers are not saved to Neon. An unfinished quiz can be resumed from an owner- and topic-scoped session-storage draft in the same browser tab; the draft is cleared on completion and is not synced across devices. Migration 002 was applied to the locally configured Neon database on 9 December 2026; other environments require manual application after explicit authorization. Guest completion remains in local browser storage and is not automatically transferred on login.

An unconfirmed check and its operation ID are retained in the tab-scoped draft and can be retried after navigation or reload. Another answer cannot be checked and the session cannot be finished until the pending check is confirmed. If tab storage is unavailable, the learner is warned to keep the page open while retrying; closing it may lose the pending check.

## Identity and security

- Use the Kinde subject as the learner profile key. Derive ownership from the authenticated server session for every read and mutation; check authorization near the data. Treat Server Actions and route handlers as public endpoints.
- Use a server-only data access layer, minimal client DTOs, parameterized SQL and validated input. Avoid cross-user caches and never expose secrets or test answer keys. Separate development, preview and production credentials/databases.
- Use explicit versioned migrations and appropriate transactions; never migrate automatically on startup/build. Verify Neon driver transaction behavior for the chosen runtime. Test real integrations against isolated environments, never production learner data.
- A login is not parental consent. Decide account ownership, consent, retention, deletion and support with appropriate legal review before real children's data is processed. Collect minimal data.

## Persistence and sync

Neon is authoritative for confirmed progress and results. Save at meaningful interactions and show saving, saved, offline or failed states accurately. Store only minimal, validated, versioned local drafts and operation IDs keyed by user and activity; no credentials, answer keys or test explanations. Isolate/clear drafts on logout or account switch. Handle unavailable or cleared storage.

Send idempotent operations with a base server revision. Atomically accept expected revisions; on conflict preserve unsynced work and offer an informed choice, rather than silently overwriting. Acknowledge operation IDs and retry unchanged requests safely. Completed server results take precedence over stale drafts. A local draft is not a submitted test.

## Verify

Test two-user isolation, logout/shared devices, reload, offline storage failure, multiple tabs/devices, conflicts, duplicate requests, lost acknowledgements and submission races. Test backup and restore before launch.

## Primary references

[Next.js data security](https://nextjs.org/docs/app/guides/data-security) · [Kinde App Router SDK](https://docs.kinde.com/developer-tools/sdks/backend/nextjs-sdk/) · [Neon serverless driver](https://neon.com/blog/serverless-driver-ga) · [DPDP Rules notification](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf?v=20261027115856). Verify current documentation and law when implementing.
