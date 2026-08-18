import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import DOMPurify from "dompurify";
import { marked } from "marked";
import type {
  CourseAsset,
  CourseBlock,
  KnownCourseBlock,
  NormalizedCourse,
  PracticeBlock,
  QuizBlock,
} from "../types/course";
import type { LearningEvent, PracticeSession } from "../types/progress";
import { Fretboard } from "../components/musical/Fretboard";
import { PatternComparison } from "../components/learning/PatternComparison";

export interface BlockContext {
  course: NormalizedCourse;
  lessonId: string;
  completedBlockIds: Set<string>;
  emit(event: LearningEvent): void;
}
export type BlockRenderer<TBlock extends CourseBlock = CourseBlock> =
  ComponentType<{ block: TBlock; context: BlockContext }>;
const complete = (
  block: CourseBlock,
  context: BlockContext,
  result?: unknown,
) =>
  context.emit({
    type: "block.completed",
    blockId: block.id,
    lessonId: context.lessonId,
    at: new Date().toISOString(),
    result,
  });

function Heading({
  block,
}: {
  block: Extract<KnownCourseBlock, { type: "heading" }>;
}) {
  const Tag = `h${block.content.level}` as "h2" | "h3" | "h4";
  return <Tag className="block-heading">{block.content.text}</Tag>;
}
function Markdown({
  block,
}: {
  block: Extract<KnownCourseBlock, { type: "text" }>;
}) {
  const html = useMemo(
    () =>
      DOMPurify.sanitize(
        marked.parse(block.content.body, { async: false }) as string,
      ),
    [block.content.body],
  );
  return (
    <section
      className="prose-block"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
function Callout({
  block,
}: {
  block: Extract<KnownCourseBlock, { type: "callout" }>;
}) {
  return (
    <aside className="callout" data-variant={block.content.variant}>
      <span className="utility-label">
        {block.content.variant.replace("-", " ")}
      </span>
      <h3>{block.content.title}</h3>
      <p>{block.content.body}</p>
    </aside>
  );
}
function Divider() {
  return <hr className="block-divider" />;
}
function Table({
  block,
}: {
  block: Extract<KnownCourseBlock, { type: "table" }>;
}) {
  return (
    <div className="table-scroll">
      <table>
        {block.content.caption && <caption>{block.content.caption}</caption>}
        <thead>
          <tr>
            {block.content.columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.content.rows.map((row, index) => (
            <tr key={index}>
              {block.content.columns.map((column) => (
                <td key={column.key}>{row[column.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Comparison({
  block,
}: {
  block: Extract<KnownCourseBlock, { type: "comparison" }>;
}) {
  return (
    <PatternComparison
      title={block.content.title}
      patterns={block.content.items.map((item, index) => ({
        id: item.id ?? String(index),
        title: item.label,
        description: item.description ?? item.formula?.join(" · ") ?? "",
        tablature: item.tablature ?? item.notes?.join(" · ") ?? "",
        highlighted: item.highlighted ?? index === 1,
      }))}
    />
  );
}

const chromatic = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];
const intervals: Record<string, number> = {
  "1": 0,
  b2: 1,
  "2": 2,
  b3: 3,
  "3": 4,
  "4": 5,
  "#4": 6,
  b5: 6,
  "5": 7,
  "#5": 8,
  b6: 8,
  "6": 9,
  b7: 10,
  "7": 11,
};
function buildFretboardNotes(
  tonic: string,
  formula: string[],
  from: number,
  to: number,
  tuning = ["E", "A", "D", "G", "B", "E"],
) {
  const tonicIndex = chromatic.indexOf(tonic.replace("b", "#"));
  return tuning.flatMap((open, stringIndex) => {
    const openIndex = chromatic.indexOf(open.replace(/[0-9]/g, ""));
    return Array.from(
      { length: to - from + 1 },
      (_, offset) => from + offset,
    ).flatMap((fret) => {
      const pitch = (openIndex + fret) % 12;
      const degreeIndex = formula.findIndex(
        (degree) => (tonicIndex + intervals[degree]) % 12 === pitch,
      );
      if (degreeIndex < 0) return [];
      const stringNames = ["E6", "A", "D", "G", "B", "e1"];
      return [
        {
          string: stringNames[stringIndex],
          fret,
          note: chromatic[pitch],
          degree: formula[degreeIndex],
          route: fret === from || fret === to || degreeIndex === 0,
        },
      ];
    });
  });
}
function FretboardRenderer({
  block,
  context,
}: {
  block: Extract<KnownCourseBlock, { type: "fretboard" }>;
  context: BlockContext;
}) {
  const referenced = [
    ...(context.course.raw.library?.scales ?? []),
    ...(context.course.raw.library?.modes ?? []),
  ].find((item) => item.id === block.content.collection.referenceId);
  const formula = block.content.collection.formula ??
    referenced?.formula ?? ["1", "b3", "4", "5", "b7"];
  const notes = buildFretboardNotes(
    block.content.tonic,
    formula,
    block.content.fretRange.from,
    block.content.fretRange.to,
    block.content.tuning?.map((note) => note.replace(/[0-9]/g, "")),
  );
  return (
    <Fretboard
      title={
        block.content.title ?? `${block.content.tonic} · ${formula.join(" ")}`
      }
      notes={notes}
      initialMode={block.content.display?.labelMode ?? "degree"}
    />
  );
}
function ChordDiagram({
  block,
}: {
  block: Extract<KnownCourseBlock, { type: "chord-diagram" }>;
}) {
  return (
    <figure className="chord-card">
      <figcaption>
        <span className="eyebrow">Acorde</span>
        <h3>{block.content.name}</h3>
      </figcaption>
      <div
        className="chord-grid"
        aria-label={`Diagrama de ${block.content.name}`}
      >
        {block.content.frets.map((fret, index) => (
          <div key={index}>
            <span>{fret === "x" ? "×" : fret === 0 ? "○" : fret}</span>
            {fret !== "x" && fret !== 0 && (
              <i style={{ gridRow: Math.min(fret, 5) }} />
            )}
          </div>
        ))}
      </div>
      <p>{block.content.degrees?.filter(Boolean).join(" · ")}</p>
    </figure>
  );
}
function Tablature({
  block,
}: {
  block: Extract<KnownCourseBlock, { type: "tablature" }>;
}) {
  const structured = block.content.measures
    ?.flatMap((measure) =>
      measure.beats.flatMap((beat) =>
        beat.notes.map(
          (note) =>
            `corda ${note.string}: casa ${note.fret}${note.degree ? ` (${note.degree})` : ""}`,
        ),
      ),
    )
    .join("  |  ");
  return (
    <figure className="tab-card">
      <figcaption>
        <span className="eyebrow">Tablatura</span>
        <h3>{block.content.title ?? "Exemplo"}</h3>
      </figcaption>
      <pre>{block.content.text ?? structured ?? "Sem notas cadastradas."}</pre>
    </figure>
  );
}
function audioAsset(
  block: { content: { assetId: string } },
  context: BlockContext,
): CourseAsset | undefined {
  return context.course.assetsById[block.content.assetId];
}
function useTonePlayer() {
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  useEffect(() => () => stopRef.current?.(), []);
  return {
    playing,
    toggle(frequency = 220, loop = false) {
      if (playing) {
        stopRef.current?.();
        setPlaying(false);
        return;
      }
      const AudioContextClass = window.AudioContext;
      const audio = new AudioContextClass();
      const gain = audio.createGain();
      const oscillator = audio.createOscillator();
      oscillator.frequency.value = frequency;
      oscillator.type = "triangle";
      gain.gain.setValueAtTime(0.0001, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, audio.currentTime + 0.03);
      if (!loop) gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 3);
      else gain.gain.exponentialRampToValueAtTime(0.08, audio.currentTime + 0.03);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start();
      if (!loop) oscillator.stop(audio.currentTime + 3);
      const stop = () => {
        try {
          oscillator.stop();
        } catch {
          /* already stopped */
        }
        void audio.close();
      };
      stopRef.current = stop;
      oscillator.onended = () => {
        setPlaying(false);
        void audio.close();
      };
      setPlaying(true);
    },
  };
}
function AudioRenderer({
  block,
  context,
}: {
  block: Extract<KnownCourseBlock, { type: "audio" }>;
  context: BlockContext;
}) {
  const player = useTonePlayer();
  const asset = audioAsset(block, context);
  return (
    <section className="media-card">
      <div>
        <span className="eyebrow">Ouça</span>
        <h3>{block.content.title}</h3>
        <p>{block.content.transcript}</p>
        {!asset && <p role="alert">Asset ausente: {block.content.assetId}</p>}
      </div>
      <button
        className="round-action"
        onClick={() => player.toggle(220, block.content.loop?.enabled)}
        aria-label={player.playing ? "Parar áudio" : "Tocar áudio"}
      >
        {player.playing ? "■" : "▶"}
      </button>
    </section>
  );
}
function BackingTrack({
  block,
  context,
}: {
  block: Extract<KnownCourseBlock, { type: "backing-track" }>;
  context: BlockContext;
}) {
  const player = useTonePlayer();
  const [tempo, setTempo] = useState(block.content.tempo ?? 90);
  const asset = audioAsset(block, context);
  return (
    <section className="media-card media-card--dark">
      <div>
        <span className="eyebrow">Backing track · {block.content.key}</span>
        <h3>{block.content.title}</h3>
        <p>
          {block.content.chords
            ?.map((chord) => `${chord.symbol} (${chord.bars})`)
            .join(" → ")}
        </p>
        {!asset && <p role="alert">Asset ausente: {block.content.assetId}</p>}
      </div>
      <div className="inline-controls">
        <button onClick={() => setTempo((value) => Math.max(40, value - 2))}>
          −
        </button>
        <strong>{tempo} bpm</strong>
        <button onClick={() => setTempo((value) => Math.min(220, value + 2))}>
          +
        </button>
        <button
          className="round-action"
          onClick={() => player.toggle(tempo * 2, block.content.loop)}
          aria-label={player.playing ? "Parar backing track" : "Tocar backing track"}
        >
          {player.playing ? "■" : "▶"}
        </button>
      </div>
    </section>
  );
}
function Metronome({
  block,
}: {
  block: Extract<KnownCourseBlock, { type: "metronome" }>;
}) {
  const [bpm, setBpm] = useState(block.content.initialBpm);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(0);
  const audioContext = useRef<AudioContext | null>(null);
  const playClick = (accented: boolean) => {
    const audio = audioContext.current;
    if (!audio) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = accented ? 1100 : 760;
    gain.gain.setValueAtTime(0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.04);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.05);
  };
  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(
      () => setBeat((value) => value + 1),
      60000 / bpm,
    );
    return () => clearInterval(interval);
  }, [running, bpm]);
  useEffect(() => {
    if (running) playClick((block.content.accentPattern?.[beat % (block.content.accentPattern?.length ?? 1)] ?? (beat % 4 === 0 ? 1 : 0)) === 1);
  }, [running, beat]);
  useEffect(() => () => { void audioContext.current?.close(); }, []);
  const toggleMetronome = () => {
    if (running) { setRunning(false); void audioContext.current?.close(); audioContext.current = null; return; }
    audioContext.current = new window.AudioContext();
    setBeat(0);
    setRunning(true);
  };
  return (
    <section className="tool-card">
      <span className="eyebrow">Metrônomo</span>
      <output className={running ? "pulse" : ""}>
        {bpm}
        <small>bpm</small>
      </output>
      <div className="inline-controls">
        <button
          onClick={() =>
            setBpm((value) => Math.max(block.content.minimumBpm, value - 2))
          }
        >
          −
        </button>
        <button
          className="button button--fiesta"
          onClick={toggleMetronome}
        >
          {running
            ? `Pausar · ${(beat % (block.content.accentPattern?.length ?? 4)) + 1}`
            : "Iniciar"}
        </button>
        <button
          onClick={() =>
            setBpm((value) => Math.min(block.content.maximumBpm, value + 2))
          }
        >
          +
        </button>
      </div>
    </section>
  );
}
function Timer({
  block,
  context,
}: {
  block: Extract<KnownCourseBlock, { type: "timer" }>;
  context: BlockContext;
}) {
  const [remaining, setRemaining] = useState(block.content.durationSeconds);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running || remaining <= 0) return;
    const timeout = window.setTimeout(
      () => setRemaining((value) => value - 1),
      1000,
    );
    return () => clearTimeout(timeout);
  }, [running, remaining]);
  useEffect(() => {
    if (remaining === 0) {
      setRunning(false);
      complete(block, context, {
        durationSeconds: block.content.durationSeconds,
      });
    }
  }, [remaining]);
  return (
    <section className="tool-card">
      <span className="eyebrow">Temporizador</span>
      <h3>{block.content.title}</h3>
      <p>{block.content.instructions}</p>
      <output>
        {String(Math.floor(remaining / 60)).padStart(2, "0")}:
        {String(remaining % 60).padStart(2, "0")}
      </output>
      <button
        className="button button--fiesta"
        onClick={() => setRunning((value) => !value)}
      >
        {running ? "Pausar" : remaining ? "Iniciar" : "Concluído ✓"}
      </button>
    </section>
  );
}
function Practice({
  block,
  context,
}: {
  block: PracticeBlock;
  context: BlockContext;
}) {
  const [checked, setChecked] = useState<string[]>([]);
  const [tempo, setTempo] = useState(
    block.content.tempo?.start ??
      block.content.configuration?.tempo?.start ??
      60,
  );
  const [ratings, setRatings] = useState({
    accuracy: 3,
    relaxation: 3,
    musicality: 3,
  });
  const instructions =
    block.content.steps ??
    block.content.instructions?.map((description, index) => ({
      id: `step-${index + 1}`,
      title: `Passo ${index + 1}`,
      description,
    })) ??
    [];
  const save = () => {
    const now = new Date();
    const session: PracticeSession = {
      id: crypto.randomUUID(),
      startedAt: new Date(
        now.getTime() - (block.content.durationMinutes ?? 5) * 60000,
      ).toISOString(),
      endedAt: now.toISOString(),
      exerciseId: block.id,
      durationSeconds: (block.content.durationMinutes ?? 5) * 60,
      tempo: { started: block.content.tempo?.start ?? 60, highestClean: tempo },
      selfAssessment: ratings,
    };
    context.emit({
      type: "practice.logged",
      exerciseId: block.id,
      lessonId: context.lessonId,
      session,
    });
  };
  return (
    <section className="practice-card">
      <header>
        <div>
          <span className="utility-label">
            Prática guiada · {block.content.durationMinutes ?? 5} minutos
          </span>
          <h2>{block.content.title}</h2>
        </div>
        <div className="tempo">
          <button
            onClick={() =>
              setTempo((v) =>
                Math.max(
                  block.content.tempo?.minimum ?? 40,
                  v - (block.content.tempo?.increment ?? 2),
                ),
              )
            }
          >
            −
          </button>
          <span>
            <strong>{tempo}</strong>
            <small>bpm limpo</small>
          </span>
          <button
            onClick={() =>
              setTempo((v) =>
                Math.min(
                  block.content.tempo?.maximum ?? 220,
                  v + (block.content.tempo?.increment ?? 2),
                ),
              )
            }
          >
            +
          </button>
        </div>
      </header>
      <ol>
        {instructions.map((step, index) => (
          <li key={step.id}>
            <button
              aria-label={`${checked.includes(step.id) ? "Desmarcar" : "Marcar"} ${step.title}`}
              className={
                checked.includes(step.id) ? "check check--done" : "check"
              }
              onClick={() =>
                setChecked((items) =>
                  items.includes(step.id)
                    ? items.filter((id) => id !== step.id)
                    : [...items, step.id],
                )
              }
            >
              {checked.includes(step.id) ? "✓" : ""}
            </button>
            <div>
              <strong>{step.title}</strong>
              <p>{step.description}</p>
            </div>
            <span>{String(index + 1).padStart(2, "0")}</span>
          </li>
        ))}
      </ol>
      <ul className="criteria">
        {block.content.successCriteria.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="rating-grid">
        {Object.entries(ratings).map(([key, value]) => (
          <label key={key}>
            {key}
            <input
              aria-label={key}
              type="range"
              min="1"
              max="5"
              value={value}
              onChange={(event) =>
                setRatings((current) => ({
                  ...current,
                  [key]: Number(event.target.value),
                }))
              }
            />
          </label>
        ))}
      </div>
      <footer>
        <button
          className="button button--light"
          disabled={
            instructions.length > 0 && checked.length !== instructions.length
          }
          onClick={save}
        >
          {context.completedBlockIds.has(block.id)
            ? "Registrar outra sessão"
            : "Registrar prática"}
        </button>
        <span className="utility-label">
          {checked.length} de {instructions.length} passos
        </span>
      </footer>
    </section>
  );
}
function Quiz({ block, context }: { block: QuizBlock; context: BlockContext }) {
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [score, setScore] = useState<number>();
  const submit = () => {
    const correct = block.content.questions.filter(
      (question) =>
        [...(answers[question.id] ?? [])].sort().join("|") ===
        [...question.correctOptionIds].sort().join("|"),
    ).length;
    const result = Math.round((correct / block.content.questions.length) * 100);
    setScore(result);
    context.emit({
      type: "assessment.submitted",
      blockId: block.id,
      lessonId: context.lessonId,
      score: result,
      at: new Date().toISOString(),
    });
  };
  return (
    <section className="assessment-card">
      <span className="eyebrow">Verifique</span>
      {block.content.questions.map((question) => (
        <fieldset key={question.id}>
          <legend>{question.prompt}</legend>
          {question.options.map((option) => (
            <label key={option.id}>
              <input
                type={question.type === "single-choice" ? "radio" : "checkbox"}
                name={question.id}
                checked={(answers[question.id] ?? []).includes(option.id)}
                onChange={(event) =>
                  setAnswers((current) => ({
                    ...current,
                    [question.id]:
                      question.type === "single-choice"
                        ? [option.id]
                        : event.target.checked
                          ? [...(current[question.id] ?? []), option.id]
                          : (current[question.id] ?? []).filter(
                              (id) => id !== option.id,
                            ),
                  }))
                }
              />
              {option.label}
            </label>
          ))}
        </fieldset>
      ))}
      <button className="button button--carbon" onClick={submit}>
        Corrigir respostas
      </button>
      {score !== undefined && (
        <p
          role="status"
          className={
            score >= block.content.passingScore ? "feedback-ok" : "feedback-bad"
          }
        >
          {score}% ·{" "}
          {score >= block.content.passingScore
            ? "Objetivo atingido."
            : "Revise e tente novamente."}
        </p>
      )}
    </section>
  );
}
function SelfAssessment({
  block,
  context,
}: {
  block: Extract<KnownCourseBlock, { type: "self-assessment" }>;
  context: BlockContext;
}) {
  const [value, setValue] = useState<number>();
  return (
    <section className="assessment-card">
      <span className="eyebrow">Autoavaliação</span>
      <h3>{block.content.prompt}</h3>
      <div className="scale-options">
        {block.content.scale.map((item) => (
          <button
            aria-pressed={value === item.value}
            key={item.value}
            onClick={() => {
              setValue(item.value);
              complete(block, context, { value: item.value });
            }}
          >
            <strong>{item.value}</strong>
            {item.label}
          </button>
        ))}
      </div>
    </section>
  );
}
function Checklist({
  block,
  context,
}: {
  block: Extract<KnownCourseBlock, { type: "checklist" }>;
  context: BlockContext;
}) {
  const [checked, setChecked] = useState<string[]>([]);
  useEffect(() => {
    const required = block.content.items.filter(
      (item) => item.required !== false,
    );
    if (required.length && required.every((item) => checked.includes(item.id)))
      complete(block, context, { checked });
  }, [checked]);
  return (
    <section className="assessment-card">
      <span className="eyebrow">Checklist</span>
      <h3>{block.content.title ?? "Antes de seguir"}</h3>
      {block.content.items.map((item) => (
        <label className="check-row" key={item.id}>
          <input
            type="checkbox"
            checked={checked.includes(item.id)}
            onChange={() =>
              setChecked((items) =>
                items.includes(item.id)
                  ? items.filter((id) => id !== item.id)
                  : [...items, item.id],
              )
            }
          />
          <span>{item.label}</span>
        </label>
      ))}
    </section>
  );
}
export function UnknownBlockRenderer({ block }: { block: CourseBlock }) {
  return (
    <aside className="unknown-block" role="note">
      <strong>Bloco ainda não suportado</strong>
      <p>
        O conteúdo “{block.type}” foi preservado, mas precisa de um renderer
        compatível.
      </p>
      {import.meta.env.DEV && (
        <details>
          <summary>Diagnóstico editorial</summary>
          <pre>{JSON.stringify(block, null, 2)}</pre>
        </details>
      )}
    </aside>
  );
}

export const blockRegistry: Record<string, BlockRenderer<any>> = {
  heading: Heading,
  text: Markdown,
  callout: Callout,
  divider: Divider,
  table: Table,
  comparison: Comparison,
  fretboard: FretboardRenderer,
  "chord-diagram": ChordDiagram,
  tablature: Tablature,
  audio: AudioRenderer,
  "backing-track": BackingTrack,
  metronome: Metronome,
  timer: Timer,
  practice: Practice,
  quiz: Quiz,
  "self-assessment": SelfAssessment,
  checklist: Checklist,
};
export function BlockRendererView({
  block,
  context,
}: {
  block: CourseBlock;
  context: BlockContext;
}) {
  const Renderer = blockRegistry[block.type] ?? UnknownBlockRenderer;
  return (
    <div className="course-block" id={block.id} data-block-type={block.type}>
      <Renderer block={block} context={context} />
    </div>
  );
}
