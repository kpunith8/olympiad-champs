# Learning, content rendering and UI

Status: Class 1–3 learning lessons and quizzes are implemented; visual identity is not approved. See [design plan](../design-plan.md) for the design validation process.

- Learners choose class → subject → Learn, Practice or Test. Explain each mode and show saved progress, availability and a clear next action. Support independent use, with optional parent help, across a wide age range.
- The dashboard, settings, practice and learning pages share signed-in navigation. Class 1–3 lessons and practice previews are available; tests are upcoming. Checked answers can be saved for signed-in learners, while guest previews are not saved to an account.
- Teach with short concept explanations and ordered worked steps describing what and why. Keep the relevant formula or diagram near each step. Let learners revisit or skip support; do not equate viewing with mastery. Practice gives supportive feedback; test explanations wait until submission.
- Use legible text, semantic controls, visible focus, keyboard/touch access, reduced motion, responsive layouts and meaningful error/empty/save states. Target WCAG 2.2 AA; aim for 44 × 44 CSS-pixel primary touch targets where practical. Never convey meaning only by color or sound.
- Maths and Science previews include trusted SVG figure sequences with graphical answer choices and accessible descriptions; Class 2 Maths also includes a shape analogy. Original clock questions use a small SVG clock with an accessible description. Picture questions use lightweight original SVG assets with descriptive alternatives. Content remains draft.
- Use structured blocks and a restricted Markdown/LaTeX subset; no arbitrary executable HTML, scripts or author-provided SVG. Validate and sanitize input and asset paths. Prototype MathJax with `remark-math`, checking accessibility and performance; compare KaTeX before selecting. Use validated structured data and trusted SVG components for fixed diagrams, including shape sequences, figure grids, arrows and clocks; formulas use math rendering, not SVG drawing commands. Check shape positions, fills, counts and clock hands against the question and answer. Provide neutral descriptions that do not reveal the answer and keyboard-accessible choices. Use reviewed static assets for complex one-off visuals; avoid AI-generated precision-critical diagrams. Evaluate JSXGraph only for interactive geometry and test accessible alternatives.
- Keep small, rights-cleared images in `public/` initially. Text may be imported into Neon through a reviewed versioned publishing process; the source of truth is undecided. Defer blob storage until its costs and access needs are clear.
- Validate representative content on mobile and desktop, including long passages, equations, diagrams, screen readers, offline/failure states and actual learners in different age groups. Do not invent endorsements or official affiliation.

## Visual-question approach (research proposal)

For question authoring and library scope, see the [three-subject question catalogue](question-families.md).

See the [diagram format and security plan](diagram-format.md) and [class-by-class renderer research](visual-question-research.md) before expanding diagram families.

- Prefer versioned, validated diagram data and reusable trusted SVG primitives for recurring figure analogies, grids, patterns and clocks. Share the same diagrams across prompts, accessible radio choices and solution steps. Build task-specific templates and an authoring preview before considering a general drawing editor; renderer reuse does not remove answer/explanation review.
- Add interactive geometry only when needed; evaluate [JSXGraph](https://jsxgraph.org/home/documentation/api/) for dragging/graphs and measure bundle, mobile and accessibility costs. Use rights-cleared static assets for irregular artwork. Do not put executable SVG, scripts or external links in question data.
- [Khan Academy Perseus](https://github.com/Khan/perseus) separates typed content, widgets and editors; [Numbas](https://www.numbas.org.uk/examples/adding-media-to-your-tests/) supports image assets and interactive JSXGraph/GeoGebra; [STACK](https://docs.stack-assessment.org/en/Authoring/Inputs/Multiple_choice_plots/) supports generated plots and image choices. These are documented capabilities, not evidence of how Indian competitors implement every question.
- For generated variants, preserve seed or concrete parameters, question/renderer versions, order and choice IDs per attempt; verify rule, uniqueness, answer, description and explanation before publication. Never expose active test answers or trust client grading.

References: [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [MathJax accessibility](https://docs.mathjax.org/en/latest/basic/accessibility.html) · [remark-math](https://github.com/remarkjs/remark-math) · [sanitization](https://github.com/rehypejs/rehype-sanitize) · [JSXGraph](https://jsxgraph.org/docs/).

## Learning lessons and quizzes

Class 1–3 Maths, Science and English use original Markdown lessons with a restricted renderer and trusted diagrams. The lesson text does not use formulas yet, so no math renderer is installed; add one only when a lesson needs it. The subject manifests group every existing practice topic into one lesson; the shared quiz bank has five questions per category, with explanations and no passing score. Completing all five saves a completion, not a score or individual answers. Topics can be revisited. The content is introductory; an independent agent reviewed each lesson and quiz, but an educator has not reviewed it and full curriculum coverage is not established. CREST syllabus pages inform scope; source links accompany curiosity facts.

Guest progress is stored in the browser only and is not transferred automatically on sign-in. Signed-in completion is scoped to the Kinde user, current class and topic; old classes remain available after a class switch. `002_learning_completion.sql` was manually applied to the locally configured Neon database on 9 December 2026; other environments require explicit approval and manual application before account completion can be saved.
