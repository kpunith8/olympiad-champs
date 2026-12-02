---
target: dashboard and practice pages
total_score: 24
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 1
target_identity: "file:/Users/punithk/web-projects/olympaid-champs/src/app/practice/[class]/page.tsx"
target_fingerprint: "sha256:f929a2a7e6e0f8b2ee57b39ef63a44999e8eed3f1b83fd826cce4f38efd83bb4"
target_path: /Users/punithk/web-projects/olympaid-champs/src/app/practice/[class]/page.tsx
timestamp: 2026-12-02T09-54-12Z
slug: src-app-practice-class-page-tsx
---
# Dashboard and practice critique

Method: independent design and detector assessments. Heuristic scores: status 3, match 2, control 2, consistency 3, prevention 2, recognition 3, flexibility 2, minimalism 3, recovery 2, help 2: 24/40. This is a provisional desktop review.

The print-paper palette and supportive language suit the learning product. Native radios, visible progress and honest preview states aid understanding. The dashboard uses a familiar but generic metric layout.

## Priority issues

- P1: The practice header takes learners home and their position is not saved. A refresh or leaving a 20-question session loses their place. Provide a dashboard return path and save or clearly guard unsaved work.
- P2: Checking an incorrect answer immediately reveals the complete solution, even while prompting a retry. Separate a retry or hint from explicit solution reveal.
- P2: Subject links all have the accessible name Practice. Include the subject in each accessible name.
- P2: Finishing immediately redirects without a completion summary or next action. Add an honest recap of saved activity and clear next step.
- P2: Dashboard metric descriptions use technical terms for learners. Explain unique questions and saved checks in everyday language.

Young first-timers may not know the difference between checking and revealing. Screen-reader users cannot distinguish practice links in link lists. Interrupted learners may lose their place. Desktop was inspected; mobile, screen-reader operation and answer submission were not tested.

Detector: 6 dashboard advisories and 21 practice findings, including one subjective side-tab warning; color and radius warnings are not independently proven defects. Live overlay could not be injected through read-only browser automation.
