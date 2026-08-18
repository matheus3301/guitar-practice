# Catálogo de blocos e eventos

Todos os renderers recebem `{ block, context }`. O contexto contém somente dados
normalizados, IDs concluídos e a função `emit`; nenhum componente acessa IndexedDB.

| Bloco | Estado vazio/erro | Evento emitido |
|---|---|---|
| `heading`, `text`, `callout`, `divider`, `table`, `comparison` | texto ou coleção vazia é barrado pelo schema | nenhum |
| `fretboard`, `chord-diagram`, `tablature` | fórmula/referência inválida é barrada; tablatura sem notas mostra instrução | nenhum |
| `audio`, `backing-track` | asset ausente mostra o ID solicitado; fonte sintética funciona offline | nenhum |
| `metronome` | limites inválidos são barrados | nenhum; ferramenta efêmera |
| `timer` | duração inválida é barrada | `block.completed` ao chegar a zero |
| `practice` | sem critérios é barrado; passos vazios ainda aceitam registro deliberado | `practice.logged`, com BPM limpo, duração, precisão, relaxamento e musicalidade |
| `quiz` | pergunta/opções vazias são barradas | `assessment.submitted` com pontuação |
| `self-assessment` | escala curta é barrada | `block.completed` com valor escolhido |
| `checklist` | lista vazia é barrada | `block.completed` quando todos os itens obrigatórios são marcados |
| tipo futuro/desconhecido | fallback editorial preserva dados e mostra diagnóstico somente em desenvolvimento | nenhum |

As histórias `Blocks/MVP catalog` apresentam cada bloco individualmente em claro e
escuro. Testes de componente usam blocos do curso publicado, incluindo Markdown
malicioso, fallback desconhecido e envio acessível do quiz.
