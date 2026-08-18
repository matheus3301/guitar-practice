export interface Pattern {
  id: string;
  title: string;
  description: string;
  tablature: string;
  highlighted?: boolean;
}
export interface PatternComparisonProps {
  title?: string;
  patterns: Pattern[];
  onPlay?: (id: string) => void;
}

export function PatternComparison({
  title = "Duas maneiras de atravessar",
  patterns,
  onPlay,
}: PatternComparisonProps) {
  return (
    <section className="comparison">
      <header>
        <div>
          <p className="eyebrow">Compare</p>
          <h2>{title}</h2>
        </div>
        <span className="utility-pill">Clique para ouvir</span>
      </header>
      <div className="comparison__grid">
        {patterns.map((pattern, index) => (
          <button
            key={pattern.id}
            className={`pattern-card ${pattern.highlighted ? "pattern-card--highlighted" : ""}`}
            onClick={() => onPlay?.(pattern.id)}
          >
            <span>{String.fromCharCode(65 + index)}</span>
            <i>▶</i>
            <strong>{pattern.title}</strong>
            <small>{pattern.description}</small>
            <code>{pattern.tablature}</code>
          </button>
        ))}
      </div>
    </section>
  );
}
