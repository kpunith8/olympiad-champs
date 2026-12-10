import type { PracticeQuestion } from "./practice-questions";

// Select across authored question families. Older variants remain addressable for
// saved drafts and checks, but retired examples are never picked for new sessions.
export function selectPracticeQuestions(
  questions: PracticeQuestion[],
  random = Math.random,
) {
  const shuffle = <T>(items: T[]) => {
    const result = [...items];

    for (let index = result.length - 1; index > 0; index--) {
      const other = Math.floor(random() * (index + 1));

      [result[index], result[other]] = [result[other], result[index]];
    }

    return result;
  };

  const eligible = shuffle(
    questions.filter((item) => !item.retiredFromSelection),
  );
  const featured = eligible.find(
    (item) => item.diagram?.kind === "shape-analogy",
  );
  const figure = eligible.find((item) => item.figureSequence);
  const selected: PracticeQuestion[] = [];
  const families = new Set<string>();

  const reserve = (item: PracticeQuestion | undefined) => {
    if (!item || families.has(item.family ?? item.id)) return false;
    selected.push(item);
    families.add(item.family ?? item.id);

    return true;
  };

  const hasFeatured = reserve(featured);
  const hasFigure = reserve(figure);
  const pictures: PracticeQuestion[] = [];

  for (const item of eligible) {
    if (pictures.length === 4) break;
    if (item.image && reserve(item)) pictures.push(item);
  }

  for (const item of eligible) {
    const family = item.family ?? item.id;

    if (selected.length >= 35) break;

    if (!families.has(family)) {
      selected.push(item);
      families.add(family);
    }
  }

  const arranged = shuffle(
    selected.filter(
      (item) =>
        (!hasFeatured || item !== featured) &&
        (!hasFigure || item !== figure) &&
        !pictures.includes(item),
    ),
  );

  // Put visual stimuli at intervals so a child sees them throughout a session.
  pictures.forEach((picture, index) =>
    arranged.splice(Math.min(index * 8, arranged.length), 0, picture),
  );
  if (figure && hasFigure)
    arranged.splice(Math.min(4, arranged.length), 0, figure);
  if (featured && hasFeatured)
    arranged.splice(1 + Math.floor(random() * 2), 0, featured);

  return arranged;
}
