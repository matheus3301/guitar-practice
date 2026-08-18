import type { CourseProgress } from '../../types/progress';
export interface ReviewItem { blockId: string; dueAt: string; attempts: number; reason: string }
export function getReviewQueue(progress: CourseProgress, eligibleBlockIds: string[], intervalsDays = [1, 3, 7, 14, 30], now = new Date()): ReviewItem[] {
  return eligibleBlockIds.flatMap(blockId => {
    const block = progress.blocks[blockId];
    if (!block?.completedAt) return [];
    const interval = intervalsDays[Math.min(Math.max(block.attempts - 1, 0), intervalsDays.length - 1)] ?? 1;
    const due = new Date(block.completedAt); due.setDate(due.getDate() + interval);
    return due <= now ? [{ blockId, dueAt: due.toISOString(), attempts: block.attempts, reason: `Revisão após ${interval} dia${interval === 1 ? '' : 's'}` }] : [];
  }).sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}
