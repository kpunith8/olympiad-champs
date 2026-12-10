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

// Keep complex Markdown intact; simple prose can be revealed in smaller bites.
export function splitLessonReading(lesson: string) {
  if (/^(```|~~~|\$\$|\||[-*] |\d+\. )/m.test(lesson))
    return { opening: lesson, more: "" };
  const blocks = lesson.split(/\n\s*\n/);

  if (blocks.length <= 4) return { opening: lesson, more: "" };

  return {
    opening: blocks.slice(0, 3).join("\n\n"),
    more: blocks.slice(3).join("\n\n"),
  };
}
