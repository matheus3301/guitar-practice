import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import demoCourse from '../../course-content/demo-course.json';
import { normalizeCourse } from '../course-engine/normalize/normalizeCourse';
import { validateCourse } from '../course-engine/validate/validateCourse';
import type { CourseBlock } from '../types/course';
import { BlockRendererView } from './BlockRenderer';
const validation = validateCourse(demoCourse); if (!validation.valid) throw new Error(JSON.stringify(validation.issues));
const course = normalizeCourse(validation.course); const emit = vi.fn();
const context = { course, lessonId: 'lesson-test', completedBlockIds: new Set<string>(), emit };
describe('block registry', () => {
  it.each(['heading','text','callout','divider','table','comparison','fretboard','chord-diagram','tablature','audio','backing-track','metronome','timer','practice','quiz','self-assessment','checklist'])('renders %s from real course data', type => {
    const block = Object.values(course.blocksById).find(item => item.type === type); expect(block).toBeDefined();
    const { container } = render(<BlockRendererView block={block!} context={context}/>); expect(container.querySelector(`[data-block-type="${type}"]`)).toBeInTheDocument();
  });
  it('sanitizes markdown HTML', () => {
    const block = { id:'unsafe', type:'text', content:{ format:'markdown', body:'Hello <script>alert(1)</script> **safe**' } } as CourseBlock;
    const { container } = render(<BlockRendererView block={block} context={context}/>); expect(container.querySelector('script')).not.toBeInTheDocument(); expect(screen.getByText('safe')).toBeInTheDocument();
  });
  it('shows a safe editorial fallback for unknown blocks', () => {
    render(<BlockRendererView block={{ id:'future', type:'ear-training', content:{} }} context={context}/>); expect(screen.getByText('Bloco ainda não suportado')).toBeInTheDocument();
  });
  it('submits quiz evidence by keyboard-accessible native controls', async () => {
    const block = course.blocksById['quiz-triad-quality']; render(<BlockRendererView block={block} context={context}/>); const user = userEvent.setup(); await user.click(screen.getByLabelText('Terça')); await user.click(screen.getByRole('button', { name:'Corrigir respostas' })); expect(screen.getByRole('status')).toHaveTextContent('100%'); expect(emit).toHaveBeenCalledWith(expect.objectContaining({ type:'assessment.submitted', score:100 }));
  });
});
