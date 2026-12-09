import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard-header";
import { LearningTopics } from "@/components/learning-topics";
import { topics } from "@/lib/learning-content";
import { learningViewer } from "@/server/learning/viewer";
import { getCompletions } from "@/server/learning/completion";
import "../dashboard/dashboard.css";
import "./learning.css";

export const dynamic = "force-dynamic";
export default async function LearnPage({
  searchParams,
}: {
  searchParams: Promise<{ class?: string; subject?: string }>;
}) {
  const query = await searchParams;
  const viewer = await learningViewer();
  const selectedClass = viewer.signedIn
    ? viewer.selectedClass
    : Number(query.class || 1);
  const selectedSubject = ["maths", "science", "english"].includes(
    query.subject || "",
  )
    ? query.subject!
    : "maths";
  let saved: string[] = [];
  let unavailable = false;
  if (viewer.signedIn && viewer.owner && selectedClass) {
    try {
      saved = await getCompletions(viewer.owner, selectedClass);
    } catch {
      unavailable = true;
    }
  }
  return (
    <div className="dashboard-shell">
      {viewer.signedIn ? (
        <DashboardHeader active="learning" />
      ) : (
        <header className="learn-guest-header">
          <Link href="/">← Olympiad Champs</Link>
          <Link href="/api/auth/login">Sign in</Link>
        </header>
      )}
      <main className="learn-main">
        <div className="learn-intro">
          <h1>Let’s learn something new</h1>
          <p>
            Small ideas, big discoveries. Choose a topic and explore at your own
            pace.
          </p>
        </div>
        {viewer.signedIn && !selectedClass ? (
          <p>
            Choose your class in <Link href="/settings">settings</Link> to start
            learning. If settings are unavailable, please try again later.
          </p>
        ) : (
          <>
            <div className="learn-filters" aria-label="Choose learning content">
              {!viewer.signedIn && (
                <nav aria-label="Choose class">
                  {[1, 2, 3].map((n) => (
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
                {["maths", "science", "english"].map((s) => (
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
            <LearningTopics
              topics={topics.filter(
                (t) =>
                  t.classNumber === selectedClass &&
                  t.subject === selectedSubject,
              )}
              signedIn={viewer.signedIn}
              saved={saved}
              unavailable={unavailable}
            />
          </>
        )}
      </main>
    </div>
  );
}
