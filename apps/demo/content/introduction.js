import { code, commitNote, doDont, page, reflection } from "./format.js";

export const introductionPages = [
  page({
    id: "introduction/overview",
    title: "O que é o INTEIRO",
    lede: "Sistema de identidade pessoal para dar forma à tensão — não para apagá-la. Referência de linguagem, tokens e recipes de implementação.",
    keywords: ["inteiro", "identidade", "costura", "manifesto", "ecossistema", "limites"],
    status: "implementado",
    source: "deep-research-report.md · docs/BRAND.md",
    sections: [
      {
        id: "definicao",
        title: "Definição",
        html: `
          <blockquote class="manifesto in-voice-signal">Não eliminar a tensão. Dar forma a ela.</blockquote>
          <p>INTEIRO não é uma personalidade artificialmente perfeita, nem uma marca que precisa parecer profunda. É a infraestrutura visual de alguém que pensa de modo estruturado, questiona premissas e reconhece conflito sem dissolver a estrutura.</p>
          <p>O repositório transforma o documento mestre em artefatos instaláveis: tokens DTCG 2025.10, CSS, CLI, API para agentes, MCP e recipes. O IDS está na versão <span class="in-voice-machine">1.2.0</span>; o catálogo de tokens passa a <span class="in-voice-machine">1.1.0</span>. Os pacotes são instalados pelo monorepo ou por tarball local.</p>
          ${reflection("<p>Inteiro não é não ter partes em conflito. É conseguir fazê-las pertencer ao mesmo sistema.</p>")}
        `
      },
      {
        id: "manifesto",
        title: "Manifesto",
        html: `${reflection("<p>Inteiro não é quem resolveu os próprios conflitos. É quem construiu um lugar onde eles conseguem conviver. Defendo o que acredito e deixo a porta aberta para mudar. Vou fundo, e volto para explicar. Construo para usar, não para me esconder na obra. Erro, conserto e sigo. E sei a hora de parar.</p>")}`
      },
      {
        id: "por-que",
        title: "Por que existe",
        html: `
          <p>Sem um contrato, violeta vira “cor de tecnologia” e laranja vira accent genérico. O sistema existe para que cada sinal tenha um papel estreito:</p>
          <ul>
            <li><strong>Violeta</strong> — estou escolhendo.</li>
            <li><strong>Laranja</strong> — estou tornando real.</li>
            <li><strong>Recursive</strong> — a mesma voz, do racional ao humano.</li>
            <li><strong>Costura</strong> — duas verdades no mesmo sistema.</li>
            <li><strong>Calm / focus</strong> — respirar ou operar, sem trocar de pessoa.</li>
          </ul>
          <p>A estrutura pesa mais que a expressão. A interface deve ficar mais interessante com o tempo, não mais impressionante em cinco segundos.</p>
        `
      },
      {
        id: "para-quem",
        title: "Para quem",
        html: `
          <p>Para quem implementa interfaces desta identidade: desenvolvedores, designers e agentes de IA que precisam decidir sem descaracterizar o sistema.</p>
          <p>Não é um kit de marketing, um dashboard administrativo nem uma biblioteca React completa. O produto declarável hoje é um contrato: tokens, CSS e recipes em <span class="in-voice-machine">@inteiro/agent-core</span>.</p>
          ${commitNote("<p>Use INTEIRO quando a interface precisa distinguir escolha, compromisso com o mundo e interpretação. Não use quando o produto pede outra personalidade, outro idioma visual ou uma suíte de componentes que este repositório ainda não implementa.</p>")}
        `
      },
      {
        id: "limites",
        title: "Limites",
        html: `
          <ul>
            <li>Não há pacote npm público. A instalação é local ou por tarball.</li>
            <li>A biblioteca React inclui Button, TextField, Dialog, tabelas, gráficos e templates. Consulte a Biblioteca React e o Storybook.</li>
            <li>Classes CSS publicadas: botão, campo, card, badge, vozes e agrupamentos.</li>
            <li>Dialog, tabela, navegação, empty state e loading são recipes — especificação com passos, sem classe <span class="in-voice-machine">.in-*</span> própria.</li>
            <li>IconButton, Textarea, Select, Checkbox, Radio, Switch, Tabs, Toast, Tooltip, Popover, Drawer, Pagination e similares não existem no catálogo. Não devem ser inventados como se já fizessem parte do sistema.</li>
          </ul>
          <p>O mapa completo está no <a href="#/components/catalog">catálogo</a>.</p>
        `
      },
      {
        id: "ecossistema",
        title: "Ecossistema",
        html: `
          <div class="table-wrap">
            <table>
              <thead><tr><th>Pacote</th><th>Função</th><th>Status</th></tr></thead>
              <tbody>
                <tr><td><code>@inteiro/tokens</code></td><td>Catálogo DTCG, CSS, JSON, TS, SCSS, Flutter, Swift, Tailwind</td><td>Implementado</td></tr>
                <tr><td><code>@inteiro/design-system</code></td><td>CSS de recipes e reexportação do núcleo</td><td>Implementado</td></tr>
                <tr><td><code>@inteiro/cli</code></td><td><code>inteiro init</code>, <code>doctor</code>, <code>tokens</code>, <code>agents</code></td><td>Implementado</td></tr>
                <tr><td><code>@inteiro/agent-core</code></td><td>explain, search, recipes, guidelines, audit, visual review</td><td>Implementado</td></tr>
                <tr><td><code>@inteiro/mcp</code></td><td>Servidor stdio: tokens, recipes, riscos de layout e plano de revisão visual por rota</td><td>Implementado</td></tr>
                <tr><td><code>@inteiro/react</code></td><td>Biblioteca, templates e temas por CSS variables</td><td>Implementado</td></tr>
                <tr><td><code>@inteiro/skills</code></td><td>Geração de SKILL.md</td><td>Implementado</td></tr>
                <tr><td><code>@inteiro/adapter-*</code></td><td>Codex, Claude, Devin, Cursor, Pi, Hermes</td><td>Adaptadores; harness nativo não validado nesta sessão</td></tr>
              </tbody>
            </table>
          </div>
          <p>Fonte de identidade: <span class="in-voice-machine">deep-research-report.md</span>. Fonte de tokens: <span class="in-voice-machine">packages/tokens/source/catalog.json</span>. Arquivos em <span class="in-voice-machine">dist/</span> e <span class="in-voice-machine">docs/tokens/generated/</span> são gerados.</p>
        `
      }
    ]
  }),
  page({
    id: "introduction/principles",
    title: "Princípios",
    lede: "Oito leis, sete tensões e uma prática sugerida para cada tensão. Cada lei tem consequência, exemplo e contraexemplo.",
    keywords: ["princípios", "leis", "tensão", "costura", "densidade", "assimetría"],
    status: "misto",
    source: "deep-research-report.md · docs/BRAND.md",
    sections: [
      {
        id: "leis",
        title: "As oito leis",
        html: `
          <p>O princípio central aprovado: INTEIRO não resolve tensão eliminando um dos lados. Cria estrutura suficiente para que os dois existam.</p>
          <article class="principle">
            <h3 id="estrutura-silenciosa">A estrutura deve ser silenciosa</h3>
            <p><strong>Definição.</strong> Grid, alinhamento, tokens e hierarquia são rigorosos e não chamam atenção para si.</p>
            <p><strong>Consequência.</strong> Espaçamento sai da escala. Sombra não substitui superfície e borda.</p>
            ${doDont(
              "<p>Card com surface, hairline e <code>radius.lg</code>. O olho vai para o conteúdo.</p>",
              "<p>Card com glow, glass e gradiente para “parecer sistema de design”.</p>"
            )}
          </article>
          <article class="principle">
            <h3 id="pontos-de-decisao">A personalidade aparece em pontos de decisão e de cuidado</h3>
            <p><strong>Definição.</strong> Violeta e laranja marcam escolha e compromisso. O resto permanece neutro.</p>
            <p><strong>Consequência.</strong> Um primary por contexto. Commit só quando a ação sai para o mundo. No erro e na dúvida, o cuidado aparece no texto e na saída oferecida, não em mais cor.</p>
            ${doDont(
              "<p><button class=\"in-button in-button--primary\" type=\"button\">Salvar rascunho</button> <button class=\"in-button in-button--commit\" type=\"button\">Publicar</button></p>",
              "<p>Quatro botões violet, ou um gráfico inteiro laranja “porque é a marca”.</p>"
            )}
          </article>
          <article class="principle">
            <h3 id="densidade">Densidade é permitida; desordem não</h3>
            <p><strong>Definição.</strong> Um dashboard pode carregar muita informação. A prioridade perceptiva é que organiza.</p>
            <p><strong>Consequência.</strong> <code>data-in-density="focus"</code> aproxima. Não reduz o corpo a 10px nem esconde dados para “limpar”.</p>
            ${doDont(
              "<p>Métricas em voz machine, interpretação em voz rational, Costura só na anomalia.</p>",
              "<p>Esconder a anomalia num tooltip decorativo para o overview parecer calmo.</p>"
            )}
          </article>
          <article class="principle">
            <h3 id="assimetria">Assimetria só quando comunica tensão</h3>
            <p><strong>Definição.</strong> O layout-base é estável. A Costura — <code>border-inline-start</code> de 2px — é o corte.</p>
            <p><strong>Consequência.</strong> Costura em quatro situações: reflexão editorial, informação que muda interpretação, conflito entre alternativas, transição de contexto.</p>
            ${doDont(
              "<p>A Costura sobrevive a RTL porque usa propriedade lógica, não <code>border-left</code>.</p>",
              "<p>Costura em todo card do dashboard.</p>"
            )}
          </article>
          <article class="principle">
            <h3 id="nao-performar">O sistema nunca performa inteligência</h3>
            <p><strong>Definição.</strong> Sem frase rebuscada para parecer profundo, sem terminal falso, sem hexadecimal como decoração, sem jargão onde uma palavra serve.</p>
            <p><strong>Consequência.</strong> Microcopy diz o que aconteceu, por quê se souber, e o que fazer.</p>
            ${doDont(
              "<p>Não foi possível salvar. A conexão foi interrompida antes da confirmação.</p>",
              "<p>Oops! Algo deu errado.</p>"
            )}
          </article>
          <article class="principle">
            <h3 id="mecanismo-aberto">O mecanismo pode ser aberto</h3>
            <p><strong>Definição.</strong> Um número calculado ou uma conclusão do sistema pode mostrar de onde veio.</p>
            <p><strong>Consequência.</strong> O valor vem primeiro. A conta fica a um clique e só aparece quando o dado existe.</p>
            ${doDont(
              "<p>“18 ms”, com “Como foi calculado” logo abaixo.</p>",
              "<p>“Calculado por IA”, sem dizer com quais dados.</p>"
            )}
          </article>
          <article class="principle">
            <h3 id="emocao-e-fato">A emoção acompanha o fato</h3>
            <p><strong>Definição.</strong> A reação vem depois do fato e na mesma medida.</p>
            <p><strong>Consequência.</strong> O sucesso só aparece depois da confirmação. Um detalhe recebe uma linha; um marco pode receber destaque.</p>
            ${doDont(
              "<p>“Publicado às 15:10”, depois que o servidor confirma.</p>",
              "<p>“Tudo certo!” enquanto ainda está publicando.</p>"
            )}
          </article>
          <article class="principle">
            <h3 id="humor">O humor alivia, nunca diminui</h3>
            <p><strong>Definição.</strong> O humor é leve, raro e nunca acontece às custas de alguém.</p>
            <p><strong>Consequência.</strong> Cabe em boas-vindas, estado vazio e peças de expressão. Fica fora de erro, exclusão, dinheiro e espera. A informação continua completa sem a graça.</p>
            ${doDont(
              "<p>“Nenhum rascunho ainda. A página em branco está se achando.” e o botão “Criar rascunho”.</p>",
              "<p>“Ops, você quebrou alguma coisa!”</p>"
            )}
          </article>
        `
      },
      {
        id: "sem-traco-proprio",
        title: "O INTEIRO não tem um traço próprio",
        html: `
          <p>A identidade está no layout, na cor, na tipografia, na Costura e no texto. Nenhum estilo de desenho faz parte dela, e nenhum projeto é obrigado a usar ilustração.</p>
          <p>Cada projeto escolhe se usa imagem e em que estilo. Os traços do kit de vídeo são opções daquele kit.</p>
        `
      },
      {
        id: "praticas",
        title: "Práticas sugeridas",
        html: `
          <p>Ideias que combinam com a identidade, uma para cada tensão. São sugestões: cada produto decide se e como usa.</p>
          <ul>
            <li><strong>Dizer sem culpar.</strong> Diga a verdade e o próximo passo, sem apontar a pessoa: “O arquivo passa de 10 MB. Envie um menor.”, e não “Você enviou um arquivo inválido”.</li>
            <li><strong>Mostrar a revisão.</strong> Diga o que mudou uma conclusão e o que falta saber. Veja <a href="#/components/library/reading">Reading</a>.</li>
            <li><strong>Oferecer outra saída.</strong> Quando a falha se repete, diga o que houve com o texto da pessoa. Veja <a href="#/components/library/failure">Failure</a>.</li>
            <li><strong>Dizer que acabou.</strong> Quando não há mais nada a fazer, diga isso e pare: “Tudo revisado às 14:10. Nada espera você.” Sem sugerir outra tarefa.</li>
            <li><strong>Deixar desfazer.</strong> Quando a ação tem volta, faça e ofereça desfazer, em vez de pedir confirmação. Quando não tem, confirme antes.</li>
            <li><strong>Abrir o mecanismo.</strong> Deixe a conta de um número a um clique. Veja <a href="#/components/library/mechanism">Mechanism</a>.</li>
            <li><strong>Partir de um uso real.</strong> Antes de criar um componente, mostre a tela de um produto que precisa dele. Depois, use-o nela.</li>
          </ul>
          <h3 id="exemplo-desfazer">Exemplo: deixar desfazer</h3>
          <div class="component-example" data-component-example="Undo"></div>
        `
      },
      {
        id: "tensoes-propostas",
        title: "As sete tensões",
        html: `
          <p>As tensões dizem de quem é esta identidade. Nenhum lado vence: o sistema dá forma aos dois.</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Tensão</th><th>O que quer dizer</th><th>Prática sugerida</th></tr></thead>
              <tbody>
                <tr><td>Autenticidade × Vínculo</td><td>Dizer a verdade sem ferir a relação.</td><td>Dizer sem culpar</td></tr>
                <tr><td>Convicção × Revisão</td><td>Sustentar uma posição e mudar quando o dado muda.</td><td>Mostrar a revisão</td></tr>
                <tr><td>Autonomia × Amparo</td><td>Conseguir sozinho, sem ficar sozinho.</td><td>Oferecer outra saída</td></tr>
                <tr><td>Excelência × Presença</td><td>Fazer bem e saber a hora de parar.</td><td>Dizer que acabou</td></tr>
                <tr><td>Justiça × Graça</td><td>Ter regra e permitir recomeçar.</td><td>Deixar desfazer</td></tr>
                <tr><td>Profundidade × Clareza</td><td>Ir fundo e voltar para explicar.</td><td>Abrir o mecanismo</td></tr>
                <tr><td>Construir × Praticar</td><td>Fazer a ferramenta e de fato usá-la.</td><td>Partir de um uso real</td></tr>
              </tbody>
            </table>
          </div>
        `
      }
    ]
  })
];
