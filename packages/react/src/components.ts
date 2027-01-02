import {
  Children,
  createContext,
  createElement as h,
  Fragment,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type ComponentProps,
  type FormEvent,
  type SyntheticEvent,
} from "react";
import { Failure, Mechanism } from "./identity.ts";
import { HTML } from "./markup.ts";
import { nextTab } from "./shared.ts";

const cx = (...names: (string | undefined | false)[]) =>
  names.filter(Boolean).join(" ");
export type ButtonProps = ComponentProps<"button"> & {
  variant?:
    | "primary"
    | "commit"
    | "danger"
    | "secondary"
    | "ghost"
    | "quiet"
    | "solid"
    | "outline"
    | "text";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  /** Botão sem fundo alinha o texto, e não a caixa, ao que vem acima. */
  flush?: boolean;
};
export function Button({
  variant = "primary",
  size = "md",
  loading,
  flush,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const variants = { solid: "primary", outline: "secondary", text: "ghost" };
  return h(
    "button",
    {
      type: "button",
      ...props,
      disabled: disabled || loading,
      "aria-busy": loading || undefined,
      className: cx(
        "in-button",
        `in-button--${variant in variants ? variants[variant as keyof typeof variants] : variant}`,
        `in-button--${size}`,
        flush && "in-button--flush",
        className,
      ),
    },
    loading
      ? h("span", { role: "status", className: "in-sr-only" }, "Carregando")
      : null,
    children,
  );
}
export function IconButton({
  label,
  ...props
}: Omit<ButtonProps, "aria-label"> & { label: string }) {
  return h(Button, { ...props, "aria-label": label });
}

type FieldMeta = { label: string; error?: string; helpText?: string };
function Field({
  id,
  label,
  error,
  helpText,
  children,
}: FieldMeta & { id: string; children: ReactNode }) {
  return h(
    "div",
    { className: "in-field" },
    h("label", { htmlFor: id, className: "in-field__label" }, label),
    children,
    error || helpText
      ? h(
          "p",
          {
            id: `${id}-message`,
            className: cx(
              "in-field__message",
              error && "in-field__message--error",
            ),
            ...(error ? { role: "alert" } : {}),
          },
          error || helpText,
        )
      : null,
  );
}
export type TextFieldProps = ComponentProps<"input"> &
  FieldMeta & {
    /** Ação dentro do campo, no fim da linha. */
    trailing?: ReactNode;
  };
export function TextField({
  label,
  error,
  helpText,
  id: supplied,
  className,
  trailing,
  ...props
}: TextFieldProps) {
  const generated = useId();
  const id = supplied ?? generated;
  const input = h("input", {
    ...props,
    id,
    className: cx("in-input", className),
    "aria-invalid": !!error,
    "aria-describedby":
      [props["aria-describedby"], (error || helpText) && `${id}-message`]
        .filter(Boolean)
        .join(" ") || undefined,
  });
  return h(Field, {
    id,
    label,
    ...(error ? { error } : {}),
    ...(helpText ? { helpText } : {}),
    children: trailing
      ? h("div", { className: "in-trailing" }, input, trailing)
      : input,
  });
}
export function Textarea({
  label,
  error,
  helpText,
  id: supplied,
  className,
  ...props
}: ComponentProps<"textarea"> & FieldMeta) {
  const generated = useId();
  const id = supplied ?? generated;
  return h(Field, {
    id,
    label,
    ...(error ? { error } : {}),
    ...(helpText ? { helpText } : {}),
    children: h("textarea", {
      ...props,
      id,
      className: cx("in-input", className),
      "aria-invalid": !!error,
      "aria-describedby":
        [props["aria-describedby"], (error || helpText) && `${id}-message`]
          .filter(Boolean)
          .join(" ") || undefined,
    }),
  });
}
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}
export function Select({
  label,
  error,
  helpText,
  options,
  id: supplied,
  className,
  ...props
}: ComponentProps<"select"> & FieldMeta & { options: SelectOption[] }) {
  const generated = useId();
  const id = supplied ?? generated;
  return h(Field, {
    id,
    label,
    ...(error ? { error } : {}),
    ...(helpText ? { helpText } : {}),
    children: h(
      "select",
      {
        ...props,
        id,
        className: cx("in-input", className),
        "aria-invalid": !!error,
        "aria-describedby":
          [props["aria-describedby"], (error || helpText) && `${id}-message`]
            .filter(Boolean)
            .join(" ") || undefined,
      },
      options.map((o) =>
        h(
          "option",
          { key: o.value, value: o.value, disabled: o.disabled },
          o.label,
        ),
      ),
    ),
  });
}
export function MultiSelect(props: ComponentProps<typeof Select>) {
  return h(Select, { ...props, multiple: true });
}
export function Search({ label = "Pesquisar", ...props }: TextFieldProps) {
  return h(TextField, { ...props, label, type: "search" });
}
const FILE_LABELS = {
  choose: "Escolher arquivo",
  chooseMany: "Escolher arquivos",
  empty: "Nenhum arquivo selecionado",
};
export function FileField({
  label,
  error,
  helpText,
  id: supplied,
  className,
  multiple,
  onChange,
  labels,
  ...props
}: Omit<ComponentProps<"input">, "type" | "value" | "onChange"> &
  FieldMeta & {
    onChange?: (files: File[]) => void;
    labels?: Partial<typeof FILE_LABELS>;
  }) {
  const generated = useId();
  const id = supplied ?? generated;
  const text = { ...FILE_LABELS, ...labels };
  const input = useRef<HTMLInputElement>(null);
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => {
    const form = input.current?.form;
    const clear = () => setNames([]);
    form?.addEventListener("reset", clear);
    return () => form?.removeEventListener("reset", clear);
  }, []);
  return h(Field, {
    id,
    label,
    ...(error ? { error } : {}),
    ...(helpText ? { helpText } : {}),
    children: h(
      "div",
      {
        className: cx("in-file", className),
        ...(HTML && { "data-in-file": text.empty }),
      },
      // O campo nativo cobre o botão e o texto: clique, foco, arrastar e leitor de tela são dele.
      h("input", {
        ...props,
        ref: input,
        id,
        type: "file",
        multiple,
        "aria-invalid": !!error,
        "aria-describedby":
          [props["aria-describedby"], (error || helpText) && `${id}-message`]
            .filter(Boolean)
            .join(" ") || undefined,
        onChange: (event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          setNames(files.map((file) => file.name));
          onChange?.(files);
        },
      }),
      h(
        "span",
        {
          "aria-hidden": true,
          className: "in-button in-button--secondary in-file__button",
        },
        multiple ? text.chooseMany : text.choose,
      ),
      h(
        "span",
        { "aria-hidden": true, className: "in-file__names" },
        names.join(", ") || text.empty,
      ),
    ),
  });
}
export function DatePicker(props: TextFieldProps) {
  return h(TextField, { ...props, type: "date" });
}
export function TimePicker(props: TextFieldProps) {
  return h(TextField, { ...props, type: "time" });
}
type ChoiceProps = ComponentProps<"input"> & { label: string };
function Choice({ label, className, ...props }: ChoiceProps) {
  return h(
    "label",
    { className: cx("in-choice", className) },
    h("input", props),
    h("span", null, label),
  );
}
export function Checkbox(props: ChoiceProps) {
  return h(Choice, { ...props, type: "checkbox" });
}
export function Radio(props: ChoiceProps) {
  return h(Choice, { ...props, type: "radio" });
}
export function Switch(props: ChoiceProps) {
  return h(Choice, { ...props, type: "checkbox", role: "switch" });
}
/** Dentro do `Form`, `Grid` vira a grade que alinha rótulo, campo e mensagem. */
const FormContext = createContext(false);
const isAction = (child: unknown) =>
  isValidElement(child) &&
  (child.type === Button || child.type === IconButton || child.type === "button");
/** Campos em até dois por linha e botões no rodapé, sem classe extra. */
export function Form({ children, className, ...props }: ComponentProps<"form">) {
  // Botões seguidos ficam juntos; só o último grupo é o rodapé do formulário.
  const parts: (ReactNode | ReactNode[])[] = [];
  let last = -1;
  for (const child of Children.toArray(children)) {
    const previous = parts.at(-1);
    if (!isAction(child)) {
      parts.push(child);
      if (isValidElement(child) && child.type === FormFooter) last = Infinity;
    } else if (Array.isArray(previous)) previous.push(child);
    else {
      parts.push([child]);
      if (last !== Infinity) last = parts.length - 1;
    }
  }
  return h(
    "form",
    { ...props, className: cx("in-form in-form-grid", className) },
    h(
      FormContext.Provider,
      { value: true },
      parts.map((part, i) =>
        Array.isArray(part)
          ? h(
              "div",
              {
                key: `acoes-${(part[0] as { key: string }).key}`,
                className: i === last ? "in-form-foot" : "in-row",
              },
              part,
            )
          : part,
      ),
    ),
  );
}
/** Grupo de campos com nome e explicação. Use dentro de `Form`. */
export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const id = useId();
  return h(
    "div",
    {
      className: "in-form-section",
      role: "group",
      "aria-labelledby": id,
      "aria-describedby": description ? `${id}-d` : undefined,
    },
    h(
      "div",
      null,
      h("strong", { id }, title),
      description && h("p", { id: `${id}-d` }, description),
    ),
    h("div", { className: "in-form-grid" }, children),
  );
}
/** Rodapé do formulário. `dirty` avisa que há alterações não salvas. */
export function FormFooter({
  dirty = false,
  dirtyLabel = "Alterações não salvas",
  children,
}: {
  dirty?: boolean;
  /** Texto do aviso em outro idioma. */
  dirtyLabel?: string;
  children: ReactNode;
}) {
  return h(
    "div",
    { className: "in-form-foot" },
    h(
      "span",
      { role: "status", ...(HTML && { "data-in-dirty": dirtyLabel }) },
      dirty && dirtyLabel,
    ),
    children,
  );
}

export function Card({
  children,
  title,
  footer,
  image,
  className,
  ...props
}: Omit<ComponentProps<"section">, "title"> & {
  title?: string;
  footer?: ReactNode;
  image?: { src: string; alt: string };
}) {
  return h(
    "section",
    { ...props, className: cx("in-card", className) },
    image && h("img", { ...image, className: "in-card__image" }),
    title && h("h2", null, title),
    children,
    footer && h("footer", { className: "in-row" }, footer),
  );
}
export const Panel = Card;
/** Um número que a pessoa acompanha. Só um por tela com `emphasis`. */
export function Kpi({
  label,
  value,
  total,
  detail,
  note,
  emphasis,
  mechanism,
  children,
  className,
  ...props
}: Omit<ComponentProps<"div">, "title"> & {
  label: string;
  value: ReactNode;
  /** Complemento ao lado do valor, como “de R$ 1.600”. */
  total?: ReactNode;
  /** Comparação ou situação, no alto. Costuma ser um `Badge`. */
  detail?: ReactNode;
  note?: ReactNode;
  /** A informação principal da tela. */
  emphasis?: boolean;
  /** A conta por trás do valor. Só em valor calculado, previsto ou comparado. */
  mechanism?: ComponentProps<typeof Mechanism>;
}) {
  return h(
    "div",
    {
      ...props,
      className: cx("in-kpi", className),
      "data-in-emphasis": emphasis ? "" : undefined,
    } as ComponentProps<"div">,
    h(
      "div",
      { className: "in-kpi__label" },
      h("span", null, label),
      detail,
    ),
    h(
      "p",
      { className: "in-kpi__value" },
      h("span", { className: "in-kpi__number" }, value),
      total && h("span", { className: "in-kpi__total" }, " ", total),
    ),
    children,
    mechanism && h(Mechanism, mechanism),
    note && h("p", { className: "in-kpi__note" }, note),
  );
}
export function CardHeader({ title }: { title: string }) {
  return h("header", null, h("h2", null, title));
}
export function CardBody({ children }: { children: ReactNode }) {
  return h("div", null, children);
}
export function CardFooter({ children }: { children: ReactNode }) {
  return h("footer", { className: "in-row" }, children);
}
export type Severity =
  "neutral" | "identity" | "success" | "warning" | "danger" | "info";
export function Badge({
  children,
  severity = "neutral",
  ...props
}: ComponentProps<"span"> & { severity?: Severity }) {
  return h(
    "span",
    {
      ...props,
      className: cx("in-badge", `in-badge--${severity}`, props.className),
    },
    children,
  );
}
export function Tag({
  children,
  onRemove,
  removeLabel = "Remover filtro",
}: {
  children: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
}) {
  return h(
    "span",
    { className: "in-badge" },
    children,
    onRemove &&
      h(
        IconButton,
        {
          label: removeLabel,
          variant: "text",
          size: "sm",
          onClick: onRemove,
          ...(HTML && { "data-in-dismiss": "" }),
        },
        "×",
      ),
  );
}
export function Avatar({
  name,
  src,
  size = "md",
}: {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
}) {
  return src
    ? h("img", { src, alt: name, className: `in-avatar in-avatar--${size}` })
    : h(
        "span",
        {
          role: "img",
          "aria-label": name,
          className: `in-avatar in-avatar--${size}`,
        },
        name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((n) => n[0])
          .join(""),
      );
}
export function AvatarGroup({
  children,
  label = "Participantes",
}: {
  children: ReactNode;
  label?: string;
}) {
  return h(
    "div",
    { role: "group", "aria-label": label, className: "in-row" },
    children,
  );
}
export function Alert({
  title,
  children,
  severity = "info",
  onDismiss,
  dismissLabel = "Fechar aviso",
}: {
  title: string;
  children?: ReactNode;
  severity?: Severity;
  onDismiss?: () => void;
  dismissLabel?: string;
}) {
  return h(
    "div",
    {
      className: `in-alert in-alert--${severity}`,
      role: severity === "danger" ? "alert" : "status",
    },
    h("strong", null, title),
    children && h("div", null, children),
    onDismiss &&
      h(
        IconButton,
        {
          label: dismissLabel,
          variant: "text",
          onClick: onDismiss,
          ...(HTML && { "data-in-dismiss": "" }),
        },
        "×",
      ),
  );
}
export const Banner = Alert;
export const Toast = Alert;

export interface DialogProps {
  /** No HTML pronto, liga o diálogo ao botão com `data-in-open`. */
  id?: string;
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  closeLabel?: string;
  className?: string;
}
export function Dialog({
  id: dialogId,
  open,
  title,
  children,
  onClose,
  closeLabel = "Fechar",
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    return () => {
      if (dialog.open) dialog.close();
      if (open) previous?.focus();
    };
  }, [open]);
  function trap(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key !== "Tab") return;
    const elements = Array.from(
      ref.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]',
      ) ?? [],
    ).filter((el) => el.getClientRects().length > 0);
    const first = elements[0];
    const last = elements.at(-1);
    if (!first) {
      e.preventDefault();
      ref.current?.focus();
      return;
    }
    if (
      e.shiftKey &&
      (document.activeElement === first ||
        document.activeElement === ref.current)
    ) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
  return h(
    "dialog",
    {
      ref,
      id: dialogId,
      ...(HTML && { "data-in-dialog": open ? "open" : "" }),
      className: cx("in-dialog", className),
      "aria-labelledby": id,
      "aria-modal": true,
      onKeyDown: trap,
      onCancel: (e: SyntheticEvent) => {
        e.preventDefault();
        onClose();
      },
    },
    h(
      "header",
      { className: "in-row" },
      h("h2", { id }, title),
      h(
        IconButton,
        {
          label: closeLabel,
          variant: "text",
          onClick: onClose,
          ...(HTML && { "data-in-close": "" }),
        },
        "×",
      ),
    ),
    children,
  );
}
export function Drawer(props: DialogProps) {
  return h(Dialog, { ...props, className: cx("in-drawer", props.className) });
}
export function Tooltip({
  text,
  children,
}: {
  text: string;
  children: ReactNode;
}) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  return h(
    "span",
    {
      className: "in-tooltip-wrap",
      ...(HTML && { "data-in-tooltip": "" }),
      onMouseEnter: () => setDismissed(false),
      onFocus: () => setDismissed(false),
      onKeyDown: (e) => {
        if (e.key === "Escape") setDismissed(true);
      },
    },
    h("span", { tabIndex: 0, "aria-describedby": id }, children),
    h(
      "span",
      { id, role: "tooltip", className: "in-tooltip", hidden: dismissed },
      text,
    ),
  );
}
export function Popover({
  label,
  children,
}: {
  label: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  return h(
    "div",
    {
      ref,
      className: "in-popover-wrap",
      ...(HTML && { "data-in-popover": "" }),
      onKeyDown: (e) => {
        if (e.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
      },
    },
    h(
      "button",
      {
        ref: trigger,
        type: "button",
        className: "in-button in-button--secondary",
        "aria-expanded": open,
        "aria-controls": id,
        onClick: () => setOpen(!open),
      },
      label,
    ),
    (HTML || open) &&
      h(
        "div",
        {
          id,
          className: "in-popover",
          role: "region",
          "aria-label": label,
          ...(HTML && { hidden: !open }),
        },
        children,
      ),
  );
}

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}
export function Tabs({
  items,
  label,
  orientation = "horizontal",
}: {
  items: TabItem[];
  label: string;
  orientation?: "horizontal" | "vertical";
}) {
  const uid = useId();
  const [active, setActive] = useState(items.find((i) => !i.disabled)?.id);
  const selected = items.some((i) => i.id === active && !i.disabled)
    ? active
    : items.find((i) => !i.disabled)?.id;
  function move(event: React.KeyboardEvent<HTMLElement>, id: string) {
    const next = nextTab(
      event,
      items.filter((i) => !i.disabled).map((i) => i.id),
      id,
      orientation === "vertical",
    );
    if (!next) return;
    setActive(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  }
  return h(
    "div",
    null,
    h(
      "div",
      {
        role: "tablist",
        "aria-label": label,
        "aria-orientation": orientation,
        ...(HTML && { "data-in-tabs": "" }),
        className: "in-tabs",
      },
      items.map((item) =>
        h(
          "button",
          {
            key: item.id,
            type: "button",
            role: "tab",
            id: `${uid}-tab-${item.id}`,
            "aria-controls": `${uid}-panel-${item.id}`,
            ...(HTML && { "data-in-detail": item.id }),
            "aria-selected": selected === item.id,
            disabled: item.disabled,
            tabIndex: selected === item.id ? 0 : -1,
            onClick: () => setActive(item.id),
            onKeyDown: (e) => move(e, item.id),
          },
          item.label,
        ),
      ),
    ),
    items.map((item) =>
      h(
        "div",
        {
          key: item.id,
          role: "tabpanel",
          id: `${uid}-panel-${item.id}`,
          "aria-labelledby": `${uid}-tab-${item.id}`,
          hidden: selected !== item.id,
          tabIndex: 0,
        },
        item.content,
      ),
    ),
  );
}
export interface NavItem {
  href: string;
  label: string;
  current?: boolean;
}
interface NavigationProps {
  items: NavItem[];
  label?: string;
  className?: string;
}
export function Navigation({
  items,
  label = "Principal",
  className,
}: NavigationProps) {
  return h(
    "nav",
    { "aria-label": label, className: cx("in-navigation", className) },
    items.map((item) =>
      h(
        "a",
        {
          key: item.href,
          href: item.href,
          "aria-current": item.current ? "page" : undefined,
        },
        item.label,
      ),
    ),
  );
}
export function SideNav({ className, ...props }: NavigationProps) {
  return h(Navigation, {
    ...props,
    className: cx("in-navigation--side", className),
  });
}
export function Breadcrumbs({
  items,
  label = "Caminho de navegação",
}: {
  items: NavItem[];
  label?: string;
}) {
  return h(
    "nav",
    { "aria-label": label },
    h(
      "ol",
      { className: "in-breadcrumbs" },
      items.map((item, index) =>
        h(
          "li",
          { key: item.href },
          h(
            "a",
            {
              href: item.href,
              "aria-current": index === items.length - 1 ? "page" : undefined,
            },
            item.label,
          ),
        ),
      ),
    ),
  );
}
export function Pagination({
  page,
  pageCount,
  onPageChange,
  label = "Paginação",
  previousLabel = "Anterior",
  nextLabel = "Próxima",
  ...wired
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  label?: string;
  previousLabel?: string;
  nextLabel?: string;
}) {
  return h(
    "nav",
    {
      ...(HTML && { "data-in-pagination": `${page}/${pageCount}`, ...wired }),
      "aria-label": label,
      className: "in-row",
    },
    h(
      Button,
      {
        variant: "text",
        disabled: page <= 1,
        onClick: () => onPageChange(page - 1),
        ...(HTML && { "data-in-page": -1 }),
      },
      previousLabel,
    ),
    h("span", { role: "status" }, `${page} / ${Math.max(1, pageCount)}`),
    h(
      Button,
      {
        variant: "text",
        disabled: page >= pageCount,
        onClick: () => onPageChange(page + 1),
        ...(HTML && { "data-in-page": 1 }),
      },
      nextLabel,
    ),
  );
}

export interface DataColumn<T> {
  key: keyof T & string;
  label: string;
  render?: (row: T) => ReactNode;
  /** Número, dinheiro e porcentagem vão para a direita por padrão. */
  align?: "start" | "end";
}
const AMOUNT =
  /^[-−+]?\s*(?:(?:[A-Z]{1,3}\$|[$€£¥])\s*[-−]?\s*\d[\d.,\s]*|\d[\d.,\s]*%)$/;
const isAmount = (value: unknown) =>
  typeof value === "number" ||
  typeof value === "bigint" ||
  (typeof value === "string" && AMOUNT.test(value.trim()));
const DATA_LABELS = {
  selectAll: "Selecionar todos desta página",
  bulkActions: "Ações para os selecionados",
  selectRow: (name: string) => `Selecionar ${name}`,
  selected: (n: number): ReactNode =>
    h("strong", null, n === 1 ? "1 selecionado" : `${n} selecionados`),
  clearSelection: "Limpar",
  noMatch: (query: string) => `Nada com “${query}”`,
  clearSearch: "Limpar busca",
  loading: "Carregando registros",
  failed: "Não foi possível carregar os registros.",
  retry: "Tentar novamente",
};
/** Textos da tabela. Troque para outro idioma. */
export type DataTableLabels = typeof DATA_LABELS;
export interface SortState<K> {
  key: K;
  ascending: boolean;
}
/** Vazio fica no fim nos dois sentidos; número e data comparam por valor. */
export function compareValues(a: unknown, b: unknown, ascending = true) {
  const empty = (value: unknown) =>
    value === null ||
    value === undefined ||
    value === "" ||
    (typeof value === "number" && Number.isNaN(value));
  if (empty(a) || empty(b)) return Number(empty(a)) - Number(empty(b));
  const av = a instanceof Date ? a.getTime() : a;
  const bv = b instanceof Date ? b.getTime() : b;
  const result =
    typeof av === "number" && typeof bv === "number"
      ? av - bv
      : String(av).localeCompare(String(bv), undefined, {
          numeric: true,
          sensitivity: "base",
        });
  return ascending ? result : -result;
}
/** Ordenação para tabelas próprias: `rows` ordenadas e `sortProps(key)` para cada SortHeader. */
export function useSort<T, K extends string>(
  rows: readonly T[],
  value: (row: T, key: K) => unknown,
  initial: SortState<K> | null = null,
) {
  const [sort, setSort] = useState<SortState<K> | null>(initial);
  const sorted = sort
    ? [...rows].sort((a, b) =>
        compareValues(value(a, sort.key), value(b, sort.key), sort.ascending),
      )
    : [...rows];
  return {
    rows: sorted,
    sort,
    sortProps: (key: K) => ({
      direction:
        sort?.key !== key
          ? ("none" as const)
          : sort.ascending
            ? ("ascending" as const)
            : ("descending" as const),
      onSort: () =>
        setSort({ key, ascending: sort?.key === key ? !sort.ascending : true }),
    }),
  };
}
export function SortHeader({
  direction,
  onSort,
  children,
  ...props
}: ComponentProps<"th"> & {
  direction: "none" | "ascending" | "descending";
  onSort: () => void;
}) {
  return h(
    "th",
    { scope: "col", ...props, "aria-sort": direction },
    h(
      "button",
      {
        type: "button",
        className: "in-sort",
        onClick: onSort,
        ...(HTML && { "data-in-sort-button": "" }),
      },
      children,
    ),
  );
}
/** Alterna claro/escuro. Exige `@inteiro/design-system/theme` carregado no `<head>`. */
export function ThemeToggle({
  children = "Tema escuro",
  className,
  ...props
}: ComponentProps<"button">) {
  useEffect(() => {
    const theme = (
      window as unknown as { InteiroTheme?: { sync(): void } }
    ).InteiroTheme;
    theme?.sync();
  }, []);
  return h(
    "button",
    {
      type: "button",
      ...props,
      "data-in-theme-toggle": "",
      className: ["in-button in-button--ghost in-theme-toggle", className]
        .filter(Boolean)
        .join(" "),
    } as ComponentProps<"button">,
    children,
  );
}
export function DataTable<T extends Record<string, unknown>>({
  rows,
  columns,
  caption,
  rowKey,
  pageSize = 10,
  searchLabel = "Pesquisar registros",
  emptyMessage = "Nenhum resultado",
  paginationLabels = {},
  title,
  description,
  toolbar,
  selection,
  bulkActions,
  footer,
  status = "ready",
  failureCause,
  onRetry,
  labels,
}: {
  rows: T[];
  columns: DataColumn<T>[];
  caption: string;
  rowKey: keyof T;
  pageSize?: number;
  searchLabel?: string;
  emptyMessage?: string;
  paginationLabels?: {
    label?: string;
    previousLabel?: string;
    nextLabel?: string;
  };
  /** Com título, a tabela vira um painel. */
  title?: string;
  description?: string;
  /** Filtros e ações, ao lado da busca. */
  toolbar?: ReactNode;
  /** Chaves escolhidas, na forma de `String(row[rowKey])`. */
  selection?: { selected: string[]; onChange: (keys: string[]) => void };
  /** Ações para o que foi escolhido. Aparecem só quando há seleção. */
  bulkActions?: ReactNode;
  /** Última linha. Dois elementos ficam um em cada ponta. */
  footer?: ReactNode;
  status?: "ready" | "loading" | "failed";
  /** Por que não carregou. Omita quando não souber. */
  failureCause?: string;
  onRetry?: () => void;
  labels?: Partial<DataTableLabels>;
}) {
  const text = { ...DATA_LABELS, ...labels };
  const all = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const limit = Math.max(1, Math.floor(pageSize) || 10);
  const filtered = rows.filter((row) =>
    columns.some((col) =>
      String(row[col.key] ?? "")
        .toLocaleLowerCase()
        .includes(query.toLocaleLowerCase()),
    ),
  );
  const {
    rows: ordered,
    sortProps,
  } = useSort(filtered, (row, key: keyof T & string) => row[key]);
  const count = Math.max(1, Math.ceil(filtered.length / limit));
  const current = Math.min(page, count);
  // No HTML pronto vão todas as linhas: o inteiro.js busca, ordena e pagina.
  const visible = HTML
    ? ordered
    : ordered.slice((current - 1) * limit, current * limit);
  const search = (value: string) => {
    setQuery(value);
    setPage(1);
  };
  const alignOf = (col: DataColumn<T>) => {
    if (col.align) return col.align === "end" ? "end" : undefined;
    const values = rows
      .map((row) => row[col.key])
      .filter((v) => v !== null && v !== undefined && v !== "");
    return values.length && values.every(isAmount) ? "end" : undefined;
  };
  const aligned = columns.map((col) => ({ "data-in-align": alignOf(col) }));
  const keyOf = (row: T) => String(row[rowKey]);
  const chosen = new Set(selection?.selected);
  const uid = useId();
  const mark = (name: string) => HTML && { [`data-in-${name}`]: uid };
  const shown = visible.map(keyOf);
  const picked = shown.filter((key) => chosen.has(key)).length;
  const toggle = (keys: string[], on: boolean) =>
    selection?.onChange(
      on
        ? [...new Set([...selection.selected, ...keys])]
        : selection.selected.filter((key) => !keys.includes(key)),
    );
  const width = columns.length + (selection ? 1 : 0);
  const field = title
    ? h(
        "span",
        { className: "in-search" },
        h(
          "svg",
          { viewBox: "0 0 16 16", "aria-hidden": true },
          h("path", { d: "M10.5 10.5 14 14M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0Z" }),
        ),
        h("input", {
          type: "search",
          className: "in-input",
          "aria-label": searchLabel,
          placeholder: searchLabel,
          value: query,
          onChange: (e: { target: HTMLInputElement }) => search(e.target.value),
          ...mark("search"),
        }),
      )
    : h(Search, {
        label: searchLabel,
        value: query,
        onChange: (e) => search(e.target.value),
        ...mark("search"),
      });
  const head =
    title &&
    h(
      "div",
      { className: "in-panel-head" },
      h(
        "div",
        null,
        h("h2", null, title),
        description && h("p", null, description),
      ),
      h("div", { className: "in-row" }, field, toolbar),
    );
  const frame = (...content: ReactNode[]) =>
    h(
      "div",
      { className: title ? "in-data-panel" : "in-stack" },
      head || field,
      !title && toolbar && h("div", { className: "in-row" }, toolbar),
      ...content,
    );
  if (status === "failed")
    return frame(
      onRetry
        ? h(Failure, {
            title: text.failed,
            ...(failureCause ? { cause: failureCause } : {}),
            attempts: 1,
            onRetry,
            labels: { retry: text.retry },
          })
        : h(Alert, { severity: "danger", title: text.failed }, failureCause),
    );
  return frame(
    selection && (HTML || selection.selected.length)
      ? h(
          "div",
          {
            ...(HTML && { id: `${uid}-bar`, hidden: !selection.selected.length }),
            className: "in-bulk-bar",
            role: "group",
            "aria-label": text.bulkActions,
          },
          HTML
            ? [true, false].map((one) =>
                h(
                  "span",
                  {
                    key: String(one),
                    role: "status",
                    "data-in-count": one ? "one" : "many",
                    hidden: one !== (selection.selected.length === 1),
                  },
                  // O número entra no lugar de {n}, sem perder o plural do produto.
                  text.selected(one ? 1 : ("{n}" as never)),
                ),
              )
            : h(
                "span",
                { role: "status" },
                text.selected(selection.selected.length),
              ),
          bulkActions,
          h(
            Button,
            {
              variant: "ghost",
              ...mark("select-clear"),
              onClick: () => {
                // A barra some com o botão; o foco volta para a tabela.
                all.current?.focus();
                selection.onChange([]);
              },
            },
            text.clearSelection,
          ),
        )
      : null,
    h(
      "div",
      {
        className: "in-table-wrap",
        tabIndex: 0,
        role: "region",
        "aria-label": caption,
      },
      h(
        "table",
        {
          className: "in-table",
          ...(HTML && { id: uid, "data-in-page-size": limit }),
        },
        h("caption", title ? { className: "in-sr-only" } : null, caption),
        h(
          "thead",
          null,
          h(
            "tr",
            null,
            selection &&
              h(
                "th",
                { scope: "col" },
                h("input", {
                  type: "checkbox",
                  "aria-label": text.selectAll,
                  checked: picked > 0 && picked === shown.length,
                  disabled: status === "loading" || !shown.length,
                  ref: (node: HTMLInputElement | null) => {
                    all.current = node;
                    if (node)
                      node.indeterminate = picked > 0 && picked < shown.length;
                  },
                  onChange: () => toggle(shown, picked < shown.length),
                  ...(HTML && { "data-in-select-all": `${uid}-bar` }),
                }),
              ),
            columns.map((col, i) =>
              h(
                SortHeader,
                { key: col.key, ...aligned[i], ...sortProps(col.key) },
                col.label,
              ),
            ),
          ),
        ),
        h(
          "tbody",
          null,
          status === "loading"
            ? [0, 1, 2, 3].map((i) =>
                h(
                  "tr",
                  { key: i },
                  selection && h("td", null),
                  columns.map((col, j) =>
                    h(
                      "td",
                      { key: col.key },
                      !i && !j
                        ? h(Skeleton, { label: text.loading })
                        : (!j || j === columns.length - 1) &&
                            h("div", {
                              className: "in-skeleton",
                              "aria-hidden": true,
                            }),
                    ),
                  ),
                ),
              )
            : filtered.length
              ? visible.map((row, index) => {
                  const key = keyOf(row);
                  const on = chosen.has(key);
                  return h(
                    "tr",
                    {
                      key,
                      "aria-selected": selection ? on : undefined,
                      ...(HTML && { hidden: index >= limit }),
                    },
                    selection &&
                      h(
                        "td",
                        null,
                        h("input", {
                          type: "checkbox",
                          "aria-label": text.selectRow(
                            String(row[columns[0]?.key ?? rowKey] ?? key),
                          ),
                          checked: on,
                          onChange: () => toggle([key], !on),
                          ...(HTML && { name: caption, value: key }),
                        }),
                      ),
                    columns.map((col, i) =>
                      h(
                        "td",
                        {
                          key: col.key,
                          ...aligned[i],
                          ...(HTML &&
                            col.render &&
                            row[col.key] != null && {
                              "data-in-value": String(row[col.key]),
                            }),
                        },
                        col.render
                          ? col.render(row)
                          : String(row[col.key] ?? ""),
                      ),
                    ),
                  );
                })
              : h(
                  "tr",
                  null,
                  h(
                    "td",
                    { colSpan: width },
                    query
                      ? h(
                          "div",
                          { className: "in-empty" },
                          h("strong", null, text.noMatch(query)),
                          h("p", null, emptyMessage),
                          h(
                            Button,
                            { variant: "secondary", onClick: () => search("") },
                            text.clearSearch,
                          ),
                        )
                      : emptyMessage,
                  ),
                ),
          HTML &&
            status === "ready" &&
            filtered.length > 0 &&
            h(
              "tr",
              { key: "no-match", hidden: true, "data-in-no-match": "" },
              h(
                "td",
                { colSpan: width },
                h(
                  "div",
                  { className: "in-empty" },
                  h("strong", null, text.noMatch("{q}")),
                  h("p", null, emptyMessage),
                  h(
                    Button,
                    { variant: "secondary", ...mark("search-clear") },
                    text.clearSearch,
                  ),
                ),
              ),
            ),
        ),
        footer &&
          status === "ready" &&
          filtered.length > 0 &&
          h(
            "tfoot",
            null,
            h(
              "tr",
              null,
              selection && h("td", null),
              h(
                "td",
                { colSpan: columns.length },
                h("div", { className: "in-table__total" }, footer),
              ),
            ),
          ),
      ),
    ),
    status === "ready" && count > 1
      ? h(Pagination, {
          ...paginationLabels,
          ...mark("pages"),
          page: current,
          pageCount: count,
          onPageChange: setPage,
        })
      : null,
  );
}
export function List({ items, label }: { items: ReactNode[]; label?: string }) {
  return h(
    "ul",
    { className: "in-stack", "aria-label": label },
    items.map((item, index) => h("li", { key: index }, item)),
  );
}
export function Grid({ children, className, ...props }: ComponentProps<"div">) {
  const grid = useContext(FormContext) ? "in-form-grid" : "in-grid";
  return h("div", { ...props, className: cx(grid, className) }, children);
}
export function Progress({
  value,
  max = 100,
  label,
  severity,
}: {
  value?: number;
  max?: number;
  label: string;
  /** Cor da barra quando o limite está perto ou passou. */
  severity?: "warning" | "danger";
}) {
  return h(
    "label",
    { className: "in-field" },
    label,
    h("progress", {
      className: "in-progress",
      "data-in-severity": severity,
      max,
      ...(value === undefined
        ? {}
        : { value: Math.max(0, Math.min(max, value)) }),
    }),
  );
}
export function Spinner({ label = "Carregando" }: { label?: string }) {
  return h(
    "span",
    { role: "status", className: "in-row" },
    h("span", { className: "in-spinner", "aria-hidden": true }),
    label,
  );
}
export function Skeleton({
  label = "Carregando conteúdo",
}: {
  label?: string;
}) {
  return h(
    "div",
    { role: "status", className: "in-skeleton" },
    h("span", { className: "in-sr-only" }, label),
  );
}
export function Heading({
  level = 2,
  children,
}: {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  children: ReactNode;
}) {
  return h(`h${level}`, { className: "in-title" }, children);
}
export function Text({ children }: { children: ReactNode }) {
  return h("p", { className: "in-body" }, children);
}
export function Code({ children }: { children: ReactNode }) {
  return h("code", { className: "in-code" }, children);
}
export function CodeBlock({
  children,
  label = "Código",
}: {
  children: string;
  label?: string;
}) {
  return h(
    "pre",
    { className: "in-code-block", tabIndex: 0, "aria-label": label },
    h("code", null, children),
  );
}
export function InlineEdit({
  label,
  value,
  onSave,
  saveLabel = "Salvar",
  cancelLabel = "Cancelar",
}: {
  label: string;
  value: string;
  onSave: (value: string) => void;
  saveLabel?: string;
  cancelLabel?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const trigger = useRef<HTMLButtonElement>(null);
  function end() {
    setEditing(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  const form = (): ReactNode =>
    h(
      "form",
      {
        key: "form",
        className: "in-row",
        ...(HTML && { hidden: true, "data-in-edit": label }),
        onSubmit: (e: FormEvent) => {
          e.preventDefault();
          onSave(draft);
          end();
        },
        onKeyDown: (e) => {
          if (e.key === "Escape") end();
        },
      },
      h(TextField, {
        label,
        value: draft,
        autoFocus: !HTML,
        onChange: (e) => setDraft(e.target.value),
      }),
      h(Button, { type: "submit" }, saveLabel),
      h(
        Button,
        {
          variant: "text",
          onClick: end,
          ...(HTML && { "data-in-edit-cancel": "" }),
        },
        cancelLabel,
      ),
    );
  return editing
    ? form()
    : h(
        Fragment,
        null,
        h(
          "button",
          {
            ref: trigger,
            type: "button",
            className: "in-button in-button--ghost",
            "aria-label": `${label}: ${value}`,
            ...(HTML && { "data-in-edit-open": "" }),
            onClick: () => {
              setDraft(value);
              setEditing(true);
            },
          },
          value,
        ),
        HTML && form(),
      );
}
export interface ChartPoint {
  label: string;
  value: number;
}
export function Chart({
  title,
  data,
  kind = "bar",
  labels = { series: "Série", value: "Valor", data: "dados" },
  tableOpen = true,
}: {
  title: string;
  data: ChartPoint[];
  kind?: "bar" | "line" | "pie";
  labels?: { series: string; value: string; data: string; table?: string };
  /** A tabela nasce aberta, como sempre foi. */
  tableOpen?: boolean;
}) {
  const id = useId();
  const max = Math.max(
    1,
    ...data.map((d) => (Number.isFinite(d.value) ? Math.abs(d.value) : 0)),
  );
  const total = data.reduce((sum, d) => sum + Math.max(0, d.value), 0) || 1;
  let angle = -Math.PI / 2;
  return h(
    "figure",
    { className: "in-chart", "data-in-chart": "basico", "aria-labelledby": id },
    h(
      "figcaption",
      { className: "in-chart__head" },
      h("strong", { className: "in-chart__title", id }, title),
    ),
    h(
      "svg",
      { viewBox: "0 0 320 180", role: "img", "aria-labelledby": id },
      kind === "line"
        ? h("polyline", {
            points: data
              .map(
                (p, i) =>
                  `${20 + (i * 280) / Math.max(1, data.length - 1)},${150 - (p.value / max) * 120}`,
              )
              .join(" "),
            fill: "none",
            stroke: "var(--in-color-dataviz-categorical-01)",
            strokeWidth: 3,
          })
        : data.map((point, i) => {
            const color = `var(--in-color-dataviz-categorical-${String((i % 8) + 1).padStart(2, "0")})`;
            if (kind === "pie") {
              const start = angle;
              const sweep = (Math.max(0, point.value) / total) * Math.PI * 2;
              angle += sweep;
              if (sweep >= Math.PI * 2 - 0.0001)
                return h("circle", {
                  key: i,
                  cx: 160,
                  cy: 90,
                  r: 70,
                  fill: color,
                });
              return h("path", {
                key: i,
                d: `M160 90 L${160 + Math.cos(start) * 70} ${90 + Math.sin(start) * 70} A70 70 0 ${sweep > Math.PI ? 1 : 0} 1 ${160 + Math.cos(angle) * 70} ${90 + Math.sin(angle) * 70} Z`,
                fill: color,
              });
            }
            const height = (Math.max(0, point.value) / max) * 120;
            return h("rect", {
              key: i,
              x: 20 + (i * 280) / Math.max(1, data.length),
              y: 150 - height,
              width: Math.max(1, 240 / Math.max(1, data.length)),
              height,
              fill: color,
            });
          }),
    ),
    h(
      "details",
      { className: "in-chart__data", open: tableOpen },
      h("summary", null, labels.table ?? (labels.data === "dados" ? "Ver os números" : labels.data)),
      h(
      "table",
      { className: "in-table" },
      h("caption", null, `${title} — ${labels.data}`),
      h(
        "thead",
        null,
        h(
          "tr",
          null,
          h("th", { scope: "col" }, labels.series),
          h("th", { scope: "col" }, labels.value),
        ),
      ),
      h(
        "tbody",
        null,
        data.map((p, i) =>
          h(
            "tr",
            { key: i },
            h("th", { scope: "row" }, p.label),
            h("td", null, p.value),
          ),
        ),
      ),
    ),
    ),
  );
}
