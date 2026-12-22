"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Confetti } from "@/components/confetti";
import { saveCheck } from "@/app/practice/actions";
import type { PracticeQuestion } from "@/lib/practice-questions";
import { selectPracticeQuestions } from "@/lib/select-practice-questions";
import {
  ChoiceShape,
  ShapeAnalogy,
  ShapeSequence,
  describeShape,
} from "@/components/shape-diagram";

type Response = { selected: string; checked: boolean; revealed: boolean };
type PendingCheck = {
  id: string;
  session: string;
  classNumber: string;
  subject: string;
  question: string;
  questionVersion: number;
  answer: string;
};
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const emptyResponse: Response = {
  selected: "",
  checked: false,
  revealed: false,
};

function PracticeClock({
  hour,
  minute,
  description,
}: NonNullable<PracticeQuestion["clock"]>) {
  const hand = (angle: number, length: number) => ({
    x2: 50 + length * Math.sin((angle * Math.PI) / 180),
    y2: 50 - length * Math.cos((angle * Math.PI) / 180),
  });

  return (
    <svg
      viewBox="0 0 100 100"
      width="160"
      height="160"
      role="img"
      aria-label={description}
    >
      <circle
        cx="50"
        cy="50"
        r="46"
        fill="#fff"
        stroke="#09268d"
        strokeWidth="2"
      />
      {Array.from({ length: 12 }, (_, index) => {
        const angle = (index * Math.PI) / 6;

        return (
          <text
            key={index}
            x={50 + 36 * Math.sin(angle)}
            y={53 - 36 * Math.cos(angle)}
            textAnchor="middle"
            fontSize="9"
          >
            {index || 12}
          </text>
        );
      })}
      <line
        x1="50"
        y1="50"
        {...hand((hour % 12) * 30 + minute / 2, 22)}
        stroke="#09268d"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <line
        x1="50"
        y1="50"
        {...hand(minute * 6, 32)}
        stroke="#09268d"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="50" cy="50" r="2" fill="#09268d" />
    </svg>
  );
}

export function PracticeSession({
  selectedClass,
  subject,
  questions,
  signedIn,
  learnerId,
  topicLessons,
}: {
  selectedClass: string;
  subject: string;
  questions: PracticeQuestion[];
  signedIn: boolean;
  learnerId: string | null;
  topicLessons: Record<string, string>;
}) {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [orderedQuestions, setOrderedQuestions] = useState(questions);
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response>>({});
  const [sessionId, setSessionId] = useState("");
  const [pending, setPending] = useState<PendingCheck | null>(null);
  const [recovery, setRecovery] = useState<{
    operation: PendingCheck | null;
    message: string;
  } | null>(null);
  const [draftUnavailable, setDraftUnavailable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [finished, setFinished] = useState(false);
  const [celebration, setCelebration] = useState(0);
  const storageKey = `practice-draft:v1:${encodeURIComponent(learnerId ?? "guest")}:${selectedClass}:${subject}`;

  useEffect(() => {
    if (!started || finished) return;

    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          version: 1,
          order: orderedQuestions.map(({ id, version }) => ({ id, version })),
          index,
          responses,
          sessionId,
          pending,
        }),
      );
    } catch {
      // Practice stays usable when browser storage is unavailable.
    }
  }, [
    started,
    finished,
    storageKey,
    orderedQuestions,
    index,
    responses,
    sessionId,
    pending,
  ]);
  const question = orderedQuestions[index];

  const startSession = () => {
    try {
      const raw = sessionStorage.getItem(storageKey);

      if (raw) {
        const draft = JSON.parse(raw);
        const byId = new Map(questions.map((item) => [item.id, item]));
        const order = Array.isArray(draft.order)
          ? draft.order.map((entry: { id: string; version: number }) => {
              const item = byId.get(entry?.id);

              return item?.version === entry?.version ? item : undefined;
            })
          : [];
        const unique = new Set(
          order.map((item: PracticeQuestion | undefined) => item?.id),
        );
        const validResponses =
          draft.responses &&
          typeof draft.responses === "object" &&
          !Array.isArray(draft.responses) &&
          Object.entries(draft.responses).every(([id, value]) => {
            const item = byId.get(id);

            if (!item || !value || typeof value !== "object") return false;
            const response = value as Response;

            return (
              typeof response.selected === "string" &&
              (response.selected === "" ||
                item.options.includes(response.selected)) &&
              typeof response.checked === "boolean" &&
              typeof response.revealed === "boolean" &&
              (!response.checked || response.selected !== "")
            );
          });
        const pendingCheck = draft.pending && {
          ...draft.pending,
          questionVersion:
            draft.pending.questionVersion ??
            (Array.isArray(draft.order)
              ? draft.order.find(
                  (entry: { id: string }) =>
                    entry?.id === draft.pending.question,
                )?.version
              : undefined),
        };
        const pendingQuestion = pendingCheck && byId.get(pendingCheck.question);
        const validPending =
          pendingCheck == null ||
          (signedIn &&
            typeof pendingCheck === "object" &&
            typeof pendingCheck.id === "string" &&
            uuid.test(pendingCheck.id) &&
            pendingCheck.session === draft.sessionId &&
            pendingCheck.classNumber === selectedClass &&
            pendingCheck.subject === subject &&
            pendingQuestion &&
            pendingCheck.questionVersion === pendingQuestion.version &&
            typeof pendingCheck.answer === "string" &&
            pendingQuestion.options.includes(pendingCheck.answer));

        if (
          draft.version === 1 &&
          order.length > 0 &&
          order.length <= 35 &&
          unique.size === order.length &&
          order.every(Boolean) &&
          Number.isInteger(draft.index) &&
          draft.index >= 0 &&
          draft.index < order.length &&
          validResponses &&
          validPending &&
          (!signedIn ||
            (typeof draft.sessionId === "string" && uuid.test(draft.sessionId)))
        ) {
          setOrderedQuestions(order as PracticeQuestion[]);
          setIndex(draft.index);
          setResponses(draft.responses);
          setSessionId(draft.sessionId);

          if (pendingCheck) {
            setPending(pendingCheck);
            setSaveStatus(
              "A previous check is not confirmed saved. Retry saving it before checking another answer.",
            );
          }

          setStarted(true);

          return;
        }

        if (draft.pending != null) {
          const pendingVersion = Array.isArray(draft.order)
            ? draft.order.find(
                (entry: { id: string }) => entry?.id === pendingCheck?.question,
              )?.version
            : undefined;
          const safeToRetry =
            validPending &&
            pendingQuestion &&
            pendingVersion === pendingQuestion.version;

          setRecovery({
            operation: safeToRetry ? pendingCheck : null,
            message: safeToRetry
              ? "Your previous session changed, but an answer check still needs to be saved. Retry it before starting again."
              : "Your previous session contains an unsaved check for an unavailable question version. It has been kept in this browser tab, but cannot safely be saved automatically.",
          });

          return;
        }

        sessionStorage.removeItem(storageKey);
      }
    } catch {
      // Start fresh if storage is unavailable or the draft is invalid.
    }

    if (signedIn) setSessionId(crypto.randomUUID());
    setOrderedQuestions(selectPracticeQuestions(questions));
    setStarted(true);
  };

  const response = responses[question.id] ?? emptyResponse;
  const update = (changes: Partial<Response>) =>
    setResponses((previous) => ({
      ...previous,
      [question.id]: {
        ...(previous[question.id] ?? emptyResponse),
        ...changes,
      },
    }));

  const sendCheck = async (operation: PendingCheck) => {
    setSaving(true);
    setSaveStatus("Saving your check…");

    try {
      await saveCheck(operation);
      setPending(null);
      const savedQuestion = questions.find(
        (item) => item.id === operation.question,
      );

      setSaveStatus(
        operation.answer === savedQuestion?.answer ? "" : "Check saved.",
      );
    } catch {
      setSaveStatus(
        "Couldn’t confirm this check was saved. Retry saving it before checking another answer.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (finished) {
    const checked = Object.values(responses).filter(
      (item) => item.checked,
    ).length;
    const solutions = Object.values(responses).filter(
      (item) => item.revealed,
    ).length;

    return (
      <section className="practice-intro" aria-labelledby="complete-title">
        <h1 id="complete-title">Practice complete!</h1>
        <p>
          You reached the end of this preview. Nice work taking the time to
          explore.
        </p>
        <div className="practice-note">
          <strong>Your session</strong>
          <p>
            {checked} {checked === 1 ? "answer checked" : "answers checked"} ·{" "}
            {solutions}{" "}
            {solutions === 1 ? "solution opened" : "solutions opened"}
          </p>
          <p>
            {signedIn
              ? "Your dashboard shows the checks that were saved to your account."
              : "This preview was not saved to an account."}
          </p>
        </div>
        <button
          className="practice-primary"
          onClick={() => router.push(signedIn ? "/dashboard" : "/")}
        >
          {signedIn ? "Go to dashboard" : "Back to home"}
        </button>
      </section>
    );
  }

  if (!started)
    return (
      <section className="practice-intro" aria-labelledby="practice-title">
        <p className="practice-kicker">A little practice, a lot of progress</p>
        <h1 id="practice-title">
          Let’s try Class {selectedClass} {subject}.
        </h1>
        <p>
          Explore {Math.min(questions.length, 35)} sample questions, with a
          helpful breakdown for each one. Take your time and try again whenever
          you like.
        </p>
        <div className="practice-note">
          <strong>Practice preview</strong>
          <p>
            {signedIn
              ? "Answer checks are saved to your account when available. Showing a solution does not count as a check."
              : "Guest answers are not saved to an account."}
          </p>
          <p>
            Your place can be resumed in this browser tab, if browser storage is
            available.
          </p>
        </div>
        {recovery && (
          <div role="alert">
            <p>{recovery.message}</p>
            {recovery.operation && (
              <button
                type="button"
                className="practice-secondary"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);

                  try {
                    await saveCheck(recovery.operation!);
                    sessionStorage.removeItem(storageKey);
                    setRecovery(null);
                  } catch {
                    setRecovery(
                      (previous) =>
                        previous && {
                          ...previous,
                          message:
                            "Could not confirm the check was saved. Please retry; it remains in this browser tab.",
                        },
                    );
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                Retry saving check
              </button>
            )}
            <p>
              A preserved check stays in this browser tab and is not retried
              automatically.
            </p>
            <button
              type="button"
              className="practice-secondary"
              disabled={saving}
              onClick={() => {
                try {
                  const original = sessionStorage.getItem(storageKey);

                  if (!original) throw new Error("Draft missing");
                  sessionStorage.setItem(
                    `${storageKey}:unresolved:${crypto.randomUUID()}`,
                    original,
                  );
                  sessionStorage.removeItem(storageKey);
                  setRecovery(null);
                } catch {
                  setRecovery(
                    (previous) =>
                      previous && {
                        ...previous,
                        message:
                          "Could not preserve the previous check. Keep this tab open and retry saving it.",
                      },
                  );
                }
              }}
            >
              Keep previous check and start a new session
            </button>
          </div>
        )}
        <button
          className="practice-primary"
          onClick={startSession}
          disabled={!!recovery}
        >
          Start practice <ArrowRight size={18} aria-hidden="true" />
        </button>
      </section>
    );

  return (
    <section className="practice-workspace" aria-labelledby="question-title">
      <div className="practice-progress">
        Class {selectedClass} ·{" "}
        {subject.charAt(0).toUpperCase() + subject.slice(1)}{" "}
        <span>
          Question {index + 1} of {orderedQuestions.length}
        </span>
      </div>
      <div className="practice-card">
        <div className="practice-question">
          {celebration > 0 &&
            response.checked &&
            response.selected === question.answer && (
              <Confetti key={celebration} />
            )}
          <div className="practice-topic-row">
            <p className="practice-topic">{question.topic}</p>
            {topicLessons[question.topic] && (
              <Link
                className="practice-learn-link"
                href={`/learn/${topicLessons[question.topic]}`}
              >
                Learn this topic <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
          <h1 id="question-title">{question.prompt}</h1>
          {question.image && (
            <Image
              src={question.image.src}
              alt={question.image.alt}
              width={360}
              height={150}
              style={{ maxWidth: "100%", height: "auto" }}
            />
          )}
          {question.clock && <PracticeClock {...question.clock} />}
          {question.figureSequence && (
            <ShapeSequence shapes={question.figureSequence.shapes} />
          )}
          {question.diagram && (
            <ShapeAnalogy
              first={question.diagram.first}
              second={question.diagram.second}
              third={question.diagram.third}
            />
          )}
          <fieldset className="practice-options">
            <legend>Choose an answer</legend>
            {question.options.map((option) => (
              <label
                key={option}
                className={
                  response.selected !== option
                    ? ""
                    : response.checked
                      ? option === question.answer
                        ? "selected correct"
                        : "selected incorrect"
                      : "selected"
                }
              >
                <input
                  type="radio"
                  disabled={saving}
                  name={`question-${question.id}`}
                  value={option}
                  checked={response.selected === option}
                  onChange={() => {
                    setCelebration(0);
                    if (!pending) setSaveStatus("");
                    update({ selected: option, checked: false });
                  }}
                />
                <span>{option}</span>
                {question.diagram?.choices[option] && (
                  <>
                    <span className="sr-only">
                      {" "}
                      {describeShape(question.diagram.choices[option])}
                    </span>
                    <ChoiceShape shape={question.diagram.choices[option]} />
                  </>
                )}
                {question.figureSequence?.choices[option] && (
                  <>
                    <span className="sr-only">
                      {" "}
                      {describeShape(question.figureSequence.choices[option])}
                    </span>
                    <ChoiceShape
                      shape={question.figureSequence.choices[option]}
                    />
                  </>
                )}
                {response.checked && response.selected === option && (
                  <span aria-hidden="true">
                    {option === question.answer ? "✓" : "✕"}
                  </span>
                )}
              </label>
            ))}
          </fieldset>
          <div className="practice-actions">
            <button
              className="practice-primary"
              disabled={!response.selected || saving || !!pending}
              onClick={async () => {
                const correct = response.selected === question.answer;

                update({
                  checked: true,
                  ...(correct ? { revealed: true } : {}),
                });
                if (correct) setCelebration((previous) => previous + 1);
                if (!signedIn) return;
                const operation = {
                  id: crypto.randomUUID(),
                  session: sessionId,
                  classNumber: selectedClass,
                  subject,
                  question: question.id,
                  questionVersion: question.version,
                  answer: response.selected,
                };

                setPending(operation);

                try {
                  sessionStorage.setItem(
                    storageKey,
                    JSON.stringify({
                      version: 1,
                      order: orderedQuestions.map(({ id, version }) => ({
                        id,
                        version,
                      })),
                      index,
                      responses: {
                        ...responses,
                        [question.id]: {
                          ...response,
                          checked: true,
                          ...(correct ? { revealed: true } : {}),
                        },
                      },
                      sessionId,
                      pending: operation,
                    }),
                  );
                } catch {
                  setDraftUnavailable(true);
                }

                await sendCheck(operation);
              }}
            >
              Check answer
            </button>
            <button
              className="practice-secondary"
              onClick={() => update({ revealed: true })}
            >
              Show solution
            </button>
          </div>
          <p
            className="practice-feedback question-feedback"
            role="status"
            data-state={
              response.checked
                ? response.selected === question.answer
                  ? "correct"
                  : "try"
                : undefined
            }
          >
            {response.checked
              ? response.selected === question.answer
                ? "That’s right! Nice work."
                : "Not quite yet. Try another answer, or show the solution when you’re ready."
              : ""}
          </p>
          {signedIn && (
            <p role="status">
              {saveStatus === "Check saved." &&
              response.checked &&
              response.selected === question.answer
                ? ""
                : saveStatus}
            </p>
          )}
          {pending && draftUnavailable && (
            <p role="alert">
              Browser storage is unavailable. Keep this page open until the
              check is saved, or it may be lost.
            </p>
          )}
          {pending && !saving && (
            <button
              type="button"
              className="practice-secondary"
              onClick={() => sendCheck(pending)}
            >
              Retry saving check
            </button>
          )}
        </div>
        <aside className="practice-board" aria-label="Working-out board">
          <p className="practice-board-label">Working-out board</p>
          {response.revealed ? (
            <>
              <h2>Let’s work it out.</h2>
              {(question.diagram || question.visual.groups.length > 0) && (
                <div className="practice-visual">
                  <strong>Picture clues</strong>
                  {question.diagram && (
                    <div className="solution-shape">
                      <span>Same shape, without the fill:</span>
                      <ChoiceShape
                        shape={question.diagram.choices[question.answer]}
                      />
                      <span className="sr-only">
                        {describeShape(
                          question.diagram.choices[question.answer],
                        )}
                      </span>
                    </div>
                  )}
                  {question.visual.groups.map((group) => (
                    <div className="visual-group" key={group.label}>
                      <span>{group.label}</span>
                      <b aria-hidden="true">
                        {Array.from(
                          { length: group.count },
                          () => group.icon,
                        ).join(" ")}
                      </b>
                    </div>
                  ))}
                </div>
              )}
              <ol>
                {question.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="practice-answer">
                <span aria-hidden="true">🌟 </span>Answer: {question.answer}
              </p>
            </>
          ) : (
            <>
              <h2>Every big idea starts with a try.</h2>
              <p>
                Choose an answer and check it, or show the solution to explore
                the steps.
              </p>
              <div className="practice-scribble" aria-hidden="true">
                ✳ 1 + 2 ✳
              </div>
            </>
          )}
        </aside>
      </div>
      <div className="practice-navigation">
        <button
          className="practice-secondary"
          disabled={index === 0 || saving}
          onClick={() => {
            setCelebration(0);
            if (!pending) setSaveStatus("");
            setIndex(index - 1);
          }}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Previous
        </button>
        {index < orderedQuestions.length - 1 ? (
          <button
            className="practice-primary"
            disabled={!(response.checked || response.revealed) || saving}
            onClick={() => {
              setCelebration(0);
              if (!pending) setSaveStatus("");
              setIndex(index + 1);
            }}
          >
            Next
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        ) : (
          <button
            className="practice-primary"
            disabled={
              !(response.checked || response.revealed) || saving || !!pending
            }
            onClick={() => {
              try {
                sessionStorage.removeItem(storageKey);
              } catch {}

              setFinished(true);
            }}
          >
            Finish practice
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <p className="practice-reminder">
        Check your answer or show the solution to continue.
        <br />
        {signedIn
          ? "Checked answers are saved to your account when available. Your place is kept in this browser tab when possible."
          : "Guest preview · Your place is kept in this browser tab when possible."}
      </p>
    </section>
  );
}
