import { describe, expect, it } from 'vitest';
import { createCourseProgress, migrateProgress, reduceProgress } from './progress';
describe('progress domain', () => {
  it('derives completion and practice evidence without mutating the previous state', () => {
    const initial = createCourseProgress('course', '1.0.0', '2026-01-01T00:00:00.000Z');
    const completed = reduceProgress(initial, { type: 'block.completed', blockId: 'practice', lessonId: 'lesson', at: '2026-01-02T00:00:00.000Z', result: { accuracy: 4 } });
    expect(initial.blocks).toEqual({});
    expect(completed.blocks.practice.status).toBe('completed');
    expect(completed.lessons.lesson.status).toBe('in-progress');
    expect(completed.lessons.lesson.status).not.toBe('mastered');
  });
  it('migrates stable IDs explicitly and retains history', () => {
    const progress = reduceProgress(createCourseProgress('course', '0.1.0'), { type: 'lesson.completed', lessonId: 'old-lesson', at: '2026-01-02T00:00:00.000Z' });
    const migrated = migrateProgress(progress, '1.0.0', { 'old-lesson': 'new-lesson' }, []);
    expect(migrated.lessons['new-lesson'].status).toBe('completed');
    expect(migrated.events).toHaveLength(1);
    expect(migrated.courseVersionStarted).toBe('1.0.0');
  });
});
