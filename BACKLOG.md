# Backlog — Guitar Practice / Forma

Última revisão: 2026-08-18.

Este documento é a fila de trabalho do próximo agente. Ele complementa o
[`ENTRYPOINT.md`](./ENTRYPOINT.md): o ENTRYPOINT descreve a visão e a arquitetura;
este arquivo registra lacunas observadas no código atual, sua prioridade e a
definição de pronto.

## Como começar

1. Leia `ENTRYPOINT.md`, `docs/PRODUCT_SPEC.md`, `docs/ARCHITECTURE.md` e este
   backlog, nessa ordem.
2. Execute a baseline antes de alterar código:

   ```bash
   npm ci
   npm run typecheck
   npm run validate:course
   npm test
   npm run build
   npm run build-storybook
   npx playwright install chromium
   npm run test:e2e
   ```

3. Trabalhe verticalmente e mantenha conteúdo, motor, renderers e persistência
   independentes.
4. Para cada item concluído, adicione ou atualize testes, Storybook e documentação.

## Estado verificado

- O curso publicado possui 10 módulos, 20 aulas, 56 blocos e os 17 tipos do MVP.
- Load, validação, normalização, renderização, progresso, prática e revisão estão
  conectados.
- IndexedDB, exportação/importação, PWA, rotas profundas e temas funcionam.
- A baseline de 2026-08-18 tinha 29 testes Vitest e 10 cenários Playwright verdes.
- O áudio musical ainda é um protótipo: notas do braço não soam; “Ouvir rota” só
  anima; `audio` e `backing-track` usam osciladores simples.

## P0 — correção musical e áudio funcional

### AUD-001 — Criar um domínio de pitch testável

- [ ] Extrair de `BlockRenderer.tsx` a teoria hoje embutida em
  `buildFretboardNotes` para `src/music-domain/`.
- [ ] Representar pitch por MIDI/frequência e preservar grafia musical correta.
- [ ] Corrigir a normalização atual de bemóis: `Bb` não pode virar `B#`.
- [ ] Calcular pitch pela afinação, índice da corda e casa, incluindo afinações
  alternativas declaradas pelo curso.
- [ ] Testar cordas soltas, casas 0/12/24, sustenidos, bemóis e afinações
  alternativas.

Aceite: uma função pura devolve nota, oitava, MIDI e frequência corretos para
qualquer corda/casa válida e possui testes de fronteira.

### AUD-002 — Fazer as notas do braço produzirem som

- [ ] Adicionar callback de reprodução aos botões `.fret-note`.
- [ ] Permitir acionamento por mouse, toque, Enter e Espaço sem duplicar eventos.
- [ ] Criar envelope curto com ataque/release sem estalos e limitar ganho seguro.
- [ ] Reutilizar um `AudioContext` por sessão e encerrá-lo corretamente no unmount.
- [ ] Mostrar estado visual e acessível enquanto a nota soa.
- [ ] Respeitar `controls.allowPlayback`; quando falso, não oferecer ação sonora.

Aceite: cada nota audível corresponde à corda/casa anunciada, funciona por teclado
e não deixa osciladores ou contexts órfãos.

### AUD-003 — Implementar “Ouvir rota” de verdade

- [ ] Separar a rota musical da regra provisória `fret === limite || grau === 1`.
- [ ] Permitir que o JSON forneça uma sequência explícita e validar referências.
- [ ] Tocar a sequência com pitch e duração corretos.
- [ ] Sincronizar highlight, áudio, play/pause, replay e cancelamento.
- [ ] Interromper a sequência ao trocar de aula, modo ou curso.
- [ ] Respeitar `prefers-reduced-motion` sem remover feedback de estado.

Aceite: “Ouvir rota” toca exatamente a sequência publicada e o foco/estado são
compreensíveis sem depender apenas de animação.

### AUD-004 — Corrigir a geometria do braço

- [ ] Remover `ranges` e as seis colunas fixas `5–18` de `Fretboard.tsx`.
- [ ] Renderizar integralmente `fretRange.from`/`to`, inclusive `0–12` da primeira
  aula.
- [ ] Mostrar múltiplas notas por região em vez de escolher apenas o primeiro
  resultado de `find`.
- [ ] Derivar nomes e ordem das cordas da afinação recebida.
- [ ] Manter leitura em 320 px com scroll horizontal explícito e cabeçalho fixo
  quando útil.
- [ ] Adicionar testes para ranges 0–12, 5–17 e afinações não padrão.

Aceite: rótulos, cordas, casas e notas exibidas correspondem exatamente ao JSON.

### AUD-005 — Substituir players provisórios por mídia musical

- [ ] Criar uma interface de player que trate `CourseAsset.src` em vez de ignorá-lo.
- [ ] Suportar arquivos locais empacotados e URLs remotas permitidas.
- [ ] Definir a estratégia para assets `generated://` ou removê-los da versão
  publicada.
- [ ] Implementar preload, loading, erro, retry, duração, progresso, seek e stop.
- [ ] Implementar `playbackRates` e pontos `loop.startSeconds/endSeconds`.
- [ ] Garantir que assets usados offline sejam armazenados/cacheados explicitamente.
- [ ] Documentar formato, tamanho máximo, CORS e licenças aceitas.

Aceite: os blocos `audio` reproduzem o asset referenciado, mostram falhas legíveis
e continuam úteis offline depois do primeiro carregamento.

### AUD-006 — Implementar backing tracks reais

- [ ] Remover o comportamento que transforma BPM em frequência de oscilador.
- [ ] Reproduzir áudio real ou um arranjo gerado que execute a harmonia declarada.
- [ ] Implementar count-in, loop sem gap, mudança de tempo e transposição quando
  habilitados no JSON.
- [ ] Sincronizar o acorde atual com o áudio.
- [ ] Preservar pitch ao alterar tempo, salvo quando o conteúdo pedir o contrário.
- [ ] Adicionar volume, mute e recuperação após suspensão do `AudioContext`.

Aceite: o vamp `Am7 → D7` soa como a progressão publicada e seus controles não
alteram pitch indevidamente.

### AUD-007 — Completar o metrônomo

- [ ] Aplicar `subdivision`, não apenas um intervalo por beat.
- [ ] Implementar `allowTapTempo` com cálculo robusto e reset de amostras antigas.
- [ ] Validar e tocar `accentPattern` em todas as subdivisões.
- [ ] Oferecer gap click programável para a aula que o descreve.
- [ ] Corrigir drift usando scheduling antecipado do Web Audio em vez de depender
  apenas de `setInterval`.
- [ ] Testar start/stop, troca de BPM e cleanup.

Aceite: o metrônomo mantém tempo estável em aba ativa e representa corretamente
pulso, subdivisão e acentos.

### AUD-008 — QA e licenciamento dos assets sonoros

- [ ] Produzir ou selecionar gravações/samples finais.
- [ ] Registrar licença e atribuição reais para cada asset.
- [ ] Fazer revisão musical humana de pitch, timbre, loops e progressões.
- [ ] Normalizar loudness e evitar clipping entre player, backing e metrônomo.
- [ ] Incluir transcript/descrição equivalente para conteúdo auditivo essencial.

Aceite: nenhum asset de produção é placeholder e todos possuem proveniência
auditável.

## P1 — integridade do produto local-first

### DATA-001 — Endurecer importação de cursos

- [ ] Adicionar timeout, limite de tamanho e cancelamento ao loader por URL.
- [ ] Explicar erros de CORS e rede separadamente de JSON inválido.
- [ ] Exibir preview de metadados, warnings e versão antes de instalar.
- [ ] Impedir downgrade/sobrescrita silenciosa e oferecer rollback da versão anterior.
- [ ] Testar arquivo válido, arquivo inválido, URL válida, erro HTTP e pacote que
  falha após um curso já instalado.

### DATA-002 — Validar importação de progresso pelo schema

- [ ] Validar `ProgressExport` com `schemas/progress.schema.json` antes do cast.
- [ ] Trocar `window.confirm` por diálogo acessível e testável.
- [ ] Exibir diff/resumo antes da substituição.
- [ ] Fazer a gravação de importação de forma atômica e manter backup recuperável.
- [ ] Testar incompatibilidade, cancelamento, substituição e rollback.

### DATA-003 — Ciclo de vida de cursos instalados

- [ ] Adicionar atualização, desinstalação e exportação por curso.
- [ ] Nunca apagar progresso junto com o curso sem confirmação distinta.
- [ ] Tratar curso solicitado por deep link que não está instalado.
- [ ] Melhorar seleção/troca entre múltiplos cursos.
- [ ] Exibir versão instalada, atualização disponível e migrações necessárias.

### DATA-004 — Evoluir storage e migrações

- [ ] Versionar o banco IndexedDB e escrever migrações de stores/índices.
- [ ] Cobrir indisponibilidade, quota excedida e transação abortada.
- [ ] Tornar explícito o repositório em memória usado no modo degradado.
- [ ] Permitir backup completo de cursos, progresso, notas e preferências.
- [ ] Testar migrações encadeadas, IDs removidos e versões sem caminho de migração.

### REV-001 — Melhorar domínio e fila de revisão

- [ ] Separar tentativa, conclusão, domínio e revisão vencida na UI e no domínio.
- [ ] Calcular próxima revisão a partir de precisão, relaxamento, musicalidade,
  tentativas e tempo desde a prática — não somente `completedAt`.
- [ ] Registrar resultado de uma revisão e ajustar o próximo intervalo.
- [ ] Explicar ao aluno por que cada item está na fila.
- [ ] Testar relógio/fuso horário e mudanças de data.

### PRA-001 — Completar diário de prática

- [ ] Exibir histórico por dia, exercício e curso.
- [ ] Permitir editar observação e corrigir registro acidental sem perder auditoria.
- [ ] Adicionar filtros e resumo de tendência sem transformar BPM no único indicador.
- [ ] Ligar a sessão à revisão correspondente.
- [ ] Testar duração real, pausa/retomada e múltiplas sessões no mesmo dia.

### PWA-001 — Offline para cursos importados e mídia

- [ ] Confirmar que pacotes importados e seus assets ficam disponíveis offline.
- [ ] Criar política de cache/versionamento para mídia grande.
- [ ] Exibir status offline, download em andamento, espaço usado e remoção segura.
- [ ] Tratar atualização do service worker sem perder estado em edição.
- [ ] Testar instalação, atualização e reload offline em um contexto novo.

## P1 — qualidade, acessibilidade e segurança

### TST-001 — Ampliar testes dos 17 renderers

- [ ] Cobrir interação, estado vazio/erro/concluído e evento emitido por renderer.
- [ ] Cobrir controles de áudio com uma abstração de Web Audio injetável.
- [ ] Adicionar testes de timer com relógio falso e cleanup.
- [ ] Testar quiz de múltipla escolha, checklist e self-assessment.
- [ ] Cobrir os temas claro/escuro no catálogo, não apenas renderização estática.

### TST-002 — Completar fluxos E2E

- [ ] Instalar curso por arquivo e recuperar pacote inválido.
- [ ] Importar/exportar progresso e confirmar sobrescrita.
- [ ] Trocar entre dois cursos e recarregar deep links.
- [ ] Simular falha/quota de storage.
- [ ] Validar controles sonoros, stop e navegação entre aulas.
- [ ] Executar smoke em Chromium, Firefox e WebKit; manter o perfil de 320 px.

### A11Y-001 — Auditoria manual e cobertura ampliada

- [ ] Fazer percurso completo apenas por teclado.
- [ ] Testar VoiceOver e pelo menos um leitor de tela adicional.
- [ ] Rodar axe nas páginas de curso, prática, biblioteca, importação e settings.
- [ ] Verificar anúncios de player, timer, metrônomo, quiz e erros de importação.
- [ ] Garantir alternativas para informação transmitida por cor, som ou movimento.

### SEC-001 — Endurecer superfícies de conteúdo não confiável

- [ ] Definir limite de tamanho/profundidade para JSON e Markdown.
- [ ] Revisar configuração do DOMPurify e bloquear esquemas/URLs perigosos.
- [ ] Definir allowlist de protocolos e política de assets remotos.
- [ ] Adicionar CSP e cabeçalhos de segurança ao servidor de produção.
- [ ] Criar testes de carga maliciosa, asset URL, Markdown e importação.
- [ ] Habilitar Dependabot/code scanning no GitHub após revisar o ruído esperado.

### OBS-001 — Erros recuperáveis e diagnóstico

- [ ] Adicionar Error Boundary por rota/bloco com ação de recuperação.
- [ ] Preservar contexto útil sem expor o pacote ou dados do aluno em logs.
- [ ] Criar uma tela de diagnóstico/exportação local voluntária.
- [ ] Eliminar `catch` silencioso no bootstrap e distinguir storage, rede e schema.

## P2 — manutenção, performance e experiência editorial

### PERF-001 — Reduzir bundle inicial

- [ ] Medir composição do chunk principal, atualmente acima do warning de 500 kB.
- [ ] Lazy-loadar páginas, Ajv/schema, importação e ferramentas pesadas.
- [ ] Definir budgets de JS/CSS e verificá-los no CI.
- [ ] Medir Core Web Vitals em desktop e dispositivo móvel real.

### DX-001 — Ferramentas de manutenção

- [ ] Adicionar formatter/linter e scripts `lint`/`format:check`.
- [ ] Definir política para dependências declaradas como `latest`.
- [ ] Adicionar cobertura com thresholds úteis, sem perseguir porcentagem vazia.
- [ ] Dividir `pages.tsx`, `BlockRenderer.tsx` e o CSS global por domínio.
- [ ] Remover `src/data/demoCourse.ts` quando nenhuma story depender do legado.

### VIS-001 — Regressão visual

- [ ] Automatizar screenshots de claro, escuro e 320 px.
- [ ] Adicionar interação às stories dos componentes públicos.
- [ ] Revisar contraste e layout quando os controles de áudio forem incluídos.
- [ ] Definir processo explícito para aceitar uma atualização das referências.

### DOC-001 — Documentação e publicação

- [ ] Manter README, schemas, catálogo e arquitetura sincronizados com o runtime.
- [ ] Criar changelog e processo de release para curso e aplicação separadamente.
- [ ] Decidir e adicionar uma licença antes de aceitar contribuições externas; até
  lá, o repositório público não concede licença de reutilização.
- [ ] Documentar autoria/validação de um novo pacote de curso do zero.
- [ ] Publicar uma demo sem depender de endereço privado do tailnet, se desejado.

### CONTENT-001 — Revisão editorial do curso 1.0

- [ ] Fazer revisão musical humana aula a aula.
- [ ] Validar terminologia, dificuldade, duração e critérios de sucesso com alunos.
- [ ] Revisar fórmulas, digitações, tablaturas e voicings contra fontes confiáveis.
- [ ] Substituir conteúdo genérico onde a atividade não demonstra a habilidade.
- [ ] Versionar correções com migrações quando IDs publicados mudarem.

## Fora do escopo atual

Não iniciar estes itens sem uma nova decisão de produto: autenticação, sincronização
em nuvem, backend, editor visual completo, análise por microfone, MIDI, IA de
autoria, marketplace ou gamificação competitiva. Eles são expansões, não bugs do
MVP local-first.

## Definição global de pronto

Um item só pode ser marcado como concluído quando:

- a regra está implementada fora de componentes quando pertence ao domínio;
- testes relevantes falham antes e passam depois da mudança;
- typecheck, Vitest, build, Storybook e Playwright permanecem verdes;
- teclado, 320 px, claro/escuro e offline foram considerados;
- schema, tipos, renderer, stories e documentação continuam alinhados;
- nenhuma migração ou atualização apaga progresso silenciosamente.
