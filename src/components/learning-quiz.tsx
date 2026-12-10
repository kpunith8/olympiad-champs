"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import type { QuizQuestion } from "@/lib/learning-content";
import { saveGuestCompletion } from "@/lib/learning-storage";
import { saveTopic } from "@/app/learn/actions";
import { Confetti } from "@/components/confetti";

type Phase = "answering" | "checked" | "hint";

export function LearningQuiz({
  topicId,
  questions,
  signedIn,
  backHref,
  started,
  onStart,
}: {
  topicId: string;
  questions: QuizQuestion[];
  signedIn: boolean;
  backHref: string;
  started: boolean;
  onStart: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const [phase, setPhase] = useState<Phase>("answering");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const question = questions[index];
  const revealed = phase !== "answering";
  const checked = phase === "checked";
  const questionRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLHeadingElement>(null);
  const completionRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (started && !revealed && !done) questionRef.current?.focus();
  }, [index, started, revealed, done]);
  useEffect(() => {
    if (!started) return;
    if (done) completionRef.current?.focus();
    else if (revealed) feedbackRef.current?.focus();
  }, [done, revealed, started]);
  function next() {
    if (!revealed) return;
    if (index < questions.length - 1) {
      setIndex(index + 1);
      setChoice("");
      setPhase("answering");
      return;
    }
    startTransition(async () => {
      let saved = false;
      try {
        saved = signedIn
          ? (await saveTopic(topicId)).ok
          : saveGuestCompletion(topicId);
      } catch {
        saved = false;
      }
      if (!saved) {
        setError("We couldn’t save your completion. Please try again.");
        return;
      }
      setError("");
      setDone(true);
    });
  }
  if (!started)
    return (
      <section className="learn-quiz-intro">
        <h2>Ready to try?</h2>
        <p>
          Explore five questions about what you’ve just learned. There’s no
          passing score.
        </p>
        <button type="button" className="dashboard-primary" onClick={onStart}>
          Take a quiz →
        </button>
      </section>
    );
  if (done)
    return (
      <section className="learn-quiz-intro" aria-live="polite">
        <h2 ref={completionRef} tabIndex={-1}>
          Topic completed ✓
        </h2>
        <p>Nice exploring! You can come back and learn this again any time.</p>
        <Link href={backHref} className="dashboard-primary">
          All topics
        </Link>
      </section>
    );
  return (
    <section className="learn-quiz" aria-label="Quick quiz">
      <div className="learn-quiz-header">
        <div>
          <h2>Quick quiz</h2>
          <p>Try each question. There’s no passing score.</p>
        </div>
        <span>
          Question {index + 1} of {questions.length}
        </span>
      </div>
      <div className="practice-card learn-quiz-card">
        <div className="practice-question learn-quiz-question">
          {checked && choice === question.answer && <Confetti key={index} />}
          <h3 ref={questionRef} tabIndex={-1}>
            Question {index + 1}: {question.question}
          </h3>
          <fieldset>
            <legend>Choose an answer</legend>
            <div className="learn-options">
              {question.options.map((option) => (
                <label
                  key={option}
                  className={
                    checked && choice === option
                      ? option === question.answer
                        ? "learn-correct"
                        : "learn-incorrect"
                      : ""
                  }
                >
                  <input
                    type="radio"
                    name={`question-${index}`}
                    value={option}
                    checked={choice === option}
                    disabled={revealed}
                    onChange={() => setChoice(option)}
                  />{" "}
                  {option}
                  {checked && choice === option && (
                    <span aria-hidden="true">
                      {choice === question.answer ? "✓" : "✕"}
                    </span>
                  )}
                </label>
              ))}
            </div>
          </fieldset>
          {!revealed && (
            <div className="learn-actions">
              <button
                type="button"
                className="dashboard-primary"
                disabled={!choice}
                onClick={() => setPhase("checked")}
              >
                Check answer
              </button>
              <button
                type="button"
                className="learn-secondary"
                onClick={() => setPhase("hint")}
              >
                Show answer
              </button>
            </div>
          )}
          {/* Kept mounted so the live region exists before its text changes. */}
          <p
            className="learn-feedback question-feedback"
            role="status"
            data-state={
              !revealed
                ? undefined
                : checked
                  ? choice === question.answer
                    ? "correct"
                    : "try"
                  : "hint"
            }
          >
            {!revealed
              ? ""
              : checked
                ? choice === question.answer
                  ? "That’s right! Nice work."
                  : "Good try! Let’s work it out together."
                : "Let’s work it out together."}
          </p>
        </div>
        <aside
          className="practice-board learn-quiz-board"
          aria-label="Working-out board"
        >
          <p className="practice-board-label">Working-out board</p>
          {revealed ? (
            <div className="learn-answer">
              <h3 ref={feedbackRef} tabIndex={-1}>
                Let’s work it out.
              </h3>
              <p>{question.explanation}</p>
              <strong>The answer is {question.answer}.</strong>
            </div>
          ) : (
            <>
              <h3>Every big idea starts with a try.</h3>
              <p>
                Choose an answer and check it, or show the answer to explore the
                explanation.
              </p>
            </>
          )}
        </aside>
      </div>
      {revealed && (
        <div className="learn-quiz-next">
          <button
            type="button"
            className="dashboard-primary"
            disabled={pending}
            onClick={next}
          >
            {pending
              ? "Saving…"
              : index === questions.length - 1
                ? "Finish topic"
                : `Next question · ${index + 2} of ${questions.length} →`}
          </button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
