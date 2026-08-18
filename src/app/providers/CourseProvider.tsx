import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import bundledCourseUrl from "../../../course-content/demo-course.json?url";
import { loadBundledCourse } from "../../course-engine/load/loadCourse";
import { normalizeCourse } from "../../course-engine/normalize/normalizeCourse";
import {
  validateCourse,
  type ValidationIssue,
} from "../../course-engine/validate/validateCourse";
import {
  IndexedDbCourseRepository,
  IndexedDbProgressRepository,
} from "../../progress/storage/repositories";
import {
  createCourseProgress,
  reduceProgress,
} from "../../progress/domain/progress";
import type { CourseSummary, NormalizedCourse } from "../../types/course";
import type {
  CourseProgress,
  LearningEvent,
  ProgressExport,
} from "../../types/progress";

interface CourseContextValue {
  course: NormalizedCourse | null;
  installedCourses: CourseSummary[];
  progress: CourseProgress | null;
  loading: boolean;
  storageWarning?: string;
  install(raw: unknown): Promise<ValidationIssue[]>;
  activate(courseId: string): Promise<void>;
  emit(event: LearningEvent): Promise<void>;
  refreshProgress(): Promise<void>;
  exportProgress(): Promise<ProgressExport>;
  importProgress(data: ProgressExport): Promise<void>;
}
const CourseContext = createContext<CourseContextValue | null>(null);
const courses = new IndexedDbCourseRepository();
const progressRepository = new IndexedDbProgressRepository(courses);
export function CourseProvider({ children }: { children: ReactNode }) {
  const [course, setCourse] = useState<NormalizedCourse | null>(null);
  const [installedCourses, setInstalledCourses] = useState<CourseSummary[]>([]);
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [storageWarning, setStorageWarning] = useState<string>();
  const install = useCallback(async (raw: unknown) => {
    const validation = validateCourse(raw);
    if (!validation.valid) return validation.issues;
    await courses.install(validation.course);
    const normalized = normalizeCourse(validation.course);
    localStorage.setItem("forma-active-course", normalized.raw.course.id);
    setCourse(normalized);
    setProgress(
      (await progressRepository.get(normalized.raw.course.id)) ?? null,
    );
    setInstalledCourses(await courses.list());
    return validation.issues;
  }, []);
  const activate = useCallback(async (courseId: string) => {
    const found = await courses.get(courseId);
    if (!found) throw new Error("Curso instalado não encontrado.");
    localStorage.setItem("forma-active-course", courseId);
    setCourse(found);
    setProgress((await progressRepository.get(courseId)) ?? null);
  }, []);
  useEffect(() => {
    void (async () => {
      try {
        const installed = await courses.list();
        const bundled = await loadBundledCourse(bundledCourseUrl);
        const bundledValidation = validateCourse(bundled.raw);
        const bundledMetadata = bundledValidation.valid
          ? bundledValidation.course.course
          : null;
        const existingBundled = installed.find(
          (item) => item.id === bundledMetadata?.id,
        );
        if (
          bundledValidation.valid &&
          (!existingBundled ||
            existingBundled.version !== bundledMetadata?.version)
        )
          await courses.install(bundledValidation.course);
        const available = await courses.list();
        setInstalledCourses(available);
        const linkedCourseId =
          window.location.pathname.match(/^\/courses\/([^/]+)/)?.[1];
        const savedCourseId = localStorage.getItem("forma-active-course");
        const preferredId = [
          linkedCourseId,
          savedCourseId,
          bundledMetadata?.id,
          available[0]?.id,
        ].find((id) => id && available.some((item) => item.id === id));
        if (preferredId) await activate(preferredId);
        else if (bundledValidation.valid)
          await install(bundledValidation.course);
      } catch {
        setStorageWarning(
          "O armazenamento persistente falhou. A sessão continua em memória e ainda pode ser exportada.",
        );
        try {
          const loaded = await loadBundledCourse(bundledCourseUrl);
          const validation = validateCourse(loaded.raw);
          if (validation.valid) setCourse(normalizeCourse(validation.course));
        } catch {
          /* import page exposes failure */
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [activate, install]);
  const emit = useCallback(
    async (event: LearningEvent) => {
      if (!course) return;
      const fallback = reduceProgress(
        progress ??
          createCourseProgress(course.raw.course.id, course.raw.course.version),
        event,
      );
      setProgress(fallback);
      try {
        await progressRepository.append(course.raw.course.id, event);
        setProgress(
          (await progressRepository.get(course.raw.course.id)) ?? null,
        );
      } catch (error) {
        setStorageWarning(
          error instanceof Error
            ? error.message
            : "Falha ao persistir; sessão mantida em memória.",
        );
      }
    },
    [course, progress],
  );
  const refreshProgress = useCallback(async () => {
    if (course)
      setProgress((await progressRepository.get(course.raw.course.id)) ?? null);
  }, [course]);
  const exportProgress = useCallback(async () => {
    if (!course) throw new Error("Curso indisponível.");
    try {
      return await progressRepository.export(course.raw.course.id);
    } catch {
      if (!progress)
        throw new Error("Ainda não existe progresso para exportar.");
      return { exportedAt: new Date().toISOString(), progress };
    }
  }, [course, progress]);
  const importProgress = useCallback(
    async (data: ProgressExport) => {
      await progressRepository.import(data);
      await refreshProgress();
    },
    [refreshProgress],
  );
  const value = useMemo(
    () => ({
      course,
      installedCourses,
      progress,
      loading,
      storageWarning,
      install,
      activate,
      emit,
      refreshProgress,
      exportProgress,
      importProgress,
    }),
    [
      course,
      installedCourses,
      progress,
      loading,
      storageWarning,
      install,
      activate,
      emit,
      refreshProgress,
      exportProgress,
      importProgress,
    ],
  );
  return (
    <CourseContext.Provider value={value}>{children}</CourseContext.Provider>
  );
}
export function useCourse() {
  const context = useContext(CourseContext);
  if (!context)
    throw new Error("useCourse deve estar dentro de CourseProvider.");
  return context;
}
export function downloadJson(filename: string, data: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
export function parseProgressFile(raw: string): ProgressExport {
  return JSON.parse(raw) as ProgressExport;
}
