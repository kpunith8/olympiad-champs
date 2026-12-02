# Diagram data and SVG rendering

Decision: use structured, versioned data and trusted SVG components for reusable visual questions. This is a proposed format; the current shape-analogy prototype is narrower and does not yet implement this contract or validation.

## Representation

Store diagrams as JSON in reviewed repository content initially; the same schema can later be stored as validated JSONB in Neon. Use a logical 0–100 coordinate space per figure, independent of screen size. A question references diagrams for its prompt, each choice and worked steps; stable question, version, diagram and choice IDs identify them. Render each diagram with a fixed SVG `viewBox` and trusted React components.

Illustrative data (schema and limits still require implementation):

```json
{
  "schemaVersion": 1,
  "description": "A square frame containing two filled circles",
  "elements": [
    { "type": "rect", "x": 10, "y": 10, "width": 80, "height": 80, "fill": "none" },
    { "type": "circle", "cx": 32, "cy": 32, "radius": 8, "fill": "ink" },
    { "type": "circle", "cx": 68, "cy": 68, "radius": 8, "fill": "ink" }
  ]
}
```

Extend a small discriminated union only as needed: rectangle, circle, line, arrow, polygon, text, group and constrained rotation/reflection. Element order determines overlap. Use semantic templates for matrices, clocks, grids and analogies to avoid hand-positioning every item; templates produce the same validated primitives. Explanation steps may reference stable element IDs for highlighting. Text alternatives must describe relevant visual information without giving away the rule; answer choices remain keyboard-accessible radio controls.

## Security boundary

- Treat repository imports, database rows, editor input and generated content as untrusted. Validate at authoring/import on the server and again at read/render boundaries. TypeScript types alone do not validate runtime data. Reject unsupported schema versions, unknown keys and invalid objects; do not silently render partial questions.
- Allowlist element kinds, properties, finite numeric ranges, polygon points, bounded text and a small palette; cap document bytes, elements, nesting and repeated instances to avoid resource exhaustion. Fix actual limits using representative questions and performance tests. No arbitrary SVG attributes, CSS, markup, URLs, external resources, event handlers or scripts. Avoid unbounded path syntax and filters until a safe constrained use case is designed.
- Renderer maps validated fields explicitly into fixed React SVG elements. Never spread input into DOM props or use `dangerouslySetInnerHTML`, `innerHTML`, `eval`, author-provided JSX or dynamic script execution. React text escaping helps but does not replace schema validation or safe attribute handling.
- Protect content publishing with server-side authentication/authorization, review and audit history; parameterize queries, use least-privilege DB access and immutable published versions. A database does not automatically make its contents safe. Apply an appropriate CSP as defense in depth, not a substitute for validation.
- Question data sent to an active test must exclude answer keys and solution-only diagrams; grade on the server. Pin question and diagram/renderer versions, concrete parameters and option order per attempt. Public practice can reveal its solution after a check.
- For irregular illustrations use reviewed, rights-cleared static assets. No user-provided SVG upload or inline SVG markup is in scope; design and review a separate upload and serving policy before enabling either.

## Delivery and verification

1. Prototype the schema and trusted renderer for a Class 2 dot/arrow figure analogy with image choices and step highlights; build an author preview.
2. Add server-side and client-boundary validation, reject unknown fields and versions, and test malicious tags/attributes/URLs, extreme dimensions, excessive nesting/elements and invalid numeric values. Test version migration and safe failure.
3. Verify positions, rotations, fills, text, unique answer and explanation by visual regression and human content review. Test keyboard, screen-reader descriptions, mobile layout and performance.
4. Expand templates incrementally for matrices, clocks and geometry; keep SVG assets or interactive-geometry libraries as separate, reviewed fallbacks when justified.

References: [OWASP XSS prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) · [React on raw HTML](https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html) · [W3C image alternatives](https://www.w3.org/WAI/tutorials/images/).
