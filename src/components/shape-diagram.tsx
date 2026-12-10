import type { DiagramShape } from "@/lib/practice-questions";

export function describeShape(shape: DiagramShape) {
  return `${shape.filled ? "filled" : "outline"} ${shape.shape}`;
}

function Shape({ shape, x = 0 }: { shape: DiagramShape; x?: number }) {
  const props = {
    fill: shape.filled ? "#09268d" : "none",
    stroke: "#09268d",
    strokeWidth: 3,
    strokeLinejoin: "round" as const,
  };

  return (
    <g transform={`translate(${x} 0)`}>
      {shape.shape === "square" ? (
        <rect x="9" y="9" width="42" height="42" {...props} />
      ) : shape.shape === "circle" ? (
        <circle cx="30" cy="30" r="21" {...props} />
      ) : shape.shape === "triangle" ? (
        <polygon points="30,7 53,51 7,51" {...props} />
      ) : null}
    </g>
  );
}

export function ShapeSequence({ shapes }: { shapes: DiagramShape[] }) {
  return (
    <div className="shape-analogy">
      <svg
        viewBox={`0 0 ${shapes.length * 65 + 50} 70`}
        role="img"
        aria-label={`From left to right: ${shapes.map(describeShape).join(", ")}, then a missing figure.`}
      >
        {shapes.map((shape, index) => (
          <Shape key={index} shape={shape} x={index * 65} />
        ))}
        <text x={shapes.length * 65 + 10} y="43">
          ?
        </text>
      </svg>
    </div>
  );
}

export function ChoiceShape({ shape }: { shape: DiagramShape }) {
  return (
    <svg viewBox="0 0 60 60" className="choice-shape" aria-hidden="true">
      <Shape shape={shape} />
    </svg>
  );
}

export function ShapeAnalogy({
  first,
  second,
  third,
}: {
  first: DiagramShape;
  second: DiagramShape;
  third: DiagramShape;
}) {
  return (
    <div className="shape-analogy">
      <svg
        viewBox="0 0 310 70"
        role="img"
        aria-label={`${describeShape(first)} changes to ${describeShape(second)}; ${describeShape(third)} changes to a missing shape.`}
      >
        <Shape shape={first} x={0} />
        <text x="65" y="39">
          →
        </text>
        <Shape shape={second} x={90} />
        <text x="156" y="39">
          :
        </text>
        <Shape shape={third} x={175} />
        <text x="240" y="39">
          →
        </text>
        <text x="270" y="43">
          ?
        </text>
      </svg>
    </div>
  );
}
