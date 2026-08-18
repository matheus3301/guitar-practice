import { describe, expect, it } from 'vitest';
import { createCourseProgress, reduceProgress } from '../domain/progress';
import { getReviewQueue } from './review';
it('schedules completed activities from their attempt history', () => {
  const progress = reduceProgress(createCourseProgress('course', '1.0.0'), { type: 'block.completed', blockId: 'quiz', at: '2026-01-01T00:00:00.000Z' });
  const queue = getReviewQueue(progress, ['quiz'], [1,3], new Date('2026-01-03T00:00:00.000Z'));
  expect(queue[0]).toMatchObject({ blockId: 'quiz', attempts: 1 });
});
