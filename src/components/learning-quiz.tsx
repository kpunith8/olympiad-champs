"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import type { QuizQuestion } from "@/lib/learning-content";
import { saveGuestCompletion } from "@/lib/learning-storage";
import { saveTopic } from "@/app/learn/actions";
import { Confetti } from "@/components/confetti";
import {
  quizFingerprint,
  validateQuizDraft,
  type QuizDraft,
} from "@/lib/learning-draft";

type Phase = "answering" | "checked" | "hint";

export function LearningQuiz({
  topicId,
  questions,
  signedIn,
  learnerId,
  backHref,
  started,
  onStart,
}: {
  topicId: string;
  questions: QuizQuestion[];
  signedIn: boolean;
  learnerId: string | null;
  backHref: string;
  started: boolean;
  onStart: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const [phase, setPhase] = useState<Phase>("answering");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const didStart = useRef(false);
  const scope = signedIn
    ? `user:${encodeURIComponent(learnerId ?? "")}`
    : "guest";
  const storageKey = `learning-quiz-draft:v1:${scope}:${topicId}`;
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
  useEffect(() => {
    // Read only after hydration, so the server and first client render agree.
    const timer = window.setTimeout(() => {
      try {
        setHasDraft(
          !!validateQuizDraft(sessionStorage.getItem(storageKey), questions),
        );
      } catch {
        setStorageUnavailable(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [storageKey, questions]);

  function saveDraft(nextIndex: number, nextChoice: string, nextPhase: Phase) {
    const draft: QuizDraft = {
      version: 1,
      questionIds: questions.map((item) => item.id),
      fingerprint: quizFingerprint(questions),
      index: nextIndex,
      choice: nextChoice,
      phase: nextPhase,
    };

    try {
      sessionStorage.setItem(storageKey, JSON.stringify(draft));
      setHasDraft(true);
    } catch {
      setStorageUnavailable(true);
    }
  }

  function beginQuiz() {
    if (done) {
      setDone(false);
      setIndex(0);
      setChoice("");
      setPhase("answering");
      setError("");
      saveDraft(0, "", "answering");
      onStart();

      return;
    }

    if (!didStart.current) {
      try {
        const draft = validateQuizDraft(
          sessionStorage.getItem(storageKey),
          questions,
        );

        if (draft) {
          setIndex(draft.index);
          setChoice(draft.choice);
          setPhase(draft.phase);
        } else saveDraft(0, "", "answering");
      } catch {
        setStorageUnavailable(true);
      }

      didStart.current = true;
    }

    onStart();
  }

  function next() {
    if (!revealed) return;

    if (index < questions.length - 1) {
      saveDraft(index + 1, "", "answering");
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

      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        setStorageUnavailable(true);
      }

      setHasDraft(false);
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
        <button type="button" className="dashboard-primary" onClick={beginQuiz}>
          {done ? "Try quiz again" : hasDraft ? "Resume quiz" : "Take a quiz"}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
        <p>Your place is kept in this browser tab when possible.</p>
        {storageUnavailable && (
          <p role="status">
            {done
              ? "Your completion is saved, but this tab may not have cleared its quiz draft."
              : "Your quiz place can’t be kept in this tab. Keep this page open to finish."}
          </p>
        )}
      </section>
    );
  if (done)
    return (
      <section className="learn-quiz-intro" aria-live="polite">
        <h2 ref={completionRef} tabIndex={-1}>
          Topic completed ✓
        </h2>
        <p>Nice exploring! You can come back and learn this again any time.</p>
        {storageUnavailable && (
          <p role="status">
            Your completion is saved, but this tab may not have cleared its quiz
            draft.
          </p>
        )}
        <Link href={backHref} className="dashboard-primary">
          <ArrowLeft size={18} aria-hidden="true" />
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
                    onChange={() => {
                      saveDraft(index, option, "answering");
                      setChoice(option);
                    }}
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
                onClick={() => {
                  saveDraft(index, choice, "checked");
                  setPhase("checked");
                }}
              >
                Check answer
              </button>
              <button
                type="button"
                className="learn-secondary"
                onClick={() => {
                  saveDraft(index, choice, "hint");
                  setPhase("hint");
                }}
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
            {pending ? (
              "Saving…"
            ) : index === questions.length - 1 ? (
              "Finish topic"
            ) : (
              <>
                Next
                <ArrowRight size={18} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}
      {storageUnavailable && (
        <p role="status">
          Your quiz place can’t be kept in this tab. Keep this page open to
          finish.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
