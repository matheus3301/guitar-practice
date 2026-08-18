import type { LearningStatus } from './course';
export interface PracticeSession { id: string; startedAt: string; endedAt: string; exerciseId: string; durationSeconds: number; tempo?: { started: number; highestClean: number }; keysPracticed?: string[]; selfAssessment: { accuracy: number; relaxation: number; musicality: number }; notes?: string }
export type LearningEvent =
  | { type: 'lesson.started'; lessonId: string; at: string }
  | { type: 'block.completed'; blockId: string; lessonId?: string; at: string; result?: unknown }
  | { type: 'practice.logged'; exerciseId: string; lessonId?: string; session: PracticeSession }
  | { type: 'lesson.completed'; lessonId: string; at: string }
  | { type: 'assessment.submitted'; blockId: string; lessonId?: string; score: number; at: string }
  | { type: 'note.saved'; lessonId: string; body: string; at: string };
export interface LessonProgress { status: LearningStatus; startedAt?: string; completedAt?: string; lastBlockId?: string; progressPercent: number }
export interface BlockProgress { status: 'not-attempted' | 'attempted' | 'completed' | 'mastered'; completedAt?: string; attempts: number; result?: unknown }
export interface CourseProgress { schemaVersion: '1.0.0'; courseId: string; courseVersionStarted: string; startedAt: string; lastAccessedAt: string; lessons: Record<string, LessonProgress>; blocks: Record<string, BlockProgress>; bookmarks: string[]; notes: { lessonId: string; body: string; at: string }[]; practiceHistory: PracticeSession[]; events: LearningEvent[] }
export interface ProgressExport { exportedAt: string; progress: CourseProgress }
