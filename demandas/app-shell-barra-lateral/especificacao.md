# AppShell com barra lateral de altura total e cabeçalho móvel contextual

> Demanda `app-shell-barra-lateral` · tipo: variante · status: planejada

## Propósito
Variante do AppShell em que a barra lateral ocupa a altura toda (marca, contexto do espaço, navegação agrupada com ícones e conta) e o celular tem cabeçalho com título da página e menu que fecha com Escape.

## Anatomia
Barra lateral fixa (sticky, 100dvh): marca; bloco de contexto do espaço de trabalho; navegação com rótulos de grupo e itens com ícone; rodapé com avatar, nome, papel e Sair. Área de trabalho: barra superior com área e título da página e ações (tema, perfil); `main`. No celular (≤ 760px): cabeçalho de uma faixa com marca, botão de menu, área/título e ações; o menu abre a navegação em painel.

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| brand | ReactNode | sim | — | Marca com link para o início. |
| context | { label: string; title: string; detail?: string } | não | — | Bloco de contexto do espaço. |
| groups | { label: string; items: NavItem & { icon?: ReactNode }[] }[] | sim | — | Navegação agrupada. |
| account | ReactNode | não | — | Rodapé da barra (avatar, nome, sair). |
| pageContext | { area: string; title: string } | sim | — | Área e título exibidos na barra superior e no cabeçalho móvel. |
| actions | ReactNode | não | — | Ações globais (tema, perfil). |

## Variantes
`sidebar` (esta) e a atual `header` do AppShell. Densidade focus para admin (já existente).

## Estados
Menu móvel fechado/aberto (aria-expanded); item atual (aria-current=page, violeta); hover nos itens; foco visível; navegação fecha o menu.

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| barra lateral | background | color.background.surface |
| barra lateral | border-inline-end | border.hairline + color.border.subtle |
| item | min-block-size | touch.target.min |
| item atual | background / color | color.identity.subtle / color.identity.primary |
| item hover | background | color.background.raised |
| espaços | padding / gap | space.100 … space.800 |
| avatar | tamanho | avatar.size.md |

## Acessibilidade
Um `main`; skip link para ele; `nav` com nome; botão "Abrir menu" com aria-controls/aria-expanded e botão "Fechar menu" dentro da gaveta, porque o resto da página fica inerte; Escape fecha e devolve o foco ao botão; alvos ≥ 44px; ordem de foco: marca, menu, contexto, navegação.

## Responsividade, RTL, tema e densidade
Desktop: barra 224–248px; tablet (≤ 1100px) estreita; ≤ 760px vira cabeçalho de uma faixa (≤ 64px) sem rolagem horizontal em 320px; propriedades lógicas para RTL; dark/light pelos semânticos.

## Microcopy
"Abrir menu" / "Fechar menu"; "Pular para o conteúdo"; rótulos de grupo curtos ("Trabalho", "Minha conta", "Gestão").

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| revisor | /, /projetos/, /projetos/novo/, /projetos/detalhe/, /assistente/, /conta/, /parceiros/, /admin/, /admin/atendimento/ | 1 | `web/components/AppNavigation.tsx + web/app/shell.css (.app-shell, .app-sidebar, .app-topbar, .app-mobile-header, .app-nav-link)` (comentário `inteiro-demand: app-shell-barra-lateral`) |
| saude-financeira | /#/visao, /#/lancamentos, /#/importar, /#/categorias, /#/oportunidades, /#/investimentos, /#/carteiras, /#/assistente, /#/conta | 1 | `public/index.html + public/styles.css (.shell, .shell__side, .topbar, .nav-list, .mobile-menu)` (comentário `inteiro-demand: app-shell-barra-lateral`) |
| lume | /#dashboard, /#campaigns, /#chat, /#insights, /#reports, /#explore, /#control, /#profile, /#admin | 1 | `ui/index.html` + `ui/app.css` (`.sidebar`, `.app-shell`, `--lume-sidebar-inline-size`, gaveta < 760px) (comentário `inteiro-demand: app-shell-barra-lateral`) |
| reelpost | /painel | 1 | templates/base.html (.in-app-shell.casca, .in-app-sidebar.lateral) |
| trader | / | 1 | frontend/src/App.tsx (.app-shell, .sidebar, .sidebar-bottom) |

### saude-financeira
Painel financeiro em HTML puro: barra lateral de altura total com marca e navegação com ícones; no topo da área principal, título da página, seletores de carteira e mês e a conta. No celular usa `details.in-mobile-nav` com Esc e fechamento ao navegar, implementados no projeto.

### lume
Painel de Google Ads em HTML puro (Spring Boot serve os estáticos). Pede duas variantes que o AppShell oficial não tem:
1. **Trilho de ícones** entre 760 e 1180px: a barra lateral encolhe para 195px e depois 84px/64px, os rótulos somem visualmente e o nome acessível fica em `aria-label`/`title` do link; grupo, contexto e nota da barra são ocultados.
2. **Gaveta de navegação abaixo de 760px**: a mesma barra vira painel deslizante `inline-start` (`min(18rem, 86vw)`, 100dvh) com scrim `color.overlay.scrim`, botão com `aria-expanded`/`aria-controls`, Escape fecha e devolve o foco, `prefers-reduced-motion` sem transição. A troca por `details.in-mobile-nav` mudaria a navegação já aprovada.
Camadas por token: scrim em `z.overlay`, painel em `z.modal`; movimento `motion.normal` + `ease.enter`. A largura da barra é um token de componente local (`--lume-sidebar-inline-size`) — candidata a `layout.sidebar.*` no IDS.

### reelpost e trader
Levantamento de 01/01/2027, em 390 e 1440 px. O reelpost parte de `in-app-shell` e acrescenta ação principal no topo da barra e grupos com título. O trader faz a barra inteira no projeto, com nove áreas e um aviso no rodapé.

## Alternativas avaliadas
AppShell oficial: cabeçalho no topo de largura total, sem bloco de contexto nem conta, menu móvel por `<details>` sem Escape nem retorno de foco e sem título contextual no celular. SideNav/Navigation: itens sem ícone e sem grupos.

## Critérios de aceite
- [ ] Componente React e classes CSS com tokens.
- [ ] Story, documentação em `docs/LIBRARY.md` e contrato no MCP `inteiro_get_component`.
- [ ] Testes de teclado, axe e revisão visual nos temas e densidades.
- [ ] Projetos de origem avisados para trocar a implementação provisória.
