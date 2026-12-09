export function splitLessonFact(lesson: string) {
  const headingFact =
    /(^## 💡 Did you know\?\s*\n+)([\s\S]*?)(?=\n## |(?![\s\S]))/m;
  const inlineFact = /^💡 \*\*Did you know\?\*\*\s*(.+)$/m;
  const match = lesson.match(headingFact) ?? lesson.match(inlineFact);
  return {
    lessonBody: match ? lesson.replace(match[0], "").trim() : lesson,
    fact: match ? (match[2] ?? match[1]).trim() : null,
  };
}
