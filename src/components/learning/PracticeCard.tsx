import { useState } from 'react';
import type { PracticeStep } from '../../types/course';

export interface PracticeCardProps { title?: string; duration?: number; initialTempo?: number; steps: PracticeStep[]; }

export function PracticeCard({ title = 'Três notas, uma direção', duration = 8, initialTempo = 64, steps }: PracticeCardProps) {
  const [tempo, setTempo] = useState(initialTempo);
  const [completed, setCompleted] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const toggle = (id: string) => setCompleted(items => items.includes(id) ? items.filter(item => item !== id) : [...items, id]);
  return <section className="practice-card" id="practice"><header><div><span className="utility-label">Prática guiada · {String(duration).padStart(2,'0')} minutos</span><h2>{title}</h2></div><div className="tempo"><button onClick={() => setTempo(value => Math.max(40, value - 2))}>−</button><span><strong>{tempo}</strong><small>bpm</small></span><button onClick={() => setTempo(value => Math.min(180, value + 2))}>+</button></div></header><ol>{steps.map((step, index) => <li key={step.id}><button className={completed.includes(step.id) ? 'check check--done' : 'check'} onClick={() => toggle(step.id)} aria-label={`Marcar ${step.title}`}>{completed.includes(step.id) ? '✓' : ''}</button><div><strong>{step.title}</strong><p>{step.description}</p></div><span>{String(index + 1).padStart(2,'0')}</span></li>)}</ol><footer><button className="button button--light" onClick={() => setRunning(value => !value)}>{running ? 'Ⅱ Pausar prática' : '▶ Iniciar prática'}</button><span className="utility-label">{completed.length} de {steps.length} passos</span></footer></section>;
}
