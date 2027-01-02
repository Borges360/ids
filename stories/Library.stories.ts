import { createElement as h, type ReactNode } from "react";
import {
  Button,
  TextField,
  Textarea,
  Select,
  Checkbox,
  Radio,
  Switch,
  DatePicker,
  TimePicker,
  Badge,
  Avatar,
  Card,
  Alert,
  Tabs,
  DataTable,
  Chart,
  Progress,
  Spinner,
  Skeleton,
  Tooltip,
  Popover,
  Navigation,
  Breadcrumbs,
  InlineEdit,
  CodeBlock,
  Failure,
  Mechanism,
  Reading,
} from "../packages/react/src/index.ts";
export default {
  title: "Biblioteca/Componentes",
  tags: ["autodocs"],
  component: Button,
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "commit", "danger", "secondary", "ghost", "quiet"],
    },
    size: { control: "select", options: ["sm", "md", "lg"] },
  },
};
export const Playground = {
  args: { children: "Revisar", variant: "primary", size: "md" },
};
export const Buttons = {
  render: () =>
    h(
      "div",
      { className: "in-row" },
      ["primary", "commit", "danger", "secondary", "ghost", "quiet"].flatMap(
        (variant) =>
          ["sm", "md", "lg"].map((size) =>
            h(
              Button,
              {
                key: variant + size,
                variant: variant as any,
                size: size as any,
              },
              `${variant} ${size}`,
            ),
          ),
      ),
      h(Button, { disabled: true }, "Indisponível"),
      h(Button, { loading: true }, "Salvando"),
    ),
};
export const Forms = {
  render: () =>
    h(
      "div",
      { className: "in-stack" },
      h(TextField, { label: "E-mail", type: "email" }),
      h(TextField, { label: "Nome", error: "Informe o nome completo." }),
      h(TextField, { label: "ID", value: "IDS-1", readOnly: true }),
      h(Textarea, { label: "Descrição" }),
      h(Select, {
        label: "Ambiente",
        options: [
          { value: "prod", label: "Produção" },
          { value: "dev", label: "Desenvolvimento" },
        ],
      }),
      h(Checkbox, { label: "Aceito os termos" }),
      h(Radio, { name: "density", label: "Focus" }),
      h(Switch, { label: "Avisos" }),
      h(DatePicker, { label: "Data" }),
      h(TimePicker, { label: "Horário" }),
      h(InlineEdit, { label: "Projeto", value: "Inteiro", onSave: () => {} }),
    ),
};
export const Feedback = {
  render: () =>
    h(
      "div",
      { className: "in-stack" },
      ["success", "warning", "danger", "info"].map((severity) =>
        h(
          Alert,
          {
            key: severity,
            title: `Estado: ${severity}`,
            severity: severity as any,
          },
          "Mensagem com uma próxima ação.",
        ),
      ),
      h(Progress, { label: "Upload", value: 40 }),
      h(Spinner),
      h(Skeleton),
      h(Badge, { severity: "success" }, "Concluído"),
    ),
};
export const NavigationExample = {
  render: () =>
    h(
      "div",
      { className: "in-stack" },
      h(Navigation, {
        items: [
          { href: "#", label: "Início", current: true },
          { href: "#settings", label: "Configurações" },
        ],
      }),
      h(Breadcrumbs, {
        items: [
          { href: "#", label: "Início" },
          { href: "#project", label: "Projeto" },
        ],
      }),
      h(Tabs, {
        label: "Projeto",
        items: [
          { id: "one", label: "Resumo", content: "Resumo do projeto" },
          { id: "two", label: "Histórico", content: "Histórico de alterações" },
        ],
      }),
    ),
};
export const Data = {
  render: () =>
    h(
      "div",
      { className: "in-stack" },
      h(DataTable, {
        caption: "Projetos",
        rowKey: "id",
        rows: Array.from({ length: 24 }, (_, i) => ({
          id: String(i),
          name: `Projeto ${i}`,
          status: i % 2 ? "Ativo" : "Revisão",
        })),
        columns: [
          { key: "name", label: "Nome" },
          { key: "status", label: "Status" },
        ],
      }),
      ...["bar", "line", "pie"].map((kind) =>
        h(Chart, {
          key: kind,
          kind: kind as any,
          title: `Entregas ${kind}`,
          data: [
            { label: "Design", value: 12 },
            { label: "Código", value: 18 },
            { label: "Revisão", value: 7 },
          ],
        }),
      ),
    ),
};
export const Display = {
  render: () =>
    h(
      "div",
      { className: "in-stack" },
      h(
        Card,
        { title: "Projeto" },
        h(Avatar, { name: "Luiz Borges" }),
        "Detalhes do projeto.",
      ),
      h(Tooltip, { text: "Contexto adicional" }, "Ajuda"),
      h(Popover, { label: "Filtros" }, h(Checkbox, { label: "Apenas ativos" })),
      h(CodeBlock, null, "npm run build"),
    ),
};

const indicator = (label: string, value: string, mechanism: ReactNode) =>
  h(
    "div",
    { className: "in-kpi" },
    h("span", { className: "in-kpi__label" }, label),
    h("p", { className: "in-kpi__value" }, value),
    mechanism,
  );
const balance = (props: Partial<Parameters<typeof Mechanism>[0]> = {}) =>
  indicator(
    "Saldo previsto para 31/01",
    "R$ 2.140,00",
    h(Mechanism, {
      rows: [
        { label: "Saldo de hoje", value: "R$ 5.340,00" },
        { label: "Contas a pagar até 31/01", value: "− R$ 2.740,00" },
        { label: "Mercado e transporte previstos", value: "− R$ 460,00" },
      ],
      total: { label: "Saldo previsto", value: "R$ 2.140,00" },
      ...props,
    }),
  );
/** Largura de celular, sem depender da janela do Storybook. */
const narrow = (children: ReactNode) =>
  h("div", { style: { maxInlineSize: 320 } }, children);
export const MechanismClosed = { render: () => balance() };
export const MechanismOpen = { render: () => balance({ defaultOpen: true }) };
export const MechanismWithNote = {
  render: () =>
    indicator(
      "Latência p95",
      "18 ms",
      h(Mechanism, {
        defaultOpen: true,
        rows: [
          { label: "O que é", value: "95% das respostas levam até 18 ms" },
          { label: "Comparado com", value: "20,5 ms nas 24h anteriores" },
        ],
        note: "Medido a cada minuto.",
      }),
    ),
};
export const MechanismNarrow = {
  render: () =>
    narrow(
      balance({ defaultOpen: true, note: "Só entram contas já cadastradas." }),
    ),
};

const failure = (props: Partial<Parameters<typeof Failure>[0]> = {}) =>
  h(Failure, {
    title: "Não foi possível salvar.",
    cause: "A conexão foi interrompida antes da confirmação.",
    attempts: 2,
    supportCode: "SV-1043",
    onRetry: () => {},
    onExport: () => {},
    ...props,
  });
export const FailureFirst = { render: () => failure({ attempts: 1 }) };
export const FailureSavedDraft = { render: () => failure({ draft: "saved" }) };
export const FailureUnsavedDraft = {
  render: () => failure({ draft: "unsaved" }),
};
export const FailureRetrying = {
  render: () => failure({ draft: "saved", retrying: true }),
};
export const FailureNarrow = {
  render: () => narrow(failure({ draft: "unsaved" })),
};

const reading = (props: Partial<Parameters<typeof Reading>[0]> = {}) =>
  h(Reading, {
    conclusion: "A causa provável é o último deploy.",
    sources: { agree: 2, total: 3 },
    actions: h(Button, { variant: "secondary" }, "Ver as fontes"),
    ...props,
  });
const revised = {
  previous: {
    conclusion: "A suspeita era a rede",
    changed: "Chegou o log do deploy",
  },
  unknown: "Se o banco ficou lento",
  onDisagree: () => {},
};
export const ReadingLow = {
  render: () =>
    reading({
      conclusion: "A lentidão pode ter vindo da rede.",
      sources: { agree: 1, total: 3 },
      unknown: "O log do deploy ainda não chegou",
    }),
};
export const ReadingMedium = { render: () => reading() };
export const ReadingHigh = {
  render: () =>
    reading({
      conclusion: "A lentidão veio do deploy 2f41c9a.",
      sources: { agree: 3, total: 3 },
      previous: {
        conclusion: "A causa provável era o último deploy",
        changed: "O banco respondeu normalmente",
      },
      onDisagree: () => {},
    }),
};
export const ReadingRevised = { render: () => reading(revised) };
export const ReadingWithoutActions = {
  render: () =>
    h(Reading, {
      conclusion: "“Porquê” está correto nesta frase.",
      sources: { agree: 1, total: 1 },
      unknown: "Se a editora segue outra norma",
    }),
};
export const ReadingNarrow = { render: () => narrow(reading(revised)) };
