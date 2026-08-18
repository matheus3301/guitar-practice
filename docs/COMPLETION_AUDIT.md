# Auditoria de conclusão do ENTRYPOINT

Data da evidência: 2026-08-17.

## Produto e curso

- O pipeline `load → validate → normalize → render → event → persist → review`
  está separado em `src/course-engine`, `src/blocks` e `src/progress`.
- Entradas embutida, arquivo e URL explícita são cobertas pelos loaders e pela
  página `/import`; instalação só ocorre após validação completa.
- O pacote publicado preservado em `course-content/demo-course.json` contém 10
  módulos, 10 unidades, 20 aulas, 56 blocos, 24 atividades obrigatórias e os 17
  tipos do catálogo MVP. Nenhuma página de aula importa conteúdo hardcoded.
- A trilha cobre braço, tríades, CAGED harmônico, pentatônicas, escala maior,
  técnica relaxada, arpejos, modos por acorde/som/nota característica, ritmo e
  vocabulário. O conteúdo didático usa “shape”, nunca “box”.

## Contratos, render e navegação

- `schemas/course.schema.json` usa Draft 2020-12 e define todas as unions; o
  schema de progresso é separado. Ajv retorna todos os erros com caminho JSON.
- Validações referenciais, pedagógicas e musicais cobrem IDs, assets, conclusão,
  pré-requisitos, fórmulas/referências e intervalos de casas.
- O registro explícito cobre heading, text sanitizado, callout, divider, table,
  comparison, fretboard, chord diagram, tablature, audio, backing track,
  metronome audível, timer, practice, quiz, self-assessment e checklist. Tipo
  futuro recebe fallback editorial e aviso de compatibilidade.
- As nove rotas do brief e o 404 existem; links diretos retornam `index.html` no
  servidor estático. A sidebar e todas as páginas são derivadas do pacote.

## Estado local, prática e offline

- Cursos e progresso usam repositórios separados sobre IndexedDB. O pacote bruto
  é clonado e preservado; eventos passam por reducer puro.
- Conclusão e domínio são tipos distintos. Versão inicial, migrações explícitas,
  notas, tentativas, avaliações e prática são mantidas no histórico.
- Importação de progresso existente exige confirmação; pacote e progresso podem
  ser exportados. Falha de storage mantém a sessão em memória e mostra aviso.
- Prática registra duração, BPM limpo, precisão, relaxamento e musicalidade. A
  fila de revisão deriva datas do histórico, não somente de velocidade.
- O service worker precacheia shell, curso, fontes e assets locais. O teste de
  navegador recarrega uma aula offline e exige fretboard visível e console limpo.

## Interface, histórias e qualidade

- Tema persiste no provider e respeita preferência do sistema; componentes não
  acessam storage. `prefers-reduced-motion`, foco visível, skip link, controles
  nativos e nomes acessíveis estão implementados.
- Storybook possui 34 histórias do catálogo (claro e escuro para cada bloco),
  além das histórias públicas existentes.
- Referências protegidas: `reference/lesson-light.jpg`,
  `reference/lesson-dark.jpg` e `reference/lesson-mobile-320.jpg`. O viewport de
  320 px foi medido com `scrollWidth === 320` e sem erros de console.
- Gates finais: typecheck; 4 testes do validador; 29 testes unitários/componentes/
  integração; build Vite/PWA; build Storybook; 10 fluxos Playwright em desktop e
  mobile, incluindo reload, persistência, tema, 404, offline e auditoria
  automatizada WCAG A/AA nos temas claro e escuro.

## Limites preservados

Não há backend, autenticação, nuvem, editor visual, microfone, MIDI, IA de autoria,
marketplace nem gamificação competitiva. As decisões de dependência e seus
trade-offs estão registradas em `ARCHITECTURE.md`.
