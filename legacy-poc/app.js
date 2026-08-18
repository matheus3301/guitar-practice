const strings = ['e', 'B', 'G', 'D', 'A', 'E'];
const frets = [5, 7, 9, 12, 15, 17];
const notes = {
  e: { 5: ['A','1'], 8: ['C','b3'], 10: ['D','4'], 12: ['E','5'], 15: ['G','b7'], 17: ['A','1'] },
  B: { 5: ['E','5'], 8: ['G','b7'], 10: ['A','1'], 13: ['C','b3'], 15: ['D','4'], 17: ['E','5'] },
  G: { 5: ['C','b3'], 7: ['D','4'], 9: ['E','5'], 12: ['G','b7'], 14: ['A','1'], 17: ['C','b3'] },
  D: { 5: ['G','b7'], 7: ['A','1'], 10: ['C','b3'], 12: ['D','4'], 14: ['E','5'], 17: ['G','b7'] },
  A: { 5: ['D','4'], 7: ['E','5'], 10: ['G','b7'], 12: ['A','1'], 15: ['C','b3'], 17: ['D','4'] },
  E: { 5: ['A','1'], 8: ['C','b3'], 10: ['D','4'], 12: ['E','5'], 15: ['G','b7'], 17: ['A','1'] }
};
const route = [['E',5],['E',8],['E',10],['A',7],['A',10],['A',12],['D',10],['D',12],['D',14],['G',12],['G',14],['G',17],['B',15],['B',17],['e',17]];
let labelMode = 'degree';
let tempo = 64;
let playing = false;

const themeToggle = document.getElementById('themeToggle');

function syncThemeControl() {
  const dark = document.documentElement.classList.contains('theme-dark');
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.setAttribute('aria-label', dark ? 'Ativar modo claro' : 'Ativar modo noturno');
  themeToggle.querySelector('span:last-child').textContent = dark ? 'Dia' : 'Noite';
}

themeToggle.addEventListener('click', () => {
  const dark = document.documentElement.classList.toggle('theme-dark');
  localStorage.setItem('forma-theme', dark ? 'dark' : 'light');
  syncThemeControl();
});

syncThemeControl();

function nearestDisplayFret(fret) {
  if (fret <= 6) return 5;
  if (fret <= 8) return 7;
  if (fret <= 10) return 9;
  if (fret <= 13) return 12;
  if (fret <= 15) return 15;
  return 17;
}

function buildFretboard() {
  const board = document.getElementById('fretboard');
  board.innerHTML = '';
  strings.forEach(string => {
    const label = document.createElement('div');
    label.className = 'fret-cell';
    label.innerHTML = `<span class="string-label">${string}</span>`;
    board.appendChild(label);
    frets.forEach(displayFret => {
      const cell = document.createElement('div');
      cell.className = 'fret-cell';
      const entry = Object.entries(notes[string]).find(([f]) => nearestDisplayFret(Number(f)) === displayFret);
      if (entry) {
        const [fret, [note, degree]] = entry;
        const dot = document.createElement('button');
        const isRoot = degree === '1';
        const isRoute = route.some(([s, f]) => s === string && f === Number(fret));
        dot.className = `note-dot${isRoot ? ' root' : ''}${labelMode === 'route' && isRoute ? ' route' : ''}${labelMode === 'route' && !isRoute ? ' dimmed' : ''}`;
        dot.dataset.string = string;
        dot.dataset.fret = fret;
        dot.dataset.note = note;
        dot.dataset.degree = degree;
        dot.textContent = labelMode === 'note' ? note : degree;
        dot.setAttribute('aria-label', `${note}, grau ${degree}, corda ${string}, casa ${fret}`);
        dot.addEventListener('click', () => flashDot(dot));
        cell.appendChild(dot);
      }
      board.appendChild(cell);
    });
  });
}

function flashDot(dot) {
  dot.classList.remove('pulse');
  requestAnimationFrame(() => dot.classList.add('pulse'));
  setTimeout(() => dot.classList.remove('pulse'), 550);
}

document.querySelectorAll('.view-chip').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.view-chip').forEach(b => b.classList.remove('active'));
    button.classList.add('active');
    labelMode = button.dataset.labelMode;
    buildFretboard();
  });
});

document.getElementById('playRoute').addEventListener('click', async () => {
  if (playing) return;
  playing = true;
  labelMode = 'route';
  document.querySelectorAll('.view-chip').forEach(b => b.classList.toggle('active', b.dataset.labelMode === 'route'));
  buildFretboard();
  for (const [string, fret] of route) {
    const dot = document.querySelector(`.note-dot[data-string="${string}"][data-fret="${fret}"]`);
    if (dot) flashDot(dot);
    await new Promise(resolve => setTimeout(resolve, 175));
  }
  playing = false;
});

document.getElementById('resetRoute').addEventListener('click', () => {
  labelMode = 'degree';
  document.querySelectorAll('.view-chip').forEach(b => b.classList.toggle('active', b.dataset.labelMode === 'degree'));
  buildFretboard();
});

document.querySelectorAll('.sound-card').forEach(card => card.addEventListener('click', () => {
  const play = card.querySelector('.sound-play');
  play.textContent = '■';
  card.style.borderColor = '#d95545';
  setTimeout(() => { play.textContent = '▶'; card.style.borderColor = ''; }, 1200);
}));

function updateTempo(next) {
  tempo = Math.max(40, Math.min(180, next));
  document.getElementById('tempoValue').textContent = tempo;
}
document.getElementById('tempoDown').addEventListener('click', () => updateTempo(tempo - 2));
document.getElementById('tempoUp').addEventListener('click', () => updateTempo(tempo + 2));

function updatePracticeStatus() {
  const count = document.querySelectorAll('.step-check.checked').length;
  document.getElementById('practiceStatus').textContent = `${count} de 3 passos`;
}
document.querySelectorAll('.step-check').forEach(button => button.addEventListener('click', () => {
  button.classList.toggle('checked');
  updatePracticeStatus();
}));

const startPractice = document.getElementById('startPractice');
startPractice.addEventListener('click', () => {
  const active = startPractice.classList.toggle('running');
  startPractice.innerHTML = active ? '<span>Ⅱ</span> Pausar prática' : '<span>▶</span> Continuar prática';
});

function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}
document.getElementById('saveReflection').addEventListener('click', () => toast('Reflexão salva'));

const completeLesson = document.getElementById('completeLesson');
completeLesson.addEventListener('click', () => {
  completeLesson.classList.add('completed');
  completeLesson.innerHTML = 'Aula concluída <span>✓</span>';
  toast('Progresso atualizado');
});

const menuButton = document.getElementById('menuButton');
const mobileNav = document.getElementById('mobileNav');
menuButton.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('hidden');
  menuButton.setAttribute('aria-expanded', String(!open));
});

buildFretboard();
