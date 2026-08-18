import Ajv2020, { type ErrorObject } from "ajv/dist/2020";
import addFormats from "ajv-formats";
import schema from "../../../schemas/course.schema.json";
import type { CoursePackage } from "../../types/course";

export type ValidationLayer =
  "structural" | "referential" | "pedagogical" | "musical";
export interface ValidationIssue {
  layer: ValidationLayer;
  severity: "error" | "warning";
  path: string;
  message: string;
}
export type ValidationResult =
  | { valid: true; course: CoursePackage; issues: ValidationIssue[] }
  | { valid: false; issues: ValidationIssue[] };
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validateSchema = ajv.compile(schema);
const knownTypes = new Set([
  "heading",
  "text",
  "callout",
  "divider",
  "table",
  "comparison",
  "fretboard",
  "chord-diagram",
  "tablature",
  "audio",
  "backing-track",
  "metronome",
  "timer",
  "practice",
  "quiz",
  "self-assessment",
  "checklist",
]);

function structuralIssue(error: ErrorObject): ValidationIssue {
  const missing =
    error.keyword === "required"
      ? `/${String(error.params.missingProperty)}`
      : "";
  return {
    layer: "structural",
    severity: "error",
    path: `${error.instancePath || "/"}${missing}`,
    message: error.message ?? "valor inválido",
  };
}
export function validateCourse(raw: unknown): ValidationResult {
  const validStructure = validateSchema(raw);
  const issues: ValidationIssue[] = validStructure
    ? []
    : (validateSchema.errors ?? []).map(structuralIssue);
  if (!validStructure) return { valid: false, issues };
  const course = raw as unknown as CoursePackage;
  const ids = new Map<string, string>();
  const assets = new Set(course.assets.map((asset) => asset.id));
  const modules = new Set(course.modules.map((module) => module.id));
  const collections = new Set(
    [
      ...(course.library?.scales ?? []),
      ...(course.library?.chords ?? []),
      ...(course.library?.modes ?? []),
    ].map((item) => item.id),
  );
  const addId = (id: string, path: string) => {
    const previous = ids.get(id);
    if (previous)
      issues.push({
        layer: "referential",
        severity: "error",
        path,
        message: `ID duplicado; já usado em ${previous}.`,
      });
    else ids.set(id, path);
  };
  addId(course.course.id, "/course/id");
  course.assets.forEach((asset, index) =>
    addId(asset.id, `/assets/${index}/id`),
  );
  course.modules.forEach((module, moduleIndex) => {
    const modulePath = `/modules/${moduleIndex}`;
    addId(module.id, `${modulePath}/id`);
    module.prerequisites?.forEach((prerequisite, index) => {
      if (!modules.has(prerequisite.id))
        issues.push({
          layer: "referential",
          severity: "error",
          path: `${modulePath}/prerequisites/${index}/id`,
          message: `Módulo ${prerequisite.id} não existe.`,
        });
    });
    let hasPractice = false;
    module.units.forEach((unit, unitIndex) => {
      const unitPath = `${modulePath}/units/${unitIndex}`;
      addId(unit.id, `${unitPath}/id`);
      unit.lessons.forEach((lesson, lessonIndex) => {
        const lessonPath = `${unitPath}/lessons/${lessonIndex}`;
        addId(lesson.id, `${lessonPath}/id`);
        const lessonBlockIds = new Set(lesson.blocks.map((block) => block.id));
        lesson.completion.requiredBlockIds?.forEach((id, index) => {
          if (!lessonBlockIds.has(id))
            issues.push({
              layer: "referential",
              severity: "error",
              path: `${lessonPath}/completion/requiredBlockIds/${index}`,
              message: `Bloco ${id} não existe nesta aula.`,
            });
        });
        if (
          !lesson.blocks.some((block) =>
            ["practice", "quiz", "self-assessment", "checklist"].includes(
              block.type,
            ),
          )
        ) {
          issues.push({
            layer: "pedagogical",
            severity: "warning",
            path: `${lessonPath}/blocks`,
            message: "Aula sem bloco de prática ou avaliação.",
          });
        }
        lesson.blocks.forEach((block, blockIndex) => {
          const blockPath = `${lessonPath}/blocks/${blockIndex}`;
          addId(block.id, `${blockPath}/id`);
          if (!knownTypes.has(block.type))
            issues.push({
              layer: "structural",
              severity: "warning",
              path: `${blockPath}/type`,
              message: `Bloco desconhecido “${block.type}”; será exibido como fallback editorial.`,
            });
          if (block.type === "practice") hasPractice = true;
          if (
            (block.type === "audio" || block.type === "backing-track") &&
            block.content &&
            typeof block.content === "object"
          ) {
            const assetId = String(
              (block.content as { assetId?: string }).assetId ?? "",
            );
            if (!assets.has(assetId))
              issues.push({
                layer: "referential",
                severity: "error",
                path: `${blockPath}/content/assetId`,
                message: `Asset ${assetId} não existe.`,
              });
          }
          if (
            block.type === "fretboard" &&
            block.content &&
            typeof block.content === "object"
          ) {
            const content = block.content as {
              fretRange?: { from: number; to: number };
              collection?: { referenceId?: string; formula?: string[] };
            };
            if (
              content.fretRange &&
              content.fretRange.from >= content.fretRange.to
            )
              issues.push({
                layer: "musical",
                severity: "error",
                path: `${blockPath}/content/fretRange`,
                message: "A casa inicial deve ser menor que a final.",
              });
            if (
              content.collection?.referenceId &&
              !collections.has(content.collection.referenceId)
            )
              issues.push({
                layer: "referential",
                severity: "error",
                path: `${blockPath}/content/collection/referenceId`,
                message: `Coleção ${content.collection.referenceId} não existe.`,
              });
            if (
              !content.collection?.referenceId &&
              !content.collection?.formula?.length
            )
              issues.push({
                layer: "musical",
                severity: "error",
                path: `${blockPath}/content/collection`,
                message: "Informe uma fórmula ou referência musical.",
              });
          }
        });
      });
    });
    if (!hasPractice)
      issues.push({
        layer: "pedagogical",
        severity: "warning",
        path: `${modulePath}/units`,
        message: "Módulo sem exercício prático.",
      });
  });
  return issues.some((issue) => issue.severity === "error")
    ? { valid: false, issues }
    : { valid: true, course, issues };
}
