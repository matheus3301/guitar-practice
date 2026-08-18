import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Link, useParams } from "react-router";
import { AppThemeToggle } from "../providers/ThemeProvider";
import { LessonHero } from "../../components/lesson/LessonHero";
import { BlockRendererView } from "../../blocks/BlockRenderer";
import {
  loadCourseFromFile,
  loadCourseFromUrl,
} from "../../course-engine/load/loadCourse";
import { selectAdjacentLessons } from "../../course-engine/selectors/courseSelectors";
import { getReviewQueue } from "../../progress/review/review";
import type { CourseBlock, Lesson, NormalizedCourse } from "../../types/course";
import type { ProgressExport } from "../../types/progress";
import {
  downloadJson,
  parseProgressFile,
  useCourse,
} from "../providers/CourseProvider";

function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </header>
  );
}
function EmptyCourse() {
  return (
    <section className="center-state">
      <h1>Nenhum curso instalado</h1>
      <p>Importe um pacote JSON válido para começar.</p>
      <Link className="button button--fiesta" to="/import">
        Importar curso
      </Link>
    </section>
  );
}
function CourseMismatch() {
  return (
    <section className="center-state">
      <h1>Conteúdo não encontrado</h1>
      <p>O link não pertence ao curso instalado ou o ID foi removido.</p>
      <Link to="/courses">Voltar ao mapa</Link>
    </section>
  );
}
function courseMatches(course: NormalizedCourse | null, courseId?: string) {
  return course && (!courseId || course.raw.course.id === courseId)
    ? course
    : null;
}

export function HomePage() {
  const { course, progress } = useCourse();
  if (!course) return <EmptyCourse />;
  const lesson =
    course.orderedLessonIds.find(
      (id) => progress?.lessons[id]?.status !== "completed",
    ) ?? course.orderedLessonIds[0];
  const completed = Object.values(progress?.lessons ?? {}).filter(
    (item) => item.status === "completed",
  ).length;
  return (
    <div className="page">
      <PageHeader
        eyebrow="Seu próximo passo"
        title="Estude com intenção."
        description="Uma rota clara entre teoria, ouvido, braço e aplicação musical."
        action={<AppThemeToggle />}
      />
      <section className="continue-card">
        <div>
          <span className="utility-label">Continuar</span>
          <h2>{course.lessonsById[lesson]?.title}</h2>
          <p>{course.lessonsById[lesson]?.objectives[0]}</p>
          <Link
            className="button button--fiesta"
            to={`/courses/${course.raw.course.id}/lessons/${lesson}`}
          >
            Abrir aula →
          </Link>
        </div>
        <strong>
          {completed}
          <small>de {course.orderedLessonIds.length} aulas</small>
        </strong>
      </section>
      <section className="dashboard-grid">
        <article>
          <span className="eyebrow">Curso</span>
          <h3>{course.raw.course.title}</h3>
          <p>{course.raw.course.description}</p>
          <Link to={`/courses/${course.raw.course.id}`}>
            Ver formação completa
          </Link>
        </article>
        <article>
          <span className="eyebrow">Prática</span>
          <h3>{progress?.practiceHistory.length ?? 0} sessões registradas</h3>
          <p>
            Precisão, relaxamento e musicalidade caminham junto com o andamento.
          </p>
          <Link to="/practice">Abrir diário</Link>
        </article>
        <article>
          <span className="eyebrow">Local-first</span>
          <h3>Seu progresso é seu</h3>
          <p>
            Conteúdo e histórico ficam neste navegador e podem ser exportados.
          </p>
          <Link to="/settings">Gerenciar dados</Link>
        </article>
      </section>
    </div>
  );
}
export function CoursesPage() {
  const { course, installedCourses, activate } = useCourse();
  if (!course) return <EmptyCourse />;
  return (
    <div className="page">
      <PageHeader
        eyebrow="Cursos instalados"
        title="Sua formação"
        action={
          <Link className="button button--quiet" to="/import">
            Importar JSON
          </Link>
        }
      />
      <div className="installed-grid">
        {installedCourses.map((summary) => (
          <article className="course-cover" data-active={summary.id === course.raw.course.id || undefined} key={summary.id}>
            <span className="utility-label">{summary.id === course.raw.course.id ? "Curso ativo" : "Instalado"} · v{summary.version}</span>
            <h2>{summary.title}</h2>
            {summary.id === course.raw.course.id && <p>{course.raw.course.subtitle}</p>}
            <div><span>{summary.moduleCount} módulos</span><span>{summary.lessonCount} aulas</span></div>
            <Link className="button button--fiesta" onClick={() => void activate(summary.id)} to={`/courses/${summary.id}`}>{summary.id === course.raw.course.id ? "Abrir mapa do curso" : "Ativar e abrir"}</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
export function CoursePage() {
  const { course, progress } = useCourse();
  const { courseId } = useParams();
  const current = courseMatches(course, courseId);
  if (!current) return <CourseMismatch />;
  return (
    <div className="page">
      <PageHeader
        eyebrow="Formação completa"
        title={current.raw.course.title}
        description={current.raw.course.description}
      />
      <div className="module-list">
        {current.orderedModuleIds.map((id) => {
          const module = current.modulesById[id];
          const lessons = module.units.flatMap((unit) => unit.lessons);
          const done = lessons.filter(
            (lesson) => progress?.lessons[lesson.id]?.status === "completed",
          ).length;
          return (
            <article key={id}>
              <span>{String(module.order).padStart(2, "0")}</span>
              <div>
                <h2>{module.title}</h2>
                <p>{module.summary}</p>
                <small>
                  {done}/{lessons.length} aulas concluídas
                </small>
              </div>
              <Link
                aria-label={`Abrir ${module.title}`}
                to={`/courses/${courseId}/modules/${id}`}
              >
                →
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
export function ModulePage() {
  const { course, progress } = useCourse();
  const { courseId, moduleId } = useParams();
  const current = courseMatches(course, courseId);
  const module =
    current && moduleId ? current.modulesById[moduleId] : undefined;
  if (!current || !module) return <CourseMismatch />;
  return (
    <div className="page">
      <PageHeader
        eyebrow={`Módulo ${String(module.order).padStart(2, "0")}`}
        title={module.title}
        description={module.summary}
      />
      <section className="objectives">
        <span className="utility-label">Ao final, você consegue</span>
        <ul>
          {module.learningObjectives.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      {module.units.map((unit) => (
        <section className="unit" key={unit.id}>
          <h2>{unit.title}</h2>
          {unit.summary && <p>{unit.summary}</p>}
          <ol>
            {unit.lessons.map((lesson, index) => (
              <li key={lesson.id}>
                <span>
                  {progress?.lessons[lesson.id]?.status === "completed"
                    ? "✓"
                    : String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <strong>{lesson.title}</strong>
                  <small>
                    {lesson.estimatedMinutes} min ·{" "}
                    {lesson.difficulty ?? "Intermediário"}
                  </small>
                </div>
                <Link to={`/courses/${courseId}/lessons/${lesson.id}`}>
                  Abrir →
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function lessonHeroData(course: NormalizedCourse, lesson: Lesson) {
  const location = course.lessonLocations[lesson.id];
  const module = course.modulesById[location.moduleId];
  const lessons = module.units.flatMap((unit) => unit.lessons);
  const words = lesson.title.split(" ");
  const split = Math.max(2, Math.ceil(words.length / 2));
  return {
    moduleLabel: `Módulo ${String(module.order).padStart(2, "0")}`,
    lessonLabel: `Aula ${String(lessons.findIndex((item) => item.id === lesson.id) + 1).padStart(2, "0")} de ${String(lessons.length).padStart(2, "0")}`,
    eyebrow: `${module.title} · ${course.unitsById[location.unitId].title}`,
    title: words.slice(0, split).join(" "),
    titleAccent: words.slice(split).join(" "),
    introduction: lesson.subtitle ?? lesson.objectives.join(" "),
    outcome: lesson.objectives[0],
    duration: `${lesson.estimatedMinutes} min`,
    level: lesson.difficulty ?? "Intermediário",
  };
}
export function LessonPage() {
  const { course, progress, emit } = useCourse();
  const { courseId, lessonId } = useParams();
  const current = courseMatches(course, courseId);
  const lesson =
    current && lessonId ? current.lessonsById[lessonId] : undefined;
  const started = useRef<string | undefined>(undefined);
  const [note, setNote] = useState("");
  const [completing, setCompleting] = useState(false);
  const [durablyCompleted, setDurablyCompleted] = useState(false);
  useEffect(() => {
    if (lesson && started.current !== lesson.id) {
      started.current = lesson.id;
      void emit({
        type: "lesson.started",
        lessonId: lesson.id,
        at: new Date().toISOString(),
      });
      const saved = progress?.notes.find((item) => item.lessonId === lesson.id);
      setNote(saved?.body ?? "");
      setDurablyCompleted(progress?.lessons[lesson.id]?.status === "completed");
    }
  }, [lesson?.id]);
  if (!current || !lesson) return <CourseMismatch />;
  const completed = new Set(
    Object.entries(progress?.blocks ?? {})
      .filter(
        ([, value]) =>
          value.status === "completed" || value.status === "mastered",
      )
      .map(([id]) => id),
  );
  const required =
    lesson.completion.requiredBlockIds ??
    lesson.blocks.filter((block) => block.required).map((block) => block.id);
  const ready = required.every((id) => completed.has(id));
  const location = current.lessonLocations[lesson.id];
  const module = current.modulesById[location.moduleId];
  const adjacent = selectAdjacentLessons(current, lesson.id);
  const context = {
    course: current,
    lessonId: lesson.id,
    completedBlockIds: completed,
    emit: (event: Parameters<typeof emit>[0]) => {
      void emit(event);
    },
  };
  return (
    <div>
      <div className="lesson-bar">
        <span>
          {module.title} <b>/</b> {lesson.title}
        </span>
        <div>
          <AppThemeToggle />
          <Link className="button button--quiet" to="/practice">
            Diário
          </Link>
        </div>
      </div>
      <article className="lesson-page">
        <LessonHero lesson={lessonHeroData(current, lesson)} />
        <div className="lesson-columns">
          <div className="lesson-flow">
            {lesson.blocks.map((block) => (
              <BlockRendererView
                key={block.id}
                block={block}
                context={context}
              />
            ))}
          </div>
          <aside className="lesson-aside">
            <section className="aside-card">
              <p className="eyebrow">Nesta aula</p>
              <ul className="lesson-checks">
                {lesson.objectives.map((item) => (
                  <li key={item}>
                    • <span>{item}</span>
                  </li>
                ))}
                {required.map((id) => (
                  <li data-done={completed.has(id) || undefined} key={id}>
                    {completed.has(id) ? "✓" : "○"}{" "}
                    <span>{current.blocksById[id]?.type ?? id}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="aside-card">
              <p className="eyebrow">Seu registro</p>
              <label htmlFor="reflection">
                O que mudou no seu jeito de ouvir ou tocar?
              </label>
              <textarea
                id="reflection"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Registre uma percepção específica…"
              />
              <button
                className="button button--carbon"
                onClick={() =>
                  void emit({
                    type: "note.saved",
                    lessonId: lesson.id,
                    body: note,
                    at: new Date().toISOString(),
                  })
                }
              >
                Salvar reflexão
              </button>
            </section>
          </aside>
        </div>
        <footer className="lesson-footer">
          {adjacent.previous ? (
            <Link to={`/courses/${courseId}/lessons/${adjacent.previous.id}`}>
              ← <span>{adjacent.previous.title}</span>
            </Link>
          ) : (
            <span />
          )}
          <button
            disabled={!ready}
            className="button button--fiesta"
            title={!ready ? "Conclua os blocos obrigatórios" : undefined}
            onClick={async () => {
              setCompleting(true);
              await emit({
                type: "lesson.completed",
                lessonId: lesson.id,
                at: new Date().toISOString(),
              });
              setDurablyCompleted(true);
              setCompleting(false);
            }}
          >
            {completing
              ? "Salvando conclusão…"
              : durablyCompleted
              ? "Aula concluída ✓"
              : ready
                ? "Concluir aula →"
                : `Faltam ${required.filter((id) => !completed.has(id)).length} atividades`}
          </button>
          {adjacent.next ? (
            <Link to={`/courses/${courseId}/lessons/${adjacent.next.id}`}>
              <span>{adjacent.next.title}</span> →
            </Link>
          ) : (
            <span />
          )}
        </footer>
      </article>
    </div>
  );
}

export function PracticePage() {
  const { course, progress } = useCourse();
  if (!course) return <EmptyCourse />;
  const eligible = Object.values(course.blocksById)
    .filter((block) =>
      ["quiz", "practice", "self-assessment"].includes(block.type),
    )
    .map((block) => block.id);
  const queue = getReviewQueue(
    progress ?? {
      schemaVersion: "1.0.0",
      courseId: course.raw.course.id,
      courseVersionStarted: course.raw.course.version,
      startedAt: "",
      lastAccessedAt: "",
      lessons: {},
      blocks: {},
      bookmarks: [],
      notes: [],
      practiceHistory: [],
      events: [],
    },
    eligible,
  );
  return (
    <div className="page">
      <PageHeader
        eyebrow="Prática"
        title="Diário e revisão"
        description="Velocidade é contexto; precisão, relaxamento, audição e musicalidade são evidência."
      />
      <section className="metric-grid">
        <article>
          <strong>{progress?.practiceHistory.length ?? 0}</strong>
          <span>sessões</span>
        </article>
        <article>
          <strong>
            {Math.round(
              (progress?.practiceHistory.reduce(
                (sum, item) => sum + item.durationSeconds,
                0,
              ) ?? 0) / 60,
            )}
          </strong>
          <span>minutos</span>
        </article>
        <article>
          <strong>{queue.length}</strong>
          <span>revisões agora</span>
        </article>
      </section>
      <section className="journal">
        <h2>Próximas revisões</h2>
        {queue.length ? (
          queue.map((item) => (
            <article key={item.blockId}>
              <div>
                <strong>{course.blocksById[item.blockId]?.type}</strong>
                <small>{item.reason}</small>
              </div>
              <Link
                to={`/courses/${course.raw.course.id}/lessons/${course.lessonLocations[Object.values(course.lessonsById).find((lesson) => lesson.blocks.some((block) => block.id === item.blockId))?.id ?? ""] ? Object.values(course.lessonsById).find((lesson) => lesson.blocks.some((block) => block.id === item.blockId))?.id : ""}`}
              >
                Revisar
              </Link>
            </article>
          ))
        ) : (
          <p>
            Nenhuma revisão vencida. Continue praticando para formar o
            histórico.
          </p>
        )}
        <h2>Histórico</h2>
        {[...(progress?.practiceHistory ?? [])].reverse().map((session) => (
          <article key={session.id}>
            <div>
              <strong>
                {course.blocksById[session.exerciseId]?.type} ·{" "}
                {session.tempo?.highestClean ?? "—"} bpm limpo
              </strong>
              <small>
                {new Date(session.endedAt).toLocaleDateString("pt-BR")} ·
                precisão {session.selfAssessment.accuracy}/5 · relaxamento{" "}
                {session.selfAssessment.relaxation}/5 · musicalidade{" "}
                {session.selfAssessment.musicality}/5
              </small>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
export function LibraryPage() {
  const { course } = useCourse();
  if (!course) return <EmptyCourse />;
  const sections = [
    { title: "Escalas", values: course.raw.library?.scales ?? [] },
    { title: "Acordes", values: course.raw.library?.chords ?? [] },
    { title: "Modos", values: course.raw.library?.modes ?? [] },
  ];
  return (
    <div className="page">
      <PageHeader
        eyebrow="Biblioteca musical"
        title="Relações, não decoreba."
        description="Consulte fórmulas compartilhadas pelo curso."
      />
      <div className="library-grid">
        {sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.values.map((item) => (
              <article key={item.id}>
                <strong>{item.name}</strong>
                <code>{item.formula.join(" · ")}</code>
              </article>
            ))}
          </section>
        ))}
        <section>
          <h2>Glossário</h2>
          {course.raw.glossary?.terms.map((term) => (
            <details key={term.id}>
              <summary>{term.term}</summary>
              <p>{term.definition}</p>
            </details>
          ))}
        </section>
      </div>
    </div>
  );
}
export function SettingsPage() {
  const { course, exportProgress, importProgress } = useCourse();
  const [message, setMessage] = useState("");
  const exportData = async () => {
    try {
      downloadJson("forma-progress.json", await exportProgress());
      setMessage("Progresso exportado.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Falha na exportação.",
      );
    }
  };
  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await importProgress(parseProgressFile(await file.text()));
      setMessage("Progresso importado e conferido.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Falha na importação.",
      );
    }
  };
  return (
    <div className="page">
      <PageHeader
        eyebrow="Preferências"
        title="Este espaço é seu."
        action={<AppThemeToggle />}
      />
      <section className="settings-card">
        <h2>Dados locais</h2>
        <p>
          O arquivo do curso nunca recebe seu progresso. Exporte uma cópia
          portátil ou importe outra somente com confirmação.
        </p>
        <div className="button-row">
          {course && <button className="button button--quiet" onClick={() => downloadJson(`${course.raw.course.slug}-${course.raw.course.version}.json`, course.raw)}>Exportar pacote do curso</button>}
          <button className="button button--carbon" onClick={exportData}>
            Exportar progresso JSON
          </button>
          <label className="button button--quiet file-button">
            Importar progresso
            <input
              type="file"
              accept="application/json,.json"
              onChange={importFile}
            />
          </label>
        </div>
        {message && <p role="status">{message}</p>}
      </section>
    </div>
  );
}
export function ImportPage() {
  const { install } = useCourse();
  const [url, setUrl] = useState("");
  const [issues, setIssues] = useState<
    { path: string; message: string; severity: string; layer: string }[]
  >([]);
  const [message, setMessage] = useState("");
  const process = async (raw: unknown, label: string) => {
    const found = await install(raw);
    setIssues(found);
    const errors = found.filter((issue) => issue.severity === "error");
    setMessage(
      errors.length
        ? `${label}: ${errors.length} erro(s); nada foi instalado.`
        : `${label}: curso validado e instalado. ${found.length} alerta(s).`,
    );
  };
  const fromFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const loaded = await loadCourseFromFile(file);
      await process(loaded.raw, loaded.sourceLabel);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Falha ao ler arquivo.",
      );
    }
  };
  const fromUrl = async () => {
    try {
      const loaded = await loadCourseFromUrl(url);
      await process(loaded.raw, loaded.sourceLabel);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Falha ao carregar URL.",
      );
    }
  };
  return (
    <div className="page">
      <PageHeader
        eyebrow="Importar curso"
        title="JSON entra. Experiência sai."
        description="A validação estrutural, referencial e musical ocorre antes de qualquer gravação."
      />
      <section className="import-grid">
        <label className="drop-zone">
          Escolher pacote .json
          <input
            type="file"
            accept="application/json,.json"
            onChange={fromFile}
          />
        </label>
        <div className="url-import">
          <label htmlFor="course-url">URL explícita do pacote</label>
          <input
            id="course-url"
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://…/course.json"
          />
          <button className="button button--carbon" onClick={fromUrl}>
            Validar URL
          </button>
        </div>
      </section>
      {message && (
        <p className="import-status" role="status">
          {message}
        </p>
      )}
      {issues.length > 0 && (
        <ol className="issue-list">
          {issues.map((issue, index) => (
            <li key={`${issue.path}-${index}`} data-severity={issue.severity}>
              <code>{issue.path}</code>
              <span>
                {issue.layer} · {issue.message}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
export function NotFoundPage() {
  return (
    <section className="center-state">
      <span className="eyebrow">404</span>
      <h1>Esta rota não existe.</h1>
      <p>O curso continua intacto; apenas o endereço não encontrou conteúdo.</p>
      <Link to="/">Voltar ao início</Link>
    </section>
  );
}
