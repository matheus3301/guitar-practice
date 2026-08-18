import type { FretboardNote, LessonData, ModuleProgress, PracticeStep } from '../types/course';

export const modules: ModuleProgress[] = [
  { id: 'fretboard', order: 1, title: 'Conhecer o braço', status: 'done' },
  { id: 'triads', order: 2, title: 'Tríades', status: 'done' },
  { id: 'caged', order: 3, title: 'CAGED', progress: '2/5', status: 'available' },
  { id: 'pentatonics', order: 4, title: 'Pentatônicas', progress: '3/8', status: 'current' },
  { id: 'major-scale', order: 5, title: 'Escala maior', status: 'locked' },
  { id: 'arpeggios', order: 6, title: 'Arpejos', status: 'locked' },
  { id: 'modes', order: 7, title: 'Modos', status: 'locked' }
];

export const lesson: LessonData = {
  moduleLabel: 'Módulo 04', lessonLabel: 'Aula 03 de 08', eyebrow: 'Pentatônica · navegação diagonal',
  title: 'Saia do shape', titleAccent: 'sem se perder.',
  introduction: 'Hoje você vai transformar cinco shapes isolados em uma única rota melódica pelo braço — ouvindo os graus, não perseguindo casas.',
  outcome: 'Você conecta três regiões de A menor pentatônica sem interromper a frase.', duration: '24 min', level: 'Intermediário'
};

export const fretboardNotes: FretboardNote[] = [
  { string: 'E6', fret: 5, note: 'A', degree: '1', route: true }, { string: 'E6', fret: 8, note: 'C', degree: 'b3', route: true },
  { string: 'E6', fret: 10, note: 'D', degree: '4', route: true }, { string: 'A', fret: 7, note: 'E', degree: '5', route: true },
  { string: 'A', fret: 10, note: 'G', degree: 'b7', route: true }, { string: 'A', fret: 12, note: 'A', degree: '1', route: true },
  { string: 'D', fret: 7, note: 'A', degree: '1' }, { string: 'D', fret: 10, note: 'C', degree: 'b3', route: true },
  { string: 'D', fret: 12, note: 'D', degree: '4', route: true }, { string: 'G', fret: 9, note: 'E', degree: '5' },
  { string: 'G', fret: 12, note: 'G', degree: 'b7', route: true }, { string: 'G', fret: 14, note: 'A', degree: '1', route: true },
  { string: 'B', fret: 10, note: 'A', degree: '1' }, { string: 'B', fret: 13, note: 'C', degree: 'b3' },
  { string: 'B', fret: 15, note: 'D', degree: '4', route: true }, { string: 'e1', fret: 12, note: 'E', degree: '5' },
  { string: 'e1', fret: 15, note: 'G', degree: 'b7' }, { string: 'e1', fret: 17, note: 'A', degree: '1', route: true }
];

export const practiceSteps: PracticeStep[] = [
  { id: 'locate', title: 'Localize', description: 'Encontre A, C e D em três regiões. Não toque ainda.' },
  { id: 'connect', title: 'Conecte', description: 'Toque grupos de três, sempre terminando em outra região.' },
  { id: 'music', title: 'Faça música', description: 'Use a rota em uma frase com silêncio antes da resolução.' }
];
