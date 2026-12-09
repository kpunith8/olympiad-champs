"use client";
import { useRef, useState, type ReactNode } from "react";
import type { QuizQuestion } from "@/lib/learning-content";
import { LearningQuiz } from "@/components/learning-quiz";

export function LearningExperience({
  children,
  topicId,
  questions,
  signedIn,
  backHref,
}: {
  children: ReactNode;
  topicId: string;
  questions: QuizQuestion[];
  signedIn: boolean;
  backHref: string;
}) {
  const [started, setStarted] = useState(false);
  const lessonRef = useRef<HTMLDivElement>(null);
  function returnToLesson() {
    setStarted(false);
    requestAnimationFrame(() => lessonRef.current?.focus());
  }
  return (
    <>
      <div ref={lessonRef} tabIndex={-1} hidden={started}>
        {children}
      </div>
      {started && (
        <button type="button" className="learn-return" onClick={returnToLesson}>
          ← Back to lesson
        </button>
      )}
      <LearningQuiz
        topicId={topicId}
        questions={questions}
        signedIn={signedIn}
        backHref={backHref}
        started={started}
        onStart={() => setStarted(true)}
      />
    </>
  );
}
