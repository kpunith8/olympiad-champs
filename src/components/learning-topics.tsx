"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import type { LearningTopic } from "@/lib/learning-content";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}
function guestSnapshot() {
  try {
    return localStorage.getItem("learning-completions:v1") || "[]";
  } catch {
    return "unavailable";
  }
}
function serverSnapshot() {
  return "[]";
}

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
  signedIn,
  saved,
  unavailable,
}: {
  topics: LearningTopic[];
  signedIn: boolean;
  saved: string[];
  unavailable: boolean;
}) {
  const rawGuest = useSyncExternalStore(
    subscribe,
    guestSnapshot,
    serverSnapshot,
  );
  let completed = saved;
  let guestUnavailable = false;
  if (!signedIn) {
    try {
      const value: unknown = JSON.parse(rawGuest);
      if (!Array.isArray(value) || value.some((v) => typeof v !== "string"))
        throw new Error();
      completed = value;
    } catch {
      completed = [];
      guestUnavailable = true;
    }
  }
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
      {(unavailable || guestUnavailable) && (
        <p role="status" className="learn-notice">
          Saved progress is unavailable right now. Please try again later.
        </p>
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
                {completed.includes(topic.id) && (
                  <span className="learn-completed">✓ Completed</span>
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
