# Arquitetura técnica

## Objetivo

Manter três domínios independentes:

```text
conteúdo imutável ──→ motor/normalização ──→ interface
                              ↓                    ↓
                       eventos educacionais → progresso do aluno
```

## Fronteiras

### Course package

Representa o conteúdo publicado. É versionado e tratado como imutável. Não contém estado do aluno nem detalhes de React.

### Course engine

Carrega, valida, normaliza e fornece seletores. Não renderiza e não acessa IndexedDB diretamente.

### Block renderers

Convertem blocos normalizados em interface. Recebem `BlockContext` e emitem eventos sem conhecer a implementação do repositório.

### Progress domain

Recebe eventos, deriva estado e usa um repositório abstrato. A primeira implementação será IndexedDB.

### App shell

Roteamento, providers, páginas e recuperação de erro. Compõe os domínios; não contém regras musicais.

## Regras de dependência

```text
types/domain ← course-engine ← app
types/domain ← progress      ← app
components   ← block renderers ← app
```

- `course-engine` não importa React.
- `progress/domain` não importa APIs do navegador.
- componentes não importam repositórios.
- adapters implementam interfaces definidas pelo domínio.

## Dados

O JSON bruto é preservado. A forma normalizada usa índices por ID para evitar buscas repetidas e simplificar migração. Seletores devolvem listas ordenadas para a interface.

## Erros

- erro de parse: pacote não instalado;
- erro estrutural: pacote não instalado, relatório exibido;
- referência quebrada: bloqueia publicação, pode permitir preview de autor;
- bloco desconhecido: fallback em runtime;
- asset ausente: placeholder com instrução;
- falha de storage: manter estado em memória e oferecer exportação.

## Registro de decisões do MVP

### Roteamento — React Router em modo biblioteca

Escolha: `createBrowserRouter` com rotas declarativas e fallback do servidor para
`index.html`. Alternativas consideradas: roteador próprio por `history` e hash
router. A biblioteca reduz código de navegação e mantém URLs legíveis; o custo é
uma dependência de runtime e a obrigação de configurar fallback no host estático.

### Validação — Ajv Draft 2020-12

Escolha: Ajv com `allErrors`, schema compilado uma vez e validações referenciais,
pedagógicas e musicais próprias depois da fronteira estrutural. Alternativas:
Zod (excelente para TypeScript, mas não é o artefato JSON Schema publicado) e
validador manual. O pacote bruto só vira `CoursePackage` depois dessa validação.

### Markdown — Marked mais DOMPurify

Escolha: Marked interpreta apenas Markdown e DOMPurify sanitiza o HTML antes da
renderização. Alternativas: parser React completo e autoria em HTML. A dupla é
pequena, auditável e preserva a separação entre conteúdo e interface.

### Persistência — idb sobre IndexedDB

Escolha: interfaces do domínio com adapters baseados no wrapper `idb`.
Alternativas: IndexedDB nativa (mais código incidental) e localStorage (limites,
operações síncronas e evolução difícil). Falhas mantêm a sessão em memória e a
exportação continua disponível.

### Qualidade — Vitest, Testing Library e Playwright

Escolha: Vitest para unidades/componentes no mesmo pipeline Vite, Testing Library
para comportamento acessível e Playwright para reload, persistência, tema, rotas e
viewport de 320 px. Alternativas: Jest e Cypress, ambos com mais configuração para
este projeto Vite pequeno.

### Offline — vite-plugin-pwa com Workbox

Escolha: service worker gerado, precache do shell, chunks e pacote de curso emitido,
com fallback de navegação para `/index.html`. Alternativa: service worker manual.
O gerador reduz risco de cache incompleto; mudanças de estratégia devem preservar
o acesso offline a cursos já abertos e nunca incluir progresso no cache HTTP.
