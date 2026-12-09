export function Confetti() {
  return (
    <div className="practice-confetti" aria-hidden="true">
      {Array.from({ length: 12 }, (_, piece) => (
        <span key={piece} />
      ))}
    </div>
  );
}
