# Seletor de arquivo

> Demanda `seletor-de-arquivo` · tipo: componente · status: planejada

## Propósito
Campo de arquivo com botão visível no padrão INTEIRO e o nome do arquivo escolhido, mantendo o input nativo acessível.

## Anatomia
Rótulo do campo (`in-field__label`); input `type=file` nativo, visualmente sobreposto ao botão; botão secundário "Escolher arquivo(s)"; texto com o(s) nome(s) selecionado(s) ou "Nenhum arquivo selecionado"; mensagem de ajuda/erro.

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| label | string | sim | — | Nome do campo. |
| accept | string | não | — | Tipos aceitos. |
| multiple | boolean | não | false | Vários arquivos. |
| helpText / error | string | não | — | Ajuda e erro (in-field__message). |
| onChange | (files: File[]) => void | sim | — | Seleção. |

## Variantes
Simples e múltiplo. Arrastar e soltar fica fora desta demanda.

## Estados
rest, hover, focus-visible (anel no botão), disabled, error (mensagem textual + aria-invalid), com seleção.

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| botão | estilo | componente Button secondary |
| texto da seleção | color | color.text.secondary |
| anel de foco | outline | border.focus + color.focus.ring |
| espaço | gap | space.200 |

## Acessibilidade
O input nativo recebe foco e nome pelo rótulo (aria-labelledby); botão e texto de seleção são aria-hidden para não duplicar; mudança de seleção anunciada pelo próprio input; alvo ≥ 44px.

## Responsividade, RTL, tema e densidade
Em 320px botão e nome quebram em duas linhas; nomes longos quebram sem empurrar a página.

## Microcopy
"Escolher arquivo", "Escolher arquivos", "Nenhum arquivo selecionado".

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| revisor | /projetos/novo/, /projetos/detalhe/, /conta/atendimento/ | 3 | `web/components/FilePicker.tsx + web/app/file-picker.css` (comentário `inteiro-demand: seletor-de-arquivo`) |
| saude-financeira | /#/importar, /#/assistente | 2 | `public/js/views/import.js + public/styles.css (.dropzone); public/js/views/chat.js (anexo)` (comentário `inteiro-demand: seletor-de-arquivo`) |
| reelpost | /painel/publicacoes/nova, /painel/publicacoes | 3 | templates/publicacao-nova.html e publicacao.html; painel.css estiliza ::file-selector-button |
| interview | /interviews/documents | 2 | src/app/interviews/documents/documents-form.tsx; src/components/study/study-page-editor.tsx |
| trader | / (Dados) | 7 | frontend/src: CoverageFileRepair, DataImports, DataLibrary, ReferenceDataWorkspace, SourceFileImport e TaskMeasurement |

### saude-financeira
Variante área de soltar (drag-and-drop) com botão primário, múltiplos arquivos e estado `is-over`; no assistente, botão ghost que abre o seletor e mostra os anexos como Badge com remoção.

### reelpost, interview e trader
Usam o controle nativo. O texto "Nenhum arquivo escolhido" é cortado em 390 px no reelpost. O trader envia arquivos grandes e precisa de progresso, pausa e retomada.

## Alternativas avaliadas
TextField com type=file mostra o controle nativo do navegador, fora da identidade e diferente entre navegadores.

## Critérios de aceite
- [ ] Componente React e classes CSS com tokens.
- [ ] Story, documentação em `docs/LIBRARY.md` e contrato no MCP `inteiro_get_component`.
- [ ] Testes de teclado, axe e revisão visual nos temas e densidades.
- [ ] Projetos de origem avisados para trocar a implementação provisória.
