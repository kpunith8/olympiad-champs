import Link from "next/link";
import { ArrowRight, BookOpen, Calculator, FlaskConical } from "lucide-react";

const subjects = [
  { name: "Maths", icon: Calculator, query: "maths" },
  { name: "Science", icon: FlaskConical, query: "science" },
  { name: "English", icon: BookOpen, query: "english" },
] as const;

export function PracticeOverview({
  selectedClass,
  databaseUnavailable,
  standalone = false,
}: {
  selectedClass: number | null;
  databaseUnavailable: boolean;
  standalone?: boolean;
}) {
  const Heading = standalone ? "h1" : "h2";
  return (
    <section className="dashboard-practice" aria-labelledby="practice-heading">
      <div className="dashboard-section-heading">
        <div>
          <Heading id="practice-heading">Find your next question</Heading>
          <p>
            {selectedClass
              ? `Practice for Class ${selectedClass}.`
              : "Choose your class in settings to find practice."}
          </p>
        </div>
        <span className="dashboard-preview-label">Free preview</span>
      </div>
      {!databaseUnavailable && !selectedClass && (
        <Link className="dashboard-primary" href="/settings">
          Choose your class
        </Link>
      )}
      {databaseUnavailable && (
        <p>
          Practice settings are unavailable right now. Please try again later.
        </p>
      )}
      {selectedClass && selectedClass <= 2 && !databaseUnavailable ? (
        <div className="dashboard-subjects">
          {subjects.map(({ name: subject, icon: Icon, query }) => (
            <article className="dashboard-subject" key={query}>
              <div className="dashboard-subject-title">
                <span className="dashboard-subject-icon">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <h3>{subject}</h3>
              </div>
              <div className="dashboard-class-links">
                <Link
                  href={`/practice/${selectedClass}?subject=${query}`}
                  aria-label={`Practice ${subject}`}
                >
                  Practice <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : selectedClass && !databaseUnavailable ? (
        <p className="dashboard-more">
          Class {selectedClass} practice is coming soon.
        </p>
      ) : null}
    </section>
  );
}
