import type { CourseProgress, LearningEvent } from '../../types/progress';
export function createCourseProgress(courseId: string, courseVersionStarted: string, at = new Date().toISOString()): CourseProgress {
  return { schemaVersion: '1.0.0', courseId, courseVersionStarted, startedAt: at, lastAccessedAt: at, lessons: {}, blocks: {}, bookmarks: [], notes: [], practiceHistory: [], events: [] };
}
export function reduceProgress(current: CourseProgress, event: LearningEvent): CourseProgress {
  const state: CourseProgress = structuredClone(current);
  const at = event.type === 'practice.logged' ? event.session.endedAt : event.at;
  state.lastAccessedAt = at;
  state.events.push(event);
  if (event.type === 'lesson.started') state.lessons[event.lessonId] = { ...(state.lessons[event.lessonId] ?? { progressPercent: 0 }), status: 'in-progress', startedAt: state.lessons[event.lessonId]?.startedAt ?? event.at };
  if (event.type === 'lesson.completed') state.lessons[event.lessonId] = { ...(state.lessons[event.lessonId] ?? {}), status: 'completed', progressPercent: 100, completedAt: event.at };
  if (event.type === 'block.completed' || event.type === 'assessment.submitted') {
    const previous = state.blocks[event.blockId];
    state.blocks[event.blockId] = { status: 'completed', completedAt: at, attempts: (previous?.attempts ?? 0) + 1, result: event.type === 'assessment.submitted' ? { score: event.score } : event.result };
    if (event.lessonId) state.lessons[event.lessonId] = { ...(state.lessons[event.lessonId] ?? { progressPercent: 0 }), status: 'in-progress', lastBlockId: event.blockId };
  }
  if (event.type === 'practice.logged') {
    state.practiceHistory.push(event.session);
    const previous = state.blocks[event.exerciseId];
    state.blocks[event.exerciseId] = { status: 'completed', completedAt: at, attempts: (previous?.attempts ?? 0) + 1, result: { sessionId: event.session.id, selfAssessment: event.session.selfAssessment, tempo: event.session.tempo } };
  }
  if (event.type === 'note.saved') {
    state.notes = [...state.notes.filter(note => note.lessonId !== event.lessonId), { lessonId: event.lessonId, body: event.body, at: event.at }];
  }
  return state;
}
export function migrateProgress(progress: CourseProgress, toVersion: string, idMappings: Record<string, string>, removedIds: string[]): CourseProgress {
  const next = structuredClone(progress);
  const removed = new Set(removedIds);
  next.lessons = Object.fromEntries(Object.entries(next.lessons).filter(([id]) => !removed.has(id)).map(([id, value]) => [idMappings[id] ?? id, value]));
  next.blocks = Object.fromEntries(Object.entries(next.blocks).filter(([id]) => !removed.has(id)).map(([id, value]) => [idMappings[id] ?? id, value]));
  next.events = next.events.map(event => {
    if ('lessonId' in event && event.lessonId) return { ...event, lessonId: idMappings[event.lessonId] ?? event.lessonId };
    if ('blockId' in event) return { ...event, blockId: idMappings[event.blockId] ?? event.blockId };
    return event;
  });
  next.courseVersionStarted = toVersion;
  return next;
}
