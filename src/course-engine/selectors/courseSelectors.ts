import type { NormalizedCourse } from '../../types/course';
export const selectModules = (course: NormalizedCourse) => course.orderedModuleIds.map(id => course.modulesById[id]);
export const selectLessonsForModule = (course: NormalizedCourse, moduleId: string) => course.modulesById[moduleId]?.units.flatMap(unit => unit.lessons) ?? [];
export function selectAdjacentLessons(course: NormalizedCourse, lessonId: string) {
  const index = course.orderedLessonIds.indexOf(lessonId);
  return { previous: index > 0 ? course.lessonsById[course.orderedLessonIds[index - 1]] : undefined, next: index >= 0 && index < course.orderedLessonIds.length - 1 ? course.lessonsById[course.orderedLessonIds[index + 1]] : undefined };
}
