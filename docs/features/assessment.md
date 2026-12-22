# Questions and assessment

Status: Classes 1–5 have draft practice examples in Maths, Science and English. Guest practice is limited to Classes 1 and 2; signed-in learners can open practice only for the class selected in settings. Each new session selects up to 35 questions from the selected class and subject bank, using authored family tags to avoid selecting two tagged variants of the same pattern. The first picture question appears at the start and up to four original illustrations are spaced through the session; the Class 2 Maths shape analogy stays near the start. Reasoning questions can display structured SVG figure sequences and graphical answer choices with text alternatives. Duplicate patterns identified in the Class 1–5 banks are grouped by family; untagged items are treated as separate families, so editorial review is still needed to identify remaining overlap. Repetitive generated Maths variants remain available for existing drafts and answer checks, but are excluded from new sessions. The selected bank is loaded on demand on the server; the full selected bank is sent to the browser for random selection and restoring a saved session, rather than fetching individual questions. Incremental question loading remains unimplemented. Other class/subject banks are not sent. A correct check reveals the worked solution; an incorrect check leaves it hidden until requested. Checking or revealing unlocks navigation. A user- and activity-scoped session draft can restore order, position and responses in the same browser tab; if a draft cannot be restored, a pending check is retained and retried only when its original question version is still available; authenticated answer checks are saved separately when available. Existing drafts with fewer than 35 questions remain resumable.

The question banks include original draft examples informed by [SOF sample papers](https://sofworld.org/sof-international-mathematics-olympiad-sample-papers) and [Sprinto mock-test patterns](https://sprinto.stellar-clouds.com/). Sprinto is not affiliated with SOF. Source material is a reference for question families, not an answer key; the clock SVGs, local practice illustrations and new questions are original. Illustrations are small SVG files in `public/images/practice/` with neutral text alternatives. New material has not received independent educator review and must be checked for accuracy, suitability, ambiguity and rights before publication. Existing examples remain unchanged. No third-party images have been imported. These are practice previews, not official papers. Remaining test rules are proposed.

## Content

- Practice sessions use up to 35 examples. The eventual question-bank size and test rules remain open. Mark examples as drafts and show unavailable content honestly.
- Keep small, public practice sets in class/subject JSON files with stable IDs and versions; validate before a reviewed, versioned import to Neon if needed. The source of truth and eventual set size remain open. Public practice includes its solutions; never reuse those client payloads for an active test.
- Assign stable IDs and immutable published versions. Record class, subject, topic, difficulty, type, prompt, options, correct answer, ordered solution steps, assets/alt text, source, rights and review status. Support shared English passages. Validate IDs, options, answers, assets and explanations. Human review must confirm each pattern has an unambiguous intended rule, the answer key is correct and every solution step follows logically; reject or correct inaccurate or ambiguous questions before publication, including generated content. Incorrect distractor options are allowed, but must not be marked correct.
- Initial single-choice support is a proposal, not an approved constraint. Define grading explicitly before adding numeric, multiple-choice or diagram responses. Store private answer keys server-side.

## Practice

Show a question, accept a response and let the learner check or reveal the explanation. Give calm feedback, ordered reasoning and retry. Save answer, position and reveal state. Track first checks separately from retries and reveal-only actions.

First-try accuracy = distinct questions correct on the first check / distinct questions with a first check. Exclude reveal-only and unanswered questions; show unavailable when the denominator is zero. Completion and total checks are separate metrics; “efficiency” has no agreed formula.

## Test

Class 4 and 5 subject pages in Learn link to printable sample papers. Each paper has a separate server-side question bank. Learners record their answers on paper. The following rules concern future scored attempts.

Freeze the question selection, ordering and marking rules on start. Store each attempt’s question ID, version, displayed order and selected answer in Neon under the authenticated user; keep authoritative keys and grading server-side. Do not return answer keys or explanations to an active test, including through preloads or browser storage. Navigate and review before final submission; grade and submit on the server once, using pinned versions. Show correct, incorrect and unanswered counts, score and explanations after submission. Completed results must not change when content is edited.

Provisional example for a future sample test: 35 single-choice questions, +1 correct, 0 incorrect/unanswered, no timer or negative marking. **Not an approved exam rule.** Confirm selection, count, weights, timing, retries and shortage behavior first. For timed tests, define server deadlines and offline/expiry rules.

Score = sum under pinned rules; percentage = earned / maximum × 100 when maximum is positive. Correct + incorrect + unanswered equals question count. Use exact arithmetic for fractional points.

## Verify

Test answer-key secrecy, user isolation, scoring boundaries, unanswered questions, invalid content, version changes, concurrent or duplicate submissions, retries and immutable results. Premium assessment access is under consideration; never trust a client entitlement or score.
