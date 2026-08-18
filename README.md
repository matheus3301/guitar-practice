# Guitar Practice — Forma

Plataforma web local-first para estudo de guitarra. Cursos descritos em JSON são
validados e transformados em aulas interativas com ferramentas musicais, prática,
progresso e revisão — sem exigir backend ou conta.

![Aula em tema claro](./docs/reference/lesson-light.jpg)

## Estado do projeto

O motor do MVP está implementado: curso JSON, 17 tipos de bloco, rotas, IndexedDB,
PWA, temas, Storybook e testes automatizados. A próxima prioridade é tornar a
camada sonora musicalmente completa; consulte o [`BACKLOG.md`](./BACKLOG.md).

## Recursos

- pipeline `load → validate → normalize → render → event → persist → review`;
- curso de guitarra 1.0.0 com 10 módulos e 20 aulas;
- fretboard, diagramas, tablatura, metrônomo, timer, prática e avaliações;
- progresso e cursos separados em IndexedDB;
- importação/exportação JSON e suporte a múltiplos cursos;
- funcionamento offline após o primeiro carregamento;
- temas claro/escuro e layout funcional desde 320 px;
- catálogo Storybook e testes Vitest/Playwright.

> Limitação conhecida: notas do fretboard ainda não produzem som e os players de
> áudio/backing track usam síntese provisória. O plano de correção está no backlog.

## Stack

React, TypeScript, Vite, React Router, Ajv, IndexedDB (`idb`), DOMPurify,
Storybook, Vitest, Testing Library, Playwright e Workbox/vite-plugin-pwa.

## Começando

Requisitos: Node.js 22 e npm.

```bash
git clone https://github.com/matheus3301/guitar-practice.git
cd guitar-practice
npm ci
npm run dev
```

A aplicação abre em `http://localhost:5173`.

## Comandos

```bash
npm run dev              # desenvolvimento
npm run storybook        # catálogo visual em :6006
npm run typecheck        # contratos TypeScript
npm run validate:course  # validação do curso publicado
npm test                 # testes unitários/componentes/integração
npm run build            # build de produção + PWA
npm run build-storybook  # Storybook estático
npm run test:e2e         # fluxos desktop e mobile
node server.js dist 4173 # servir o build com fallback SPA
```

Para o primeiro E2E local, instale o navegador:

```bash
npx playwright install chromium
```

## Organização

```text
course-content/   pacote de curso publicado
schemas/          contratos JSON Schema
src/app/          rotas, providers e páginas
src/blocks/       registro e renderers JSON-driven
src/course-engine loaders, validação, normalização e seletores
src/progress/     domínio, revisão e repositórios IndexedDB
src/components/   componentes visuais e musicais
docs/             produto, arquitetura, catálogo e auditorias
tests/e2e/        fluxos reais de navegador
```

## Documentação

- [`ENTRYPOINT.md`](./ENTRYPOINT.md) — visão, regras e arquitetura desejada;
- [`BACKLOG.md`](./BACKLOG.md) — trabalho priorizado para o próximo agente;
- [`docs/PRODUCT_SPEC.md`](./docs/PRODUCT_SPEC.md) — especificação do produto;
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — decisões técnicas;
- [`docs/BLOCK_CATALOG.md`](./docs/BLOCK_CATALOG.md) — blocos e eventos;
- [`docs/COMPLETION_AUDIT.md`](./docs/COMPLETION_AUDIT.md) — baseline verificada.

## Contribuição

Leia [`CONTRIBUTING.md`](./CONTRIBUTING.md). Mudanças de conteúdo devem preservar
IDs publicados; componentes não acessam storage diretamente; progresso nunca é
gravado no pacote do curso.

## Licença

Ainda não definida. Até a inclusão de um arquivo `LICENSE`, o código permanece sem
licença de reutilização explícita.
