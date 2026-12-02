"use client";

import { useState } from "react";

const choices = [
  { label: "Circle", shape: "○" },
  { label: "Triangle", shape: "△" },
  { label: "Square", shape: "□" },
  { label: "Diamond", shape: "◇" },
] as const;

export function PatternDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  return (
    <section className="puzzle" aria-labelledby="puzzle-heading">
      <div className="puzzle-title">Shape reasoning</div>
      <h2 id="puzzle-heading">Which option completes the pattern?</h2>
      <p className="sample-label">A sample question</p>
      <div className="puzzle-content">
        <div
          className="pattern"
          role="img"
          aria-label="A grid with three rows: triangle, circle, square; circle, square, triangle; square, triangle, question mark."
        >
          {["△", "○", "□", "○", "□", "△", "□", "△", "?"].map((shape, index) => (
            <span
              className={index === 8 ? "missing" : ""}
              key={index}
              aria-hidden="true"
            >
              {shape}
            </span>
          ))}
        </div>
        <fieldset>
          <legend>Choose the missing shape</legend>
          <div className="choices">
            {choices.map((choice, index) => (
              <label className="choice" key={choice.label}>
                <input
                  type="radio"
                  name="shape"
                  value={choice.label}
                  checked={selected === choice.label}
                  onChange={() => {
                    setSelected(choice.label);
                    setChecked(false);
                  }}
                />
                <span className="choice-letter" aria-hidden="true">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="choice-shape" aria-hidden="true">
                  {choice.shape}
                </span>
                <span className="sr-only">{choice.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <button
        className="check-button"
        disabled={!selected}
        onClick={() => setChecked(true)}
      >
        Check answer
      </button>
      <div className="feedback" role="status" aria-live="polite">
        {checked &&
          (selected === "Circle"
            ? "That’s right! Each row has one triangle, one circle and one square."
            : "Not quite. Each row has one triangle, one circle and one square. Try again!")}
      </div>
    </section>
  );
}
