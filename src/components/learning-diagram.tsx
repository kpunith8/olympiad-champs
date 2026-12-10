export function LearningDiagram({ id }: { id: string }) {
  if (/^c[123]-science-plants$/.test(id))
    return (
      <figure className="learn-diagram">
        <svg
          viewBox="0 0 480 220"
          role="img"
          aria-labelledby="plant-title plant-description"
        >
          <title id="plant-title">Parts of a plant</title>
          <desc id="plant-description">
            A flower grows above a stem, leaves grow from the stem, and roots
            spread below the soil.
          </desc>
          <path d="M0 158H480" stroke="#785b45" strokeWidth="3" />
          <path
            d="M240 158V68M240 157c-6 23-26 30-44 38m44-38c6 23 26 30 44 38"
            fill="none"
            stroke="#267342"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M239 124c-38 0-54-15-54-32 33 0 48 13 54 32Zm2-16c38 0 54-15 54-32-33 0-48 13-54 32Z"
            fill="#7ebd7b"
            stroke="#267342"
            strokeWidth="3"
          />
          <circle
            cx="240"
            cy="55"
            r="25"
            fill="#ffd72e"
            stroke="#09268d"
            strokeWidth="3"
          />
          <text x="295" y="48">
            Flower
          </text>
          <text x="306" y="100">
            Leaf
          </text>
          <text x="260" y="141">
            Stem
          </text>
          <text x="293" y="192">
            Roots
          </text>
        </svg>
        <figcaption>Look at the different parts of a plant.</figcaption>
        <details>
          <summary>Which part takes in water?</summary>
          <p>Roots take in water from the soil.</p>
        </details>
      </figure>
    );
  if (/^c[123]-maths-shapes$/.test(id))
    return (
      <figure className="learn-diagram">
        <svg
          viewBox="0 0 480 180"
          role="img"
          aria-labelledby="shape-title shape-description"
        >
          <title id="shape-title">Three flat shapes</title>
          <desc id="shape-description">
            A circle has a curved edge, a triangle has three sides, and a square
            has four equal sides.
          </desc>
          <circle
            cx="85"
            cy="75"
            r="42"
            fill="#ffd72e"
            stroke="#09268d"
            strokeWidth="3"
          />
          <path
            d="M195 116 238 32 281 116Z"
            fill="#ffb5c8"
            stroke="#09268d"
            strokeWidth="3"
          />
          <rect
            x="345"
            y="33"
            width="84"
            height="84"
            fill="#bfe5c1"
            stroke="#09268d"
            strokeWidth="3"
          />
          <text x="58" y="155">
            Circle
          </text>
          <text x="205" y="155">
            Triangle
          </text>
          <text x="358" y="155">
            Square
          </text>
        </svg>
        <figcaption>
          Follow the edges with your finger. How many straight sides can you
          count?
        </figcaption>
        <details>
          <summary>Which shape has three straight sides?</summary>
          <p>The triangle has three sides.</p>
        </details>
      </figure>
    );

  return null;
}
