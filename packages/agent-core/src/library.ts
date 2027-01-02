import componentProps from "./component-props.json" with { type: "json" };
export interface ComponentContract {
  name: string;
  category: string;
  import: string;
  css: string;
  example: string;
  accessibility: string[];
  states: string[];
  /** Quando escolher este componente e quando preferir outro. */
  when?: string;
  /** Uso fora do React, com a mesma marcação: função que devolve HTML, script e eventos que sobem pela página. */
  html: {
    import: string;
    script: string;
    events?: string[];
    /** Gráficos de análise: tipo em `data-in-chart` e página com a marcação completa. */
    type?: string;
    reference?: string;
  };
  props: { name: string; required: boolean; type: string }[];
}
const groups: Record<string, string[]> = {
  actions: ["Button", "IconButton"],
  forms: [
    "TextField",
    "PasswordField",
    "CodeField",
    "Textarea",
    "Select",
    "MultiSelect",
    "Search",
    "Checkbox",
    "Radio",
    "Switch",
    "FileField",
    "ThemeChoice",
    "DatePicker",
    "TimePicker",
    "Form",
    "FormSection",
    "FormFooter",
    "InlineEdit",
  ],
  display: [
    "Badge",
    "Tag",
    "Avatar",
    "AvatarGroup",
    "Card",
    "CardHeader",
    "CardBody",
    "CardFooter",
    "Panel",
    "Heading",
    "Text",
    "Code",
    "CodeBlock",
    "List",
    "Grid",
  ],
  overlays: ["Dialog", "Drawer", "Tooltip", "Popover"],
  feedback: [
    "Alert",
    "Banner",
    "Toast",
    "Failure",
    "Progress",
    "Spinner",
    "Skeleton",
  ],
  navigation: [
    "Navigation",
    "SideNav",
    "SectionNav",
    "Breadcrumbs",
    "Tabs",
    "Pagination",
  ],
  data: [
    "Kpi",
    "Mechanism",
    "Reading",
    "DataTable",
    "MonthCalendar",
    "Chart",
    "DotChart",
    "StripChart",
    "IntervalChart",
    "LineChart",
    "EventTimeline",
    "SmallMultiples",
    "StageChart",
    "MatrixChart",
    "ChanceBars",
    "SampleProgress",
    "ScatterChart",
    "Sparkline",
  ],
  templates: [
    "PageTemplate",
    "AppShell",
    "SystemShell",
    "LoginTemplate",
    "SignupTemplate",
    "ForgotPasswordTemplate",
    "NewPasswordTemplate",
    "VerifyCodeTemplate",
    "AccessFrame",
    "DashboardTemplate",
    "MasterDetailTemplate",
    "SettingsTemplate",
    "DataTemplate",
    "EmptyState",
    "ErrorTemplate",
  ],
};
/** Gráficos de análise: tipo no HTML e quando usar cada um. Contrato em docs/CHARTS.md. */
const charts: Record<string, [type: string, when: string]> = {
  DotChart: [
    "pontos",
    "Como foi cada item, por grupo ou rodada. Poucos grupos e muitos itens. Com muitas opções de nome longo, use StripChart.",
  ],
  StripChart: [
    "fileiras",
    "Qual opção rendeu mais. Muitas opções com nome longo, uma fileira para cada. Mostra o que aconteceu; para saber se a diferença é firme, use IntervalChart.",
  ],
  IntervalChart: [
    "intervalos",
    "A diferença é de verdade? Efeito com margem, contra a linha de igual. Recebe os números prontos; não calcula estatística.",
  ],
  LineChart: [
    "linhas",
    "Como evoluiu. Até 3 séries, ou mais com uma em destaque e as outras neutras. Acima de 4 sem destaque, use SmallMultiples.",
  ],
  EventTimeline: [
    "linha-do-tempo",
    "O que mudou depois de quê. Itens por data, com eventos numerados. Mostra sequência, não causa.",
  ],
  SmallMultiples: [
    "quadros",
    "O mesmo desenho por grupo, na mesma escala. Use acima de 4 séries. Escala própria (sharedScale={false}) só quando o formato importa mais que a altura.",
  ],
  StageChart: [
    "etapas",
    "Em que etapa se perde. Cada etapa tem escala própria e faixa normal ao fundo. Até 6 opções.",
  ],
  MatrixChart: [
    "matriz",
    "O que há em cada combinação de duas listas. quantity: quantos itens; coverage: o que falta testar; check: esperado contra obtido. A cor mostra quantidade, nunca resultado.",
  ],
  ChanceBars: [
    "barras-chance",
    "Qual a chance de cada opção, em linguagem comum: 7 em cada 10. Aceita antes e depois. Não use para resultado medido.",
  ],
  SampleProgress: [
    "progresso",
    "Quanto falta para concluir ou comparar. Casas até 12; acima disso, barra com a meta marcada. Para tarefa em andamento, use Progress.",
  ],
  ScatterChart: [
    "dispersao",
    "Dois valores andam juntos? Um ponto por item, com o valor do meio dos dois lados e nome nos quatro cantos.",
  ],
  Sparkline: [
    "faisca",
    "Para onde vai, dentro de uma célula de tabela ou indicador. Sem eixo, com o último valor escrito. Para ler valores, use LineChart.",
  ],
};
const tableExample = (columns: string, row: string) =>
  `table={{columns:[${columns}],rows:[[${row}]]}}`;
const examples: Record<string, string> = {
  DotChart: `<DotChart title="Como foi cada vídeo?" description="Um vídeo na rodada 1, com 34 visualizações." columns={[{id:"g1",label:"Rodada 1"}]} items={[{id:"v1",label:"V01",column:"g1",value:34}]} ${tableExample('"Vídeo","Visualizações"', '"V01",34')} />`,
  StripChart: `<StripChart title="O que rendeu mais?" description="Pergunta direta, um vídeo com 34 visualizações." rows={[{id:"pergunta",label:"Pergunta direta"}]} items={[{id:"v1",label:"V01",row:"pergunta",value:34}]} ${tableExample('"Vídeo","Visualizações"', '"V01",34')} />`,
  IntervalChart: `<IntervalChart title="Dá para confiar?" description="Pergunta direta: 1,4 vez, de 0,7 a 2,6." items={[{id:"pergunta",label:"Pergunta direta",effect:1.4,low:0.7,high:2.6,verdict:"none"}]} ${tableExample('"Abertura","Efeito","De","Até"', '"Pergunta direta",1.4,0.7,2.6')} />`,
  LineChart: `<LineChart title="O canal está melhorando?" description="Subiu de 30 para 41." series={[{id:"canal",label:"Canal",points:[{x:"G1",y:30},{x:"G2",y:41}]}]} ${tableExample('"Rodada","Canal"', '"G1",30')} />`,
  EventTimeline: `<EventTimeline title="O que veio depois da mudança?" description="Um vídeo antes da legenda maior." items={[{id:"v1",label:"V01",date:"2026-12-14",value:34}]} events={[{date:"2026-12-15",label:"Legenda maior",changes:["De 42 para 56"]}]} ${tableExample('"Vídeo","Data","Visualizações"', '"V01","14/12",34')} />`,
  SmallMultiples: `<SmallMultiples title="Como cada opção cresce?" description="Um quadro por opção, na mesma escala." series={[{id:"manha",label:"Manhã",points:[{x:"G1",y:30},{x:"G2",y:41}]},{id:"noite",label:"Noite",points:[{x:"G1",y:28},{x:"G2",y:26}]}]} ${tableExample('"Rodada","Manhã","Noite"', '"G1",30,28')} />`,
  StageChart: `<StageChart title="Onde se perde gente?" description="Pergunta direta: 63% passam do início." stages={[{id:"inicio",label:"Passaram do início",unit:"%",normal:{low:55,high:72}}]} items={[{id:"pergunta",label:"Pergunta direta",values:{inicio:63}}]} ${tableExample('"Abertura","Passaram do início"', '"Pergunta direta",63')} />`,
  MatrixChart: `<MatrixChart title="O que já foi testado?" description="Pergunta direta com narradora: 6 vídeos." mode="coverage" rows={[{id:"pergunta",label:"Pergunta direta"}]} columns={[{id:"narradora",label:"Narradora"}]} cells={[{row:"pergunta",column:"narradora",count:6}]} ${tableExample('"Abertura","Voz","Vídeos"', '"Pergunta direta","Narradora",6')} />`,
  ChanceBars: `<ChanceBars title="Em qual opção apostar?" description="Narradora, 7 em cada 10." highlight="narradora" items={[{id:"narradora",label:"Narradora",chance:0.72},{id:"narrador",label:"Narrador",chance:0.28}]} ${tableExample('"Voz","Chance"', '"Narradora","72%"')} />`,
  SampleProgress: `<SampleProgress title="Quanto falta para comparar?" description="Pergunta direta: 3 de 5." items={[{id:"pergunta",label:"Pergunta direta",current:3,target:5}]} ${tableExample('"Abertura","Medidos","Mínimo"', '"Pergunta direta",3,5')} />`,
  ScatterChart: `<ScatterChart title="Quem apareceu muito foi assistido?" description="V01: 34 visualizações, 58% assistidos." x={{label:"Visualizações"}} y={{label:"Quanto assistiram (%)"}} items={[{id:"v1",label:"V01",x:34,y:58}]} ${tableExample('"Vídeo","Visualizações","Assistiram (%)"', '"V01",34,58')} />`,
  Sparkline:
    '<Sparkline title="Visualizações por rodada" description="Subiu de 30 para 84." series={[{id:"canal",label:"Canal",points:[{x:"G1",y:30},{x:"G2",y:84}]}]} />',
  Button: '<Button variant="outline" size="md">Revisar</Button>',
  IconButton: '<IconButton label="Favoritar">☆</IconButton>',
  TextField:
    '<TextField label="E-mail" type="email" error="Informe um e-mail válido." />',
  Textarea: '<Textarea label="Descrição" rows={4} />',
  Select:
    '<Select label="Ambiente" options={[{value:"prod",label:"Produção"}]} />',
  MultiSelect:
    '<MultiSelect label="Equipes" options={[{value:"design",label:"Design"}]} />',
  Checkbox: '<Checkbox label="Aceito os termos" />',
  Radio: '<Radio name="density" value="focus" label="Focus" />',
  Switch: '<Switch label="Receber avisos" />',
  DatePicker: '<DatePicker label="Data" min="2026-01-01" />',
  FileField:
    '<FileField label="Planilha" accept=".csv,.xlsx" helpText="Até 20 MB." onChange={setFiles} />',
  ThemeChoice: "<ThemeChoice />",
  MonthCalendar:
    '<MonthCalendar month="2027-01" onMonthChange={setMonth} items={[{id:"1",date:"2027-01-12",time:"18:00",label:"Vídeo novo",status:"Agendado",href:"/videos/1"}]} />',
  SectionNav:
    '<SectionNav label="Seções de Dados" current="fontes" items={[{id:"visao",label:"Visão geral",href:"/dados"},{id:"fontes",label:"Fontes",href:"/dados/fontes"}]} />',
  SystemShell:
    '<SystemShell brand="Usina" pageContext={{area:"Trabalho",title:"Filas"}} groups={[{label:"Trabalho",items:[{href:"/filas",label:"Filas",current:true}]}]}><PageTemplate title="Filas">Conteúdo</PageTemplate></SystemShell>',
  TimePicker: '<TimePicker label="Horário" />',
  Search: '<Search label="Pesquisar" />',
  Dialog:
    '<Dialog open onClose={() => setOpen(false)} title="Revisar"><p>Confira as alterações.</p></Dialog>',
  Drawer:
    '<Drawer open onClose={() => setOpen(false)} title="Filtros">Conteúdo</Drawer>',
  Tabs: '<Tabs label="Projeto" items={[{id:"overview",label:"Visão geral",content:<p>Resumo</p>}]} />',
  Kpi: '<Kpi emphasis label="Saldo previsto" value="R$ 2.140,00" mechanism={{rows:[{label:"Saldo de hoje",value:"R$ 5.340,00"},{label:"Contas a pagar",value:"− R$ 3.200,00"}]}} />',
  Mechanism:
    '<Mechanism rows={[{label:"Contas fixas",value:"R$ 2.900"},{label:"Parcela nova",value:"R$ 250"}]} total={{label:"Previsto",value:"R$ 3.150"}} note="Não inclui viagens." />',
  DataTable:
    '<DataTable title="Despesas de janeiro" description="4 de 24, na primeira quinzena" caption="Despesas de janeiro" searchLabel="Buscar" rowKey="id" rows={[{id:"1",name:"Aluguel",status:"Paga",amount:1250},{id:"2",name:"Internet",status:"Atrasada",amount:99.9}]} columns={[{key:"name",label:"Despesa"},{key:"status",label:"Situação",render:(row)=><Badge severity={row.status==="Paga"?"success":"danger"}>{row.status}</Badge>},{key:"amount",label:"Valor"}]} selection={{selected:["2"],onChange:setSelected}} bulkActions={<Button variant="secondary">Marcar como pagas</Button>} footer={<><span>Total</span><span>R$ 1.349,90</span></>} />',
  Chart:
    '<Chart title="Entregas" kind="bar" data={[{label:"Outubro",value:12}]} />',
  Alert:
    '<Alert title="Não foi possível salvar" severity="danger">Verifique a conexão.</Alert>',
  Banner: '<Banner title="Manutenção programada" />',
  Toast: '<Toast title="Alterações salvas" severity="success" />',
  Reading:
    '<Reading conclusion="A causa provável é o último deploy." sources={{agree:2,total:3}} previous={{conclusion:"A suspeita era a rede",changed:"Chegou o log do deploy"}} unknown="Se o banco ficou lento" onDisagree={contestar} />',
  Failure:
    '<Failure title="Não foi possível salvar." cause="A conexão foi interrompida antes da confirmação." attempts={2} draft="saved" onRetry={salvar} onExport={baixar} supportCode="SV-1043" />',
  Avatar: '<Avatar name="Luiz Borges" />',
  AvatarGroup: '<AvatarGroup><Avatar name="Luiz Borges" /></AvatarGroup>',
  Badge: '<Badge severity="success">Concluído</Badge>',
  Tag: "<Tag onRemove={remove}>Design</Tag>",
  Tooltip: '<Tooltip text="Contexto adicional">Ajuda</Tooltip>',
  Popover: '<Popover label="Filtros">Opções</Popover>',
  Progress: '<Progress label="Upload" value={40} />',
  Spinner: '<Spinner label="Carregando dados" />',
  Skeleton: "<Skeleton />",
  Navigation: '<Navigation items={[{href:"/",label:"Início",current:true}]} />',
  SideNav: '<SideNav items={[{href:"/",label:"Início"}]} />',
  Breadcrumbs: '<Breadcrumbs items={[{href:"/",label:"Início"}]} />',
  Pagination: "<Pagination page={1} pageCount={4} onPageChange={setPage} />",
  Card: '<Card title="Projeto" footer={<Button>Revisar</Button>}>Conteúdo</Card>',
  Panel: '<Panel title="Detalhes">Conteúdo</Panel>',
  CardHeader: '<CardHeader title="Projeto" />',
  CardBody: "<CardBody>Conteúdo</CardBody>",
  CardFooter: "<CardFooter><Button>Revisar</Button></CardFooter>",
  Heading: "<Heading level={2}>Detalhes</Heading>",
  Text: "<Text>Descrição do projeto.</Text>",
  Code: "<Code>npm run build</Code>",
  CodeBlock: '<CodeBlock>{"npm run build"}</CodeBlock>',
  List: '<List items={["Primeiro", "Segundo"]} />',
  Grid: '<Grid><Card title="Métrica">12</Card></Grid>',
  Form: '<Form onSubmit={save}><TextField label="Nome" required /><Button type="submit">Salvar</Button></Form>',
  FormSection:
    '<FormSection title="Cobrança" description="Aparece na fatura."><TextField label="Valor" /><TextField label="Vencimento" /></FormSection>',
  FormFooter:
    '<FormFooter dirty><Button variant="ghost">Descartar</Button><Button type="submit">Salvar</Button></FormFooter>',
  InlineEdit: '<InlineEdit label="Nome" value="Inteiro" onSave={setName} />',
  PageTemplate:
    '<PageTemplate title="Projeto"><Card>Conteúdo</Card></PageTemplate>',
  AppShell:
    '<AppShell title="Inteiro" navigation={[{href:"/",label:"Início"}]}><h1>Projeto</h1></AppShell>',
  PasswordField:
    '<PasswordField label="Senha" name="password" autoComplete="current-password" required />',
  CodeField: '<CodeField label="Código" name="code" required />',
  LoginTemplate:
    '<LoginTemplate onSubmit={authenticate} brand="Usina" description="Use sua conta da Usina." remember forgotHref="/esqueci" />',
  SignupTemplate:
    '<SignupTemplate onSubmit={createAccount} brand="Usina" loginHref="/entrar" />',
  ForgotPasswordTemplate:
    '<ForgotPasswordTemplate onSubmit={sendLink} brand="Usina" loginHref="/entrar" />',
  NewPasswordTemplate:
    '<NewPasswordTemplate onSubmit={savePassword} brand="Usina" email="ana@exemplo.com" loginHref="/entrar" />',
  VerifyCodeTemplate:
    '<VerifyCodeTemplate onSubmit={confirmCode} onResend={sendCode} brand="Usina" />',
  AccessFrame:
    '<AccessFrame brand="Usina" title="Aceitar convite" aside={<Card title="Projetos">12 em andamento</Card>}><Button>Aceitar</Button></AccessFrame>',
  DashboardTemplate:
    '<DashboardTemplate title="Operação" metrics={[{label:"Latência p95",value:"18 ms",mechanism:[{label:"Comparado com",value:"20,5 ms nas 24h anteriores"}]},{label:"Fila",value:"0"}]} data={[{label:"Hoje",value:12}]} />',
  MasterDetailTemplate:
    '<MasterDetailTemplate title="Projetos" list={<List items={["Inteiro"]} />} detail={<Card>Detalhes</Card>} />',
  SettingsTemplate:
    '<SettingsTemplate><Switch label="Avisos" /></SettingsTemplate>',
  DataTemplate:
    '<DataTemplate rows={[{id:"1",name:"Inteiro",status:"Ativo"}]} />',
  EmptyState: '<EmptyState description="Crie o primeiro projeto." />',
  ErrorTemplate: '<ErrorTemplate code="404" />',
};
/** Avisos que a peça manda fora do React. O valor vem em `event.detail`. */
const events: Record<string, string[]> = {
  DataTable: ["in-change", "in-page", "in-retry"],
  InlineEdit: ["in-save"],
  Tag: ["in-dismiss"],
  Alert: ["in-dismiss"],
  Failure: ["in-retry", "in-export"],
  Reading: ["in-disagree"],
  SectionNav: ["in-change"],
  Tabs: ["in-change"],
  Pagination: ["in-page"],
  MonthCalendar: ["in-month", "in-open"],
  LoginTemplate: ["in-provider"],
  SignupTemplate: ["in-provider", "in-leak"],
  NewPasswordTemplate: ["in-leak"],
  VerifyCodeTemplate: ["in-resend", "in-other"],
};
export const COMPONENTS: ComponentContract[] = Object.entries(groups).flatMap(
  ([category, names]) =>
    names.map((name): ComponentContract => ({
      name,
      props:
        (componentProps as Record<string, ComponentContract["props"]>)[name] ??
        [],
      category,
      import: `import { ${name} } from "@inteiro/react${charts[name] ? "/charts" : ""}";`,
      css: charts[name]
        ? "@inteiro/design-system/css/components e @inteiro/design-system/css/charts"
        : "@inteiro/design-system/css/components",
      html: {
        import: `import { ${name} } from "@inteiro/design-system/html";`,
        script: charts[name] ? "inteiro-charts.js (opcional)" : "inteiro.js",
        ...(events[name] ? { events: events[name] } : {}),
        ...(charts[name]
          ? {
              type: charts[name][0],
              reference: "packages/design-system/examples/graficos.html",
            }
          : {}),
      },
      ...(charts[name] ? { when: charts[name][1] } : {}),
      example: examples[name]!,
      accessibility: charts[name]
        ? [
            "Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números.",
            "Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica.",
            "Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.",
          ]
        : category === "overlays"
          ? [
              "Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco.",
              "Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.",
            ]
          : [
              "Usar nome acessível e HTML semântico.",
              'Foco visível, textos dinâmicos e suporte a dir="rtl".',
            ],
      states: charts[name]
        ? [
            "rest",
            "hover",
            "focus-visible",
            "active",
            "selected",
            "provisional",
            "excluded",
            "empty",
            "loading",
            "error",
          ]
        : [
            "rest",
            "hover",
            "focus-visible",
            "disabled",
            "error",
            "loading",
          ].filter(
            (s) => !["display", "templates"].includes(category) || s === "rest",
          ),
    })),
);
export function getComponentContract(name?: string) {
  if (!name) return COMPONENTS;
  const result = COMPONENTS.find(
    (c) => c.name.toLowerCase() === name.toLowerCase(),
  );
  if (!result) throw new Error(`Componente não encontrado: ${name}`);
  return result;
}
