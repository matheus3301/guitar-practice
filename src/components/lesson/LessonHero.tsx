import type { LessonData } from '../../types/course';

export interface LessonHeroProps { lesson: LessonData; }

export function LessonHero({ lesson }: LessonHeroProps) {
  return <header className="lesson-hero">
    <div><p className="eyebrow">{lesson.eyebrow}</p><h1>{lesson.title}<br/><em>{lesson.titleAccent}</em></h1><p className="lesson-hero__intro">{lesson.introduction}</p></div>
    <aside><span className="utility-label">Ao terminar</span><p>{lesson.outcome}</p><small>{lesson.duration} · {lesson.level}</small></aside>
  </header>;
}
