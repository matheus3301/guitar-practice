import { describe, expect, it } from 'vitest';
import demoCourse from '../../../course-content/demo-course.json';
import { validateCourse } from '../validate/validateCourse';
import { normalizeCourse } from './normalizeCourse';
describe('normalizeCourse', () => {
  it('indexes every entity while preserving the original package', () => {
    const validation = validateCourse(demoCourse); if (!validation.valid) throw new Error('fixture inválida');
    const normalized = normalizeCourse(validation.course);
    expect(normalized.raw).toBe(validation.course);
    expect(normalized.orderedModuleIds).toHaveLength(10);
    expect(normalized.orderedLessonIds).toHaveLength(20);
    expect(normalized.lessonsById['lesson-diagonal-navigation'].blocks).toHaveLength(4);
    expect(normalized.assetsById['asset-dorian-vamp']).toBeDefined();
  });
});
