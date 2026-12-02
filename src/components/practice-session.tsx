"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { saveCheck } from "@/app/practice/actions";
import type { PracticeQuestion } from "@/lib/practice-questions";
import {
  ChoiceShape,
  ShapeAnalogy,
  describeShape,
} from "@/components/shape-diagram";

type Response = { selected: string; checked: boolean; revealed: boolean };
type PendingCheck = {
  id: string;
  session: string;
  classNumber: string;
  subject: string;
  question: string;
  answer: string;
};
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const emptyResponse: Response = {
  selected: "",
  checked: false,
  revealed: false,
};

export function PracticeSession({
  selectedClass,
  subject,
  questions,
  signedIn,
  learnerId,
}: {
  selectedClass: string;
  subject: string;
  questions: PracticeQuestion[];
  signedIn: boolean;
  learnerId: string | null;
}) {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [orderedQuestions, setOrderedQuestions] = useState(questions);
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response>>({});
  const [sessionId, setSessionId] = useState("");
  const [pending, setPending] = useState<PendingCheck | null>(null);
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
        const pendingCheck = draft.pending;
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
            typeof pendingCheck.answer === "string" &&
            pendingQuestion.options.includes(pendingCheck.answer));
        if (
          draft.version === 1 &&
          order.length === questions.length &&
          unique.size === questions.length &&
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
        sessionStorage.removeItem(storageKey);
      }
    } catch {
      // Start fresh if storage is unavailable or the draft is invalid.
    }
    if (signedIn) setSessionId(crypto.randomUUID());
    const featured = questions.find(
      (item) => item.diagram?.kind === "shape-analogy",
    );
    const shuffled = questions.filter((item) => item !== featured);
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (featured)
      shuffled.splice(1 + Math.floor(Math.random() * 2), 0, featured);
    setOrderedQuestions(shuffled);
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
          Explore {questions.length} sample questions, with a helpful breakdown
          for each one. Take your time and try again whenever you like.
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
        <button className="practice-primary" onClick={startSession}>
          Start practice <span aria-hidden="true">→</span>
        </button>
      </section>
    );

  return (
    <section className="practice-workspace" aria-labelledby="question-title">
      <div className="practice-progress">
        Class {selectedClass} ·{" "}
        {subject.charAt(0).toUpperCase() + subject.slice(1)}{" "}
        <span>
          Question {index + 1} of {questions.length}
        </span>
      </div>
      <div className="practice-card">
        <div className="practice-question">
          {celebration > 0 &&
            response.checked &&
            response.selected === question.answer && (
              <div
                className="practice-confetti"
                key={celebration}
                aria-hidden="true"
              >
                {Array.from({ length: 12 }, (_, piece) => (
                  <span key={piece} />
                ))}
              </div>
            )}
          <p className="practice-topic">{question.topic}</p>
          <h1 id="question-title">{question.prompt}</h1>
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
          <p className="practice-feedback" role="status">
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
              <div className="practice-visual">
                <strong>Picture clues</strong>
                {question.diagram && (
                  <div className="solution-shape">
                    <span>Same shape, without the fill:</span>
                    <ChoiceShape
                      shape={question.diagram.choices[question.answer]}
                    />
                    <span className="sr-only">
                      {describeShape(question.diagram.choices[question.answer])}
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
          ← Previous question
        </button>
        {index < questions.length - 1 ? (
          <button
            className="practice-primary"
            disabled={!(response.checked || response.revealed) || saving}
            onClick={() => {
              setCelebration(0);
              if (!pending) setSaveStatus("");
              setIndex(index + 1);
            }}
          >
            Next question →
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
            Finish practice →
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
