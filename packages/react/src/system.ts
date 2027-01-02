import {
  createElement as h,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  Avatar,
  Button,
  Select,
  Skeleton,
  type NavItem,
} from "./components.ts";
import { Failure } from "./identity.ts";
import { HTML } from "./markup.ts";
import { ShellContext, nextTab, useMeasure } from "./shared.ts";

/* ---- Casca com barra lateral ---- */

export interface SystemNavItem extends NavItem {
  /** Ícone decorativo. O nome vem de `label`. */
  icon?: ReactNode;
  count?: number | string;
}
export interface SystemNavGroup {
  label?: string;
  items: SystemNavItem[];
}
export interface SystemAction {
  label: string;
  icon?: ReactNode;
  href?: string;
  onClick?: () => void;
}
const SHELL_LABELS = {
  open: "Abrir menu",
  close: "Fechar menu",
  skip: "Pular para o conteúdo",
  navigation: "Principal",
};
export interface SystemShellProps {
  /** Nome do produto. Vira o nome do link para o início. */
  brand: string;
  /** Símbolo do produto. Aparece no celular e na barra estreita; sem ele, vale a inicial. */
  brandMark?: ReactNode;
  brandHref?: string;
  /** Espaço de trabalho, empresa ou projeto em que a pessoa está. */
  context?: { label: string; title: string; detail?: string };
  /** Ação principal do produto, no topo da barra. */
  primaryAction?: SystemAction;
  groups: SystemNavGroup[];
  /** Aviso curto acima da conta. */
  notice?: ReactNode;
  account?: {
    name: string;
    detail?: string;
    avatarSrc?: string;
    /** Sair, por exemplo. */
    action?: ReactNode;
  };
  /** Área e título da página, na barra superior. */
  pageContext: { area?: string; title: string };
  /** Ações globais, na barra superior. */
  actions?: ReactNode;
  /** Entre 768 e 1279 px, a barra mostra só os ícones. Exige ícone em todos os itens. */
  rail?: boolean;
  children: ReactNode;
  labels?: Partial<typeof SHELL_LABELS>;
}
const line = (d: string) =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.75,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": true,
    },
    h("path", { d }),
  );
const icon = (node: ReactNode) =>
  node
    ? h("span", { className: "in-nav-item__icon", "aria-hidden": true }, node)
    : null;

export function SystemShell({
  brand,
  brandMark,
  brandHref = "/",
  context,
  primaryAction,
  groups,
  notice,
  account,
  pageContext,
  actions,
  rail = false,
  children,
  labels,
}: SystemShellProps) {
  const text = { ...SHELL_LABELS, ...labels };
  const id = useId();
  const [open, setOpen] = useState(false);
  const wasOpen = useRef(false);
  const sidebar = useRef<HTMLElement>(null);
  const work = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const narrow =
    rail &&
    groups.every((group) => group.items.every((item) => item.icon)) &&
    (!primaryAction || Boolean(primaryAction.icon));

  useEffect(() => {
    // Pela referência: o atributo `inert` mudou de formato entre o React 18 e o 19.
    if (work.current) work.current.inert = open;
    if (open)
      sidebar.current?.querySelector<HTMLElement>("button, a")?.focus();
    else if (wasOpen.current) toggle.current?.focus();
    wasOpen.current = open;
    if (!open) return;
    const close = () => setOpen(false);
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) close();
    };
    // Tela que alarga com o menu aberto: a gaveta deixa de existir, e a página volta a responder.
    const wide = matchMedia("(min-width: 768px)");
    document.addEventListener("keydown", key);
    wide.addEventListener("change", close);
    return () => {
      document.removeEventListener("keydown", key);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  const mark = brandMark ?? (narrow ? brand.trim().charAt(0) : null);
  return h(
    "div",
    {
      className: "in-system",
      "data-in-menu": open ? "open" : undefined,
      "data-in-rail": narrow ? "" : undefined,
      // O fundo escurecido é da própria casca: tocar nele fecha o menu.
      onClick: (event: React.MouseEvent<HTMLElement>) => {
        if (open && event.target === event.currentTarget) setOpen(false);
      },
    },
    h(
      "a",
      { href: `#${id}-main`, className: "in-skip-link" },
      text.skip,
    ),
    h(
      "aside",
      {
        ref: sidebar,
        id: `${id}-sidebar`,
        className: "in-system__sidebar",
        onClick: (event: React.MouseEvent<HTMLElement>) => {
          if ((event.target as HTMLElement).closest("a[href]")) setOpen(false);
        },
      },
      h(
        Button,
        {
          variant: "ghost",
          className: "in-system__close",
          "aria-label": text.close,
          ...(HTML && { "data-in-menu-close": "" }),
          onClick: () => setOpen(false),
        },
        line("M6 6l12 12M18 6L6 18"),
      ),
      h(
        "a",
        { href: brandHref, className: "in-system__brand" },
        mark &&
          h(
            "span",
            { className: "in-system__mark", "aria-hidden": true },
            mark,
          ),
        h("span", { className: "in-system__text" }, brand),
      ),
      context &&
        h(
          "div",
          { className: "in-system__context" },
          h("span", { className: "in-muted" }, context.label),
          h("strong", null, context.title),
          context.detail &&
            h("span", { className: "in-muted" }, context.detail),
        ),
      primaryAction &&
        h(
          primaryAction.href ? "a" : "button",
          {
            ...(primaryAction.href
              ? { href: primaryAction.href }
              : { type: "button" as const }),
            onClick: primaryAction.onClick,
            ...(HTML &&
              !primaryAction.href && { "data-in-action": "primary" }),
            className: "in-button in-button--primary in-system__action",
            title: narrow ? primaryAction.label : undefined,
          },
          icon(primaryAction.icon),
          h("span", { className: "in-system__text" }, primaryAction.label),
        ),
      h(
        "nav",
        { "aria-label": text.navigation, className: "in-system__nav" },
        groups.map((group, index) =>
          h(
            "div",
            {
              key: group.label ?? index,
              className: "in-nav-group",
              ...(group.label && {
                role: "group",
                "aria-labelledby": `${id}-group-${index}`,
              }),
            },
            group.label &&
              h(
                "span",
                { id: `${id}-group-${index}`, className: "in-nav-group__label" },
                h("span", { className: "in-system__text" }, group.label),
              ),
            group.items.map((item) =>
              h(
                "a",
                {
                  key: item.href,
                  href: item.href,
                  className: "in-nav-item",
                  "aria-current": item.current ? "page" : undefined,
                  title: narrow ? item.label : undefined,
                },
                icon(item.icon),
                h("span", { className: "in-system__text" }, item.label),
                item.count !== undefined &&
                  h("span", { className: "in-nav-item__count" }, item.count),
              ),
            ),
          ),
        ),
      ),
      (notice || account) &&
        h(
          "div",
          { className: "in-system__foot" },
          notice && h("div", { className: "in-system__notice" }, notice),
          account &&
            h(
              "div",
              { className: "in-system__account" },
              h(Avatar, {
                name: account.name,
                ...(account.avatarSrc && { src: account.avatarSrc }),
              }),
              // O avatar já diz o nome.
              h(
                "div",
                { className: "in-system__who" },
                h("span", { "aria-hidden": true }, account.name),
                account.detail &&
                  h("span", { className: "in-muted" }, account.detail),
              ),
              account.action,
            ),
        ),
    ),
    h(
      "div",
      { ref: work, className: "in-system__work" },
      h(
        "header",
        { className: "in-system__topbar" },
        h(
          "button",
          {
            ref: toggle,
            type: "button",
            className: "in-button in-button--ghost in-system__menu",
            "aria-label": text.open,
            "aria-expanded": open,
            "aria-controls": `${id}-sidebar`,
            onClick: () => setOpen(true),
            ...(HTML && { "data-in-menu-toggle": "" }),
          },
          line("M4 7h16M4 12h16M4 17h16"),
        ),
        brandMark &&
          h(
            "a",
            {
              href: brandHref,
              className: "in-system__mark in-system__mark--top",
              "aria-label": brand,
            },
            brandMark,
          ),
        h(
          "div",
          { className: "in-system__where" },
          pageContext.area &&
            h("span", { className: "in-muted" }, pageContext.area),
          h("strong", null, pageContext.title),
        ),
        actions && h("div", { className: "in-system__actions" }, actions),
      ),
      h(
        "main",
        { id: `${id}-main`, tabIndex: -1, className: "in-system__page" },
        h(ShellContext.Provider, { value: true }, children),
      ),
    ),
  );
}

/* ---- Navegação em dois níveis ---- */

export interface SectionItem {
  id: string;
  label: string;
  /** Com endereço, é navegação. Sem endereço, é aba. */
  href?: string;
  disabled?: boolean;
}
export interface SectionNavProps {
  items: SectionItem[];
  current: string;
  /** 1 troca de página; 2 troca a vista dentro dela. Não há terceiro nível. */
  level?: 1 | 2;
  /** Nome acessível. */
  label: string;
  /** Sem `href`, recebe a seção escolhida. */
  onChange?: (id: string) => void;
  /** Id do elemento que mostra a seção, quando não há `href`. */
  controls?: string;
  moreLabel?: string;
}
export function SectionNav({
  items,
  current,
  level = 1,
  label,
  onChange,
  controls,
  moreLabel = "Mais",
}: SectionNavProps) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<string>(undefined);
  const [open, setOpen] = useState(false);
  const [fit, setFit] = useState<string[]>();
  const tabs = items.every((item) => !item.href);
  const names = items.map((item) => `${item.id}\n${item.label}`).join("\n");

  useMeasure(() => {
    const row = ghost.current;
    if (!row) return;
    const update = () => {
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const widths = Array.from(
        row.children,
        (child) => child.getBoundingClientRect().width + gap,
      );
      const moreWidth = widths.pop() ?? 0;
      const total = widths.reduce((sum, width) => sum + width, -gap);
      if (total <= row.clientWidth) return setFit(undefined);
      // A seção atual sempre aparece; as outras entram na ordem, enquanto couberem.
      const at = items.findIndex((item) => item.id === current);
      let room = row.clientWidth - moreWidth - (widths[at] ?? 0);
      const next: string[] = [];
      let full = false;
      items.forEach((item, index) => {
        if (index === at) return void next.push(item.id);
        full ||= widths[index]! > room;
        if (full) return;
        room -= widths[index]!;
        next.push(item.id);
      });
      setFit((old) => (old?.join("\n") === next.join("\n") ? old : next));
    };
    update();
    // A fonte que chega depois muda a largura dos nomes, e não a da fileira.
    const observer = new ResizeObserver(update);
    observer.observe(row);
    for (const child of Array.from(row.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [names, current, moreLabel, level]);

  const rest = fit ? items.filter((item) => !fit.includes(item.id)) : [];
  useEffect(() => {
    if (!rest.length) setOpen(false);
  }, [rest.length]);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  useEffect(() => {
    const item = root.current?.querySelector<HTMLElement>(
      ":scope > :first-child :is([aria-current], [aria-selected=true])",
    );
    const list = item?.parentElement?.closest<HTMLElement>(
      ".in-section-nav__list",
    );
    if (!item || !list) return;
    if (focusNext.current === current) {
      focusNext.current = undefined;
      item.focus();
    }
    const [a, b] = [item.getBoundingClientRect(), list.getBoundingClientRect()];
    if (a.left < b.left) list.scrollLeft -= b.left - a.left;
    else if (a.right > b.right) list.scrollLeft += a.right - b.right;
  }, [current, fit]);

  const shown = fit ? items.filter((item) => fit.includes(item.id)) : items;
  const link = (item: SectionItem) =>
    h(
      "a",
      {
        href: item.disabled ? undefined : item.href,
        role: item.disabled ? "link" : undefined,
        "aria-disabled": item.disabled || undefined,
        "aria-current": item.id === current ? "page" : undefined,
        className: "in-section-nav__item",
      },
      item.label,
    );
  const enabled = shown.filter((item) => !item.disabled).map((item) => item.id);
  return h(
    "div",
    {
      ref: root,
      className: `in-section-nav in-section-nav--${level}`,
      // No HTML pronto, o inteiro.js mede e cria o “Mais”.
      ...(HTML && { "data-in-sections": level === 1 ? moreLabel : "" }),
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key !== "Escape" || !open) return;
        event.preventDefault();
        setOpen(false);
        more.current?.focus();
      },
      onBlur: (event: React.FocusEvent<HTMLElement>) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      },
    },
    h(
      tabs ? "div" : "nav",
      { "aria-label": tabs ? undefined : label, className: "in-section-nav__bar" },
      tabs
        ? h(
            "div",
            {
              role: "tablist",
              "aria-label": label,
              ...(HTML && { "data-in-tabs": "" }),
              className: "in-section-nav__list",
            },
            shown.map((item) =>
              h(
                "button",
                {
                  key: item.id,
                  type: "button",
                  role: "tab",
                  id: `${uid}-${item.id}`,
                  "aria-selected": item.id === current,
                  "aria-controls": controls,
                  ...(HTML && { "data-in-detail": item.id }),
                  disabled: item.disabled,
                  tabIndex: item.id === current ? 0 : -1,
                  className: "in-section-nav__item",
                  onClick: () => onChange?.(item.id),
                  onKeyDown: (event) => {
                    const next = nextTab(event, enabled, item.id);
                    if (!next || next === item.id) return;
                    focusNext.current = next;
                    onChange?.(next);
                  },
                },
                item.label,
              ),
            ),
          )
        : h(
            "ul",
            { className: "in-section-nav__list" },
            shown.map((item) => h("li", { key: item.id }, link(item))),
          ),
      rest.length > 0 &&
        h(
          "div",
          { className: "in-section-nav__more" },
          h(
            "button",
            {
              ref: more,
              type: "button",
              className: "in-section-nav__item",
              "aria-expanded": open,
              "aria-controls": `${uid}-more`,
              onClick: () => setOpen(!open),
            },
            moreLabel,
            line("M6 9l6 6 6-6"),
          ),
          h(
            "ul",
            {
              id: `${uid}-more`,
              hidden: !open,
              className: "in-section-nav__menu",
              onClick: () => setOpen(false),
            },
            rest.map((item) =>
              h(
                "li",
                { key: item.id },
                tabs
                  ? h(
                      "button",
                      {
                        type: "button",
                        disabled: item.disabled,
                        className: "in-section-nav__item",
                        onClick: () => {
                          focusNext.current = item.id;
                          onChange?.(item.id);
                        },
                      },
                      item.label,
                    )
                  : link(item),
              ),
            ),
          ),
        ),
    ),
    // Fileira invisível com todos os nomes, só para medir. O texto vem do CSS.
    level === 1 &&
      !HTML &&
      h(
        "div",
        { ref: ghost, "aria-hidden": true, className: "in-section-nav__ghost" },
        [...items.map((item) => item.label), moreLabel].map((name, index) =>
          h("span", {
            key: index,
            "data-label": name,
            className: "in-section-nav__item",
          }),
        ),
      ),
  );
}

/* ---- Tema ---- */

const THEME_LABELS = {
  auto: "Igual ao aparelho",
  light: "Claro",
  dark: "Escuro",
  "contrast-light": "Claro com mais contraste",
  "contrast-dark": "Escuro com mais contraste",
};
/** Escolha do tema. Exige `@inteiro/design-system/theme` carregado no `<head>`. */
export function ThemeChoice({
  label = "Tema",
  contrast = false,
  labels,
  ...props
}: Omit<ComponentProps<typeof Select>, "label" | "options"> & {
  label?: string;
  /** Oferece também os dois temas de mais contraste. */
  contrast?: boolean;
  labels?: Partial<typeof THEME_LABELS>;
}) {
  useEffect(() => {
    (
      window as unknown as { InteiroTheme?: { sync(): void } }
    ).InteiroTheme?.sync();
  }, []);
  const text = { ...THEME_LABELS, ...labels };
  const attributes = { "data-in-theme-choice": "" };
  return h(Select, {
    defaultValue: "auto",
    ...props,
    ...attributes,
    label,
    options: (Object.keys(THEME_LABELS) as (keyof typeof THEME_LABELS)[])
      .filter((value) => contrast || !value.startsWith("contrast"))
      .map((value) => ({ value, label: text[value] })),
  });
}

/* ---- Calendário de mês ---- */

export interface CalendarItem {
  id: string;
  /** AAAA-MM-DD */
  date: string;
  /** Hora já no formato da tela: “09:30”. */
  time?: string;
  label: string;
  /** Situação em texto. */
  status?: string;
  href?: string;
}
const CALENDAR_LABELS = {
  previous: "Mês anterior",
  next: "Próximo mês",
  today: "Hoje",
  more: (count: number) => `mais ${count}`,
  less: "mostrar menos",
  empty: "Nada neste mês",
  list: "Ver em lista",
  grid: "Ver em grade",
  loading: "Carregando o mês",
  failed: "Não foi possível carregar o mês.",
};
export interface MonthCalendarProps {
  /** AAAA-MM */
  month: string;
  items: CalendarItem[];
  onMonthChange: (month: string) => void;
  /** Item sem `href` vira botão e chama esta função. */
  onOpen?: (item: CalendarItem) => void;
  /** 0 é domingo; 1, segunda-feira. */
  weekStartsOn?: 0 | 1;
  /** Itens visíveis por dia na grade. O resto abre em “mais N”. */
  maxPerDay?: number;
  status?: "ready" | "loading" | "failed";
  onRetry?: () => void;
  /** Idioma dos nomes de mês e de dia. */
  locale?: string;
  /** AAAA-MM-DD. Sem ele, vale a data do aparelho. */
  today?: string;
  labels?: Partial<typeof CALENDAR_LABELS>;
}
const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const iso = (date: Date) => date.toISOString().slice(0, 10);
const shift = (date: Date, days: number) =>
  new Date(date.getTime() + days * 864e5);
const localToday = () => {
  const now = new Date();
  return iso(
    new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())),
  );
};
export function MonthCalendar({
  month,
  items,
  onMonthChange,
  onOpen,
  weekStartsOn = 1,
  maxPerDay = 3,
  status = "ready",
  onRetry,
  locale = "pt-BR",
  today: fixed,
  labels,
}: MonthCalendarProps) {
  const text = { ...CALENDAR_LABELS, ...labels };
  const id = useId();
  const [list, setList] = useState(false);
  const [opened, setOpened] = useState<string>();
  // A data do aparelho só existe no navegador: no servidor, nenhum dia é hoje.
  const [device, setDevice] = useState<string>();
  useEffect(() => setDevice(localToday()), []);
  const today = fixed ?? device;

  const format = (options: Intl.DateTimeFormatOptions) => {
    const formatter = new Intl.DateTimeFormat(locale, {
      ...options,
      timeZone: "UTC",
    });
    return (date: Date) => formatter.format(date);
  };
  const first = utc(`${month}-01`);
  const near = (by: number) =>
    iso(
      new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + by, 1)),
    ).slice(0, 7);
  const move = (by: number) => onMonthChange(near(by));
  const go = (to: string) =>
    HTML && { "data-in-action": "month", "data-in-detail": to };
  const start = shift(first, -((first.getUTCDay() - weekStartsOn + 7) % 7));
  const weeks: Date[][] = [];
  for (let day = start; iso(day).slice(0, 7) <= month; day = shift(day, 7))
    weeks.push(Array.from({ length: 7 }, (_, index) => shift(day, index)));
  const byDay = new Map<string, CalendarItem[]>();
  for (const item of [...items].sort((a, b) =>
    (a.time ?? "").localeCompare(b.time ?? ""),
  ))
    byDay.set(item.date, [...(byDay.get(item.date) ?? []), item]);
  const days = [...byDay.keys()].filter((day) => day.startsWith(month)).sort();

  const title = format({ month: "long", year: "numeric" })(first);
  const long = format({ day: "numeric", month: "long" });
  const heading = format({ weekday: "long", day: "numeric", month: "long" });
  const short = format({ weekday: "short" });
  const full = format({ weekday: "long" });

  const entry = (item: CalendarItem, extra?: boolean) => {
    const content = [
      h(
        "span",
        { key: "date", className: "in-sr-only" },
        `${long(utc(item.date))}, `,
      ),
      item.time &&
        h("span", { key: "time", className: "in-calendar__time" }, item.time),
      " ",
      h("span", { key: "label", className: "in-calendar__label" }, item.label),
      item.status && [
        " ",
        h(
          "span",
          { key: "status", className: "in-calendar__status" },
          item.status,
        ),
      ],
    ];
    const className = "in-calendar__item";
    return h(
      "li",
      { key: item.id, ...(HTML && extra && { hidden: true, "data-in-extra": "" }) },
      item.href
        ? h("a", { href: item.href, className }, content)
        : onOpen
          ? h(
              "button",
              {
                type: "button",
                className,
                onClick: () => onOpen(item),
                ...(HTML && {
                  "data-in-action": "open",
                  "data-in-detail": item.id,
                }),
              },
              content,
            )
          : h("div", { className }, content),
    );
  };
  const cell = (date: Date) => {
    const day = iso(date);
    const all = byDay.get(day) ?? [];
    const expanded = opened === day;
    const visible = HTML || expanded ? all : all.slice(0, maxPerDay);
    return h(
      "td",
      {
        key: day,
        "data-in-outside": day.startsWith(month) ? undefined : "",
        "aria-current": day === today ? "date" : undefined,
      },
      h(
        "time",
        { dateTime: day, className: "in-calendar__day" },
        date.getUTCDate(),
      ),
      visible.length > 0 && h(
          "ul",
          null,
          visible.map((item, index) => entry(item, index >= maxPerDay)),
        ),
      all.length > maxPerDay &&
        h(
          "button",
          {
            type: "button",
            className: "in-calendar__more",
            "aria-expanded": expanded,
            onClick: () => setOpened(expanded ? undefined : day),
            ...(HTML && { "data-in-more": text.less }),
          },
          h("span", null, expanded ? text.less : text.more(all.length - maxPerDay)),
          h("span", { className: "in-sr-only" }, `, ${long(date)}`),
        ),
    );
  };
  const step = (name: string, by: number, d: string) =>
    h(
      Button,
      {
        variant: "ghost",
        className: "in-calendar__step",
        "aria-label": name,
        onClick: () => move(by),
        ...go(near(by)),
      },
      line(d),
    );
  return h(
    "section",
    {
      className: "in-calendar",
      "aria-labelledby": `${id}-title`,
      "aria-busy": status === "loading" || undefined,
      "data-in-view": list ? "list" : undefined,
      // Sem `today`, o inteiro.js marca o dia do aparelho.
      ...(HTML && !fixed && { "data-in-today": text.today }),
    },
    h(
      "div",
      { className: "in-calendar__head" },
      h("h2", { id: `${id}-title`, "aria-live": "polite" }, title),
      h(
        "div",
        { className: "in-row" },
        h(
          Button,
          {
            variant: "ghost",
            className: "in-calendar__view",
            onClick: () => setList(!list),
            ...(HTML && { "data-in-view-toggle": text.grid }),
          },
          list ? text.grid : text.list,
        ),
        step(text.previous, -1, "M15 6l-6 6 6 6"),
        h(
          Button,
          {
            variant: "secondary",
            onClick: () =>
              onMonthChange((fixed ?? localToday()).slice(0, 7)),
            ...go(fixed?.slice(0, 7) ?? "today"),
          },
          text.today,
        ),
        step(text.next, 1, "M9 6l6 6-6 6"),
      ),
    ),
    status === "failed"
      ? h(Failure, {
          title: text.failed,
          attempts: 1,
          onRetry: onRetry ?? (() => onMonthChange(month)),
        })
      : status === "loading"
        ? h(Skeleton, { label: text.loading })
        : [
            days.length === 0 &&
              h(
                "p",
                { key: "empty", role: "status", className: "in-muted" },
                text.empty,
              ),
            h(
              "table",
              {
                key: "grid",
                className: "in-calendar__grid",
                "aria-labelledby": `${id}-title`,
              },
              h(
                "thead",
                null,
                h(
                  "tr",
                  null,
                  weeks[0]!.map((date) =>
                    h(
                      "th",
                      { key: iso(date), scope: "col", abbr: full(date) },
                      h("span", { "aria-hidden": true }, short(date)),
                      h("span", { className: "in-sr-only" }, full(date)),
                    ),
                  ),
                ),
              ),
              h(
                "tbody",
                null,
                weeks.map((week) =>
                  h("tr", { key: iso(week[0]!) }, week.map(cell)),
                ),
              ),
            ),
            h(
              "ol",
              { key: "list", className: "in-calendar__list" },
              days.map((day) =>
                h(
                  "li",
                  {
                    key: day,
                    "aria-current": day === today ? "date" : undefined,
                    ...(HTML && { "data-in-day": day }),
                  },
                  h(
                    "h3",
                    null,
                    heading(utc(day)),
                    day === today &&
                      h("span", { className: "in-badge" }, text.today),
                  ),
                  h("ul", null, byDay.get(day)!.map((item) => entry(item))),
                ),
              ),
            ),
          ],
  );
}
