import { BookOpen, Trophy } from "lucide-react";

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
          <p>More ways to build your skills are on the way.</p>
        </div>
      </div>
      <div className="dashboard-journey-list">
        <div>
          <BookOpen aria-hidden="true" />
          <div>
            <h3>Learn concepts</h3>
            <p>Explore explanations and worked examples.</p>
          </div>
          <span>Coming soon</span>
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
