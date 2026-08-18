import { describe, expect, it, vi } from 'vitest';
import demoCourse from '../../../course-content/demo-course.json';
import { validateCourse } from '../../course-engine/validate/validateCourse';
import { IndexedDbCourseRepository, IndexedDbProgressRepository } from './repositories';

describe('IndexedDB repositories', () => {
  it('preserves the raw course and exports/imports event-derived progress', async () => {
    const validation = validateCourse(demoCourse); if (!validation.valid) throw new Error('fixture inválida');
    const raw = structuredClone(validation.course); raw.course.id = 'repository-test-course'; raw.course.slug = 'repository-test-course';
    const courseRepository = new IndexedDbCourseRepository(); const progressRepository = new IndexedDbProgressRepository(courseRepository);
    await courseRepository.install(raw);
    const normalized = await courseRepository.get(raw.course.id);
    expect(normalized?.raw.course.title).toBe(raw.course.title);
    await progressRepository.append(raw.course.id, { type:'lesson.completed', lessonId:'lesson-natural-notes', at:'2026-01-02T00:00:00.000Z' });
    const exported = await progressRepository.export(raw.course.id);
    expect(exported.progress.lessons['lesson-natural-notes'].status).toBe('completed');
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await progressRepository.import(exported);
    expect((await progressRepository.get(raw.course.id))?.events).toHaveLength(1);
  });
});
