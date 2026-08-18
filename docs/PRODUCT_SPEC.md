# Especificação da Plataforma de Aprendizagem Orientada por JSON

## 1. Visão do produto

A plataforma transforma uma definição estruturada de curso em uma experiência interativa de aprendizagem. O conteúdo do curso e a aplicação são independentes:

```text
Arquivo do curso → validação → interpretador → componentes interativos → páginas → progresso separado
```

O JSON não contém HTML pronto. Ele descreve semanticamente o curso, os conceitos, os blocos, os exercícios, os critérios de domínio e os recursos musicais. A plataforma interpreta esses dados e decide como apresentá-los.

```json
{
  "type": "fretboard",
  "tuning": ["E", "A", "D", "G", "B", "E"],
  "highlight": {
    "root": ["A"],
    "intervals": ["1", "b3", "4", "5", "b7"]
  }
}
```

O mesmo motor poderá apresentar cursos de guitarra, violão, teclado, harmonia, improvisação ou outros temas sem reconstrução da interface.

## 2. Princípios fundamentais

### 2.1 Conteúdo independente da interface

O curso não depende de React, CSS ou páginas específicas. O conteúdo declara a intenção e a plataforma escolhe o componente visual.

```json
{
  "type": "callout",
  "variant": "important",
  "title": "Ideia central",
  "body": "O objetivo não é decorar desenhos, mas enxergar relações musicais."
}
```

### 2.2 Progresso separado do conteúdo

```text
course.json   → conteúdo publicado pelo autor
progress.json → estado individual do aluno
```

Isso permite atualizar o curso sem apagar progresso, servir o mesmo material a vários alunos, sincronizar dispositivos e trocar a apresentação sem migrar o conteúdo.

### 2.3 Identificadores permanentes

Todo curso, módulo, unidade, aula, bloco, exercício e recurso possui um `id` único e estável. Depois da publicação, o ID não muda, ainda que título, texto ou posição sejam alterados.

```json
{
  "id": "lesson-triads-major-inversions",
  "type": "lesson",
  "title": "Tríades maiores e suas inversões"
}
```

### 2.4 Componentes reutilizáveis

Uma aula é uma sequência de blocos semânticos: texto, destaque, tabela, tablatura, diagrama de acorde, braço interativo, áudio, backing track, metrônomo, temporizador, exercício, quiz, checklist e autoavaliação.

### 2.5 Extensibilidade

A plataforma deve reconhecer a versão do formato e ignorar com segurança propriedades desconhecidas. O modelo deve comportar futuramente microfone, MIDI, reconhecimento de áudio, vídeo sincronizado, transposição e feedback automatizado.

## 3. Arquitetura conceitual

```text
Curso
├── Metadados
├── Objetivos
├── Configurações
├── Glossário
├── Biblioteca de recursos
├── Trilhas
│   └── Módulos
│       └── Unidades
│           └── Aulas
│               └── Blocos
├── Avaliações
├── Conquistas
└── Regras de conclusão
```

### 3.1 Metadados do curso

```json
{
  "schemaVersion": "1.0.0",
  "course": {
    "id": "guitar-intermediate-to-advanced",
    "version": "0.1.0",
    "slug": "guitarra-intermediario-avancado",
    "status": "draft",
    "defaultLocale": "pt-BR",
    "title": "Formação do Guitarrista Intermediário ao Avançado",
    "subtitle": "Do piloto automático à liberdade musical",
    "description": "Um percurso integrado de braço, harmonia, técnica e improvisação.",
    "instrument": "electric-guitar",
    "level": { "minimum": "intermediate", "maximum": "advanced" }
  }
}
```

- `schemaVersion`: versão da linguagem compreendida pela plataforma.
- `course.version`: versão editorial do curso.
- `status`: `draft`, `review`, `published` ou `archived`.
- `defaultLocale`: idioma principal.

## 4. Organização dos arquivos

Um protótipo pode usar apenas `course.json`. Para um curso grande, recomenda-se autoria modular:

```text
course/
├── manifest.json
├── glossary.json
├── resources.json
├── assessments.json
├── modules/
│   ├── 01-fretboard.json
│   ├── 02-triads.json
│   ├── 03-caged.json
│   ├── 04-pentatonics.json
│   ├── 05-major-scale.json
│   ├── 06-technique.json
│   ├── 07-arpeggios.json
│   ├── 08-modes.json
│   ├── 09-rhythm.json
│   └── 10-vocabulary.json
└── assets/
    ├── audio/
    ├── images/
    ├── video/
    ├── backing-tracks/
    └── downloads/
```

O `manifest.json` referencia os arquivos. Na publicação, um processo valida e reúne o conteúdo em um pacote único.

```json
{
  "schemaVersion": "1.0.0",
  "course": {
    "id": "guitar-intermediate-to-advanced",
    "version": "0.1.0",
    "title": "Formação do Guitarrista Intermediário ao Avançado"
  },
  "content": {
    "glossary": "./glossary.json",
    "resources": "./resources.json",
    "modules": [
      "./modules/01-fretboard.json",
      "./modules/02-triads.json",
      "./modules/03-caged.json"
    ]
  }
}
```

## 5. Estrutura pedagógica

### 5.1 Trilhas

Uma trilha define um percurso: formação completa, foco em improvisação, foco em harmonia ou revisão rápida.

```json
{
  "id": "track-complete",
  "type": "track",
  "title": "Formação completa",
  "description": "Percurso recomendado para integrar braço, harmonia e improvisação.",
  "moduleIds": ["module-fretboard", "module-triads", "module-caged", "module-pentatonics", "module-major-scale", "module-arpeggios", "module-modes"]
}
```

### 5.2 Módulos

```json
{
  "id": "module-triads",
  "type": "module",
  "order": 2,
  "title": "Tríades e inversões",
  "summary": "Enxergue os acordes em pequenos grupos pelo braço inteiro.",
  "estimatedMinutes": 240,
  "learningObjectives": [
    "Construir tríades maiores, menores, diminutas e aumentadas.",
    "Localizar tônica, terça e quinta em cada inversão.",
    "Conectar tríades com condução mínima de vozes.",
    "Usar tríades como material de improvisação."
  ],
  "prerequisites": [{ "type": "module", "id": "module-fretboard", "requirement": "completed" }],
  "unitIds": ["unit-triad-construction", "unit-triad-string-sets", "unit-triad-voice-leading"]
}
```

### 5.3 Unidades

```json
{
  "id": "unit-triad-string-sets",
  "type": "unit",
  "title": "Tríades nos diferentes grupos de cordas",
  "lessonIds": ["lesson-triads-123", "lesson-triads-234", "lesson-triads-345", "lesson-triads-456"]
}
```

### 5.4 Aulas

```json
{
  "id": "lesson-triads-123",
  "type": "lesson",
  "title": "Tríades nas cordas 1, 2 e 3",
  "estimatedMinutes": 25,
  "difficulty": "intermediate",
  "objectives": [
    "Tocar as três inversões de uma tríade maior.",
    "Identificar os graus 1, 3 e 5.",
    "Transformar maior em menor alterando apenas a terça."
  ],
  "blocks": [],
  "completion": {
    "strategy": "all-required",
    "requiredBlockIds": ["practice-c-major-inversions", "quiz-triad-degrees"]
  }
}
```

## 6. Sistema de blocos

Base comum:

```json
{
  "id": "block-unique-id",
  "type": "text",
  "required": false,
  "visibility": { "condition": "always" },
  "content": {}
}
```

### 6.1 Texto em Markdown

```json
{
  "id": "triad-introduction",
  "type": "text",
  "content": {
    "format": "markdown",
    "body": "Uma **tríade maior** é formada pelos graus `1 3 5`."
  }
}
```

Markdown é preferível a HTML por ser legível, portável e mais seguro.

### 6.2 Títulos e divisores

```json
{ "id": "heading-major-triad", "type": "heading", "content": { "level": 2, "text": "Construção da tríade maior" } }
```

```json
{ "id": "divider-before-exercises", "type": "divider" }
```

### 6.3 Destaques pedagógicos

```json
{
  "id": "callout-third",
  "type": "callout",
  "content": {
    "variant": "insight",
    "title": "A nota que define o acorde",
    "body": "A terça é o principal elemento que diferencia uma tríade maior de uma menor."
  }
}
```

Variantes: `note`, `tip`, `insight`, `important`, `warning`, `common-mistake` e `listen-for`.

### 6.4 Tabelas

```json
{
  "id": "triad-formulas",
  "type": "table",
  "content": {
    "columns": [
      { "key": "quality", "label": "Qualidade" },
      { "key": "formula", "label": "Fórmula" },
      { "key": "example", "label": "Exemplo em C" }
    ],
    "rows": [
      { "quality": "Maior", "formula": "1 3 5", "example": "C E G" },
      { "quality": "Menor", "formula": "1 b3 5", "example": "C Eb G" },
      { "quality": "Diminuta", "formula": "1 b3 b5", "example": "C Eb Gb" }
    ]
  }
}
```

### 6.5 Tablatura estruturada

```json
{
  "id": "tab-c-major-inversions",
  "type": "tablature",
  "content": {
    "instrument": "guitar",
    "tuning": ["E2", "A2", "D3", "G3", "B3", "E4"],
    "timeSignature": "4/4",
    "tempo": 60,
    "display": { "notation": false, "tablature": true, "showNoteNames": true, "showIntervals": true },
    "measures": [{
      "beats": [{
        "duration": "quarter",
        "notes": [
          { "string": 3, "fret": 5, "note": "C4", "degree": "1" },
          { "string": 2, "fret": 5, "note": "E4", "degree": "3" },
          { "string": 1, "fret": 3, "note": "G4", "degree": "5" }
        ]
      }]
    }]
  }
}
```

O formato estruturado permite reprodução, animação, transposição e realce de graus. Para exemplos complexos, aceita-se MusicXML por `assetId`.

### 6.6 Diagrama de acorde

```json
{
  "id": "chord-cmaj7",
  "type": "chord-diagram",
  "content": {
    "name": "Cmaj7",
    "frets": ["x", 3, 2, 0, 0, 0],
    "fingers": [null, 3, 2, 0, 0, 0],
    "notes": [null, "C", "E", "G", "B", "E"],
    "degrees": [null, "1", "3", "5", "7", "3"]
  }
}
```

### 6.7 Braço interativo

```json
{
  "id": "fretboard-a-minor-pentatonic",
  "type": "fretboard",
  "content": {
    "instrument": "guitar",
    "tuning": ["E2", "A2", "D3", "G3", "B3", "E4"],
    "fretRange": { "from": 0, "to": 17 },
    "tonic": "A",
    "collection": { "type": "scale", "formula": ["1", "b3", "4", "5", "b7"] },
    "display": { "labelMode": "degree", "showAllPositions": true, "colorByFunction": true, "rootEmphasis": true },
    "controls": { "allowLabelModeChange": true, "allowKeyChange": true, "allowPositionFilter": true, "allowPlayback": true }
  }
}
```

O aluno pode alternar entre nomes, graus, notas do acorde, nota característica, shapes CAGED, regiões, escala, pentatônica e arpejo.

### 6.8 Comparação

```json
{
  "id": "compare-aeolian-dorian",
  "type": "comparison",
  "content": {
    "layout": "side-by-side",
    "items": [
      { "label": "A eólio", "formula": ["1", "2", "b3", "4", "5", "b6", "b7"], "notes": ["A", "B", "C", "D", "E", "F", "G"] },
      { "label": "A dórico", "formula": ["1", "2", "b3", "4", "5", "6", "b7"], "notes": ["A", "B", "C", "D", "E", "F#", "G"] }
    ],
    "highlightDifferences": true
  }
}
```

### 6.9 Áudio e backing tracks

```json
{
  "id": "audio-dorian-example",
  "type": "audio",
  "content": {
    "assetId": "asset-a-dorian-demonstration",
    "title": "A dórico — demonstração",
    "transcript": "Observe a presença do F#, a sexta maior de A.",
    "loop": { "enabled": true, "startSeconds": 0, "endSeconds": 18 },
    "playbackRates": [0.5, 0.75, 1]
  }
}
```

```json
{
  "id": "backing-am7-d7",
  "type": "backing-track",
  "content": {
    "assetId": "asset-backing-am7-d7",
    "title": "Vamp dórico: Am7 – D7",
    "key": "A",
    "tempo": 90,
    "timeSignature": "4/4",
    "chords": [{ "symbol": "Am7", "bars": 2 }, { "symbol": "D7", "bars": 2 }],
    "loop": true,
    "controls": { "tempo": true, "transpose": true, "chordDisplay": true, "countIn": true }
  }
}
```

Transposição só deve ser habilitada quando suportada por áudio processável ou versões pré-renderizadas.

### 6.10 Metrônomo e temporizador

```json
{
  "id": "metronome-triad-practice",
  "type": "metronome",
  "content": {
    "initialBpm": 60,
    "minimumBpm": 40,
    "maximumBpm": 180,
    "accentPattern": [1, 0, 0, 0],
    "subdivision": "quarter",
    "allowTapTempo": true
  }
}
```

```json
{
  "id": "timer-one-string-improvisation",
  "type": "timer",
  "content": {
    "durationSeconds": 120,
    "title": "Improvisação em uma corda",
    "instructions": "Improvise apenas na primeira corda usando A menor pentatônica."
  }
}
```

### 6.11 Exercício prático

```json
{
  "id": "practice-c-major-inversions",
  "type": "practice",
  "required": true,
  "content": {
    "title": "Três inversões de C maior",
    "instructions": [
      "Toque as três inversões lentamente.",
      "Diga em voz alta os graus 1, 3 e 5.",
      "Transforme cada forma em C menor abaixando apenas a terça.",
      "Repita em F, G e A."
    ],
    "configuration": {
      "tempo": { "start": 50, "target": 80, "increment": 2 },
      "repetitions": 5,
      "keys": ["C", "F", "G", "A"]
    },
    "evidence": { "type": "self-assessment" },
    "successCriteria": [
      "Tocar sem interrupções.",
      "Identificar a terça imediatamente.",
      "Manter as mãos relaxadas.",
      "Executar três repetições limpas no andamento-alvo."
    ]
  }
}
```

Evidências futuras: `checklist`, `quiz`, `audio-recording`, `microphone-analysis`, `teacher-review` e `midi-input`.

### 6.12 Quiz

```json
{
  "id": "quiz-triad-degrees",
  "type": "quiz",
  "required": true,
  "content": {
    "questions": [{
      "id": "question-major-to-minor",
      "type": "single-choice",
      "prompt": "Qual grau deve ser alterado para transformar uma tríade maior em menor?",
      "options": [
        { "id": "root", "label": "Tônica" },
        { "id": "third", "label": "Terça" },
        { "id": "fifth", "label": "Quinta" }
      ],
      "correctOptionIds": ["third"],
      "feedback": {
        "correct": "A terça maior desce meio tom e se torna terça menor.",
        "incorrect": "Compare as fórmulas 1–3–5 e 1–b3–5."
      }
    }],
    "passingScore": 80,
    "attempts": { "maximum": null, "showAnswersAfterAttempt": true }
  }
}
```

### 6.13 Autoavaliação

```json
{
  "id": "self-assessment-a-dorian",
  "type": "self-assessment",
  "content": {
    "prompt": "Consigo produzir deliberadamente a sonoridade dórica?",
    "scale": [
      { "value": 1, "label": "Ainda não reconheço a sonoridade" },
      { "value": 2, "label": "Reconheço quando ouço" },
      { "value": 3, "label": "Consigo tocar com preparação" },
      { "value": 4, "label": "Consigo aplicar espontaneamente" }
    ]
  }
}
```

## 7. Modelo musical compartilhado

Escalas, acordes e modos recorrentes pertencem a uma biblioteca, evitando repetição e permitindo validação e transposição.

```json
{
  "scales": [
    { "id": "scale-major", "name": "Escala maior", "formula": ["1", "2", "3", "4", "5", "6", "7"], "semitones": [0, 2, 4, 5, 7, 9, 11] },
    { "id": "scale-minor-pentatonic", "name": "Pentatônica menor", "formula": ["1", "b3", "4", "5", "b7"], "semitones": [0, 3, 5, 7, 10] }
  ],
  "chords": [
    { "id": "chord-quality-major-triad", "name": "Tríade maior", "symbol": "", "formula": ["1", "3", "5"] },
    { "id": "chord-quality-minor-seven", "name": "Acorde menor com sétima", "symbol": "m7", "formula": ["1", "b3", "5", "b7"] }
  ],
  "modes": [{
    "id": "mode-dorian",
    "name": "Dórico",
    "formula": ["1", "2", "b3", "4", "5", "6", "b7"],
    "parentScaleId": "scale-major",
    "degreeOfParent": 2,
    "characteristicDegrees": ["6"],
    "suggestedHarmony": ["m7", "m6", "m9", "m13"],
    "comparisonModeId": "mode-aeolian"
  }]
}
```

## 8. Recursos externos

Todo áudio, vídeo, imagem, MusicXML ou documento é cadastrado em uma biblioteca e referenciado por `assetId`.

```json
{
  "assets": [{
    "id": "asset-backing-am7-d7",
    "type": "audio",
    "src": "./assets/backing-tracks/am7-d7.mp3",
    "mimeType": "audio/mpeg",
    "durationSeconds": 180,
    "license": { "type": "original", "attribution": null },
    "checksum": "sha256-example"
  }]
}
```

Isso facilita substituição de arquivos, hospedagem remota, verificação, licenciamento e uso offline.

## 9. Progressão e desbloqueio

```json
{
  "unlock": {
    "strategy": "all",
    "conditions": [
      { "type": "lesson-completed", "lessonId": "lesson-triad-construction" },
      { "type": "quiz-score", "quizId": "quiz-triad-degrees", "minimumScore": 80 }
    ]
  }
}
```

Modos de navegação:

- `open`: tudo acessível;
- `guided`: ordem recomendada, mas navegável;
- `locked`: liberação progressiva.

Para guitarristas experientes, recomenda-se `guided`:

```json
{
  "navigation": {
    "progressionMode": "guided",
    "allowPreviewLockedContent": true,
    "allowManualLessonSelection": true
  }
}
```

## 10. Progresso do aluno

```json
{
  "schemaVersion": "1.0.0",
  "userId": "user-123",
  "courseId": "guitar-intermediate-to-advanced",
  "courseVersionStarted": "0.1.0",
  "startedAt": "2026-08-15T14:00:00Z",
  "lastAccessedAt": "2026-08-18T19:30:00Z",
  "lessons": {
    "lesson-triads-123": {
      "status": "in-progress",
      "progressPercent": 70,
      "startedAt": "2026-08-18T18:00:00Z",
      "completedAt": null,
      "lastBlockId": "practice-c-major-inversions",
      "timeSpentSeconds": 1280
    }
  },
  "blocks": {
    "practice-c-major-inversions": {
      "status": "completed",
      "completedAt": "2026-08-18T19:10:00Z",
      "attempts": 4,
      "result": { "highestCleanBpm": 72, "selfRating": 3 }
    }
  },
  "bookmarks": [],
  "notes": [],
  "practiceHistory": []
}
```

Estados para módulos, unidades e aulas: `not-started`, `in-progress`, `completed`, `review-needed` e `mastered`. Para exercícios: `not-attempted`, `attempted`, `completed` e `mastered`.

Conclusão e domínio são diferentes: conclusão registra que o conteúdo foi percorrido; domínio exige consistência em diferentes sessões, revisões, tonalidades ou contextos.

## 11. Diário de prática

```json
{
  "practiceSession": {
    "id": "session-2026-08-18-001",
    "startedAt": "2026-08-18T18:00:00Z",
    "endedAt": "2026-08-18T18:35:00Z",
    "exerciseId": "practice-c-major-inversions",
    "durationSeconds": 2100,
    "tempo": { "started": 60, "highestClean": 72 },
    "keysPracticed": ["C", "F", "G"],
    "selfAssessment": { "accuracy": 4, "relaxation": 3, "musicality": 3 },
    "notes": "Ainda hesito ao encontrar a terça na primeira inversão."
  }
}
```

O painel pode mostrar tempo, frequência, andamento limpo, tonalidades, dificuldades e evolução. Velocidade é apenas um dos indicadores; relaxamento, precisão e musicalidade também importam.

## 12. Revisão espaçada

```json
{
  "review": {
    "enabled": true,
    "strategy": "spaced-repetition",
    "intervalsDays": [1, 3, 7, 14, 30],
    "eligibleBlockTypes": ["quiz", "ear-training", "practice", "fretboard-challenge"]
  }
}
```

O algoritmo pertence à plataforma. O curso apenas declara quais atividades podem ser revisadas.

## 13. Personalização

```json
{
  "learnerSettings": {
    "instrument": {
      "type": "guitar",
      "strings": 6,
      "tuning": ["E2", "A2", "D3", "G3", "B3", "E4"],
      "handedness": "right",
      "fretCount": 22
    },
    "notation": {
      "accidentalPreference": "contextual",
      "useLatinNoteNames": false
    }
  }
}
```

Preferências de cifras, acidentes, notas ou graus, destro/canhoto, tema e tamanho do texto pertencem ao usuário. O formato deve comportar afinações alternativas e instrumentos com outra quantidade de cordas.

## 14. Glossário

```json
{
  "terms": [{
    "id": "term-voice-leading",
    "term": "Voice leading",
    "aliases": ["Condução de vozes"],
    "shortDefinition": "Movimento individual das notas entre acordes.",
    "definition": "Princípio de conectar acordes procurando movimentos pequenos e musicalmente coerentes entre suas vozes.",
    "relatedTermIds": ["term-inversion", "term-chord-tone"]
  }]
}
```

O texto pode referenciar `[[term:term-voice-leading]]`; a plataforma mostra a explicação contextual.

## 15. Referências e fontes

```json
{
  "references": [{
    "id": "reference-berklee-fretboard",
    "type": "web",
    "title": "Guitar Scales 101",
    "publisher": "Berklee Online",
    "url": "https://example.com",
    "accessedAt": "2026-08-15"
  }]
}
```

Os blocos citam `referenceIds`, permitindo bibliografia e rastreabilidade sem misturar URLs ao texto.

## 16. Validação

### 16.1 Estrutural

- campos obrigatórios e tipos;
- valores permitidos;
- conformidade com `schemaVersion`;
- IDs duplicados;
- referências quebradas;
- recursos ausentes;
- ordem inconsistente.

### 16.2 Pedagógica

- aula sem objetivo;
- objetivo sem avaliação;
- exercício sem critério de sucesso;
- módulo sem prática;
- excesso de texto sem interação;
- pré-requisito circular;
- conteúdo avançado usando conceito ainda não apresentado.

### 16.3 Musical

- notas coerentes com a fórmula;
- graus coerentes com as notas;
- posições possíveis na afinação declarada;
- composição de acordes;
- duração dos compassos;
- notas características dos modos.

## 17. JSON Schema

O formato deve usar JSON Schema Draft 2020-12.

```text
schemas/
├── course.schema.json
├── module.schema.json
├── lesson.schema.json
├── progress.schema.json
└── blocks/
    ├── text.schema.json
    ├── tablature.schema.json
    ├── fretboard.schema.json
    ├── quiz.schema.json
    ├── practice.schema.json
    └── backing-track.schema.json
```

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://example.com/schemas/course.schema.json",
  "title": "Interactive Music Course",
  "type": "object",
  "required": ["schemaVersion", "course", "modules"],
  "properties": {
    "schemaVersion": { "type": "string", "pattern": "^\\d+\\.\\d+\\.\\d+$" },
    "course": { "$ref": "#/$defs/courseMetadata" },
    "modules": { "type": "array", "items": { "$ref": "#/$defs/module" } }
  },
  "$defs": {
    "courseMetadata": {
      "type": "object",
      "required": ["id", "version", "title"],
      "properties": {
        "id": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$" },
        "version": { "type": "string" },
        "title": { "type": "string", "minLength": 1 }
      }
    }
  }
}
```

## 18. Versionamento e migração

```json
{
  "schemaVersion": "1.0.0",
  "course": { "version": "0.4.0" }
}
```

- `schemaVersion`: versão da linguagem.
- `course.version`: versão editorial do curso.

Correção textual: patch. Nova aula ou exercício: minor. Reorganização incompatível: major.

```json
{
  "progressMigration": {
    "fromCourseVersion": "0.4.0",
    "toCourseVersion": "0.5.0",
    "idMappings": { "old-lesson-id": "new-lesson-id" },
    "removedIds": []
  }
}
```

## 19. Internacionalização

```json
{
  "locales": {
    "pt-BR": {
      "title": "Tríades maiores",
      "body": "Uma tríade maior possui os graus 1, 3 e 5."
    },
    "en-US": {
      "title": "Major triads",
      "body": "A major triad contains degrees 1, 3 and 5."
    }
  }
}
```

O MVP pode publicar apenas `pt-BR`, mantendo compatibilidade futura.

## 20. Páginas geradas

### Página inicial do curso

Título, descrição, progresso, tempo estimado, continuar, trilhas, módulos, atividade recente e próxima revisão.

### Página do módulo

Objetivos, pré-requisitos, unidades, aulas, percentual, exercícios de domínio e recursos complementares.

### Página da aula

Blocos, navegação, ferramentas musicais, notas pessoais, progresso, conclusão e próxima aula.

### Painel de prática

Agenda, sessões, metrônomo, favoritos, andamento, recomendações e revisões.

### Biblioteca

Escalas, acordes, modos, arpejos, padrões, backing tracks, glossário e busca.

## 21. Experiência recomendada de aula

```text
1. O que você aprenderá
2. Explicação curta
3. Representação visual
4. Demonstração sonora
5. Observação orientada
6. Exercício controlado
7. Aplicação musical
8. Verificação
9. Registro de prática
10. Próximo passo
```

Exemplo dórico:

```text
Sexta maior → A eólio × A dórico → comparação sonora → braço com F/F# → vamp Am7–D7 → improvisação limitada → improvisação livre → autoavaliação
```

## 22. Exemplo completo reduzido

```json
{
  "schemaVersion": "1.0.0",
  "course": {
    "id": "guitar-intermediate-to-advanced",
    "version": "0.1.0",
    "slug": "guitarra-intermediario-avancado",
    "status": "draft",
    "defaultLocale": "pt-BR",
    "title": "Formação do Guitarrista Intermediário ao Avançado",
    "subtitle": "Do piloto automático à liberdade musical",
    "instrument": "electric-guitar",
    "level": { "minimum": "intermediate", "maximum": "advanced" }
  },
  "settings": {
    "navigation": { "progressionMode": "guided", "allowManualLessonSelection": true },
    "defaultInstrument": { "strings": 6, "tuning": ["E2", "A2", "D3", "G3", "B3", "E4"], "fretCount": 22 }
  },
  "modules": [{
    "id": "module-modes",
    "type": "module",
    "order": 8,
    "title": "Modos gregos",
    "learningObjectives": [
      "Compreender modos como sonoridades aplicadas à harmonia.",
      "Reconhecer notas características.",
      "Improvisar usando intenção modal."
    ],
    "units": [{
      "id": "unit-dorian",
      "type": "unit",
      "title": "Modo dórico",
      "lessons": [{
        "id": "lesson-dorian-characteristic-note",
        "type": "lesson",
        "title": "A sexta maior: o som do dórico",
        "estimatedMinutes": 30,
        "objectives": ["Diferenciar eólio e dórico.", "Localizar a sexta maior.", "Usar a nota característica sobre um vamp."],
        "blocks": [
          {
            "id": "dorian-introduction",
            "type": "text",
            "content": {
              "format": "markdown",
              "body": "O modo dórico possui a fórmula `1 2 b3 4 5 6 b7`. Sua principal diferença em relação ao menor natural é a **sexta maior**."
            }
          },
          {
            "id": "dorian-aeolian-comparison",
            "type": "comparison",
            "content": {
              "layout": "side-by-side",
              "items": [
                { "label": "A eólio", "formula": ["1", "2", "b3", "4", "5", "b6", "b7"], "notes": ["A", "B", "C", "D", "E", "F", "G"] },
                { "label": "A dórico", "formula": ["1", "2", "b3", "4", "5", "6", "b7"], "notes": ["A", "B", "C", "D", "E", "F#", "G"] }
              ],
              "highlightDifferences": true
            }
          },
          {
            "id": "dorian-fretboard",
            "type": "fretboard",
            "content": {
              "tonic": "A",
              "collection": { "type": "mode", "referenceId": "mode-dorian" },
              "fretRange": { "from": 3, "to": 17 },
              "display": { "labelMode": "degree", "emphasizeDegrees": ["1", "6"] },
              "controls": { "allowKeyChange": true, "allowPlayback": true }
            }
          },
          {
            "id": "dorian-backing",
            "type": "backing-track",
            "content": { "assetId": "asset-backing-am7-d7", "title": "Am7 – D7", "key": "A", "tempo": 90, "loop": true }
          },
          {
            "id": "practice-dorian-characteristic-note",
            "type": "practice",
            "required": true,
            "content": {
              "title": "Faça a nota característica aparecer",
              "instructions": [
                "Improvise por um minuto sem tocar F ou F#.",
                "Adicione F natural e perceba a sonoridade eólia.",
                "Substitua F por F#.",
                "Crie frases que terminem em F# e depois resolvam em E."
              ],
              "successCriteria": [
                "Ouvir a diferença entre F e F#.",
                "Encontrar F# em pelo menos três regiões.",
                "Usar F# sem depender de uma frase decorada."
              ]
            }
          },
          {
            "id": "dorian-self-assessment",
            "type": "self-assessment",
            "required": true,
            "content": {
              "prompt": "Consigo ouvir e produzir deliberadamente a cor dórica?",
              "scale": [
                { "value": 1, "label": "Ainda não" },
                { "value": 2, "label": "Com dificuldade" },
                { "value": 3, "label": "Com preparação" },
                { "value": 4, "label": "Espontaneamente" }
              ]
            }
          }
        ],
        "completion": { "strategy": "all-required" }
      }]
    }]
  }],
  "assets": [{
    "id": "asset-backing-am7-d7",
    "type": "audio",
    "src": "./assets/backing-tracks/am7-d7.mp3",
    "mimeType": "audio/mpeg"
  }]
}
```

## 23. Escopo da primeira versão

### MVP

- importação e validação de curso JSON;
- página inicial, módulos, unidades e aulas;
- Markdown, callouts e tabelas;
- tablatura inicialmente textual;
- diagramas de acordes e braço interativo;
- áudio, backing tracks e metrônomo;
- exercícios com checklist, quizzes e autoavaliação;
- progresso por aula;
- registro simples de prática;
- funcionamento local;
- armazenamento local do progresso;
- importação e exportação do progresso.

### Segunda etapa

- autenticação e sincronização;
- múltiplos cursos;
- painel editorial e autoria visual;
- revisão espaçada;
- estatísticas;
- transposição automática;
- tablatura estruturada com reprodução;
- funcionamento offline completo.

### Etapa avançada

- análise por microfone;
- feedback de afinação e ritmo;
- gravação de performances;
- integração MIDI;
- exercícios dinâmicos;
- recomendação adaptativa;
- acompanhamento de professor;
- publicação e distribuição de cursos.

## 24. Decisão arquitetural principal

O coração da plataforma não é um leitor de páginas JSON, mas um **motor de experiências educacionais**.

```text
Leitor: título, texto, imagem, botão
Motor educacional: conceito, demonstração, exercício, tentativa, critério de sucesso, domínio, revisão e progresso
```

Essa camada pedagógica permite reutilizar a plataforma para cursos diferentes sem reduzi-los a documentos estáticos.

## 25. Próximos artefatos

1. `course.schema.json` formalizando o formato.
2. Curso mínimo de demonstração com duas aulas.
3. Catálogo dos componentes visuais.
4. Protótipo do interpretador de blocos.
5. Página de aula renderizada a partir do JSON.
6. Modelo separado de progresso.
7. Validador com mensagens compreensíveis.
8. Conversão progressiva do curso integral de guitarra.

## 26. Diretriz final

Não colocar a apresentação visual dentro do conteúdo. O JSON descreve o significado pedagógico; a plataforma decide como renderizá-lo.

Durante a autoria, usar arquivos modulares. Durante a publicação, produzir um pacote único validado. Assim o conteúdo permanece fácil de editar e a aplicação recebe um artefato consistente.

## 27. Prova de conceito visual

A primeira prova de conceito está preservada em `legacy-poc/` neste repositório.

Ela demonstra o output visual ideal da plataforma antes da implementação do motor JSON:

- navegação lateral e progresso do curso;
- página editorial de uma aula real;
- braço de guitarra interativo;
- alternância entre graus, notas e rota diagonal;
- demonstração de comparação entre padrões;
- prática guiada com ajuste de BPM;
- checklist de execução;
- reflexão do aluno;
- conclusão e atualização visual do progresso;
- comportamento responsivo para desktop e dispositivos móveis.

Nesta fase, os dados da demonstração estão embutidos no HTML e no JavaScript. A prova de conceito serve como contrato visual para a implementação posterior do interpretador de cursos.
