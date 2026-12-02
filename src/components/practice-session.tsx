"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PracticeQuestion } from "@/lib/practice-questions";
import {
  ChoiceShape,
  ShapeAnalogy,
  describeShape,
} from "@/components/shape-diagram";

type Response = { selected: string; checked: boolean; revealed: boolean };
const emptyResponse: Response = {
  selected: "",
  checked: false,
  revealed: false,
};

export function PracticeSession({
  selectedClass,
  subject,
  questions,
}: {
  selectedClass: string;
  subject: string;
  questions: PracticeQuestion[];
}) {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [orderedQuestions, setOrderedQuestions] = useState(questions);
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response>>({});
  const question = orderedQuestions[index];
  const startSession = () => {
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
            Sign-in and saved progress are coming soon. This preview is not
            linked to an account, and your answers won’t be saved when you
            leave.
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
        CLASS {selectedClass} · {subject.toUpperCase()}{" "}
        <span>
          Question {index + 1} of {questions.length}
        </span>
      </div>
      <div className="practice-card">
        <div className="practice-question">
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
                  name={`question-${question.id}`}
                  value={option}
                  checked={response.selected === option}
                  onChange={() => update({ selected: option, checked: false })}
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
              disabled={!response.selected}
              onClick={() => update({ checked: true, revealed: true })}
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
                : "Not quite yet — that answer is incorrect. Use the steps to help you try again."
              : ""}
          </p>
        </div>
        <aside className="practice-board" aria-label="Working-out board">
          <p className="practice-board-label">THE WORKING-OUT BOARD ✦</p>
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
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          ← Previous question
        </button>
        {index < questions.length - 1 ? (
          <button
            className="practice-primary"
            disabled={!response.revealed}
            onClick={() => setIndex(index + 1)}
          >
            Next question →
          </button>
        ) : (
          <button
            className="practice-primary"
            disabled={!response.revealed}
            onClick={() => router.push("/")}
          >
            Finish practice →
          </button>
        )}
      </div>
      <p className="practice-reminder">
        Check your answer or show the solution to continue.
        <br />
        Preview only · Progress is available while this page stays open.
      </p>
    </section>
  );
}
