import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type {
  CoursePackage,
  CourseSummary,
  NormalizedCourse,
} from "../../types/course";
import type {
  CourseProgress,
  LearningEvent,
  ProgressExport,
} from "../../types/progress";
import { normalizeCourse } from "../../course-engine/normalize/normalizeCourse";
import { validateCourse } from "../../course-engine/validate/validateCourse";
import {
  createCourseProgress,
  migrateProgress,
  reduceProgress,
} from "../domain/progress";

export interface CourseRepository {
  list(): Promise<CourseSummary[]>;
  get(courseId: string): Promise<NormalizedCourse | null>;
  install(pkg: CoursePackage): Promise<void>;
}
export interface ProgressRepository {
  get(courseId: string): Promise<CourseProgress | null>;
  append(courseId: string, event: LearningEvent): Promise<void>;
  export(courseId: string): Promise<ProgressExport>;
  import(data: ProgressExport): Promise<void>;
}
interface FormaDB extends DBSchema {
  courses: { key: string; value: CoursePackage };
  progress: { key: string; value: CourseProgress };
}
let database: Promise<IDBPDatabase<FormaDB>> | undefined;
function db() {
  return (database ??= openDB<FormaDB>("forma-local", 1, {
    upgrade(store) {
      if (!store.objectStoreNames.contains("courses"))
        store.createObjectStore("courses");
      if (!store.objectStoreNames.contains("progress"))
        store.createObjectStore("progress");
    },
  }));
}

export class IndexedDbCourseRepository implements CourseRepository {
  async list() {
    return (await (await db()).getAll("courses")).map((pkg) => ({
      id: pkg.course.id,
      title: pkg.course.title,
      version: pkg.course.version,
      moduleCount: pkg.modules.length,
      lessonCount: pkg.modules.flatMap((module) =>
        module.units.flatMap((unit) => unit.lessons),
      ).length,
    }));
  }
  async get(courseId: string) {
    const raw = await (await db()).get("courses", courseId);
    return raw ? normalizeCourse(raw) : null;
  }
  async install(pkg: CoursePackage) {
    const validation = validateCourse(pkg);
    if (!validation.valid)
      throw new Error("O curso não foi instalado porque contém erros.");
    await (await db()).put("courses", structuredClone(pkg), pkg.course.id);
  }
}
export class IndexedDbProgressRepository implements ProgressRepository {
  constructor(private readonly courseRepository: CourseRepository) {}
  async get(courseId: string): Promise<CourseProgress | null> {
    return (await (await db()).get("progress", courseId)) ?? null;
  }
  async append(courseId: string, event: LearningEvent) {
    const course = await this.courseRepository.get(courseId);
    if (!course) throw new Error("Curso não instalado.");
    let current =
      (await this.get(courseId)) ??
      createCourseProgress(courseId, course.raw.course.version);
    if (current.courseVersionStarted !== course.raw.course.version) {
      const migration = course.raw.migrations?.find(
        (item) =>
          item.fromCourseVersion === current.courseVersionStarted &&
          item.toCourseVersion === course.raw.course.version,
      );
      if (!migration)
        throw new Error(
          "O curso mudou de versão e exige uma migração explícita antes de gravar progresso.",
        );
      current = migrateProgress(
        current,
        migration.toCourseVersion,
        migration.idMappings,
        migration.removedIds,
      );
    }
    await (
      await db()
    ).put("progress", reduceProgress(current, event), courseId);
  }
  async export(courseId: string) {
    const progress = await this.get(courseId);
    if (!progress) throw new Error("Ainda não existe progresso para exportar.");
    return { exportedAt: new Date().toISOString(), progress };
  }
  async import(data: ProgressExport) {
    if (!data?.progress?.courseId || data.progress.schemaVersion !== "1.0.0")
      throw new Error("Arquivo de progresso incompatível.");
    const existing = await this.get(data.progress.courseId);
    if (
      existing &&
      !window.confirm(
        "Já existe progresso local. Substituir pelo arquivo importado?",
      )
    )
      throw new Error("Importação cancelada; nada foi alterado.");
    await (
      await db()
    ).put("progress", structuredClone(data.progress), data.progress.courseId);
  }
}
