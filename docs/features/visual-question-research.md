# Visual questions: Classes 1–10

Research: 27 November 2026. Representative SOF IMO 2026–27 sample-paper examples, not exhaustive coverage or authorization to reproduce content. Links point to the official papers. This evaluates rendering needs, not curriculum coverage or answer correctness.

| Class | Example in sample paper | Candidate representation |
| --- | --- | --- |
| [1](https://sofworld.org/download/file/fid/73711) | Figure pattern and odd one out | SVG shape sequences and image choices |
| [2](https://sofworld.org/download/file/fid/73712) | Embedded figure and abacus | SVG layered figures, reusable abacus |
| [3](https://sofworld.org/download/file/fid/73713) | Routes to a fort and figure perimeter | SVG paths and annotated polygons |
| [4](https://sofworld.org/download/file/fid/73714) | Direction map, shape analogy, folded net | SVG compass, figure transforms, reviewed net illustration |
| [5](https://sofworld.org/download/file/fid/73715) | Embedded figure, clock, line graph | SVG layers and clock; chart data and accessible table |
| [6](https://sofworld.org/download/file/fid/73716) | Paper folding/cutting and counting squares | SVG transformations and grids; reviewed asset for complex cuts |
| [7](https://sofworld.org/download/file/fid/73717) | Overlapping figures with dots, figure matrix, angle geometry | SVG regions, matrix and geometry annotations |
| [8](https://sofworld.org/download/file/fid/73718) | Venn diagram, bar graph and angles | SVG Venn/geometry; chart data and accessible table |
| [9](https://sofworld.org/download/file/fid/73719) | Different views of dice and a function table | Reviewed dice views or constrained projection; semantic table and math |
| [10](https://sofworld.org/download/file/fid/73720) | Transparent-sheet folding and circle tangent | SVG reflections and annotated geometry, or reviewed asset |

## Evaluation

- [Perseus](https://github.com/Khan/perseus) has versioned structured content, image, radio, math and interactive graph widgets plus an editor. This does not establish an out-of-the-box generator for the SOF figure families above. It is MIT-licensed, but upstream does not accept external issues or contributions. The [renderer package](https://github.com/Khan/perseus/blob/main/packages/perseus/package.json) uses the repository's [React 18 peer catalog](https://github.com/Khan/perseus/blob/main/pnpm-workspace.yaml); this project uses React 19. Its [repository](https://github.com/Khan/perseus/blob/main/package.json) declares Node 24 for its own development. Exact published-package compatibility with Node 26, React 19 and Next.js 16 remains untested. Check the selected release and all dependencies before adoption.
- [Numbas](https://www.numbas.org.uk/examples/adding-media-to-your-tests/) combines images, SVG and interactive diagrams; [STACK](https://docs.stack-assessment.org/en/Authoring/Inputs/Multiple_choice_plots/) supports generated and external image choices. They demonstrate alternatives, not verified drop-in Next.js components.
- Current app supports only a fixed square/triangle analogy; it does not implement the general renderer below.

## Recommended experiment

Decision: proceed with structured SVG rather than adopting Perseus for now. See the [diagram format and security plan](diagram-format.md). Evaluate a small typed SVG renderer first; a Perseus spike is optional if future requirements justify it. Prototype representative original questions: Class 2 dot/arrow analogy, Class 6 folded-paper diagram, Class 8 Venn/graph, Class 10 labelled geometry with formula. Include image choices, worked-step highlighting and keyboard/screen-reader alternatives. Measure authoring time, code and dependencies, production build/SSR, client JS, mobile load/render, mobile layout, accessibility and maintenance. Record failures and exact versions; do not infer support from widget names.

Grow the renderer by question family: fixed primitives and transforms → matrices, dots and clocks → geometry, charts and math. Evaluate [JSXGraph](https://jsxgraph.org/home/documentation/api/) only for genuine interactive geometry. Retain a rights-cleared static-asset fallback. Use a validated allowlist, not raw user-provided SVG or executable markup.

Every question and generated variant still needs visual and mathematical review, unique answer verification and neutral descriptions. Freeze question/version, parameters, renderer version, choice IDs and ordering in an authenticated attempt; keep active-test answer keys and grading on the server. This study does not evaluate Science and English coverage across all classes.
