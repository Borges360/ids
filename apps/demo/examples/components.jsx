// Exemplos vivos dos componentes React mostrados na documentação.
// Cada chave é o nome exportado por @inteiro/react. Gere o pacote com
// `npm run build:docs`; tests/docs-site-examples.test.ts exige um por componente.
import { createElement, Fragment, useId, useState } from "react";
import { createRoot } from "react-dom/client";
import * as I from "../../../packages/react/src/index.ts";
import * as C from "../../../packages/react/src/charts/index.ts";
import { HTML } from "../../../packages/react/src/markup.ts";

const severities = ["success", "warning", "danger", "info"];

function Open({ label, children }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <I.Button variant="secondary" onClick={() => setOpen(true)} {...(HTML && { "data-in-open": id })}>{label}</I.Button>
      {children(open, () => setOpen(false), id)}
    </>
  );
}

function MonthExample({ t }) {
  const [month, setMonth] = useState("2027-01");
  return (
    <I.MonthCalendar month={month} onMonthChange={setMonth} locale={t("pt-BR", "en-US")} onOpen={() => {}}
      labels={t(undefined, { previous: "Previous month", next: "Next month", today: "Today", more: (n) => `${n} more`, less: "show less", empty: "Nothing this month", list: "View as list", grid: "View as grid" })}
      items={[
        { id: "1", date: "2027-01-05", time: "18:00", label: t("Por que o gelo flutua", "Why ice floats"), status: t("Publicado", "Published") },
        { id: "2", date: "2027-01-12", time: "09:30", label: t("Gravação no laboratório", "Lab recording"), status: t("Confirmada", "Confirmed") },
        { id: "3", date: "2027-01-12", time: "18:00", label: t("Como nasce um arco-íris", "How a rainbow forms"), status: t("Agendado", "Scheduled") },
      ]} />
  );
}

function SectionExample({ t }) {
  const [section, setSection] = useState("sources");
  const [view, setView] = useState("list");
  return (
    <div className="in-stack">
      <I.SectionNav label={t("Seções de Dados", "Data sections")} moreLabel={t("Mais", "More")} current={section} onChange={setSection} items={[
        { id: "overview", label: t("Visão geral", "Overview") }, { id: "sources", label: t("Fontes e rotinas", "Sources and routines") },
        { id: "imports", label: t("Importações", "Imports") }, { id: "quality", label: t("Qualidade", "Quality") }, { id: "history", label: t("Histórico", "History") },
      ]} />
      <I.SectionNav label={t("Vista", "View")} level={2} current={view} onChange={setView} items={[
        { id: "list", label: t("Lista", "List") }, { id: "chart", label: t("Gráfico", "Chart") }, { id: "timeline", label: t("Linha do tempo", "Timeline") },
      ]} />
    </div>
  );
}

/* Dados comuns dos exemplos de tabela. */
const bills = (t) => {
  const money = (n) => n.toLocaleString(t("pt-BR", "en-US"), { style: "currency", currency: "BRL" });
  return {
    money,
    rows: [
      { id: "a", name: t("Aluguel", "Rent"), detail: t("Imobiliária Norte", "North Realty"), category: t("Casa", "Home"), due: t("05/01", "Jan 5"), status: t("Paga", "Paid"), severity: "success", amount: 1250 },
      { id: "i", name: "Internet", detail: t("Fibra 600 Mb", "600 Mb fiber"), category: t("Casa", "Home"), due: t("10/01", "Jan 10"), status: t("Atrasada", "Overdue"), severity: "danger", amount: 99.9 },
      { id: "m", name: t("Mercado", "Groceries"), detail: t("Compra do mês", "Monthly shopping"), category: t("Casa", "Home"), due: t("12/01", "Jan 12"), status: t("Paga", "Paid"), severity: "success", amount: 1480.35 },
      { id: "s", name: t("Seguro do carro", "Car insurance"), detail: t("Parcela 3 de 10", "Installment 3 of 10"), category: t("Transporte", "Transport"), due: t("15/01", "Jan 15"), status: t("Vence em 3 dias", "Due in 3 days"), severity: "warning", amount: 312.4 },
    ],
    columns: [
      { key: "name", label: t("Despesa", "Expense"), render: (row) => <><strong>{row.name}</strong><br /><span className="in-muted">{row.detail}</span></> },
      { key: "category", label: t("Categoria", "Category") },
      { key: "due", label: t("Vencimento", "Due") },
      { key: "status", label: t("Situação", "Status"), render: (row) => <I.Badge severity={row.severity}>{row.status}</I.Badge> },
      { key: "amount", label: t("Valor", "Amount"), render: (row) => money(row.amount) },
    ],
    labels: t({}, {
      selectAll: "Select all on this page", selectRow: (name) => `Select ${name}`, bulkActions: "Actions for the selection",
      selected: (n) => <strong>{n} selected</strong>, clearSelection: "Clear", noMatch: (q) => `Nothing for “${q}”`, clearSearch: "Clear search",
      failed: "Could not load the expenses.", retry: "Try again",
    }),
  };
};
function Bills({ t, initial = [], actions }) {
  const [selected, setSelected] = useState(initial);
  const { columns, rows, labels, money } = bills(t);
  return (
    <I.DataTable title={t("Despesas de janeiro", "January expenses")} caption={t("Despesas de janeiro", "January expenses")} description={t("4 de 24, na primeira quinzena", "4 of 24, in the first half of the month")}
      rowKey="id" rows={rows} columns={columns} labels={labels} searchLabel={t("Buscar", "Search")} emptyMessage={t("Há 24 despesas em janeiro.", "There are 24 expenses in January.")}
      toolbar={<><I.Button variant="secondary">{t("Filtro: primeira quinzena", "Filter: first half")}</I.Button>{actions}</>}
      selection={{ selected, onChange: setSelected }}
      bulkActions={<><I.Button variant="secondary">{t("Mudar categoria", "Change category")}</I.Button><I.Button variant="secondary">{t("Marcar como pagas", "Mark as paid")}</I.Button></>}
      footer={<><span>{t("Total deste filtro", "Total for this filter")}</span><span>{money(3142.65)}</span></>} />
  );
}
function BillState({ t, ...state }) {
  const { columns, labels } = bills(t);
  return <I.DataTable title={t("Despesas de janeiro", "January expenses")} caption={t("Despesas de janeiro", "January expenses")} rowKey="id" rows={[]} columns={columns} labels={labels} {...state} />;
}

/* Dados comuns dos gráficos de análise. */
const chartItems = [["1", "a", 18, "control"], ["1", "b", 34, "control"], ["1", "a", 27, "test"], ["2", "a", 41, "control"], ["2", "b", 58, "test"], ["2", "b", 72, "test"]]
  .map(([column, row, value, group], i) => ({ id: `v${i + 1}`, label: `V0${i + 1}`, value, group, column, row, date: `2026-12-1${4 + Math.floor(i / 2)}T1${i}:00` }));
const chartGroups = (t) => [{ id: "control", label: t("Controle", "Control"), shape: "square" }, { id: "test", label: t("Teste", "Test"), shape: "triangle" }];
const itemTable = (t) => ({
  columns: [t("Vídeo", "Video"), t("Grupo", "Group"), t("Visualizações", "Views")],
  rows: chartItems.map((i) => [i.label, chartGroups(t).find((g) => g.id === i.group).label, i.value]),
});
const chartSeries = (t) => [["test", t("Teste", "Test"), [30, 46, 58, 84]], ["control", t("Controle", "Control"), [30, 34, 33, 38]], ["free", t("Livre", "Free"), [28, 26, 35, 31]]]
  .map(([id, label, ys]) => ({ id, label, points: ys.map((y, i) => ({ x: `G${i + 1}`, y })) }));
const seriesTable = (t, count) => {
  const list = chartSeries(t).slice(0, count);
  return { columns: [t("Rodada", "Round"), ...list.map((s) => s.label)], rows: list[0].points.map((p, i) => [p.x, ...list.map((s) => s.points[i].y)]) };
};
/* Em português vale o texto padrão; em inglês, as palavras do próprio gráfico também mudam. */
const chartWords = (t) => t(undefined, {
  table: "See the numbers", reference: "middle value", missing: (n) => `${n} more to compare`, provisional: "still measuring", excluded: "left out", noData: "no data",
  noDataCount: (n) => `${n} with no data`, provisionalCount: (n) => `${n} still measuring`, omitted: (n) => `${n} with no data not drawn.`, count: (n) => `${n} ${n === 1 ? "item" : "items"}`,
  span: (from, to) => `${from} to ${to}`, loading: "Loading chart", emptyTitle: "Nothing to show yet", emptyHint: "Numbers appear here after the first measurement.",
  neutral: "equal", luck: "may be luck", direction: "suggests a direction", firm: "firm difference", times: (n) => `${n}×`, range: (value, low, high) => `${value}, from ${low} to ${high}`,
  inTen: (n) => `${n} in 10`, belowOneInTen: "less than 1 in 10", aboveNineInTen: "more than 9 in 10", before: (text) => `before, ${text}`, progress: (current, target) => `${current} of ${target}`,
  normalRange: "normal range", below: "below", above: "above", together: "Changed together: effects cannot be told apart.", ownScale: "Each panel has its own scale; heights do not compare.",
  cellEmpty: "empty", planned: "planned", matched: "as planned", diverged: "differs from plan", highlighted: "highlighted", less: "less", more: "more", moment: "Moment",
});

export const examples = {
  Button: ({ t }) => (
    <div className="in-stack">
      <div className="in-row">
        <I.Button variant="primary">{t("Revisar", "Review")}</I.Button>
        <I.Button variant="commit">{t("Publicar", "Publish")}</I.Button>
        <I.Button variant="danger">{t("Excluir", "Delete")}</I.Button>
        <I.Button variant="secondary">{t("Comparar", "Compare")}</I.Button>
        <I.Button variant="ghost">{t("Cancelar", "Cancel")}</I.Button>
        <I.Button variant="quiet">{t("Depois", "Later")}</I.Button>
      </div>
      <div className="in-row">
        <I.Button size="sm">{t("Pequeno", "Small")}</I.Button>
        <I.Button size="md">{t("Médio", "Medium")}</I.Button>
        <I.Button size="lg">{t("Grande", "Large")}</I.Button>
        <I.Button disabled>{t("Indisponível", "Unavailable")}</I.Button>
        <I.Button loading>{t("Salvando", "Saving")}</I.Button>
      </div>
    </div>
  ),
  IconButton: ({ t }) => (
    <div className="in-row">
      <I.IconButton label={t("Favoritar", "Add to favorites")}>☆</I.IconButton>
      <I.IconButton label={t("Adicionar", "Add")}>+</I.IconButton>
      <I.IconButton label={t("Indisponível", "Unavailable")} disabled>×</I.IconButton>
    </div>
  ),
  PasswordField: ({ t }) => (
    <I.PasswordField label={t("Nova senha", "New password")} autoComplete="new-password"
      labels={{ reveal: t("Mostrar", "Show"), hide: t("Ocultar", "Hide"), revealName: t("Mostrar senha", "Show password"), hideName: t("Ocultar senha", "Hide password"), met: t("atendido", "met"), unmet: t("falta", "missing") }}
      requirements={[{ label: t("Pelo menos 12 caracteres", "At least 12 characters"), met: false }]} />
  ),
  CodeField: ({ t }) => <I.CodeField label={t("Código", "Code")} />,
  TextField: ({ t }) => (
    <div className="in-stack">
      <I.TextField label={t("Nome", "Name")} helpText={t("Como aparece no projeto.", "As shown in the project.")} />
      <I.TextField label={t("E-mail", "Email")} type="email" defaultValue="luiz@" error={t("Informe um e-mail válido.", "Enter a valid email.")} />
      <I.TextField label="ID" value="IDS-1" readOnly />
    </div>
  ),
  Textarea: ({ t }) => <I.Textarea label={t("Descrição", "Description")} rows={4} />,
  Select: ({ t }) => (
    <I.Select label={t("Ambiente", "Environment")} options={[
      { value: "prod", label: t("Produção", "Production") },
      { value: "dev", label: t("Desenvolvimento", "Development") },
    ]} />
  ),
  MultiSelect: ({ t }) => (
    <I.MultiSelect label={t("Equipes", "Teams")} defaultValue={["design"]} options={[
      { value: "design", label: "Design" },
      { value: "eng", label: t("Engenharia", "Engineering") },
      { value: "prod", label: t("Produto", "Product") },
    ]} />
  ),
  Search: ({ t }) => <I.Search label={t("Pesquisar", "Search")} placeholder={t("Nome do projeto", "Project name")} />,
  Checkbox: ({ t }) => (
    <div className="in-stack">
      <I.Checkbox label={t("Aceito os termos", "I accept the terms")} defaultChecked />
      <I.Checkbox label={t("Receber o resumo", "Receive the summary")} />
    </div>
  ),
  Radio: ({ name }) => (
    <div className="in-stack">
      <I.Radio name={name} value="calm" label="Calm" defaultChecked />
      <I.Radio name={name} value="focus" label="Focus" />
    </div>
  ),
  Switch: ({ t }) => <I.Switch label={t("Receber avisos", "Receive notifications")} defaultChecked />,
  FileField: ({ t }) => (
    <I.FileField label={t("Planilha", "Spreadsheet")} accept=".csv,.xlsx" helpText={t("CSV ou XLSX, até 20 MB.", "CSV or XLSX, up to 20 MB.")}
      labels={{ choose: t("Escolher arquivo", "Choose file"), empty: t("Nenhum arquivo selecionado", "No file selected") }} />
  ),
  ThemeChoice: ({ t }) => (
    <I.ThemeChoice label={t("Tema", "Theme")} labels={{ auto: t("Igual ao aparelho", "Same as device"), light: t("Claro", "Light"), dark: t("Escuro", "Dark") }} />
  ),
  MonthCalendar: ({ t }) => <MonthExample t={t} />,
  SectionNav: ({ t }) => <SectionExample t={t} />,
  DatePicker: ({ t }) => <I.DatePicker label={t("Data", "Date")} min="2026-01-01" defaultValue="2026-12-24" />,
  TimePicker: ({ t }) => <I.TimePicker label={t("Horário", "Time")} defaultValue="09:30" />,
  Form: ({ t }) => {
    const [saved, setSaved] = useState(false);
    return (
      <I.Form onSubmit={(event) => { event.preventDefault(); setSaved(true); }}>
        <I.TextField label={t("Nome", "Name")} required />
        <I.Button type="submit">{t("Salvar", "Save")}</I.Button>
        {saved && <I.Alert severity="success" title={t("Alterações salvas", "Changes saved")} />}
      </I.Form>
    );
  },
  FormSection: ({ t }) => (
    <I.Form onSubmit={(event) => event.preventDefault()}>
      <I.FormSection title={t("Cobrança", "Billing")} description={t("Aparece na fatura.", "Shown on the invoice.")}>
        <I.TextField label={t("Valor (R$)", "Amount (R$)")} defaultValue="0,00" error={t("Informe um valor maior que zero.", "Enter an amount above zero.")} />
        <I.TextField label={t("Vencimento", "Due date")} defaultValue="15/01/2027" />
      </I.FormSection>
    </I.Form>
  ),
  FormFooter: ({ t }) => {
    const [dirty, setDirty] = useState(true);
    return (
      <I.Form onSubmit={(event) => { event.preventDefault(); setDirty(false); }}>
        <I.TextField label={t("Nome", "Name")} defaultValue="Aurora" onChange={() => setDirty(true)} />
        <I.FormFooter dirty={dirty} dirtyLabel={t("Alterações não salvas", "Unsaved changes")}>
          <I.Button type="submit">{t("Salvar", "Save")}</I.Button>
        </I.FormFooter>
      </I.Form>
    );
  },
  InlineEdit: ({ t }) => {
    const [value, setValue] = useState("Inteiro");
    return <I.InlineEdit label={t("Nome", "Name")} value={value} onSave={setValue} />;
  },
  Badge: ({ t }) => (
    <div className="in-row">
      <I.Badge severity="success">{t("Concluído", "Complete")}</I.Badge>
      <I.Badge severity="warning">{t("Atenção", "Attention")}</I.Badge>
      <I.Badge severity="danger">{t("Falhou", "Failed")}</I.Badge>
      <I.Badge severity="info">{t("Em revisão", "In review")}</I.Badge>
    </div>
  ),
  Tag: ({ t }) => {
    const all = ["Design", t("Produto", "Product"), t("Pesquisa", "Research")];
    const [tags, setTags] = useState(all);
    return (
      <div className="in-row">
        {tags.map((tag) => <I.Tag key={tag} onRemove={() => setTags(tags.filter((item) => item !== tag))}>{tag}</I.Tag>)}
        {tags.length < all.length && <I.Button variant="ghost" size="sm" onClick={() => setTags(all)}>{t("Restaurar", "Restore")}</I.Button>}
      </div>
    );
  },
  Avatar: () => (
    <div className="in-row">
      <I.Avatar name="Luiz Borges" size="sm" />
      <I.Avatar name="Luiz Borges" />
      <I.Avatar name="Luiz Borges" size="lg" />
    </div>
  ),
  AvatarGroup: ({ t }) => (
    <I.AvatarGroup label={t("Equipe", "Team")}>
      <I.Avatar name="Ana Lima" /><I.Avatar name="Luiz Borges" /><I.Avatar name="Rui Costa" />
    </I.AvatarGroup>
  ),
  Card: ({ t }) => (
    <I.Card title={t("Projeto", "Project")} footer={<I.Button>{t("Revisar", "Review")}</I.Button>}>
      {t("Duas alterações esperam a sua leitura.", "Two changes are waiting for your review.")}
    </I.Card>
  ),
  Panel: ({ t }) => <I.Panel title={t("Detalhes", "Details")}>{t("Criado em 24/12/2026.", "Created on 2026-12-24.")}</I.Panel>,
  CardHeader: ({ t }) => <div className="in-card"><I.CardHeader title={t("Projeto", "Project")} /></div>,
  CardBody: ({ t }) => <div className="in-card"><I.CardBody>{t("Conteúdo do card.", "Card content.")}</I.CardBody></div>,
  CardFooter: ({ t }) => (
    <div className="in-card">
      <I.CardFooter><I.Button>{t("Revisar", "Review")}</I.Button><I.Button variant="ghost">{t("Depois", "Later")}</I.Button></I.CardFooter>
    </div>
  ),
  Heading: ({ t }) => <I.Heading level={4}>{t("Detalhes do projeto", "Project details")}</I.Heading>,
  Text: ({ t }) => <I.Text>{t("Descrição do projeto.", "Project description.")}</I.Text>,
  Code: () => <I.Code>npm run build</I.Code>,
  CodeBlock: ({ t }) => <I.CodeBlock label={t("Comandos", "Commands")}>{"npm ci\nnpm run build"}</I.CodeBlock>,
  List: ({ t }) => <I.List label={t("Etapas", "Steps")} items={[t("Primeiro", "First"), t("Segundo", "Second"), t("Terceiro", "Third")]} />,
  Grid: ({ t }) => (
    <I.Grid>
      <I.Card title={t("Entregas", "Deliveries")}>12</I.Card>
      <I.Card title={t("Pendências", "Pending")}>3</I.Card>
      <I.Card title={t("Falhas", "Failures")}>0</I.Card>
    </I.Grid>
  ),
  Dialog: ({ t }) => (
    <Open label={t("Abrir diálogo", "Open dialog")}>
      {(open, close, id) => (
        <I.Dialog id={id} open={open} onClose={close} title={t("Revisar", "Review")} closeLabel={t("Fechar", "Close")}>
          <p>{t("Confira as alterações.", "Review the changes.")}</p>
        </I.Dialog>
      )}
    </Open>
  ),
  Drawer: ({ t }) => (
    <Open label={t("Abrir filtros", "Open filters")}>
      {(open, close, id) => (
        <I.Drawer id={id} open={open} onClose={close} title={t("Filtros", "Filters")} closeLabel={t("Fechar", "Close")}>
          <I.Checkbox label={t("Somente ativos", "Active only")} />
        </I.Drawer>
      )}
    </Open>
  ),
  Tooltip: ({ t }) => <I.Tooltip text={t("Contexto adicional", "Additional context")}>{t("Passe o cursor ou foque", "Hover or focus")}</I.Tooltip>,
  Popover: ({ t }) => <I.Popover label={t("Filtros", "Filters")}><I.Checkbox label={t("Somente ativos", "Active only")} /></I.Popover>,
  Alert: ({ t }) => (
    <div className="in-stack">
      {severities.map((severity, index) => (
        <I.Alert key={severity} severity={severity} title={[
          t("Alterações salvas", "Changes saved"),
          t("A cota está perto do limite", "Quota is close to the limit"),
          t("Não foi possível salvar", "Could not save"),
          t("Há uma versão nova", "A new version is available"),
        ][index]}>
          {t("Diga o que houve e o próximo passo.", "Say what happened and the next step.")}
        </I.Alert>
      ))}
    </div>
  ),
  Banner: ({ t }) => <I.Banner title={t("Manutenção programada", "Scheduled maintenance")} />,
  Toast: ({ t }) => <I.Toast title={t("Alterações salvas", "Changes saved")} severity="success" />,
  Progress: ({ t }) => <I.Progress label={t("Envio", "Upload")} value={40} />,
  Spinner: ({ t }) => <I.Spinner label={t("Carregando dados", "Loading data")} />,
  Skeleton: ({ t }) => <I.Skeleton label={t("Carregando", "Loading")} />,
  Navigation: ({ t }) => (
    <I.Navigation label={t("Exemplo de navegação", "Navigation example")} items={[
      { href: "#exemplo-1", label: t("Início", "Home"), current: true },
      { href: "#exemplo-2", label: t("Projetos", "Projects") },
      { href: "#exemplo-3", label: t("Ajustes", "Settings") },
    ]} />
  ),
  SideNav: ({ t }) => (
    <I.SideNav label={t("Exemplo de menu lateral", "Side menu example")} items={[
      { href: "#exemplo-4", label: t("Início", "Home"), current: true },
      { href: "#exemplo-5", label: t("Projetos", "Projects") },
    ]} />
  ),
  Breadcrumbs: ({ t }) => (
    <I.Breadcrumbs label={t("Exemplo de trilha", "Breadcrumb example")} items={[
      { href: "#exemplo-6", label: t("Início", "Home") },
      { href: "#exemplo-7", label: t("Projetos", "Projects") },
      { href: "#exemplo-8", label: "Inteiro" },
    ]} />
  ),
  Tabs: ({ t }) => (
    <I.Tabs label={t("Projeto", "Project")} items={[
      { id: "overview", label: t("Visão geral", "Overview"), content: <p>{t("Resumo do projeto.", "Project summary.")}</p> },
      { id: "history", label: t("Histórico", "History"), content: <p>{t("Últimas alterações.", "Latest changes.")}</p> },
      { id: "locked", label: t("Bloqueada", "Locked"), content: null, disabled: true },
    ]} />
  ),
  Pagination: () => {
    const [page, setPage] = useState(1);
    return <I.Pagination page={page} pageCount={4} onPageChange={setPage} />;
  },
  DataTable: ({ t }) => <Bills t={t} initial={["i"]} actions={<I.Button>{t("Nova despesa", "New expense")}</I.Button>} />,
  DataTableSimple: ({ t }) => {
    const { columns, rows } = bills(t);
    return <I.DataTable caption={t("Despesas", "Expenses")} rowKey="id" rows={rows} columns={columns} />;
  },
  DataTablePages: ({ t }) => {
    const { columns, rows, labels } = bills(t);
    return <I.DataTable title={t("Despesas de janeiro", "January expenses")} caption={t("Despesas de janeiro", "January expenses")} rowKey="id" pageSize={2} rows={rows} columns={columns}
      searchLabel={t("Buscar", "Search")} labels={labels} />;
  },
  DataTableLoading: ({ t }) => <BillState t={t} status="loading" />,
  DataTableEmpty: ({ t }) => <BillState t={t} emptyMessage={t("Nenhuma despesa em janeiro.", "No expenses in January.")} />,
  DataTableFailed: ({ t }) => <BillState t={t} status="failed" failureCause={t("O servidor não respondeu.", "The server did not respond.")} onRetry={() => {}} />,
  Chart: ({ t }) => (
    <I.Chart title={t("Entregas", "Deliveries")} kind="bar" data={[
      { label: t("Outubro", "October"), value: 12 },
      { label: t("Novembro", "November"), value: 18 },
      { label: t("Dezembro", "December"), value: 9 },
    ]} labels={{ series: t("Série", "Series"), value: t("Valor", "Value"), data: t("dados", "data"), table: t("Ver os números", "See the numbers") }} />
  ),
  PageTemplate: ({ t }) => (
    <I.PageTemplate title={t("Projeto", "Project")}><I.Card>{t("Conteúdo da página.", "Page content.")}</I.Card></I.PageTemplate>
  ),
  AppShell: ({ t }) => (
    <I.AppShell title="Inteiro" navigation={[
      { href: "#exemplo-9", label: t("Início", "Home"), current: true },
      { href: "#exemplo-10", label: t("Projetos", "Projects") },
    ]}><p>{t("Conteúdo da área de trabalho.", "Workspace content.")}</p></I.AppShell>
  ),
  SystemShell: ({ t }) => (
    <I.SystemShell brand="Inteiro" brandHref="#exemplo-casca" pageContext={{ area: t("Trabalho", "Work"), title: t("Projetos", "Projects") }}
      labels={{ open: t("Abrir menu", "Open menu"), close: t("Fechar menu", "Close menu"), skip: t("Pular para o conteúdo", "Skip to content"), navigation: t("Exemplo de casca", "Shell example") }}
      account={{ name: "Marina Alves", detail: t("Editora", "Editor") }}
      groups={[{ label: t("Trabalho", "Work"), items: [
        { href: "#exemplo-casca-1", label: t("Início", "Home") },
        { href: "#exemplo-casca-2", label: t("Projetos", "Projects"), current: true, count: 3 },
      ] }]}><p>{t("Conteúdo da área de trabalho.", "Workspace content.")}</p></I.SystemShell>
  ),
  LoginTemplate: ({ t }) => (
    <I.LoginTemplate title={t("Entrar", "Sign in")} brand="Inteiro" description={t("Use sua conta.", "Use your account.")} remember forgotHref="#exemplo-login" onSubmit={async () => {}}
      labels={{ email: t("E-mail", "Email"), password: t("Senha", "Password"), remember: t("Manter conectado", "Keep me signed in"), forgot: t("Esqueci a senha", "Forgot password"), pending: t("Entrando…", "Signing in…"), passwordField: { reveal: t("Mostrar", "Show"), hide: t("Ocultar", "Hide"), revealName: t("Mostrar senha", "Show password"), hideName: t("Ocultar senha", "Hide password") } }} />
  ),
  SignupTemplate: ({ t }) => (
    <I.SignupTemplate title={t("Criar conta", "Create account")} brand="Inteiro" onSubmit={async () => {}}
      labels={{ email: t("E-mail", "Email"), password: t("Crie uma senha", "Create a password"), submit: t("Criar conta", "Create account"), pending: t("Criando…", "Creating…"), unmet: t("A senha ainda não atende aos requisitos.", "The password does not meet the requirements yet."), length: (n) => t(`Pelo menos ${n} caracteres`, `At least ${n} characters`), passwordField: { reveal: t("Mostrar", "Show"), hide: t("Ocultar", "Hide"), revealName: t("Mostrar senha", "Show password"), hideName: t("Ocultar senha", "Hide password"), met: t("atendido", "met"), unmet: t("falta", "missing") } }} />
  ),
  ForgotPasswordTemplate: ({ t }) => (
    <I.ForgotPasswordTemplate title={t("Esqueci a senha", "Forgot password")} description={t("Enviaremos um link para criar outra.", "We will send a link to create a new one.")} brand="Inteiro" loginHref="#exemplo-login" onSubmit={async () => {}}
      labels={{ email: t("E-mail", "Email"), submit: t("Enviar link", "Send link"), pending: t("Enviando…", "Sending…"), back: t("Voltar para entrar", "Back to sign in"), sentTitle: t("Confira seu e-mail", "Check your email"), sentText: (email) => t(`Se houver uma conta com ${email}, o link chega em alguns minutos.`, `If there is an account for ${email}, the link arrives in a few minutes.`), resend: t("Enviar de novo", "Send again"), resendIn: (time) => t(`Enviar de novo em ${time}`, `Send again in ${time}`), other: t("Usar outro e-mail", "Use another email") }} />
  ),
  NewPasswordTemplate: ({ t }) => (
    <I.NewPasswordTemplate title={t("Criar nova senha", "Create new password")} description={t("As outras sessões serão encerradas.", "Other sessions will be signed out.")} brand="Inteiro" onSubmit={async () => {}}
      labels={{ password: t("Nova senha", "New password"), submit: t("Salvar senha", "Save password"), pending: t("Salvando…", "Saving…"), unmet: t("A senha ainda não atende aos requisitos.", "The password does not meet the requirements yet."), length: (n) => t(`Pelo menos ${n} caracteres`, `At least ${n} characters`), doneTitle: t("Senha alterada", "Password changed"), doneText: t("Entre com a nova senha para continuar.", "Sign in with the new password to continue."), passwordField: { reveal: t("Mostrar", "Show"), hide: t("Ocultar", "Hide"), revealName: t("Mostrar senha", "Show password"), hideName: t("Ocultar senha", "Hide password"), met: t("atendido", "met"), unmet: t("falta", "missing") } }} />
  ),
  VerifyCodeTemplate: ({ t }) => (
    <I.VerifyCodeTemplate title={t("Digite o código", "Enter the code")} description={t("Enviamos seis números para o seu e-mail.", "We sent six digits to your email.")} brand="Inteiro" onSubmit={async () => {}} onResend={async () => {}}
      labels={{ code: t("Código", "Code"), submit: t("Confirmar", "Confirm"), pending: t("Confirmando…", "Confirming…"), resend: t("Enviar outro código", "Send another code"), resendIn: (time) => t(`Enviar outro código em ${time}`, `Send another code in ${time}`) }} />
  ),
  AccessFrame: ({ t }) => (
    <I.AccessFrame brand="Inteiro" title={t("Aceitar convite", "Accept invitation")} description={t("Você foi convidado para o projeto Portal.", "You were invited to the Portal project.")}><I.Button>{t("Aceitar", "Accept")}</I.Button></I.AccessFrame>
  ),
  DashboardTemplate: ({ t }) => (
    <I.DashboardTemplate title={t("Operação", "Operations")} mechanismLabel={t("Como foi calculado", "How it was calculated")} chartTitle={t("Evolução", "Trend")}
      chartLabels={{ series: t("Série", "Series"), value: t("Valor", "Value"), data: t("dados", "data"), table: t("Ver os números", "See the numbers") }}
      metrics={[
        { label: t("Latência p95", "p95 latency"), value: "18 ms", mechanism: [
          { label: t("Comparado com", "Compared with"), value: t("20,5 ms nas 24h anteriores", "20.5 ms in the previous 24h") },
          { label: t("Fonte", "Source"), value: t("Prometheus, a cada 1 min", "Prometheus, every 1 min") },
        ] },
        { label: t("Fila", "Queue"), value: "0" },
      ]}
      data={[{ label: t("Ontem", "Yesterday"), value: 8 }, { label: t("Hoje", "Today"), value: 12 }]} />
  ),
  Kpi: ({ t }) => (
    <I.Kpi emphasis label={t("Saldo previsto para 31/01", "Expected balance on Jan 31")} value={t("R$ 2.140,00", "R$ 2,140.00")}
      detail={<I.Badge severity="success">{t("R$ 640,00 acima de dezembro", "R$ 640.00 above December")}</I.Badge>}
      mechanism={{
        label: t("Como foi calculado", "How it was calculated"),
        rows: [
          { label: t("Saldo de hoje", "Balance today"), value: t("R$ 5.340,00", "R$ 5,340.00") },
          { label: t("Contas a pagar", "Bills due"), value: t("− R$ 3.200,00", "− R$ 3,200.00") },
        ],
      }} />
  ),
  Mechanism: ({ t }) => (
    <div className="in-kpi">
      <span className="in-kpi__label">{t("Saldo previsto para 31/01", "Expected balance on Jan 31")}</span>
      <p className="in-kpi__value">{t("R$ 2.140,00", "R$ 2,140.00")}</p>
      <I.Mechanism label={t("Como foi calculado", "How it was calculated")}
        rows={[
          { label: t("Saldo de hoje", "Balance today"), value: t("R$ 5.340,00", "R$ 5,340.00") },
          { label: t("Contas a pagar até 31/01", "Bills due by Jan 31"), value: t("− R$ 2.740,00", "− R$ 2,740.00") },
          { label: t("Mercado e transporte previstos", "Expected groceries and transport"), value: t("− R$ 460,00", "− R$ 460.00") },
        ]}
        total={{ label: t("Saldo previsto", "Expected balance"), value: t("R$ 2.140,00", "R$ 2,140.00") }}
        note={t("Só entram contas já cadastradas.", "Only bills already registered are included.")} />
    </div>
  ),
  Reading: ({ t }) => (
    <I.Reading conclusion={t("A causa provável é o último deploy.", "The likely cause is the last deploy.")}
      sources={{ agree: 2, total: 3 }}
      previous={{ conclusion: t("A suspeita era a rede", "The network was the suspect"), changed: t("Chegou o log do deploy", "The deploy log arrived") }}
      unknown={t("Se o banco ficou lento", "Whether the database slowed down")}
      actions={<I.Button variant="secondary">{t("Ver as fontes", "See the sources")}</I.Button>}
      onDisagree={() => {}}
      labels={t({}, {
        previous: "Before", changed: "What changed", unknown: "Still unknown", disagree: "Disagree",
        confidence: (level, agree, total) => `${{ low: "Low", medium: "Medium", high: "High" }[level]} confidence: ${agree} of ${total} ${total === 1 ? "source" : "sources"}`,
      })} />
  ),
  // Prática sugerida, não componente: aparece só na página de princípios.
  Undo: ({ t }) => {
    const [archived, setArchived] = useState(true);
    return (
      <I.Alert severity={archived ? "success" : "info"} title={archived ? t("Rascunho arquivado.", "Draft archived.") : t("O rascunho voltou para a lista.", "The draft is back in the list.")}>
        <I.Button variant="secondary" onClick={() => setArchived(!archived)}>{archived ? t("Desfazer", "Undo") : t("Arquivar", "Archive")}</I.Button>
      </I.Alert>
    );
  },
  Failure: ({ t }) => {
    const [attempts, setAttempts] = useState(2);
    return (
      <I.Failure title={t("Não foi possível salvar.", "Could not save.")}
        cause={t("A conexão foi interrompida antes da confirmação.", "The connection was interrupted before confirmation.")}
        attempts={attempts} draft="saved" supportCode="SV-1043"
        onRetry={() => setAttempts(attempts + 1)} onExport={() => {}}
        labels={t({}, {
          retry: "Try again", export: "Download a copy", attempts: (n) => `${n} attempts so far.`,
          saved: "Your text is saved in this browser.", unsaved: "Your text is not saved yet. Do not close this page.",
          support: "If it continues, give this code to support:",
        })} />
    );
  },
  MasterDetailTemplate: ({ t }) => (
    <I.MasterDetailTemplate title={t("Projetos", "Projects")} list={<I.List items={["Inteiro", "Aurora"]} />}
      detail={<I.Card title="Inteiro">{t("Detalhes do item escolhido.", "Details of the selected item.")}</I.Card>} />
  ),
  SettingsTemplate: ({ t }) => (
    <I.SettingsTemplate title={t("Configurações", "Settings")}><I.Switch label={t("Avisos", "Notifications")} /></I.SettingsTemplate>
  ),
  DataTemplate: () => <I.DataTemplate rows={[{ id: "1", name: "Inteiro", status: "Ativo" }, { id: "2", name: "Aurora", status: "Revisão" }]} />,
  EmptyState: ({ t }) => (
    <I.EmptyState title={t("Nenhum projeto", "No projects")} description={t("Crie o primeiro projeto.", "Create the first project.")} />
  ),
  ErrorTemplate: ({ t }) => (
    <I.ErrorTemplate code="404" title={t("Página não encontrada", "Page not found")} description={t("Confira o endereço ou volte ao início.", "Check the address or go back home.")} />
  ),
  DotChart: ({ t }) => (
    <C.DotChart title={t("Como foi cada vídeo?", "How did each video do?")} summary={t("A rodada 2 ficou acima da primeira.", "Round 2 landed above the first.")}
      description={t("Duas rodadas, três vídeos em cada. O maior tem 72.", "Two rounds, three videos each. The highest is 72.")}
      groups={chartGroups(t)} highlight="test" columns={[{ id: "1", label: t("Rodada 1", "Round 1") }, { id: "2", label: t("Rodada 2", "Round 2") }]} items={chartItems}
      labels={chartWords(t)} table={itemTable(t)} />
  ),
  StripChart: ({ t }) => (
    <C.StripChart title={t("O que rendeu mais?", "What performed best?")} description={t("Pergunta direta está na frente.", "The direct question leads.")}
      groups={chartGroups(t)} highlight="b" rows={[{ id: "a", label: t("Lista", "List") }, { id: "b", label: t("Pergunta direta", "Direct question") }]} items={chartItems}
      labels={chartWords(t)} table={itemTable(t)} />
  ),
  IntervalChart: ({ t }) => (
    <C.IntervalChart title={t("Dá para confiar?", "Can we trust it?")} description={t("Só a promessa com prazo se separa do igual.", "Only the deadline promise clears the equal line.")}
      items={[
        { id: "a", label: t("Pergunta direta", "Direct question"), effect: 1.4, low: 0.7, high: 2.6, verdict: "none" },
        { id: "b", label: t("Promessa com prazo", "Deadline promise"), effect: 2.1, low: 1.3, high: 3.4, verdict: "firm" },
      ]}
      labels={chartWords(t)} table={{ columns: [t("Abertura", "Opening"), t("Efeito", "Effect"), t("De", "From"), t("Até", "To")], rows: [[t("Pergunta direta", "Direct question"), 1.4, 0.7, 2.6], [t("Promessa com prazo", "Deadline promise"), 2.1, 1.3, 3.4]] }} />
  ),
  LineChart: ({ t }) => (
    <C.LineChart title={t("O canal está melhorando?", "Is the channel improving?")} description={t("O teste subiu de 30 para 84; o controle ficou no lugar.", "The test went from 30 to 84; control stayed flat.")}
      series={chartSeries(t).slice(0, 2)} highlight="test" labels={chartWords(t)} table={seriesTable(t, 2)} />
  ),
  EventTimeline: ({ t }) => (
    <C.EventTimeline title={t("O que veio depois da mudança?", "What came after the change?")} description={t("Três vídeos antes e três depois da legenda maior.", "Three videos before and three after the larger caption.")}
      groups={chartGroups(t)} items={chartItems} events={[{ date: "2026-12-15T12:00", label: t("Legenda maior", "Larger caption"), changes: [t("De 42 para 56", "From 42 to 56")] }]}
      labels={chartWords(t)} table={itemTable(t)} />
  ),
  SmallMultiples: ({ t }) => (
    <C.SmallMultiples title={t("Como cada opção cresce?", "How does each option grow?")} description={t("Três quadros na mesma escala; só o teste cresce.", "Three panels on one scale; only the test grows.")}
      series={chartSeries(t)} labels={chartWords(t)} table={seriesTable(t, 3)} />
  ),
  StageChart: ({ t }) => (
    <C.StageChart title={t("Onde se perde gente?", "Where do people drop off?")} description={t("A pergunta direta passa bem do início e cai no fim.", "The direct question holds the start and drops at the end.")}
      stages={[
        { id: "start", label: t("Passaram do início", "Past the start"), unit: "%", normal: { low: 55, high: 72 } },
        { id: "end", label: t("Chegaram ao fim", "Reached the end"), unit: "%", normal: { low: 30, high: 45 } },
      ]}
      items={[{ id: "a", label: t("Pergunta direta", "Direct question"), values: { start: 74, end: 22 } }, { id: "b", label: t("Lista", "List"), values: { start: 61, end: 38 } }]}
      highlight="a" labels={chartWords(t)} table={{ columns: [t("Abertura", "Opening"), t("Início (%)", "Start (%)"), t("Fim (%)", "End (%)")], rows: [[t("Pergunta direta", "Direct question"), 74, 22], [t("Lista", "List"), 61, 38]] }} />
  ),
  MatrixChart: ({ t }) => {
    const rows = [{ id: "a", label: t("Pergunta direta", "Direct question") }, { id: "b", label: t("Lista", "List") }];
    const columns = [{ id: "x", label: t("Narradora", "Female voice") }, { id: "y", label: t("Sem voz", "No voice") }];
    const cells = [["a", "x", 6], ["a", "y", 2], ["b", "x", 3], ["b", "y", 0]].map(([row, column, count]) => ({ row, column, count }));
    const name = (list, id) => list.find((i) => i.id === id).label;
    return (
      <C.MatrixChart title={t("O que há em cada combinação?", "What is in each combination?")} description={t("Falta testar lista sem voz.", "List with no voice is still untested.")}
        rows={rows} columns={columns} cells={cells} labels={chartWords(t)}
        table={{ columns: [t("Abertura", "Opening"), t("Voz", "Voice"), t("Vídeos", "Videos")], rows: cells.map((c) => [name(rows, c.row), name(columns, c.column), c.count]) }} />
    );
  },
  ChanceBars: ({ t }) => (
    <C.ChanceBars title={t("Em qual opção apostar?", "Which option to bet on?")} description={t("Narradora, 7 em cada 10.", "Female voice, 7 in 10.")} highlight="a"
      items={[{ id: "a", label: t("Narradora", "Female voice"), chance: 0.72 }, { id: "b", label: t("Narrador", "Male voice"), chance: 0.24 }, { id: "c", label: t("Sem voz", "No voice"), chance: 0.04 }]}
      note={t("É um palpite, não uma prova.", "It is a guess, not proof.")} labels={chartWords(t)}
      table={{ columns: [t("Voz", "Voice"), t("Chance (%)", "Chance (%)")], rows: [[t("Narradora", "Female voice"), 72], [t("Narrador", "Male voice"), 24], [t("Sem voz", "No voice"), 4]] }} />
  ),
  SampleProgress: ({ t }) => (
    <C.SampleProgress title={t("Quanto falta para comparar?", "How much is left to compare?")} description={t("Pergunta direta tem 3 de 5; o programa, 12 de 32.", "Direct question has 3 of 5; the program, 12 of 32.")}
      items={[{ id: "a", label: t("Programa inteiro", "Whole program"), current: 12, target: 32 }, { id: "b", label: t("Pergunta direta", "Direct question"), current: 3, target: 5 }]}
      labels={chartWords(t)} table={{ columns: [t("Abertura", "Opening"), t("Medidos", "Measured"), t("Mínimo", "Minimum")], rows: [[t("Programa inteiro", "Whole program"), 12, 32], [t("Pergunta direta", "Direct question"), 3, 5]] }} />
  ),
  ScatterChart: ({ t }) => (
    <C.ScatterChart title={t("Quem apareceu muito foi assistido?", "Did reach bring attention?")} description={t("O vídeo com mais alcance foi o menos assistido.", "The video with the most reach was watched the least.")}
      groups={chartGroups(t)} x={{ label: t("Visualizações", "Views") }} y={{ label: t("Quanto assistiram (%)", "Watched (%)") }}
      corners={[t("pouca gente, muita atenção", "few people, high attention"), t("muita gente, muita atenção", "many people, high attention"), t("pouca gente, pouca atenção", "few people, low attention"), t("muita gente, pouca atenção", "many people, low attention")]}
      items={chartItems.map(({ id, label, group, value }, i) => ({ id, label, group, x: value, y: [61, 48, 70, 55, 66, 32][i] }))} highlight="v6"
      labels={chartWords(t)} table={{ columns: [t("Vídeo", "Video"), t("Visualizações", "Views"), t("Assistiram (%)", "Watched (%)")], rows: chartItems.map((i, n) => [i.label, i.value, [61, 48, 70, 55, 66, 32][n]]) }} />
  ),
  Sparkline: ({ t }) => (
    <C.Sparkline title={t("Visualizações por rodada", "Views per round")} description={t("Subiu de 30 para 84 em quatro rodadas.", "Rose from 30 to 84 in four rounds.")} series={chartSeries(t).slice(0, 1)} labels={chartWords(t)} />
  ),
};

const roots = new Map();
let serial = 0;

/** Monta os exemplos de `scope` e descarta os que saíram da página. */
export function mountExamples(scope, locale) {
  for (const [node, root] of roots)
    if (!node.isConnected) { root.unmount(); roots.delete(node); }
  for (const node of scope.querySelectorAll("[data-component-example]")) {
    const Example = examples[node.dataset.componentExample];
    if (!Example) continue;
    let root = roots.get(node);
    if (!root) {
      root = createRoot(node);
      roots.set(node, root);
      node.dataset.exampleName = `example-${++serial}`;
      // Os links dos exemplos não saem da página da documentação.
      node.addEventListener("click", (event) => { if (event.target.closest("a")) event.preventDefault(); });
    }
    const t = (pt, en) => (locale === "en" ? en : pt);
    root.render(createElement(Example, { t, name: node.dataset.exampleName }));
  }
}
