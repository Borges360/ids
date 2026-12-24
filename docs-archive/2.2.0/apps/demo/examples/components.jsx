// Exemplos vivos dos componentes React mostrados na documentação.
// Cada chave é o nome exportado por @inteiro/react. Gere o pacote com
// `npm run build:docs`; tests/docs-site-examples.test.ts exige um por componente.
import { createElement, useState } from "react";
import { createRoot } from "react-dom/client";
import * as I from "../../../packages/react/src/index.ts";

const severities = ["success", "warning", "danger", "info"];

function Open({ label, children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <I.Button variant="secondary" onClick={() => setOpen(true)}>{label}</I.Button>
      {children(open, () => setOpen(false))}
    </>
  );
}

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
      {(open, close) => (
        <I.Dialog open={open} onClose={close} title={t("Revisar", "Review")} closeLabel={t("Fechar", "Close")}>
          <p>{t("Confira as alterações.", "Review the changes.")}</p>
        </I.Dialog>
      )}
    </Open>
  ),
  Drawer: ({ t }) => (
    <Open label={t("Abrir filtros", "Open filters")}>
      {(open, close) => (
        <I.Drawer open={open} onClose={close} title={t("Filtros", "Filters")} closeLabel={t("Fechar", "Close")}>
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
  DataTable: ({ t }) => (
    <I.DataTable caption={t("Projetos", "Projects")} rowKey="id"
      rows={[
        { id: "1", name: "Inteiro", owner: "Ana", items: 12 },
        { id: "2", name: "Aurora", owner: "Rui", items: 4 },
        { id: "3", name: "Contorno", owner: "Luiz", items: 27 },
      ]}
      columns={[
        { key: "name", label: t("Nome", "Name") },
        { key: "owner", label: t("Responsável", "Owner") },
        { key: "items", label: t("Itens", "Items") },
      ]} />
  ),
  Chart: ({ t }) => (
    <I.Chart title={t("Entregas", "Deliveries")} kind="bar" data={[
      { label: t("Outubro", "October"), value: 12 },
      { label: t("Novembro", "November"), value: 18 },
      { label: t("Dezembro", "December"), value: 9 },
    ]} />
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
  LoginTemplate: ({ t }) => <I.LoginTemplate title={t("Entrar", "Sign in")} onSubmit={async () => {}} />,
  DashboardTemplate: ({ t }) => (
    <I.DashboardTemplate title={t("Operação", "Operations")}
      metrics={[{ label: t("Entregas", "Deliveries"), value: "12" }, { label: t("Falhas", "Failures"), value: "0" }]}
      data={[{ label: t("Ontem", "Yesterday"), value: 8 }, { label: t("Hoje", "Today"), value: 12 }]} />
  ),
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
