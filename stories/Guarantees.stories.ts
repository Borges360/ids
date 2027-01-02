import { createElement as h, Fragment, useState, type ReactNode } from "react";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  DataTable,
  Form,
  FormFooter,
  FormSection,
  Grid,
  Kpi,
  Progress,
  Reading,
  Select,
  TextField,
  type DataColumn,
  type DataTableLabels,
} from "../packages/react/src/index.ts";
import { LineChart } from "../packages/react/src/charts/index.ts";

/* Só componentes e classes do INTEIRO: nenhuma folha de estilo própria.
   tests/browser/garantias.spec.ts mede estas páginas. */
export default { title: "Biblioteca/Garantias" };

const money = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
type Bill = {
  id: string;
  name: string;
  detail: string;
  category: string;
  due: string;
  status: string;
  severity: "success" | "danger" | "warning";
  amount: number;
};
const bill = (
  id: string,
  name: string,
  detail: string,
  category: string,
  due: string,
  status: string,
  severity: Bill["severity"],
  amount: number,
): Bill => ({ id, name, detail, category, due, status, severity, amount });
const bills = [
  bill("a", "Aluguel", "Imobiliária Norte", "Casa", "05/01", "Paga", "success", 1250),
  bill("i", "Internet", "Fibra 600 Mb", "Casa", "10/01", "Atrasada", "danger", 99.9),
  bill("m", "Mercado", "Compra do mês", "Casa", "12/01", "Paga", "success", 1480.35),
  bill("s", "Seguro do carro", "Parcela 3 de 10", "Transporte", "15/01", "Vence em 3 dias", "warning", 312.4),
];
const columns: DataColumn<Bill>[] = [
  {
    key: "name",
    label: "Despesa",
    render: (row) =>
      h(
        Fragment,
        null,
        h("strong", null, row.name),
        h("br"),
        h("span", { className: "in-muted" }, row.detail),
      ),
  },
  { key: "category", label: "Categoria" },
  { key: "due", label: "Vencimento" },
  {
    key: "status",
    label: "Situação",
    render: (row) => h(Badge, { severity: row.severity }, row.status),
  },
  { key: "amount", label: "Valor", render: (row) => money(row.amount) },
];
const table = {
  title: "Despesas de janeiro",
  caption: "Despesas de janeiro",
  rowKey: "id" as const,
  rows: bills,
  columns,
  searchLabel: "Buscar",
};
const filter = h(Button, { variant: "secondary" }, "Filtro: primeira quinzena");
function Bills({
  initial = [],
  actions,
}: {
  initial?: string[];
  actions?: ReactNode;
}) {
  const [selected, onChange] = useState(initial);
  const sum = bills
    .filter((row) => selected.includes(row.id))
    .reduce((total, row) => total + row.amount, 0);
  return h(DataTable<Bill>, {
    ...table,
    description: "4 de 24, na primeira quinzena",
    toolbar: h(Fragment, null, filter, actions),
    selection: { selected, onChange },
    labels: {
      selected: (n) =>
        h(
          Fragment,
          null,
          h("strong", null, `${n} ${n === 1 ? "selecionada" : "selecionadas"}`),
          ` ${money(sum)}`,
        ),
    },
    bulkActions: h(
      Fragment,
      null,
      h(Button, { variant: "secondary" }, "Mudar categoria"),
      h(Button, { variant: "secondary" }, "Marcar como pagas"),
    ),
    footer: h(
      Fragment,
      null,
      h("span", null, "Total deste filtro"),
      h("span", null, money(3142.65)),
    ),
  });
}

export const TableReady = { render: () => h(Bills) };
export const TableSelected = {
  render: () =>
    h(Bills, { initial: ["i", "s"], actions: h(Button, null, "Nova despesa") }),
};
export const TableLoading = {
  render: () => h(DataTable<Bill>, { ...table, rows: [], status: "loading" }),
};
export const TableEmpty = {
  render: () =>
    h(DataTable<Bill>, {
      ...table,
      rows: [],
      emptyMessage: "Nenhuma despesa em janeiro.",
    }),
};
export const TableNoMatch = {
  render: () =>
    h(DataTable<Bill>, { ...table, emptyMessage: "Há 24 despesas em janeiro." }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>("[type=search]")!;
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )!.set!.call(input, "academia");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  },
};
export const TableFailed = {
  render: () =>
    h(DataTable<Bill>, {
      ...table,
      rows: [],
      status: "failed",
      failureCause: "O servidor não respondeu.",
      onRetry: () => {},
      labels: { failed: "Não foi possível carregar as despesas." },
    }),
};

/** O jeito mais simples de escrever, sem classe nem estilo. */
export const FormPlain = {
  render: () =>
    h(
      Form,
      null,
      h(TextField, { label: "Nome", defaultValue: "Seguro do carro" }),
      h(TextField, { label: "Valor (R$)", defaultValue: "312,40" }),
      h(TextField, { label: "Vencimento", defaultValue: "15/01/2027" }),
      h(Button, { type: "submit" }, "Salvar"),
    ),
};
export const FormGrouped = {
  render: () =>
    h(
      Form,
      null,
      h(
        FormSection,
        {
          title: "O que é",
          description: "Aparece nas listas e nos relatórios.",
          children: [
            h(TextField, { key: "n", label: "Nome", defaultValue: "Seguro do carro" }),
            h(Select, {
              key: "c",
              label: "Categoria",
              options: [{ value: "t", label: "Transporte" }],
            }),
          ],
        },
      ),
      h(
        FormSection,
        {
          title: "Quanto e quando",
          description: "O vencimento define o mês do orçamento.",
          children: [
            h(TextField, {
              key: "v",
              label: "Valor (R$)",
              defaultValue: "0,00",
              error: "Informe um valor maior que zero.",
            }),
            h(TextField, { key: "d", label: "Vencimento", defaultValue: "15/01/2027" }),
          ],
        },
      ),
      h(
        FormSection,
        {
          title: "Repetição",
          description: "Cada parcela vira uma despesa.",
          children: [
            h(TextField, { key: "p", label: "Parcelas", defaultValue: "10" }),
            h(TextField, { key: "j", label: "Já pagas", defaultValue: "2" }),
          ],
        },
      ),
      h(
        FormFooter,
        {
          dirty: true,
          children: [
            h(Button, { key: "d", variant: "ghost" }, "Descartar"),
            h(Button, { key: "s", type: "submit" }, "Salvar despesa"),
          ],
        },
      ),
    ),
};

const english: Partial<DataTableLabels> = {
  noMatch: (query) => `Nothing for “${query}”`,
  clearSearch: "Clear search",
};
/** Situações difíceis: rótulo longo, erro em um campo, valor grande, lista vazia e inglês. */
export const Hard = {
  render: () =>
    h(
      "div",
      { className: "in-system__page" },
      h(
        Form,
        { "aria-label": "Situações difíceis" },
        h(TextField, { label: "Nome" }),
        h(TextField, {
          label:
            "Valor usado nos relatórios mensais e no orçamento do ano inteiro, com os impostos",
          error: "Informe um valor maior que zero.",
        }),
        h(Select, {
          label: "Categoria",
          options: [{ value: "a", label: "Manutenção preventiva e seguro do automóvel" }],
        }),
        h(TextField, { label: "Observação", hint: "Opcional." }),
        h(Checkbox, { label: "Repetir todo mês" }),
        h(Button, { variant: "ghost" }, "Descartar"),
        h(Button, { type: "submit" }, "Salvar"),
      ),
      h(
        "div",
        { className: "in-kpis" },
        h(Kpi, {
          emphasis: true,
          label: "Patrimônio consolidado de todas as contas",
          value: "R$ 1.234.567.890,12",
          detail: h(Badge, { severity: "success" }, "R$ 640.000,00 acima de dezembro"),
        }),
        h(Kpi, { label: "Fila", value: "0", note: "Sem pendências" }),
      ),
      h(DataTable<Bill>, {
        ...table,
        title: "Lançamentos",
        caption: "Lançamentos",
        rows: [
          ...bills,
          bill("x", "Transferência internacional recebida", "Câmbio", "Receitas extraordinárias", "20/01", "Paga", "success", 1234567890.12),
        ],
      }),
      h(DataTable<Bill>, {
        ...table,
        title: "January expenses",
        caption: "January expenses",
        rows: [],
        searchLabel: "Search",
        emptyMessage: "No expenses in January.",
        labels: english,
      }),
      h(
        Card,
        { title: "Resumo do mês" },
        h("p", null, "Três contas vencem esta semana."),
        h(Button, { variant: "ghost", flush: true }, "Ver as contas"),
      ),
    ),
};

const day = (d: number, y: number) => ({
  x: `2027-01-${String(d).padStart(2, "0")}`,
  y,
});
const balance = [
  day(1, 3600),
  day(5, 9900),
  day(8, 7800),
  day(11, 5340),
  day(13, 5340),
  day(16, 4700),
  day(21, 3300),
  day(26, 2140),
  day(31, 2140),
];
const link = (label: string, current = false) =>
  h(
    "a",
    {
      key: label,
      className: "in-nav-item",
      href: "#",
      "aria-current": current ? ("page" as const) : undefined,
    },
    label,
  );
/** A tela de sistema usada como nível de referência. */
export const Screen = {
  parameters: { layout: "fullscreen" },
  render: () =>
    h(
      "div",
      { className: "in-system" },
      h(
        "nav",
        { className: "in-system__sidebar", "aria-label": "Principal" },
        h("a", { className: "in-system__brand", href: "#" }, "Oficina"),
        h(
          "div",
          { className: "in-nav-group" },
          link("Visão geral", true),
          link("Despesas"),
          link("Receitas"),
          link("Contas e cartões"),
        ),
        h(
          "div",
          { className: "in-nav-group" },
          h("span", { className: "in-nav-group__label" }, "Planejamento"),
          link("Limites"),
          link("Calendário"),
        ),
      ),
      h(
        "main",
        { className: "in-system__work" },
        h(
          "div",
          { className: "in-system__page" },
          h(
            "header",
            { className: "in-page-head" },
            h(
              "div",
              null,
              h("h1", null, "Janeiro"),
              h("p", null, "Atualizado hoje, às 14:10"),
            ),
            h(
              "div",
              { className: "in-row" },
              h(Button, { variant: "secondary" }, "Exportar"),
              h(Button, null, "Nova despesa"),
            ),
          ),
          h(
            Grid,
            null,
            h(
              Kpi,
              {
                ...{ "data-in-span": "8" },
                emphasis: true,
                label: "Saldo previsto para 31/01",
                value: "R$ 2.140,00",
                detail: h(Badge, { severity: "success" }, "R$ 640,00 acima de dezembro"),
                mechanism: {
                  defaultOpen: true,
                  rows: [
                    { label: "Saldo de hoje", value: "R$ 5.340,00" },
                    { label: "Contas a pagar até 31/01", value: "− R$ 2.740,00" },
                    { label: "Mercado e transporte previstos", value: "− R$ 460,00" },
                  ],
                  total: { label: "Saldo previsto", value: "R$ 2.140,00" },
                  note: "Só entram contas já cadastradas.",
                },
              },
              h(LineChart, {
                title: "Saldo em janeiro",
                description:
                  "O saldo está em 5.340 no dia 13 e deve chegar a 2.140 no dia 31.",
                xType: "time",
                step: true,
                forecastFrom: "2027-01-13",
                domain: [0, 12000],
                formatValue: (n) => (n ? `${n / 1000} mil` : "0"),
                series: [{ id: "saldo", label: "Saldo", points: balance }],
                highlight: "saldo",
                table: {
                  columns: ["Dia", "Saldo"],
                  rows: balance.map((p) => [p.x, p.y]),
                },
              }),
            ),
            h(
              "div",
              { className: "in-stack" },
              h(Reading, {
                conclusion: "O mercado deve passar do limite.",
                sources: { agree: 2, total: 3 },
                previous: {
                  conclusion: "O gasto parecia dentro do normal",
                  changed: "Entraram duas compras no dia 12",
                },
                unknown: "Se alguma delas é reembolsável",
                actions: h(Button, { variant: "secondary" }, "Ver as compras"),
                onDisagree: () => {},
              }),
              h(
                Kpi,
                { label: "Limite de mercado", value: "R$ 1.480", total: "de R$ 1.600" },
                h(Progress, {
                  value: 92,
                  label: "Faltam 19 dias e R$ 120,00",
                  severity: "warning",
                }),
              ),
            ),
          ),
          h(Bills),
        ),
      ),
    ),
};
