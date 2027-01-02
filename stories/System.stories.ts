import { createElement as h, useState } from "react";
import {
  Button,
  Card,
  FileField,
  Form,
  FormFooter,
  MonthCalendar,
  PageTemplate,
  SectionNav,
  SystemShell,
  TextField,
  ThemeChoice,
  type CalendarItem,
  type MonthCalendarProps,
  type SystemShellProps,
} from "../packages/react/src/index.ts";

/** Peças para sistemas: casca, navegação em dois níveis, arquivo, calendário e tema. */
export default {
  title: "Biblioteca/Sistema",
  tags: ["autodocs"],
  parameters: { docs: { story: { inline: false, height: "44rem" } } },
};
const full = {
  parameters: { layout: "fullscreen" },
  decorators: [
    // A casca ocupa a janela inteira.
    (Story: any) =>
      h(
        "div",
        { style: { margin: "calc(-1 * var(--in-space-600))" } },
        h(Story),
      ),
  ],
};
const glyph = (d: string) =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.75,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    },
    h("path", { d }),
  );
const icons = {
  home: glyph("M4 11l8-7 8 7v9h-5v-6H9v6H4z"),
  film: glyph("M4 5h16v14H4zM9 5v14M15 5v14M4 12h16"),
  calendar: glyph("M5 6h14v14H5zM5 10h14M9 3v4M15 3v4"),
  data: glyph("M5 6c0-3 14-3 14 0v12c0 3-14 3-14 0zM5 12c0 3 14 3 14 0"),
  people: glyph("M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-7 12-7 12 0M16 5a3 3 0 010 6M18 14c2 1 3 3 3 6"),
  gear: glyph("M12 9a3 3 0 100 6 3 3 0 000-6zM12 3v3M12 18v3M3 12h3M18 12h3"),
  plus: glyph("M12 5v14M5 12h14"),
  mark: glyph("M12 3v18M5 7v10M19 7v10"),
};
const shell: Omit<SystemShellProps, "children"> = {
  brand: "Estúdio",
  brandMark: icons.mark,
  brandHref: "#inicio",
  context: { label: "Canal", title: "Ciência em casa", detail: "12 vídeos no mês" },
  primaryAction: { label: "Novo vídeo", icon: icons.plus, href: "#novo" },
  groups: [
    {
      label: "Trabalho",
      items: [
        { href: "#inicio", label: "Início", icon: icons.home },
        { href: "#videos", label: "Vídeos", icon: icons.film, count: 7 },
        { href: "#agenda", label: "Calendário", icon: icons.calendar, current: true },
      ],
    },
    {
      label: "Gestão",
      items: [
        { href: "#dados", label: "Dados", icon: icons.data },
        { href: "#pessoas", label: "Pessoas", icon: icons.people },
        { href: "#ajustes", label: "Configurações", icon: icons.gear },
      ],
    },
  ],
  notice: "Cópia de segurança feita às 03:10.",
  account: {
    name: "Marina Alves",
    detail: "Editora",
    action: h(Button, { variant: "ghost", size: "sm" }, "Sair"),
  },
  pageContext: { area: "Trabalho", title: "Calendário" },
  actions: h(Button, { variant: "secondary" }, "Exportar"),
};
const items: CalendarItem[] = [
  { id: "1", date: "2027-01-05", time: "18:00", label: "Por que o gelo flutua", status: "Publicado", href: "#1" },
  { id: "2", date: "2027-01-08", time: "12:00", label: "O som no vácuo", status: "Publicado", href: "#2" },
  { id: "3", date: "2027-01-12", time: "09:30", label: "Gravação no laboratório", status: "Confirmada", href: "#3" },
  { id: "4", date: "2027-01-12", time: "12:00", label: "Corte vertical: bolhas", status: "Agendado", href: "#4" },
  { id: "5", date: "2027-01-12", time: "18:00", label: "Como nasce um arco-íris", status: "Agendado", href: "#5" },
  { id: "6", date: "2027-01-12", time: "20:00", label: "Resposta aos comentários", status: "Rascunho", href: "#6" },
  { id: "7", date: "2027-01-12", time: "21:00", label: "Chamada do próximo vídeo", status: "Rascunho", href: "#7" },
  { id: "8", date: "2027-01-19", time: "18:00", label: "A física do pão de queijo e de outras massas que crescem no forno", status: "Em revisão", href: "#8" },
  { id: "9", date: "2027-01-27", label: "Entrega do patrocínio", status: "Prazo", href: "#9" },
];
const Calendar = (props: Partial<MonthCalendarProps>) => {
  const [month, setMonth] = useState("2027-01");
  return h(MonthCalendar, {
    month,
    items,
    today: "2027-01-08",
    onMonthChange: setMonth,
    ...props,
  });
};
const sections = [
  "Visão geral",
  "Fontes e rotinas",
  "Importações",
  "Qualidade",
  "Cobertura",
  "Histórico",
  "Permissões",
  "Integrações",
].map((label, index) => ({ id: `s${index}`, label }));
const views = ["Lista", "Gráfico", "Linha do tempo", "Comparação"].map(
  (label, index) => ({ id: `v${index}`, label }),
);

export const Shell = {
  ...full,
  render: () =>
    h(SystemShell, {
      ...shell,
      children: h(PageTemplate, {
        title: "Calendário de publicação",
        children: h(Calendar),
      }),
    }),
};
export const ShellRail = {
  ...full,
  render: () =>
    h(SystemShell, {
      ...shell,
      rail: true,
      children: h(PageTemplate, {
        title: "Calendário de publicação",
        children: h(Calendar),
      }),
    }),
};
export const ShellMinimal = {
  ...full,
  render: () =>
    h(SystemShell, {
      brand: "Estúdio",
      groups: [{ items: [{ href: "#a", label: "Início", current: true }, { href: "#b", label: "Vídeos" }] }],
      pageContext: {
        title: "Um título de página comprido o bastante para não caber no celular",
      },
      children: h(PageTemplate, {
        title: "Início",
        children: h(Card, { title: "Nada pendente" }, "Tudo foi publicado."),
      }),
    }),
};
const SectionsExample = ({ links = false, start = "s1" }) => {
  const [section, setSection] = useState(start);
  const [view, setView] = useState("v0");
  return h(
    "div",
    { className: "in-stack" },
    h(SectionNav, {
      label: "Seções de Dados",
      items: links
        ? sections.map((item) => ({ ...item, href: `#${item.id}` }))
        : sections,
      current: section,
      onChange: setSection,
      ...(links ? {} : { controls: "secao" }),
    }),
    h(
      "div",
      links
        ? { className: "in-stack" }
        : {
            id: "secao",
            role: "tabpanel",
            "aria-label": sections.find((item) => item.id === section)!.label,
            className: "in-stack",
          },
      h(SectionNav, {
        label: "Vista",
        level: 2,
        items: views,
        current: view,
        onChange: setView,
        controls: "vista",
      }),
      h(
        "div",
        {
          id: "vista",
          role: "tabpanel",
          "aria-label": views.find((item) => item.id === view)!.label,
        },
        h(
          Card,
          { title: sections.find((item) => item.id === section)!.label },
          h("p", null, `Vista: ${views.find((item) => item.id === view)!.label}.`),
        ),
      ),
    ),
  );
};
export const Sections = { render: () => h(SectionsExample) };
export const SectionsLinks = { render: () => h(SectionsExample, { links: true }) };
export const SectionsLast = { render: () => h(SectionsExample, { start: "s7" }) };
export const File = {
  render: () =>
    h(
      Form,
      null,
      h(TextField, { label: "Nome da importação" }),
      h(FileField, {
        label: "Planilha de vendas",
        accept: ".csv,.xlsx",
        helpText: "CSV ou XLSX, até 20 MB.",
        name: "planilha",
      }),
      h(FileField, { label: "Comprovantes", multiple: true }),
      h(FileField, {
        label: "Contrato",
        error: "Escolha um arquivo PDF.",
        accept: ".pdf",
      }),
      h(FileField, { label: "Assinatura", disabled: true }),
      h(
        FormFooter,
        null,
        h(Button, { type: "reset", variant: "ghost" }, "Limpar"),
        h(Button, { type: "submit" }, "Importar"),
      ),
    ),
};
export const CalendarMonth = { render: () => h(Calendar) };
export const CalendarEmpty = { render: () => h(Calendar, { items: [] }) };
export const CalendarLoading = { render: () => h(Calendar, { status: "loading" }) };
export const CalendarFailed = { render: () => h(Calendar, { status: "failed" }) };
export const CalendarEnglish = {
  render: () =>
    h(Calendar, {
      locale: "en-US",
      weekStartsOn: 0,
      onOpen: () => {},
      items: [
        { id: "1", date: "2027-01-12", time: "9:30 AM", label: "Lab recording", status: "Confirmed" },
      ],
      labels: {
        previous: "Previous month",
        next: "Next month",
        today: "Today",
        more: (count) => `${count} more`,
        less: "show less",
        empty: "Nothing this month",
        list: "View as list",
        grid: "View as grid",
      },
    }),
};
export const Theme = { render: () => h(ThemeChoice, { contrast: true }) };
