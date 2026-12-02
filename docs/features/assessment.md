# Questions and assessment

Status: Class 1 and 2 practice previews contain 20 original Maths examples and 10 examples each for Science and English, with check, retry and worked steps. A correct check reveals the worked solution and celebrates; an incorrect check leaves the solution hidden until requested. Checking or revealing unlocks navigation. Each new preview shuffles on start and keeps the Class 2 Maths SVG example second or third. A versioned, user- and activity-scoped draft can restore question order, position and responses in the same browser tab when session storage is available; it is removed on completion and does not sync across devices. Authenticated answer checks are saved separately to the account when available. JSON files in `src/content/practice/` are draft examples and need educator review before publication. The remaining rules are proposed. Examples are inspired by the [SOF Class 1 syllabus](https://sofworld.org/download/file/fid/73711) and [Class 2 syllabus](https://sofworld.org/download/file/fid/73712), plus the [SOF Science](https://sofworld.org/sof-international-science-olympiad-sample-papers) and [English](https://sofworld.org/ieo/about-ieo-exam/ieo-exam-syllabus.html) syllabuses and examples, not official questions. Use with the relevant implementation and tests; unresolved rules must not become silent product decisions.

## Content

- The owner will provide 35 Class 2 questions after the basic UI is ready. Their subject and mode coverage, and the broader 35-question scope, remain undecided. Mark fixtures as examples and show unavailable content honestly.
- Keep small, public practice sets in class/subject JSON files with stable IDs and versions; validate before a reviewed, versioned import to Neon if needed. The source of truth and eventual set size remain open. Public practice includes its solutions; never reuse those client payloads for an active test.
- Assign stable IDs and immutable published versions. Record class, subject, topic, difficulty, type, prompt, options, correct answer, ordered solution steps, assets/alt text, source, rights and review status. Support shared English passages. Validate IDs, options, answers, assets and explanations. Human review must confirm each pattern has an unambiguous intended rule, the answer key is correct and every solution step follows logically; reject or correct inaccurate or ambiguous questions before publication, including generated content. Incorrect distractor options are allowed, but must not be marked correct.
- Initial single-choice support is a proposal, not an approved constraint. Define grading explicitly before adding numeric, multiple-choice or diagram responses. Store private answer keys server-side.

## Practice

Show a question, accept a response and let the learner check or reveal the explanation. Give calm feedback, ordered reasoning and retry. Save answer, position and reveal state. Track first checks separately from retries and reveal-only actions.

First-try accuracy = distinct questions correct on the first check / distinct questions with a first check. Exclude reveal-only and unanswered questions; show unavailable when the denominator is zero. Completion and total checks are separate metrics; “efficiency” has no agreed formula.

## Test

Freeze the question selection, ordering and marking rules on start. Store each attempt’s question ID, version, displayed order and selected answer in Neon under the authenticated user; keep authoritative keys and grading server-side. Do not return answer keys or explanations to an active test, including through preloads or browser storage. Navigate and review before final submission; grade and submit on the server once, using pinned versions. Show correct, incorrect and unanswered counts, score and explanations after submission. Completed results must not change when content is edited.

Provisional example for a future sample test: 35 single-choice questions, +1 correct, 0 incorrect/unanswered, no timer or negative marking. **Not an approved exam rule.** Confirm selection, count, weights, timing, retries and shortage behavior first. For timed tests, define server deadlines and offline/expiry rules.

Score = sum under pinned rules; percentage = earned / maximum × 100 when maximum is positive. Correct + incorrect + unanswered equals question count. Use exact arithmetic for fractional points.

## Verify

Test answer-key secrecy, user isolation, scoring boundaries, unanswered questions, invalid content, version changes, concurrent or duplicate submissions, retries and immutable results. Premium assessment access is under consideration; never trust a client entitlement or score.
