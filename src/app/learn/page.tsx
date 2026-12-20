import Link from "next/link";
import { LearningTopics } from "@/components/learning-topics";
import { isGuestLearningClass } from "@/lib/learning-config";
import { topics } from "@/lib/learning-content";
import { isPaperClass } from "@/lib/sample-papers";
import { getClass } from "@/server/learning/profile";
import { getCompletions } from "@/server/learning/completion";
import { learningIdentity } from "@/server/learning/viewer";
import "./learning.css";

const classes = [...new Set(topics.map((topic) => topic.classNumber))].sort(
  (a, b) => a - b,
);
const guestClasses = classes.filter(isGuestLearningClass);
const subjects = ["maths", "science", "english"];

export const dynamic = "force-dynamic";

export default async function LearnPage({
  searchParams,
}: {
  searchParams: Promise<{ class?: string; subject?: string }>;
}) {
  const query = await searchParams;
  const identity = await learningIdentity();
  const requestedClass = Number(query.class);
  const guestClass = isGuestLearningClass(requestedClass) ? requestedClass : 1;
  const selectedSubject = subjects.includes(query.subject || "")
    ? query.subject!
    : "maths";
  let selectedClass: number | null = identity.signedIn ? null : guestClass;
  let saved: string[] = [];
  let unavailable = false;

  if (identity.signedIn && identity.owner) {
    // The class and the completions are independent reads; start both at once.
    const [classResult, completionsResult] = await Promise.allSettled([
      getClass(identity.owner),
      getCompletions(identity.owner),
    ]);

    if (classResult.status === "fulfilled") selectedClass = classResult.value;
    if (completionsResult.status === "fulfilled")
      saved = completionsResult.value
        .filter((row) => row.classNumber === selectedClass)
        .map((row) => row.topicId);
    else unavailable = true;
  }

  return (
    <main className="learn-main">
      <div className="learn-intro">
        <h1>Let’s learn something new</h1>
        <p>
          Small ideas, big discoveries. Choose a topic and explore at your own
          pace.
        </p>
      </div>
      {identity.signedIn && !selectedClass ? (
        <p>
          Choose your class in <Link href="/settings">settings</Link> to start
          learning. If settings are unavailable, please try again later.
        </p>
      ) : (
        <>
          <div className="learn-filters" aria-label="Choose learning content">
            {!identity.signedIn && (
              <nav aria-label="Choose class">
                {guestClasses.map((n) => (
                  <Link
                    key={n}
                    aria-current={selectedClass === n ? "page" : undefined}
                    href={`/learn?class=${n}&subject=${selectedSubject}`}
                  >
                    Class {n}
                  </Link>
                ))}
              </nav>
            )}
            <nav aria-label="Choose subject">
              {subjects.map((s) => (
                <Link
                  key={s}
                  aria-current={selectedSubject === s ? "page" : undefined}
                  href={`/learn?class=${selectedClass}&subject=${s}`}
                >
                  {s[0].toUpperCase() + s.slice(1)}
                </Link>
              ))}
            </nav>
          </div>
          <h2 className="learn-section-title">
            Class {selectedClass} ·{" "}
            {selectedSubject[0].toUpperCase() + selectedSubject.slice(1)}
          </h2>
          {isPaperClass(String(selectedClass)) && (
            <p>
              <Link
                className="dashboard-journey-action"
                href={`/learn/papers/${selectedClass}/${selectedSubject}`}
              >
                Open sample paper
              </Link>
            </p>
          )}
          <LearningTopics
            topics={topics.filter(
              (t) =>
                t.classNumber === selectedClass &&
                t.subject === selectedSubject,
            )}
            signedIn={identity.signedIn}
            saved={saved}
            unavailable={unavailable}
          />
        </>
      )}
    </main>
  );
}
