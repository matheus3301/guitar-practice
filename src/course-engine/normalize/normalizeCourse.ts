import type { CoursePackage, NormalizedCourse } from '../../types/course';

export function normalizeCourse(raw: CoursePackage): NormalizedCourse {
  const modulesById: NormalizedCourse['modulesById'] = {};
  const unitsById: NormalizedCourse['unitsById'] = {};
  const lessonsById: NormalizedCourse['lessonsById'] = {};
  const blocksById: NormalizedCourse['blocksById'] = {};
  const lessonLocations: NormalizedCourse['lessonLocations'] = {};
  const orderedLessonIds: string[] = [];
  const orderedModuleIds = [...raw.modules].sort((a, b) => a.order - b.order).map(module => module.id);
  raw.modules.forEach(module => {
    modulesById[module.id] = module;
    module.units.forEach(unit => {
      unitsById[unit.id] = unit;
      unit.lessons.forEach((lesson, index) => {
        lessonsById[lesson.id] = lesson;
        lessonLocations[lesson.id] = { moduleId: module.id, unitId: unit.id, index };
        orderedLessonIds.push(lesson.id);
        lesson.blocks.forEach(block => { blocksById[block.id] = block; });
      });
    });
  });
  return { raw, modulesById, unitsById, lessonsById, blocksById, assetsById: Object.fromEntries(raw.assets.map(asset => [asset.id, asset])), lessonLocations, orderedModuleIds, orderedLessonIds };
}
