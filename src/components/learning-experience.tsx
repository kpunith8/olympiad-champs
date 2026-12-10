"use client";
import { useState, type ReactNode } from "react";
import type { QuizQuestion } from "@/lib/learning-content";
import { LearningQuiz } from "@/components/learning-quiz";

export function LearningExperience({
  children,
  topicId,
  questions,
  signedIn,
  learnerId,
  backHref,
}: {
  children: ReactNode;
  topicId: string;
  questions: QuizQuestion[];
  signedIn: boolean;
  learnerId: string | null;
  backHref: string;
}) {
  const [started, setStarted] = useState(false);

  return (
    <>
      <div hidden={started}>{children}</div>
      <LearningQuiz
        topicId={topicId}
        questions={questions}
        signedIn={signedIn}
        learnerId={learnerId}
        backHref={backHref}
        started={started}
        onStart={() => setStarted(true)}
      />
    </>
  );
}
