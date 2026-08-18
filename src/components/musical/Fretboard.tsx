import { useEffect, useMemo, useState } from 'react';
import type { FretboardNote } from '../../types/course';

export type FretboardLabelMode = 'degree' | 'note' | 'route';
export interface FretboardProps { title?: string; notes: FretboardNote[]; initialMode?: FretboardLabelMode; interactive?: boolean; }

const strings = ['e1', 'B', 'G', 'D', 'A', 'E6'];
const ranges = [[5,6], [7,8], [9,11], [12,14], [15,16], [17,18]];

export function Fretboard({ title = 'A menor pentatônica', notes, initialMode = 'degree', interactive = true }: FretboardProps) {
  const [mode, setMode] = useState<FretboardLabelMode>(initialMode);
  const [activeRoute, setActiveRoute] = useState(0);
  const route = useMemo(() => notes.filter(note => note.route), [notes]);

  useEffect(() => {
    if (activeRoute === 0) return;
    const timer = window.setTimeout(() => setActiveRoute(current => current >= route.length ? 0 : current + 1), 180);
    return () => clearTimeout(timer);
  }, [activeRoute, route.length]);

  return <section className="fretboard-card" aria-label={`Braço da guitarra: ${title}`}>
    <header><div><span className="utility-label">Mapa vivo</span><h2>{title}</h2></div><div className="segmented">{(['degree','note','route'] as const).map(value => <button key={value} aria-pressed={mode === value} onClick={() => setMode(value)}>{value === 'degree' ? 'Graus' : value === 'note' ? 'Notas' : 'Rota'}</button>)}</div></header>
    <div className="fretboard-scroll">
      <div className="fret-labels"><i></i>{ranges.map(([start]) => <span key={start}>{start}</span>)}</div>
      <div className="fretboard-grid">{strings.flatMap(string => [<div className="string-name" key={`${string}-name`}>{string.replace(/\d/, '')}</div>, ...ranges.map(([from,to], column) => {
        const note = notes.find(item => item.string === string && item.fret >= from && item.fret <= to);
        const routeIndex = note ? route.indexOf(note) + 1 : 0;
        const isRouteMode = mode === 'route';
        return <div className="fret" key={`${string}-${column}`}>{note && <button disabled={!interactive} className={`fret-note ${note.degree === '1' ? 'fret-note--root' : ''} ${isRouteMode && note.route ? 'fret-note--route' : ''} ${isRouteMode && !note.route ? 'fret-note--dim' : ''} ${activeRoute === routeIndex ? 'fret-note--pulse' : ''}`} aria-label={`${note.note}, grau ${note.degree}, casa ${note.fret}`}>{mode === 'note' ? note.note : note.degree}</button>}</div>;
      })])}</div>
    </div>
    <footer><div className="legend"><span><i className="legend__root"/>Tônica</span><span><i/>Nota da escala</span><span><i className="legend__route"/>Rota sugerida</span></div>{interactive && <button className="button button--fiesta" onClick={() => { setMode('route'); setActiveRoute(1); }}>▶ Ouvir rota</button>}</footer>
  </section>;
}
