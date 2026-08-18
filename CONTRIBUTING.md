# Como contribuir

## Preparação

Use Node.js 22 e instale dependências pelo lockfile:

```bash
npm ci
npx playwright install chromium
```

Antes de começar, leia `ENTRYPOINT.md`, `BACKLOG.md` e
`docs/ARCHITECTURE.md`. Escolha um item do backlog e mantenha o escopo pequeno.

## Regras do projeto

- Conteúdo e apresentação permanecem separados.
- Componentes recebem dados por props e não acessam IndexedDB/localStorage.
- Progresso nunca é gravado no pacote do curso.
- IDs publicados são permanentes; mudanças exigem migração explícita.
- O conteúdo didático usa “shape”, nunca “box”.
- Conclusão e domínio são estados distintos.
- Novas dependências precisam de justificativa em `docs/ARCHITECTURE.md`.
- Todo bloco mantém tipos, schema, renderer, story, teste e documentação alinhados.

## Verificação

Execute antes de abrir um pull request:

```bash
npm run typecheck
npm run validate:course
npm test
npm run build
npm run build-storybook
npm run test:e2e
```

Mudanças visuais devem ser conferidas em claro, escuro e 320 px. Mudanças de
persistência precisam provar que progresso existente não é apagado. Mudanças de
áudio precisam testar cleanup e oferecer feedback não exclusivamente sonoro.

## Pull requests

Descreva o problema, a decisão tomada, testes executados e riscos de migração.
Inclua screenshots quando houver alteração visual e indique explicitamente se um
schema ou ID publicado mudou.
