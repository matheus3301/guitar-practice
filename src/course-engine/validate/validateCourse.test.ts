import { describe, expect, it } from 'vitest';
import demoCourse from '../../../course-content/demo-course.json';
import { validateCourse } from './validateCourse';
import type { CoursePackage } from '../../types/course';

describe('validateCourse', () => {
  it('accepts the complete bundled course without errors', () => {
    const result = validateCourse(demoCourse);
    expect(result.valid, JSON.stringify(result.issues, null, 2)).toBe(true);
    expect(result.issues.filter(issue => issue.severity === 'error')).toHaveLength(0);
  });
  it('returns all relevant structural errors with JSON paths', () => {
    const result = validateCourse({ schemaVersion: '2', course: {}, modules: [], assets: [] });
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThan(4);
    expect(result.issues.every(issue => issue.path.startsWith('/'))).toBe(true);
  });
  it('detects duplicate IDs and missing asset references', () => {
    const broken = structuredClone(demoCourse);
    broken.modules[0].units[0].lessons[0].blocks[0].id = broken.modules[0].id;
    const audio = broken.modules[7].units[0].lessons[0].blocks.find(block => block.type === 'audio');
    if (audio?.content && typeof audio.content === 'object' && 'assetId' in audio.content) audio.content.assetId = 'missing-audio';
    const result = validateCourse(broken);
    expect(result.valid).toBe(false);
    expect(result.issues.some(issue => issue.message.includes('ID duplicado'))).toBe(true);
    expect(result.issues.some(issue => issue.message.includes('Asset missing-audio'))).toBe(true);
  });
  it('allows a future block type and returns a visible compatibility warning', () => {
    const future = structuredClone(demoCourse) as unknown as CoursePackage;
    future.modules[0].units[0].lessons[0].blocks.push({ id: 'future-ear-training', type: 'ear-training', content: { prompt: 'Ouça' } });
    const result = validateCourse(future);
    expect(result.valid).toBe(true);
    expect(result.issues).toContainEqual(expect.objectContaining({ severity: 'warning', path: expect.stringContaining('/type') }));
  });
});
