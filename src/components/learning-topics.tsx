import Link from "next/link";
import type { LearningTopic } from "@/lib/learning-content";
import {
  GuestCompletionBadge,
  GuestProgressNotice,
} from "@/components/guest-progress";

const topicEmoji: Record<string, string> = {
  numbers: "🔢",
  "add-subtract": "➕",
  "groups-fractions": "🍕",
  shapes: "🔺",
  patterns: "🧩",
  measure: "⏰",
  data: "📊",
  plants: "🌱",
  animals: "🐾",
  body: "🫀",
  earth: "🌍",
  materials: "🧲",
  forces: "💡",
  words: "🔤",
  naming: "🐈",
  actions: "🏃",
  sentences: "✏️",
  reading: "📖",
};

export function LearningTopics({
  topics,
  saved,
  signedIn,
  unavailable,
}: {
  topics: LearningTopic[];
  saved: string[];
  signedIn: boolean;
  unavailable: boolean;
}) {
  const completed = new Set(saved);

  return (
    <>
      {!signedIn && (
        <p className="learn-notice">
          Your progress stays in this browser.{" "}
          <Link href="/api/auth/login">
            Sign in to save your progress to your account.
          </Link>{" "}
          Guest progress is not transferred automatically.
        </p>
      )}
      {unavailable ? (
        <p role="status" className="learn-notice">
          Saved progress is unavailable right now. Please try again later.
        </p>
      ) : (
        !signedIn && <GuestProgressNotice />
      )}
      <div className="learn-topic-list">
        {topics.map((topic) => (
          <article key={topic.id} className="learn-topic-row">
            <Link className="learn-topic-card" href={`/learn/${topic.id}`}>
              <span className="learn-topic-emoji" aria-hidden="true">
                {topicEmoji[
                  topic.id.replace(/^c[123]-(maths|science|english)-/, "")
                ] ?? "📘"}
              </span>
              <div className="learn-topic-copy">
                <h2>{topic.title}</h2>
                <p>Explore the idea, then try five questions.</p>
                {signedIn ? (
                  completed.has(topic.id) && (
                    <span className="learn-completed">✓ Completed</span>
                  )
                ) : (
                  <GuestCompletionBadge topicId={topic.id} />
                )}
              </div>
            </Link>
          </article>
        ))}
      </div>
      {topics.length === 0 && <p>Lessons for this class are coming soon.</p>}
    </>
  );
}
