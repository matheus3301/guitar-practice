# ENTRYPOINT — implementação da plataforma Forma

Este é o documento que um agente deve ler **antes de alterar o projeto**. Ele transforma a visão de produto, a prova visual e a especificação JSON em um plano de implementação executável.

## 1. Missão

Construir uma plataforma web local-first que leia cursos descritos por JSON e os transforme em experiências interativas de aprendizagem musical, com progresso, prática, revisão e componentes específicos para guitarra.

A plataforma não é um gerador de páginas estáticas. É um motor educacional:

```text
course package → load → validate → normalize → render blocks → collect evidence → persist progress → recommend review
```

O primeiro curso é “Formação do Guitarrista Intermediário ao Avançado”, mas o código não pode conter regras exclusivas desse curso fora dos componentes musicais declaradamente específicos.

## 2. Leia nesta ordem

1. `ENTRYPOINT.md` — decisões e ordem de implementação.
2. `docs/PRODUCT_SPEC.md` — especificação completa do produto e do JSON.
3. `docs/ARCHITECTURE.md` — fronteiras técnicas e fluxo de dados.
4. `README.md` — comandos, estrutura atual e identidade visual.
5. Storybook — comportamento visual de cada componente.
6. `course-content/demo-course.json` — primeiro pacote consumível.

Em caso de conflito, a precedência é:

```text
pedido atual do usuário
→ ENTRYPOINT.md
→ PRODUCT_SPEC.md
→ stories/componentes existentes
→ README.md
```

## 3. Estado atual

Já existe e está validado:

- Vite + React + TypeScript;
- Storybook com builder Vite;
- design tokens e temas claro/escuro;
- página de aula responsiva;
- `Fretboard`, `PracticeCard`, `PatternComparison`, `LessonHero`, `AppSidebar` e `ThemeToggle`;
- dados de demonstração em TypeScript;
- build de aplicação e build estático do Storybook;
- servidor estático local e exposição privada via Tailscale.

Ainda não existe:

- importação real de JSON;
- JSON Schema completo;
- validação e normalização;
- registro dinâmico de blocos;
- roteamento do curso;
- persistência real de progresso;
- diário de prática;
- revisão espaçada;
- testes automatizados;
- editor de conteúdo;
- backend ou autenticação.

## 4. Decisões não negociáveis

### Produto

- Conteúdo e apresentação permanecem separados.
- Progresso nunca é gravado no arquivo do curso.
- IDs publicados são permanentes.
- Conclusão e domínio são estados diferentes.
- A navegação padrão do curso de guitarra é `guided`, não bloqueada.
- O sistema deve continuar útil offline após o primeiro carregamento.

### Conteúdo musical

- Usar **shape**, nunca “box”, no conteúdo didático.
- Modos são ensinados por acorde, som e nota característica.
- CAGED é mapa harmônico, não coleção de escalas.
- Exercícios medem precisão, relaxamento, audição e musicalidade; BPM não é o único indicador.

### Interface

- Preservar a linguagem visual do Storybook.
- Fiesta Red aparece em ações, tônicas, progresso e ênfase pedagógica.
- Conteúdo longo usa Paper/Chalk e alto conforto de leitura.
- Dark mode deve persistir e respeitar a preferência do sistema.
- Todos os controles devem ser acessíveis por teclado.
- Respeitar `prefers-reduced-motion`.

### Engenharia

- TypeScript estrito.
- Componentes recebem dados por props; não acessam storage diretamente.
- Um bloco desconhecido não derruba a aula: renderiza fallback editorial com diagnóstico em desenvolvimento.
- Validação acontece na fronteira de importação.
- Dados normalizados dentro da aplicação; JSON original preservado para auditoria.
- Não adicionar backend antes de concluir o MVP local-first.

## 5. Stack-alvo do MVP

Manter:

- React + TypeScript + Vite;
- Storybook;
- CSS com tokens semânticos.

Adicionar somente quando a fase correspondente começar:

- roteador SPA;
- validador JSON Schema;
- parser seguro de Markdown;
- IndexedDB para progresso e pacotes de curso;
- suíte de testes unitários/componentes;
- testes de fluxo no navegador;
- suporte offline/PWA.

Não escolha bibliotecas por conveniência sem registrar a decisão em `docs/ARCHITECTURE.md`. Preferir dependências pequenas e substituir abstrações frágeis por contratos próprios.

## 6. Arquitetura de pastas desejada

```text
src/
├── app/
│   ├── router/
│   ├── providers/
│   └── pages/
├── course-engine/
│   ├── load/
│   ├── validate/
│   ├── normalize/
│   ├── registry/
│   └── selectors/
├── blocks/
│   ├── content/
│   ├── musical/
│   ├── practice/
│   └── assessment/
├── components/
│   ├── lesson/
│   ├── learning/
│   ├── musical/
│   └── navigation/
├── progress/
│   ├── domain/
│   ├── storage/
│   └── review/
├── content/
├── styles/
├── types/
└── testing/
schemas/
course-content/
docs/
```

Não faça uma reorganização total antes de existir um teste que preserve a página atual. Migre por fatias verticais.

## 7. Pipeline do curso

### 7.1 Load

Entradas suportadas no MVP:

- pacote embutido em `/course-content`;
- arquivo `.json` escolhido pelo usuário;
- URL local/remota informada explicitamente.

Resultado:

```ts
interface LoadedCoursePackage {
  source: 'bundled' | 'file' | 'url';
  raw: unknown;
  loadedAt: string;
  sourceLabel: string;
}
```

### 7.2 Validate

Executar três camadas:

1. estrutural — JSON Schema;
2. referencial — IDs, assets e relações;
3. musical — fórmulas, graus, notas e posições quando aplicável.

Erros estruturais impedem publicação. Alertas pedagógicos ou musicais podem permitir preview, mas devem ficar visíveis.

### 7.3 Normalize

Converter arrays em índices sem destruir o original:

```ts
interface NormalizedCourse {
  raw: CoursePackage;
  modulesById: Record<string, CourseModule>;
  unitsById: Record<string, CourseUnit>;
  lessonsById: Record<string, Lesson>;
  blocksById: Record<string, CourseBlock>;
  assetsById: Record<string, CourseAsset>;
  orderedModuleIds: string[];
}
```

### 7.4 Render

Usar um registro explícito:

```ts
type BlockRenderer<TBlock extends CourseBlock = CourseBlock> =
  React.ComponentType<{ block: TBlock; context: BlockContext }>;

const blockRegistry: Record<string, BlockRenderer> = {
  text: TextBlock,
  callout: CalloutBlock,
  fretboard: FretboardBlock,
  practice: PracticeBlock
};
```

O renderer apenas apresenta e emite eventos. Persistência pertence ao domínio de progresso.

### 7.5 Progress

Eventos esperados:

```ts
type LearningEvent =
  | { type: 'lesson.started'; lessonId: string; at: string }
  | { type: 'block.completed'; blockId: string; at: string; result?: unknown }
  | { type: 'practice.logged'; exerciseId: string; session: PracticeSession }
  | { type: 'lesson.completed'; lessonId: string; at: string }
  | { type: 'assessment.submitted'; blockId: string; score: number; at: string };
```

O estado derivado é produzido por reducers puros e persistido por uma interface de repositório.

## 8. Rotas do MVP

```text
/                         continuar / visão geral
/courses                   cursos instalados
/courses/:courseId         página do curso
/courses/:courseId/modules/:moduleId
/courses/:courseId/lessons/:lessonId
/practice                  agenda e diário
/library                   biblioteca musical
/settings                  instrumento, notação e tema
/import                    validar e importar pacote
```

Links diretos devem sobreviver a reload no servidor estático por fallback para `index.html`.

## 9. Blocos obrigatórios do MVP

Implementar e documentar no Storybook:

### Conteúdo

- `heading`;
- `text` com Markdown sanitizado;
- `callout`;
- `divider`;
- `table`;
- `comparison`.

### Música

- `fretboard`;
- `chord-diagram`;
- `tablature` textual/estruturada sem áudio na primeira fatia;
- `audio`;
- `backing-track`;
- `metronome`;
- `timer`.

### Prática e avaliação

- `practice`;
- `quiz` de escolha única e múltipla;
- `self-assessment`;
- `checklist`.

Cada bloco precisa de:

- tipo TypeScript;
- definição no JSON Schema;
- renderer;
- estado vazio/erro;
- story clara e escura;
- teste mínimo;
- documentação de eventos emitidos.

## 10. Progresso e armazenamento

O MVP é local-first e single-user.

Separar repositórios:

```ts
interface CourseRepository {
  list(): Promise<CourseSummary[]>;
  get(courseId: string): Promise<NormalizedCourse | null>;
  install(pkg: CoursePackage): Promise<void>;
}

interface ProgressRepository {
  get(courseId: string): Promise<CourseProgress | null>;
  append(courseId: string, event: LearningEvent): Promise<void>;
  export(courseId: string): Promise<ProgressExport>;
  import(data: ProgressExport): Promise<void>;
}
```

Requisitos:

- persistir IndexedDB;
- exportar/importar JSON;
- guardar `courseVersionStarted`;
- migrar IDs explicitamente;
- nunca apagar progresso silenciosamente;
- suportar revisão posterior baseada em histórico.

## 11. Fases de implementação

### Fase 0 — proteção da referência

- adicionar testes de fumaça para a página atual;
- capturar estados claro, escuro e mobile;
- manter Storybook verde durante refactors.

Aceite: build, typecheck e Storybook passam sem diferença visual material.

### Fase 1 — contratos

- transformar `docs/PRODUCT_SPEC.md` em schemas reais;
- criar unions discriminadas TypeScript;
- validar `course-content/demo-course.json`;
- produzir erros legíveis com caminho JSON.

Aceite: curso válido carrega; curso inválido mostra todos os erros relevantes.

### Fase 2 — motor mínimo

- loader;
- normalizer;
- block registry;
- renderer de `heading`, `text`, `callout`, `comparison`, `fretboard` e `practice`;
- página atual passa a vir integralmente do JSON.

Aceite: remover o conteúdo hardcoded de `App.tsx` não altera a experiência.

### Fase 3 — navegação

- rotas;
- páginas de curso, módulo e aula;
- sidebar derivada do JSON;
- links diretos e estados 404.

Aceite: usuário navega do curso à aula e recarrega qualquer rota.

### Fase 4 — progresso

- eventos;
- reducers;
- IndexedDB;
- conclusão de bloco/aula;
- importação/exportação;
- migração de versão básica.

Aceite: progresso sobrevive a reload e reinício do navegador.

### Fase 5 — prática

- sessões;
- BPM limpo;
- autoavaliação;
- histórico;
- recomendações simples de revisão.

Aceite: prática registrada aparece no painel e influencia próxima revisão.

### Fase 6 — catálogo completo do MVP

- demais blocos obrigatórios;
- assets;
- áudio e loops;
- metrônomo e timer;
- quiz e feedback.

Aceite: todos os blocos têm schema, renderer, story e teste.

### Fase 7 — offline e qualidade

- cache do app e assets;
- acessibilidade;
- performance;
- fallback de erro;
- testes de fluxo.

Aceite: curso previamente aberto funciona sem rede e sem perda de progresso.

### Fase 8 — conteúdo real

- converter o roadmap completo de guitarra;
- validar musicalmente;
- revisar linguagem;
- publicar versão `1.0.0` do curso.

Aceite: trilha completa navegável, praticável e versionada.

## 12. Estratégia de testes

### Unitários

- validação;
- normalização;
- resolução de referências;
- reducers de progresso;
- regras de conclusão;
- transposição e teoria musical.

### Componentes

- cada renderer;
- teclado e foco;
- estados vazio, erro e concluído;
- temas.

### Integração

- JSON → aula renderizada;
- exercício → evento → progresso;
- import/export;
- migração de versão.

### Fluxos

- instalar curso;
- iniciar e concluir aula;
- registrar prática;
- alternar tema;
- usar offline;
- recuperar erro de pacote inválido.

## 13. Critérios globais de aceite

- `npm run typecheck`, `npm run build` e `npm run build-storybook` passam.
- Nenhum erro de console no fluxo principal.
- Navegação completa por teclado.
- Contraste AA para texto e controles essenciais.
- Mobile a partir de 320 px sem perda funcional.
- Curso inválido não corrompe cursos instalados.
- Progresso nunca é sobrescrito sem confirmação explícita.
- Todos os estados persistentes podem ser exportados.
- Componentes públicos possuem story.
- Decisões arquiteturais novas são registradas.

## 14. O que não fazer no MVP

- autenticação;
- sincronização em nuvem;
- editor visual completo;
- análise por microfone;
- MIDI;
- IA gerando conteúdo automaticamente;
- marketplace;
- gamificação competitiva;
- backend “para o futuro” sem consumidor atual.

## 15. Primeira sequência de trabalho recomendada

1. Criar testes de fumaça para a página atual.
2. Formalizar tipos discriminados de `CoursePackage`.
3. Implementar `schemas/course.schema.json` e schemas de blocos.
4. Validar `course-content/demo-course.json` em CI.
5. Implementar loader e normalizer puros.
6. Implementar registry com fallback.
7. Migrar `LessonHero` para dados do pacote.
8. Migrar `Fretboard` e `PracticeCard` para blocos.
9. Renderizar a aula inteira via JSON.
10. Só então adicionar roteamento e persistência.

## 16. Operação local

```bash
npm install
npm run dev
npm run storybook
npm run typecheck
npm run build
npm run build-storybook
```

Para expor a aplicação ou o Storybook fora da máquina local, configure o serviço
de rede/deploy no ambiente de destino. Endereços privados e detalhes de tailnet não
devem ser versionados no repositório público.

O serviço de produção lê `dist/`. Depois de alterar código, execute `npm run build` e reinicie o serviço conforme descrito no README operacional, se necessário.

## 17. Definição de “projeto inteiro implementado”

O projeto não está completo apenas quando a página se parece com a referência. Está completo quando:

1. um pacote de curso válido pode ser importado sem alterar código;
2. módulos, aulas e blocos surgem exclusivamente dos dados;
3. exercícios registram evidências e progresso;
4. progresso persiste e pode ser exportado/importado;
5. todos os blocos do MVP funcionam;
6. a plataforma funciona offline;
7. o curso real de guitarra foi convertido, validado e revisado;
8. testes cobrem os fluxos críticos;
9. Storybook documenta o sistema visual e os renderers;
10. documentação permite manutenção sem depender deste chat.

Esse é o norte. Implemente verticalmente, preserve a referência e mantenha conteúdo, motor e progresso independentes.
