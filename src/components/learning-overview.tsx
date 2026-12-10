import Link from "next/link";
import { ArrowRight, BookOpen, Trophy } from "lucide-react";

export function LearningOverview({
  standalone = false,
}: {
  standalone?: boolean;
}) {
  const Heading = standalone ? "h1" : "h2";

  return (
    <section className="dashboard-journey" aria-labelledby="journey-heading">
      <div className="dashboard-section-heading">
        <div>
          <Heading id="journey-heading">Your learning journey</Heading>
          <p>Explore ideas at your own pace.</p>
        </div>
      </div>
      <div className="dashboard-journey-list">
        <div>
          <BookOpen aria-hidden="true" />
          <div>
            <h3>Learn concepts</h3>
            <p>Explore explanations and try a quick quiz.</p>
          </div>
          <Link className="dashboard-journey-action" href="/learn">
            Explore lessons <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div>
          <Trophy aria-hidden="true" />
          <div>
            <h3>Try sample tests</h3>
            <p>Put your skills to the test when you feel ready.</p>
          </div>
          <span>Coming soon</span>
        </div>
      </div>
    </section>
  );
}
