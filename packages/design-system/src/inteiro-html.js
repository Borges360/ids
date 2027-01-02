/* INTEIRO: todos os componentes como HTML pronto, para Angular, Vue, Svelte, servidor ou página sem framework.
   import { Button } from "@inteiro/design-system/html"; elemento.innerHTML = Button({ variant: "primary" }, "Salvar");
   O inteiro.js faz as peças funcionarem. Gerado por scripts/generate-html.mjs. Não editar. */
var __defProp = Object.defineProperty;
var __export = (target, all2) => {
  for (var name in all2)
    __defProp(target, name, { get: all2[name], enumerable: !0 });
};

// packages/react/src/index.ts
var src_exports = {};
__export(src_exports, {
  AccessFrame: () => AccessFrame,
  Alert: () => Alert,
  AppShell: () => AppShell,
  Avatar: () => Avatar,
  AvatarGroup: () => AvatarGroup,
  Badge: () => Badge,
  Banner: () => Banner,
  Breadcrumbs: () => Breadcrumbs,
  Button: () => Button,
  Card: () => Card,
  CardBody: () => CardBody,
  CardFooter: () => CardFooter,
  CardHeader: () => CardHeader,
  Chart: () => Chart,
  Checkbox: () => Checkbox,
  Code: () => Code,
  CodeBlock: () => CodeBlock,
  CodeField: () => CodeField,
  DashboardTemplate: () => DashboardTemplate,
  DataTable: () => DataTable,
  DataTemplate: () => DataTemplate,
  DatePicker: () => DatePicker,
  Dialog: () => Dialog,
  Drawer: () => Drawer,
  EmptyState: () => EmptyState,
  ErrorTemplate: () => ErrorTemplate,
  Failure: () => Failure,
  FileField: () => FileField,
  ForgotPasswordTemplate: () => ForgotPasswordTemplate,
  Form: () => Form,
  FormFooter: () => FormFooter,
  FormSection: () => FormSection,
  Grid: () => Grid,
  Heading: () => Heading,
  IconButton: () => IconButton,
  InlineEdit: () => InlineEdit,
  InteiroProvider: () => InteiroProvider,
  Kpi: () => Kpi,
  List: () => List,
  LoginTemplate: () => LoginTemplate,
  MasterDetailTemplate: () => MasterDetailTemplate,
  Mechanism: () => Mechanism,
  MonthCalendar: () => MonthCalendar,
  MultiSelect: () => MultiSelect,
  Navigation: () => Navigation,
  NewPasswordTemplate: () => NewPasswordTemplate,
  PageTemplate: () => PageTemplate,
  Pagination: () => Pagination,
  Panel: () => Panel,
  PasswordField: () => PasswordField,
  Popover: () => Popover,
  Progress: () => Progress,
  Radio: () => Radio,
  Reading: () => Reading,
  Search: () => Search,
  SectionNav: () => SectionNav,
  Select: () => Select,
  SettingsTemplate: () => SettingsTemplate,
  SideNav: () => SideNav,
  SignupTemplate: () => SignupTemplate,
  Skeleton: () => Skeleton,
  SortHeader: () => SortHeader,
  Spinner: () => Spinner,
  Switch: () => Switch,
  SystemShell: () => SystemShell,
  Tabs: () => Tabs,
  Tag: () => Tag,
  Text: () => Text,
  TextField: () => TextField,
  Textarea: () => Textarea,
  ThemeChoice: () => ThemeChoice,
  ThemeToggle: () => ThemeToggle,
  TimePicker: () => TimePicker,
  Toast: () => Toast,
  Tooltip: () => Tooltip,
  VerifyCodeTemplate: () => VerifyCodeTemplate,
  compareValues: () => compareValues,
  confidenceFrom: () => confidenceFrom,
  inteiroTheme: () => inteiroTheme,
  useInteiro: () => useInteiro,
  useSort: () => useSort
});

// packages/react/src/html/react.ts
var Fragment = /* @__PURE__ */ Symbol("Fragment"), RAW = /* @__PURE__ */ Symbol("raw"), Html = class {
  type;
  props;
  key;
  constructor(type, props, key) {
    this.type = type, this.props = props, this.key = key;
  }
  toString() {
    return render(this);
  }
  toJSON() {
    return render(this);
  }
};
function createElement(type, props, ...children) {
  let { key, ref: _ref, ...rest } = props ?? {};
  return children.length && (rest.children = children.length === 1 ? children[0] : children), new Html(type, rest, key == null ? null : String(key));
}
var raw = (html) => new Html(RAW, { children: html }, null), isValidElement = (node) => node instanceof Html, Children = {
  toArray(children) {
    return (Array.isArray(children) ? children.flat(1 / 0) : [children]).filter((child) => child != null && typeof child != "boolean").map(
      (child, index) => child instanceof Html && child.key === null ? new Html(child.type, child.props, `.${index}`) : child
    );
  }
}, providers = /* @__PURE__ */ new WeakMap();
function createContext(initial) {
  let context = ((props) => props.children);
  return context.stack = [initial], context.Provider = (props) => props.children, providers.set(context.Provider, context), context;
}
var useContext = (context) => context.stack.at(-1), seed = Math.random().toString(36).slice(2, 7), count = 0;
function idPrefix(value2) {
  seed = value2, count = 0;
}
var useId = () => `in-${seed}-${(count++).toString(36)}`, useState = (initial) => [
  typeof initial == "function" ? initial() : initial,
  () => {
  }
], useRef = (current) => ({ current }), useEffect = () => {
}, useLayoutEffect = useEffect, useMemo = (make) => make(), ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;"
}, escape = (value2) => String(value2).replace(/[&<>"]/g, (char) => ESCAPES[char]), VOID = new Set("area br col embed hr img input link meta source track wbr".split(" ")), NAMES = {
  className: "class",
  htmlFor: "for",
  defaultValue: "value",
  defaultChecked: "checked"
}, HYPHEN = /^(?:stroke|text|vector|fill|clip|font|stop|marker|dominant)[A-Z]/, SVG_CASE = /^(?:viewBox|preserveAspectRatio|textLength|markerWidth|markerHeight)$/, attribute = (name) => NAMES[name] ?? (HYPHEN.test(name) && !SVG_CASE.test(name) ? name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`) : SVG_CASE.test(name) || name.includes("-") ? name : name.toLowerCase()), textual = (name) => /^(?:aria|data)-/.test(name) || name === "spellcheck", style = (value2) => Object.entries(value2).filter(([, v]) => v != null && v !== "").map(
  ([name, v]) => `${name.startsWith("--") ? name : name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${v}`
).join(";");
function attributes(tag, props) {
  let text = "";
  for (let [key, value2] of Object.entries(props)) {
    if (value2 == null || key === "children" || typeof value2 == "function" || /^on[A-Z]/.test(key) || /^(?:value|defaultValue)$/.test(key) && /^(?:select|textarea)$/.test(tag))
      continue;
    let name = attribute(key);
    /^(?:href|src|action|formaction|xlink:href)$/.test(name) && /^[\s\u0000-\u001f]*javascript:/i.test(String(value2)) || /^[A-Za-z_:][\w:.-]*$/.test(name) && (typeof value2 == "boolean" && !textual(name) ? value2 && (text += ` ${name}=""`) : text += ` ${name}="${escape(key === "style" ? style(value2) : value2)}"`);
  }
  return text;
}
function render(node, chosen) {
  if (node == null || typeof node == "boolean") return "";
  if (Array.isArray(node)) return node.map((n) => render(n, chosen)).join("");
  if (!(node instanceof Html)) return escape(node);
  let { type, props } = node;
  if (type === RAW) return String(props.children);
  if (type === Fragment) return render(props.children, chosen);
  if (typeof type == "function") {
    let context = providers.get(type);
    if (!context) return render(type(props), chosen);
    context.stack.push(props.value);
    try {
      return render(props.children, chosen);
    } finally {
      context.stack.pop();
    }
  }
  let tag = String(type), value2 = props.value ?? props.defaultValue, extra = "";
  tag === "option" && chosen !== void 0 && (Array.isArray(chosen) ? chosen : [chosen]).map(String).includes(String(props.value)) && (extra = ' selected=""');
  let open = `<${tag}${attributes(tag, props)}${extra}>`;
  if (VOID.has(tag)) return open;
  let inner = tag === "textarea" ? escape(value2 ?? "") : render(props.children, tag === "select" ? value2 : chosen);
  return `${open}${inner}</${tag}>`;
}

// packages/react/src/theme.ts
var inteiroTheme = {
  space: {
    100: "var(--in-space-100)",
    200: "var(--in-space-200)",
    400: "var(--in-space-400)",
    600: "var(--in-space-600)"
  },
  radius: {
    sm: "var(--in-radius-sm)",
    md: "var(--in-radius-md)",
    lg: "var(--in-radius-lg)",
    full: "var(--in-radius-full)"
  },
  motion: {
    snap: "var(--in-motion-snap)",
    fast: "var(--in-motion-fast)",
    normal: "var(--in-motion-normal)",
    deliberate: "var(--in-motion-deliberate)"
  },
  color: {
    background: {
      canvas: "var(--in-color-background-canvas)",
      surface: "var(--in-color-background-surface)",
      raised: "var(--in-color-background-raised)"
    },
    text: {
      primary: "var(--in-color-text-primary)",
      secondary: "var(--in-color-text-secondary)"
    },
    identity: {
      primary: "var(--in-color-identity-primary)",
      commit: "var(--in-color-identity-commit)"
    }
  }
};

// packages/react/src/InteiroProvider.ts
var InteiroContext = createContext(null);
function InteiroProvider(props) {
  let appearance = props.appearance ?? "auto", density = props.density ?? "focus", value2 = useMemo(
    () => ({ appearance, density, theme: inteiroTheme }),
    [appearance, density]
  ), themeAttr = appearance === "auto" ? void 0 : appearance, style2 = { ...props.overrides ?? {} };
  return createElement(
    InteiroContext.Provider,
    { value: value2 },
    createElement(
      "div",
      {
        className: "in-root",
        "data-in-theme": themeAttr,
        "data-in-density": density,
        style: style2
      },
      props.children
    )
  );
}
function useInteiro() {
  let ctx = useContext(InteiroContext);
  if (!ctx)
    throw new Error("useInteiro deve ser usado dentro de InteiroProvider");
  return ctx;
}

// packages/react/src/identity.ts
function Mechanism({
  rows,
  total,
  label = "Como foi calculado",
  note,
  defaultOpen = !1
}) {
  return rows.length ? createElement(
    "details",
    { className: "in-mechanism", open: defaultOpen || void 0 },
    createElement("summary", null, label),
    createElement(Pairs, { rows, total }),
    note && createElement("p", { className: "in-mechanism__note" }, note)
  ) : null;
}
function Pairs({
  rows,
  total
}) {
  return createElement(
    "dl",
    { className: "in-dl" },
    rows.map(
      (row2) => createElement(
        "div",
        { key: row2.label },
        createElement("dt", null, row2.label),
        createElement("dd", null, row2.value)
      )
    ),
    total && createElement(
      "div",
      { "data-total": "" },
      createElement("dt", null, total.label),
      createElement("dd", null, total.value)
    )
  );
}
function confidenceFrom(agree, total) {
  if (!(total > 0) || agree < 0 || agree > total)
    throw new RangeError(
      "Informe agree entre 0 e total, com total maior que zero."
    );
  return total >= 3 && agree === total ? "high" : total >= 2 && agree / total >= 0.6 ? "medium" : "low";
}
var LEVEL = {
  low: "Confiança baixa",
  medium: "Confiança média",
  high: "Confiança alta"
}, confidenceText = (level2, agree, total) => `${LEVEL[level2]}: ${agree} de ${total} ${total === 1 ? "fonte" : "fontes"}`;
function Reading({
  conclusion,
  sources,
  level: level2 = confidenceFrom(sources.agree, sources.total),
  previous,
  unknown,
  actions,
  onDisagree,
  labels
}) {
  let step = (state, label, value2) => createElement(
    "div",
    { key: state, "data-step": state },
    createElement("dt", null, label),
    createElement("dd", null, value2)
  ), ticks2 = sources.total <= 5 ? Array.from({ length: sources.total }, (_, i) => i) : [];
  return createElement(
    "article",
    { className: "in-card in-reading", "data-kind": "reflection" },
    createElement(
      "p",
      { className: "in-reading__conclusion", "aria-live": "polite" },
      conclusion
    ),
    createElement(
      "p",
      { className: "in-reading__confidence", "data-level": level2 },
      ticks2.length > 0 && createElement(
        "span",
        { className: "in-reading__meter", "aria-hidden": !0 },
        ticks2.map(
          (i) => createElement("i", { key: i, "data-on": i < sources.agree ? "" : void 0 })
        )
      ),
      (labels?.confidence ?? confidenceText)(
        level2,
        sources.agree,
        sources.total
      )
    ),
    (previous || unknown) && createElement(
      "dl",
      { className: "in-reading__trail" },
      previous && step("previous", labels?.previous ?? "Antes", previous.conclusion),
      previous && step("changed", labels?.changed ?? "O que mudou", previous.changed),
      unknown && step("unknown", labels?.unknown ?? "Falta saber", unknown)
    ),
    (actions || onDisagree) && createElement(
      "footer",
      { className: "in-row" },
      actions,
      onDisagree && createElement(
        Button,
        {
          variant: "ghost",
          onClick: onDisagree,
          ...{ "data-in-action": "disagree" }
        },
        labels?.disagree ?? "Discordar"
      )
    )
  );
}
var FAILURE_LABELS = {
  retry: "Tentar novamente",
  export: "Baixar uma cópia",
  attempts: (n) => `Foram ${n} tentativas.`,
  saved: "Seu texto está guardado neste navegador.",
  unsaved: "Seu texto ainda não foi guardado. Não feche esta página.",
  support: "Se continuar, informe este código ao suporte:"
};
function Failure({
  title,
  cause,
  attempts,
  draft,
  onRetry,
  retrying = !1,
  onExport,
  supportCode,
  labels
}) {
  let text = { ...FAILURE_LABELS, ...labels }, repeated = attempts >= 2, atRisk = repeated && draft === "unsaved" && !!onExport, retry = createElement(
    Button,
    {
      key: "retry",
      variant: atRisk ? "secondary" : "primary",
      // aria-disabled, e não disabled: o botão bloqueado continua com o foco.
      "aria-disabled": retrying || void 0,
      "aria-busy": retrying || void 0,
      onClick: retrying ? void 0 : onRetry,
      ...{ "data-in-action": "retry" }
    },
    text.retry
  ), copy = repeated && onExport ? createElement(
    Button,
    {
      key: "copy",
      variant: atRisk ? "primary" : "secondary",
      onClick: onExport,
      ...{ "data-in-action": "export" }
    },
    text.export
  ) : null;
  return createElement(
    "div",
    { className: "in-alert in-alert--danger in-failure", role: "alert" },
    createElement("strong", null, title),
    cause && createElement("p", null, cause),
    repeated && draft && createElement(
      "p",
      { className: "in-failure__draft", "data-draft": draft },
      text[draft]
    ),
    createElement("div", { className: "in-row" }, atRisk ? [copy, retry] : [retry, copy]),
    repeated && createElement(
      "p",
      { className: "in-failure__support" },
      text.attempts(attempts),
      supportCode && [
        " ",
        text.support,
        " ",
        createElement(
          "span",
          { key: "code", className: "in-voice-machine" },
          supportCode
        )
      ]
    )
  );
}

// packages/react/src/shared.ts
var ShellContext = createContext(!1), useMeasure = typeof window > "u" ? useEffect : useLayoutEffect;
function nextTab(event, ids, id, vertical = !1) {
  let rtl = !!event.currentTarget.closest('[dir="rtl"]'), next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight", previous = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft", index = ids.indexOf(id), target = event.key === next ? (index + 1) % ids.length : event.key === previous ? (index - 1 + ids.length) % ids.length : event.key === "Home" ? 0 : event.key === "End" ? ids.length - 1 : -1;
  if (!(target < 0))
    return event.preventDefault(), ids[target];
}

// packages/react/src/components.ts
var cx = (...names) => names.filter(Boolean).join(" ");
function Button({
  variant = "primary",
  size = "md",
  loading,
  flush,
  disabled,
  className,
  children,
  ...props
}) {
  let variants = { solid: "primary", outline: "secondary", text: "ghost" };
  return createElement(
    "button",
    {
      type: "button",
      ...props,
      disabled: disabled || loading,
      "aria-busy": loading || void 0,
      className: cx(
        "in-button",
        `in-button--${variant in variants ? variants[variant] : variant}`,
        `in-button--${size}`,
        flush && "in-button--flush",
        className
      )
    },
    loading ? createElement("span", { role: "status", className: "in-sr-only" }, "Carregando") : null,
    children
  );
}
function IconButton({
  label,
  ...props
}) {
  return createElement(Button, { ...props, "aria-label": label });
}
function Field({
  id,
  label,
  error,
  helpText,
  children
}) {
  return createElement(
    "div",
    { className: "in-field" },
    createElement("label", { htmlFor: id, className: "in-field__label" }, label),
    children,
    error || helpText ? createElement(
      "p",
      {
        id: `${id}-message`,
        className: cx(
          "in-field__message",
          error && "in-field__message--error"
        ),
        ...error ? { role: "alert" } : {}
      },
      error || helpText
    ) : null
  );
}
function TextField({
  label,
  error,
  helpText,
  id: supplied,
  className,
  trailing,
  ...props
}) {
  let generated = useId(), id = supplied ?? generated, input = createElement("input", {
    ...props,
    id,
    className: cx("in-input", className),
    "aria-invalid": !!error,
    "aria-describedby": [props["aria-describedby"], (error || helpText) && `${id}-message`].filter(Boolean).join(" ") || void 0
  });
  return createElement(Field, {
    id,
    label,
    ...error ? { error } : {},
    ...helpText ? { helpText } : {},
    children: trailing ? createElement("div", { className: "in-trailing" }, input, trailing) : input
  });
}
function Textarea({
  label,
  error,
  helpText,
  id: supplied,
  className,
  ...props
}) {
  let generated = useId(), id = supplied ?? generated;
  return createElement(Field, {
    id,
    label,
    ...error ? { error } : {},
    ...helpText ? { helpText } : {},
    children: createElement("textarea", {
      ...props,
      id,
      className: cx("in-input", className),
      "aria-invalid": !!error,
      "aria-describedby": [props["aria-describedby"], (error || helpText) && `${id}-message`].filter(Boolean).join(" ") || void 0
    })
  });
}
function Select({
  label,
  error,
  helpText,
  options,
  id: supplied,
  className,
  ...props
}) {
  let generated = useId(), id = supplied ?? generated;
  return createElement(Field, {
    id,
    label,
    ...error ? { error } : {},
    ...helpText ? { helpText } : {},
    children: createElement(
      "select",
      {
        ...props,
        id,
        className: cx("in-input", className),
        "aria-invalid": !!error,
        "aria-describedby": [props["aria-describedby"], (error || helpText) && `${id}-message`].filter(Boolean).join(" ") || void 0
      },
      options.map(
        (o) => createElement(
          "option",
          { key: o.value, value: o.value, disabled: o.disabled },
          o.label
        )
      )
    )
  });
}
function MultiSelect(props) {
  return createElement(Select, { ...props, multiple: !0 });
}
function Search({ label = "Pesquisar", ...props }) {
  return createElement(TextField, { ...props, label, type: "search" });
}
var FILE_LABELS = {
  choose: "Escolher arquivo",
  chooseMany: "Escolher arquivos",
  empty: "Nenhum arquivo selecionado"
};
function FileField({
  label,
  error,
  helpText,
  id: supplied,
  className,
  multiple,
  onChange,
  labels,
  ...props
}) {
  let generated = useId(), id = supplied ?? generated, text = { ...FILE_LABELS, ...labels }, input = useRef(null), [names, setNames] = useState([]);
  return useEffect(() => {
    let form = input.current?.form, clear = () => setNames([]);
    return form?.addEventListener("reset", clear), () => form?.removeEventListener("reset", clear);
  }, []), createElement(Field, {
    id,
    label,
    ...error ? { error } : {},
    ...helpText ? { helpText } : {},
    children: createElement(
      "div",
      {
        className: cx("in-file", className),
        ...{ "data-in-file": text.empty }
      },
      // O campo nativo cobre o botão e o texto: clique, foco, arrastar e leitor de tela são dele.
      createElement("input", {
        ...props,
        ref: input,
        id,
        type: "file",
        multiple,
        "aria-invalid": !!error,
        "aria-describedby": [props["aria-describedby"], (error || helpText) && `${id}-message`].filter(Boolean).join(" ") || void 0,
        onChange: (event) => {
          let files = Array.from(event.currentTarget.files ?? []);
          setNames(files.map((file) => file.name)), onChange?.(files);
        }
      }),
      createElement(
        "span",
        {
          "aria-hidden": !0,
          className: "in-button in-button--secondary in-file__button"
        },
        multiple ? text.chooseMany : text.choose
      ),
      createElement(
        "span",
        { "aria-hidden": !0, className: "in-file__names" },
        names.join(", ") || text.empty
      )
    )
  });
}
function DatePicker(props) {
  return createElement(TextField, { ...props, type: "date" });
}
function TimePicker(props) {
  return createElement(TextField, { ...props, type: "time" });
}
function Choice({ label, className, ...props }) {
  return createElement(
    "label",
    { className: cx("in-choice", className) },
    createElement("input", props),
    createElement("span", null, label)
  );
}
function Checkbox(props) {
  return createElement(Choice, { ...props, type: "checkbox" });
}
function Radio(props) {
  return createElement(Choice, { ...props, type: "radio" });
}
function Switch(props) {
  return createElement(Choice, { ...props, type: "checkbox", role: "switch" });
}
var FormContext = createContext(!1), isAction = (child) => isValidElement(child) && (child.type === Button || child.type === IconButton || child.type === "button");
function Form({ children, className, ...props }) {
  let parts = [], last = -1;
  for (let child of Children.toArray(children)) {
    let previous = parts.at(-1);
    isAction(child) ? Array.isArray(previous) ? previous.push(child) : (parts.push([child]), last !== 1 / 0 && (last = parts.length - 1)) : (parts.push(child), isValidElement(child) && child.type === FormFooter && (last = 1 / 0));
  }
  return createElement(
    "form",
    { ...props, className: cx("in-form in-form-grid", className) },
    createElement(
      FormContext.Provider,
      { value: !0 },
      parts.map(
        (part2, i) => Array.isArray(part2) ? createElement(
          "div",
          {
            key: `acoes-${part2[0].key}`,
            className: i === last ? "in-form-foot" : "in-row"
          },
          part2
        ) : part2
      )
    )
  );
}
function FormSection({
  title,
  description,
  children
}) {
  let id = useId();
  return createElement(
    "div",
    {
      className: "in-form-section",
      role: "group",
      "aria-labelledby": id,
      "aria-describedby": description ? `${id}-d` : void 0
    },
    createElement(
      "div",
      null,
      createElement("strong", { id }, title),
      description && createElement("p", { id: `${id}-d` }, description)
    ),
    createElement("div", { className: "in-form-grid" }, children)
  );
}
function FormFooter({
  dirty = !1,
  dirtyLabel = "Alterações não salvas",
  children
}) {
  return createElement(
    "div",
    { className: "in-form-foot" },
    createElement(
      "span",
      { role: "status", ...{ "data-in-dirty": dirtyLabel } },
      dirty && dirtyLabel
    ),
    children
  );
}
function Card({
  children,
  title,
  footer,
  image,
  className,
  ...props
}) {
  return createElement(
    "section",
    { ...props, className: cx("in-card", className) },
    image && createElement("img", { ...image, className: "in-card__image" }),
    title && createElement("h2", null, title),
    children,
    footer && createElement("footer", { className: "in-row" }, footer)
  );
}
var Panel = Card;
function Kpi({
  label,
  value: value2,
  total,
  detail,
  note,
  emphasis,
  mechanism,
  children,
  className,
  ...props
}) {
  return createElement(
    "div",
    {
      ...props,
      className: cx("in-kpi", className),
      "data-in-emphasis": emphasis ? "" : void 0
    },
    createElement(
      "div",
      { className: "in-kpi__label" },
      createElement("span", null, label),
      detail
    ),
    createElement(
      "p",
      { className: "in-kpi__value" },
      createElement("span", { className: "in-kpi__number" }, value2),
      total && createElement("span", { className: "in-kpi__total" }, " ", total)
    ),
    children,
    mechanism && createElement(Mechanism, mechanism),
    note && createElement("p", { className: "in-kpi__note" }, note)
  );
}
function CardHeader({ title }) {
  return createElement("header", null, createElement("h2", null, title));
}
function CardBody({ children }) {
  return createElement("div", null, children);
}
function CardFooter({ children }) {
  return createElement("footer", { className: "in-row" }, children);
}
function Badge({
  children,
  severity = "neutral",
  ...props
}) {
  return createElement(
    "span",
    {
      ...props,
      className: cx("in-badge", `in-badge--${severity}`, props.className)
    },
    children
  );
}
function Tag({
  children,
  onRemove,
  removeLabel = "Remover filtro"
}) {
  return createElement(
    "span",
    { className: "in-badge" },
    children,
    onRemove && createElement(
      IconButton,
      {
        label: removeLabel,
        variant: "text",
        size: "sm",
        onClick: onRemove,
        ...{ "data-in-dismiss": "" }
      },
      "×"
    )
  );
}
function Avatar({
  name,
  src,
  size = "md"
}) {
  return src ? createElement("img", { src, alt: name, className: `in-avatar in-avatar--${size}` }) : createElement(
    "span",
    {
      role: "img",
      "aria-label": name,
      className: `in-avatar in-avatar--${size}`
    },
    name.trim().split(/\s+/).slice(0, 2).map((n) => n[0]).join("")
  );
}
function AvatarGroup({
  children,
  label = "Participantes"
}) {
  return createElement(
    "div",
    { role: "group", "aria-label": label, className: "in-row" },
    children
  );
}
function Alert({
  title,
  children,
  severity = "info",
  onDismiss,
  dismissLabel = "Fechar aviso"
}) {
  return createElement(
    "div",
    {
      className: `in-alert in-alert--${severity}`,
      role: severity === "danger" ? "alert" : "status"
    },
    createElement("strong", null, title),
    children && createElement("div", null, children),
    onDismiss && createElement(
      IconButton,
      {
        label: dismissLabel,
        variant: "text",
        onClick: onDismiss,
        ...{ "data-in-dismiss": "" }
      },
      "×"
    )
  );
}
var Banner = Alert, Toast = Alert;
function Dialog({
  id: dialogId,
  open,
  title,
  children,
  onClose,
  closeLabel = "Fechar",
  className
}) {
  let ref = useRef(null), id = useId();
  useEffect(() => {
    let dialog = ref.current;
    if (!dialog) return;
    let previous = document.activeElement;
    return open && !dialog.open && dialog.showModal(), !open && dialog.open && dialog.close(), () => {
      dialog.open && dialog.close(), open && previous?.focus();
    };
  }, [open]);
  function trap(e) {
    if (e.key !== "Tab") return;
    let elements = Array.from(
      ref.current?.querySelectorAll(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]'
      ) ?? []
    ).filter((el2) => el2.getClientRects().length > 0), first = elements[0], last = elements.at(-1);
    if (!first) {
      e.preventDefault(), ref.current?.focus();
      return;
    }
    e.shiftKey && (document.activeElement === first || document.activeElement === ref.current) ? (e.preventDefault(), last?.focus()) : !e.shiftKey && document.activeElement === last && (e.preventDefault(), first.focus());
  }
  return createElement(
    "dialog",
    {
      ref,
      id: dialogId,
      ...{ "data-in-dialog": open ? "open" : "" },
      className: cx("in-dialog", className),
      "aria-labelledby": id,
      "aria-modal": !0,
      onKeyDown: trap,
      onCancel: (e) => {
        e.preventDefault(), onClose();
      }
    },
    createElement(
      "header",
      { className: "in-row" },
      createElement("h2", { id }, title),
      createElement(
        IconButton,
        {
          label: closeLabel,
          variant: "text",
          onClick: onClose,
          ...{ "data-in-close": "" }
        },
        "×"
      )
    ),
    children
  );
}
function Drawer(props) {
  return createElement(Dialog, { ...props, className: cx("in-drawer", props.className) });
}
function Tooltip({
  text,
  children
}) {
  let id = useId(), [dismissed, setDismissed] = useState(!1);
  return createElement(
    "span",
    {
      className: "in-tooltip-wrap",
      ...{ "data-in-tooltip": "" },
      onMouseEnter: () => setDismissed(!1),
      onFocus: () => setDismissed(!1),
      onKeyDown: (e) => {
        e.key === "Escape" && setDismissed(!0);
      }
    },
    createElement("span", { tabIndex: 0, "aria-describedby": id }, children),
    createElement(
      "span",
      { id, role: "tooltip", className: "in-tooltip", hidden: dismissed },
      text
    )
  );
}
function Popover({
  label,
  children
}) {
  let [open, setOpen] = useState(!1), ref = useRef(null), trigger = useRef(null), id = useId();
  return useEffect(() => {
    if (!open) return;
    let close = (e) => {
      ref.current?.contains(e.target) || setOpen(!1);
    };
    return document.addEventListener("pointerdown", close), () => document.removeEventListener("pointerdown", close);
  }, [open]), createElement(
    "div",
    {
      ref,
      className: "in-popover-wrap",
      ...{ "data-in-popover": "" },
      onKeyDown: (e) => {
        e.key === "Escape" && (setOpen(!1), trigger.current?.focus());
      }
    },
    createElement(
      "button",
      {
        ref: trigger,
        type: "button",
        className: "in-button in-button--secondary",
        "aria-expanded": open,
        "aria-controls": id,
        onClick: () => setOpen(!open)
      },
      label
    ),
    createElement(
      "div",
      {
        id,
        className: "in-popover",
        role: "region",
        "aria-label": label,
        ...{ hidden: !open }
      },
      children
    )
  );
}
function Tabs({
  items,
  label,
  orientation = "horizontal"
}) {
  let uid = useId(), [active, setActive] = useState(items.find((i) => !i.disabled)?.id), selected = items.some((i) => i.id === active && !i.disabled) ? active : items.find((i) => !i.disabled)?.id;
  function move(event, id) {
    let next = nextTab(
      event,
      items.filter((i) => !i.disabled).map((i) => i.id),
      id,
      orientation === "vertical"
    );
    next && (setActive(next), document.getElementById(`${uid}-tab-${next}`)?.focus());
  }
  return createElement(
    "div",
    null,
    createElement(
      "div",
      {
        role: "tablist",
        "aria-label": label,
        "aria-orientation": orientation,
        ...{ "data-in-tabs": "" },
        className: "in-tabs"
      },
      items.map(
        (item) => createElement(
          "button",
          {
            key: item.id,
            type: "button",
            role: "tab",
            id: `${uid}-tab-${item.id}`,
            "aria-controls": `${uid}-panel-${item.id}`,
            ...{ "data-in-detail": item.id },
            "aria-selected": selected === item.id,
            disabled: item.disabled,
            tabIndex: selected === item.id ? 0 : -1,
            onClick: () => setActive(item.id),
            onKeyDown: (e) => move(e, item.id)
          },
          item.label
        )
      )
    ),
    items.map(
      (item) => createElement(
        "div",
        {
          key: item.id,
          role: "tabpanel",
          id: `${uid}-panel-${item.id}`,
          "aria-labelledby": `${uid}-tab-${item.id}`,
          hidden: selected !== item.id,
          tabIndex: 0
        },
        item.content
      )
    )
  );
}
function Navigation({
  items,
  label = "Principal",
  className
}) {
  return createElement(
    "nav",
    { "aria-label": label, className: cx("in-navigation", className) },
    items.map(
      (item) => createElement(
        "a",
        {
          key: item.href,
          href: item.href,
          "aria-current": item.current ? "page" : void 0
        },
        item.label
      )
    )
  );
}
function SideNav({ className, ...props }) {
  return createElement(Navigation, {
    ...props,
    className: cx("in-navigation--side", className)
  });
}
function Breadcrumbs({
  items,
  label = "Caminho de navegação"
}) {
  return createElement(
    "nav",
    { "aria-label": label },
    createElement(
      "ol",
      { className: "in-breadcrumbs" },
      items.map(
        (item, index) => createElement(
          "li",
          { key: item.href },
          createElement(
            "a",
            {
              href: item.href,
              "aria-current": index === items.length - 1 ? "page" : void 0
            },
            item.label
          )
        )
      )
    )
  );
}
function Pagination({
  page,
  pageCount,
  onPageChange,
  label = "Paginação",
  previousLabel = "Anterior",
  nextLabel = "Próxima",
  ...wired
}) {
  return createElement(
    "nav",
    {
      ...{ "data-in-pagination": `${page}/${pageCount}`, ...wired },
      "aria-label": label,
      className: "in-row"
    },
    createElement(
      Button,
      {
        variant: "text",
        disabled: page <= 1,
        onClick: () => onPageChange(page - 1),
        ...{ "data-in-page": -1 }
      },
      previousLabel
    ),
    createElement("span", { role: "status" }, `${page} / ${Math.max(1, pageCount)}`),
    createElement(
      Button,
      {
        variant: "text",
        disabled: page >= pageCount,
        onClick: () => onPageChange(page + 1),
        ...{ "data-in-page": 1 }
      },
      nextLabel
    )
  );
}
var AMOUNT = /^[-−+]?\s*(?:(?:[A-Z]{1,3}\$|[$€£¥])\s*[-−]?\s*\d[\d.,\s]*|\d[\d.,\s]*%)$/, isAmount = (value2) => typeof value2 == "number" || typeof value2 == "bigint" || typeof value2 == "string" && AMOUNT.test(value2.trim()), DATA_LABELS = {
  selectAll: "Selecionar todos desta página",
  bulkActions: "Ações para os selecionados",
  selectRow: (name) => `Selecionar ${name}`,
  selected: (n) => createElement("strong", null, n === 1 ? "1 selecionado" : `${n} selecionados`),
  clearSelection: "Limpar",
  noMatch: (query) => `Nada com “${query}”`,
  clearSearch: "Limpar busca",
  loading: "Carregando registros",
  failed: "Não foi possível carregar os registros.",
  retry: "Tentar novamente"
};
function compareValues(a, b, ascending = !0) {
  let empty = (value2) => value2 == null || value2 === "" || typeof value2 == "number" && Number.isNaN(value2);
  if (empty(a) || empty(b)) return Number(empty(a)) - Number(empty(b));
  let av = a instanceof Date ? a.getTime() : a, bv = b instanceof Date ? b.getTime() : b, result = typeof av == "number" && typeof bv == "number" ? av - bv : String(av).localeCompare(String(bv), void 0, {
    numeric: !0,
    sensitivity: "base"
  });
  return ascending ? result : -result;
}
function useSort(rows, value2, initial = null) {
  let [sort, setSort] = useState(initial);
  return {
    rows: sort ? [...rows].sort(
      (a, b) => compareValues(value2(a, sort.key), value2(b, sort.key), sort.ascending)
    ) : [...rows],
    sort,
    sortProps: (key) => ({
      direction: sort?.key !== key ? "none" : sort.ascending ? "ascending" : "descending",
      onSort: () => setSort({ key, ascending: sort?.key === key ? !sort.ascending : !0 })
    })
  };
}
function SortHeader({
  direction,
  onSort,
  children,
  ...props
}) {
  return createElement(
    "th",
    { scope: "col", ...props, "aria-sort": direction },
    createElement(
      "button",
      {
        type: "button",
        className: "in-sort",
        onClick: onSort,
        ...{ "data-in-sort-button": "" }
      },
      children
    )
  );
}
function ThemeToggle({
  children = "Tema escuro",
  className,
  ...props
}) {
  return useEffect(() => {
    window.InteiroTheme?.sync();
  }, []), createElement(
    "button",
    {
      type: "button",
      ...props,
      "data-in-theme-toggle": "",
      className: ["in-button in-button--ghost in-theme-toggle", className].filter(Boolean).join(" ")
    },
    children
  );
}
function DataTable({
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
  labels
}) {
  let text = { ...DATA_LABELS, ...labels }, all2 = useRef(null), [query, setQuery] = useState(""), [page, setPage] = useState(1), limit = Math.max(1, Math.floor(pageSize) || 10), filtered = rows.filter(
    (row2) => columns.some(
      (col) => String(row2[col.key] ?? "").toLocaleLowerCase().includes(query.toLocaleLowerCase())
    )
  ), {
    rows: ordered,
    sortProps
  } = useSort(filtered, (row2, key) => row2[key]), count2 = Math.max(1, Math.ceil(filtered.length / limit)), current = Math.min(page, count2), visible = ordered, search = (value2) => {
    setQuery(value2), setPage(1);
  }, alignOf = (col) => {
    if (col.align) return col.align === "end" ? "end" : void 0;
    let values2 = rows.map((row2) => row2[col.key]).filter((v) => v != null && v !== "");
    return values2.length && values2.every(isAmount) ? "end" : void 0;
  }, aligned = columns.map((col) => ({ "data-in-align": alignOf(col) })), keyOf = (row2) => String(row2[rowKey]), chosen = new Set(selection?.selected), uid = useId(), mark = (name) => ({ [`data-in-${name}`]: uid }), shown = visible.map(keyOf), picked = shown.filter((key) => chosen.has(key)).length, toggle = (keys, on2) => selection?.onChange(
    on2 ? [.../* @__PURE__ */ new Set([...selection.selected, ...keys])] : selection.selected.filter((key) => !keys.includes(key))
  ), width = columns.length + (selection ? 1 : 0), field = title ? createElement(
    "span",
    { className: "in-search" },
    createElement(
      "svg",
      { viewBox: "0 0 16 16", "aria-hidden": !0 },
      createElement("path", { d: "M10.5 10.5 14 14M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0Z" })
    ),
    createElement("input", {
      type: "search",
      className: "in-input",
      "aria-label": searchLabel,
      placeholder: searchLabel,
      value: query,
      onChange: (e) => search(e.target.value),
      ...mark("search")
    })
  ) : createElement(Search, {
    label: searchLabel,
    value: query,
    onChange: (e) => search(e.target.value),
    ...mark("search")
  }), head = title && createElement(
    "div",
    { className: "in-panel-head" },
    createElement(
      "div",
      null,
      createElement("h2", null, title),
      description && createElement("p", null, description)
    ),
    createElement("div", { className: "in-row" }, field, toolbar)
  ), frame = (...content) => createElement(
    "div",
    { className: title ? "in-data-panel" : "in-stack" },
    head || field,
    !title && toolbar && createElement("div", { className: "in-row" }, toolbar),
    ...content
  );
  return status === "failed" ? frame(
    onRetry ? createElement(Failure, {
      title: text.failed,
      ...failureCause ? { cause: failureCause } : {},
      attempts: 1,
      onRetry,
      labels: { retry: text.retry }
    }) : createElement(Alert, { severity: "danger", title: text.failed }, failureCause)
  ) : frame(
    selection && !0 ? createElement(
      "div",
      {
        ...{ id: `${uid}-bar`, hidden: !selection.selected.length },
        className: "in-bulk-bar",
        role: "group",
        "aria-label": text.bulkActions
      },
      [!0, !1].map(
        (one) => createElement(
          "span",
          {
            key: String(one),
            role: "status",
            "data-in-count": one ? "one" : "many",
            hidden: one !== (selection.selected.length === 1)
          },
          // O número entra no lugar de {n}, sem perder o plural do produto.
          text.selected(one ? 1 : "{n}")
        )
      ),
      bulkActions,
      createElement(
        Button,
        {
          variant: "ghost",
          ...mark("select-clear"),
          onClick: () => {
            all2.current?.focus(), selection.onChange([]);
          }
        },
        text.clearSelection
      )
    ) : null,
    createElement(
      "div",
      {
        className: "in-table-wrap",
        tabIndex: 0,
        role: "region",
        "aria-label": caption
      },
      createElement(
        "table",
        {
          className: "in-table",
          ...{ id: uid, "data-in-page-size": limit }
        },
        createElement("caption", title ? { className: "in-sr-only" } : null, caption),
        createElement(
          "thead",
          null,
          createElement(
            "tr",
            null,
            selection && createElement(
              "th",
              { scope: "col" },
              createElement("input", {
                type: "checkbox",
                "aria-label": text.selectAll,
                checked: picked > 0 && picked === shown.length,
                disabled: status === "loading" || !shown.length,
                ref: (node) => {
                  all2.current = node, node && (node.indeterminate = picked > 0 && picked < shown.length);
                },
                onChange: () => toggle(shown, picked < shown.length),
                ...{ "data-in-select-all": `${uid}-bar` }
              })
            ),
            columns.map(
              (col, i) => createElement(
                SortHeader,
                { key: col.key, ...aligned[i], ...sortProps(col.key) },
                col.label
              )
            )
          )
        ),
        createElement(
          "tbody",
          null,
          status === "loading" ? [0, 1, 2, 3].map(
            (i) => createElement(
              "tr",
              { key: i },
              selection && createElement("td", null),
              columns.map(
                (col, j) => createElement(
                  "td",
                  { key: col.key },
                  !i && !j ? createElement(Skeleton, { label: text.loading }) : (!j || j === columns.length - 1) && createElement("div", {
                    className: "in-skeleton",
                    "aria-hidden": !0
                  })
                )
              )
            )
          ) : filtered.length ? visible.map((row2, index) => {
            let key = keyOf(row2), on2 = chosen.has(key);
            return createElement(
              "tr",
              {
                key,
                "aria-selected": selection ? on2 : void 0,
                ...{ hidden: index >= limit }
              },
              selection && createElement(
                "td",
                null,
                createElement("input", {
                  type: "checkbox",
                  "aria-label": text.selectRow(
                    String(row2[columns[0]?.key ?? rowKey] ?? key)
                  ),
                  checked: on2,
                  onChange: () => toggle([key], !on2),
                  ...{ name: caption, value: key }
                })
              ),
              columns.map(
                (col, i) => createElement(
                  "td",
                  {
                    key: col.key,
                    ...aligned[i],
                    ...col.render && row2[col.key] != null && {
                      "data-in-value": String(row2[col.key])
                    }
                  },
                  col.render ? col.render(row2) : String(row2[col.key] ?? "")
                )
              )
            );
          }) : createElement(
            "tr",
            null,
            createElement(
              "td",
              { colSpan: width },
              query ? createElement(
                "div",
                { className: "in-empty" },
                createElement("strong", null, text.noMatch(query)),
                createElement("p", null, emptyMessage),
                createElement(
                  Button,
                  { variant: "secondary", onClick: () => search("") },
                  text.clearSearch
                )
              ) : emptyMessage
            )
          ),
          status === "ready" && filtered.length > 0 && createElement(
            "tr",
            { key: "no-match", hidden: !0, "data-in-no-match": "" },
            createElement(
              "td",
              { colSpan: width },
              createElement(
                "div",
                { className: "in-empty" },
                createElement("strong", null, text.noMatch("{q}")),
                createElement("p", null, emptyMessage),
                createElement(
                  Button,
                  { variant: "secondary", ...mark("search-clear") },
                  text.clearSearch
                )
              )
            )
          )
        ),
        footer && status === "ready" && filtered.length > 0 && createElement(
          "tfoot",
          null,
          createElement(
            "tr",
            null,
            selection && createElement("td", null),
            createElement(
              "td",
              { colSpan: columns.length },
              createElement("div", { className: "in-table__total" }, footer)
            )
          )
        )
      )
    ),
    status === "ready" && count2 > 1 ? createElement(Pagination, {
      ...paginationLabels,
      ...mark("pages"),
      page: current,
      pageCount: count2,
      onPageChange: setPage
    }) : null
  );
}
function List({ items, label }) {
  return createElement(
    "ul",
    { className: "in-stack", "aria-label": label },
    items.map((item, index) => createElement("li", { key: index }, item))
  );
}
function Grid({ children, className, ...props }) {
  let grid = useContext(FormContext) ? "in-form-grid" : "in-grid";
  return createElement("div", { ...props, className: cx(grid, className) }, children);
}
function Progress({
  value: value2,
  max = 100,
  label,
  severity
}) {
  return createElement(
    "label",
    { className: "in-field" },
    label,
    createElement("progress", {
      className: "in-progress",
      "data-in-severity": severity,
      max,
      ...value2 === void 0 ? {} : { value: Math.max(0, Math.min(max, value2)) }
    })
  );
}
function Spinner({ label = "Carregando" }) {
  return createElement(
    "span",
    { role: "status", className: "in-row" },
    createElement("span", { className: "in-spinner", "aria-hidden": !0 }),
    label
  );
}
function Skeleton({
  label = "Carregando conteúdo"
}) {
  return createElement(
    "div",
    { role: "status", className: "in-skeleton" },
    createElement("span", { className: "in-sr-only" }, label)
  );
}
function Heading({
  level: level2 = 2,
  children
}) {
  return createElement(`h${level2}`, { className: "in-title" }, children);
}
function Text({ children }) {
  return createElement("p", { className: "in-body" }, children);
}
function Code({ children }) {
  return createElement("code", { className: "in-code" }, children);
}
function CodeBlock({
  children,
  label = "Código"
}) {
  return createElement(
    "pre",
    { className: "in-code-block", tabIndex: 0, "aria-label": label },
    createElement("code", null, children)
  );
}
function InlineEdit({
  label,
  value: value2,
  onSave,
  saveLabel = "Salvar",
  cancelLabel = "Cancelar"
}) {
  let [editing, setEditing] = useState(!1), [draft, setDraft] = useState(value2), trigger = useRef(null);
  function end() {
    setEditing(!1), requestAnimationFrame(() => trigger.current?.focus());
  }
  let form = () => createElement(
    "form",
    {
      key: "form",
      className: "in-row",
      ...{ hidden: !0, "data-in-edit": label },
      onSubmit: (e) => {
        e.preventDefault(), onSave(draft), end();
      },
      onKeyDown: (e) => {
        e.key === "Escape" && end();
      }
    },
    createElement(TextField, {
      label,
      value: draft,
      autoFocus: !!0,
      onChange: (e) => setDraft(e.target.value)
    }),
    createElement(Button, { type: "submit" }, saveLabel),
    createElement(
      Button,
      {
        variant: "text",
        onClick: end,
        ...{ "data-in-edit-cancel": "" }
      },
      cancelLabel
    )
  );
  return editing ? form() : createElement(
    Fragment,
    null,
    createElement(
      "button",
      {
        ref: trigger,
        type: "button",
        className: "in-button in-button--ghost",
        "aria-label": `${label}: ${value2}`,
        ...{ "data-in-edit-open": "" },
        onClick: () => {
          setDraft(value2), setEditing(!0);
        }
      },
      value2
    ),
    form()
  );
}
function Chart({
  title,
  data,
  kind = "bar",
  labels = { series: "Série", value: "Valor", data: "dados" },
  tableOpen = !0
}) {
  let id = useId(), max = Math.max(
    1,
    ...data.map((d) => Number.isFinite(d.value) ? Math.abs(d.value) : 0)
  ), total = data.reduce((sum, d) => sum + Math.max(0, d.value), 0) || 1, angle = -Math.PI / 2;
  return createElement(
    "figure",
    { className: "in-chart", "data-in-chart": "basico", "aria-labelledby": id },
    createElement(
      "figcaption",
      { className: "in-chart__head" },
      createElement("strong", { className: "in-chart__title", id }, title)
    ),
    createElement(
      "svg",
      { viewBox: "0 0 320 180", role: "img", "aria-labelledby": id },
      kind === "line" ? createElement("polyline", {
        points: data.map(
          (p, i) => `${20 + i * 280 / Math.max(1, data.length - 1)},${150 - p.value / max * 120}`
        ).join(" "),
        fill: "none",
        stroke: "var(--in-color-dataviz-categorical-01)",
        strokeWidth: 3
      }) : data.map((point, i) => {
        let color = `var(--in-color-dataviz-categorical-${String(i % 8 + 1).padStart(2, "0")})`;
        if (kind === "pie") {
          let start = angle, sweep = Math.max(0, point.value) / total * Math.PI * 2;
          return angle += sweep, sweep >= Math.PI * 2 - 1e-4 ? createElement("circle", {
            key: i,
            cx: 160,
            cy: 90,
            r: 70,
            fill: color
          }) : createElement("path", {
            key: i,
            d: `M160 90 L${160 + Math.cos(start) * 70} ${90 + Math.sin(start) * 70} A70 70 0 ${sweep > Math.PI ? 1 : 0} 1 ${160 + Math.cos(angle) * 70} ${90 + Math.sin(angle) * 70} Z`,
            fill: color
          });
        }
        let height = Math.max(0, point.value) / max * 120;
        return createElement("rect", {
          key: i,
          x: 20 + i * 280 / Math.max(1, data.length),
          y: 150 - height,
          width: Math.max(1, 240 / Math.max(1, data.length)),
          height,
          fill: color
        });
      })
    ),
    createElement(
      "details",
      { className: "in-chart__data", open: tableOpen },
      createElement("summary", null, labels.table ?? (labels.data === "dados" ? "Ver os números" : labels.data)),
      createElement(
        "table",
        { className: "in-table" },
        createElement("caption", null, `${title} — ${labels.data}`),
        createElement(
          "thead",
          null,
          createElement(
            "tr",
            null,
            createElement("th", { scope: "col" }, labels.series),
            createElement("th", { scope: "col" }, labels.value)
          )
        ),
        createElement(
          "tbody",
          null,
          data.map(
            (p, i) => createElement(
              "tr",
              { key: i },
              createElement("th", { scope: "row" }, p.label),
              createElement("td", null, p.value)
            )
          )
        )
      )
    )
  );
}

// packages/react/src/templates.ts
function PageTemplate({
  title,
  description,
  children,
  actions
}) {
  return createElement(
    useContext(ShellContext) ? "section" : "main",
    { className: "in-container in-stack" },
    createElement(
      "header",
      null,
      createElement("h1", null, title),
      description && createElement("p", null, description),
      actions
    ),
    children
  );
}
function AppShell({
  navigation,
  children,
  title,
  footer
}) {
  return createElement(
    "div",
    { className: "in-app-shell" },
    createElement(
      "a",
      { href: "#main-content", className: "in-skip-link" },
      "Saltar para o conteúdo"
    ),
    createElement(
      "header",
      { className: "in-app-header" },
      createElement("strong", null, title),
      createElement(
        "details",
        { className: "in-mobile-nav" },
        createElement("summary", null, "Menu"),
        createElement(Navigation, { items: navigation })
      )
    ),
    createElement(
      "aside",
      { className: "in-app-sidebar" },
      createElement(Navigation, { items: navigation })
    ),
    createElement(
      "main",
      { id: "main-content", className: "in-stack" },
      createElement(ShellContext.Provider, { value: !0 }, children)
    ),
    createElement("footer", null, footer)
  );
}
function DashboardTemplate({
  title,
  metrics,
  data,
  mechanismLabel,
  chartTitle = "Evolução",
  chartLabels: chartLabels2
}) {
  return createElement(PageTemplate, {
    title,
    children: createElement(
      "div",
      { className: "in-stack" },
      createElement(
        "div",
        { className: "in-kpis" },
        metrics.map(
          (m) => createElement(Kpi, {
            key: m.label,
            label: m.label,
            value: m.value,
            ...m.mechanism && {
              mechanism: { rows: m.mechanism, label: mechanismLabel }
            }
          })
        )
      ),
      createElement(Chart, {
        title: chartTitle,
        data,
        ...chartLabels2 && { labels: chartLabels2 }
      })
    )
  });
}
function MasterDetailTemplate({
  title,
  list,
  detail
}) {
  return createElement(PageTemplate, {
    title,
    children: createElement(
      "div",
      { className: "in-master-detail" },
      createElement("section", { "aria-label": "Registros" }, list),
      createElement("section", { "aria-label": "Detalhes" }, detail)
    )
  });
}
function EmptyState({
  title = "Nenhum resultado",
  description,
  action
}) {
  return createElement(
    "section",
    { className: "in-empty" },
    createElement("h2", null, title),
    createElement("p", null, description),
    action
  );
}
function ErrorTemplate({
  code = "404",
  title = "Página não encontrada",
  description = "Confira o endereço ou volte ao início.",
  homeHref = "/"
}) {
  return createElement(PageTemplate, {
    title: `${code} — ${title}`,
    description,
    children: createElement(
      "a",
      { href: homeHref, className: "in-button in-button--secondary" },
      "Voltar ao início"
    )
  });
}
function SettingsTemplate({
  title = "Configurações",
  children
}) {
  return createElement(PageTemplate, {
    title,
    children: createElement("div", { className: "in-measure in-stack" }, children)
  });
}
function DataTemplate({
  rows
}) {
  return createElement(PageTemplate, {
    title: "Registros",
    children: createElement(DataTable, {
      rows,
      rowKey: "id",
      caption: "Registros",
      columns: [
        { key: "name", label: "Nome" },
        { key: "status", label: "Status" }
      ]
    })
  });
}

// packages/react/src/access.ts
var PASSWORD_LABELS = {
  reveal: "Mostrar",
  hide: "Ocultar",
  /** Nomes para o leitor de tela. Começam com o texto visível. */
  revealName: "Mostrar senha",
  hideName: "Ocultar senha",
  met: "atendido",
  unmet: "falta"
};
function PasswordField({
  requirements,
  labels,
  id: supplied,
  ...props
}) {
  let text = { ...PASSWORD_LABELS, ...labels }, generated = useId(), id = supplied ?? generated, [shown, setShown] = useState(!1);
  return useEffect(() => {
    let form = document.getElementById(id)?.form, conceal = () => setShown(!1);
    return form?.addEventListener("submit", conceal), () => form?.removeEventListener("submit", conceal);
  }, [id]), createElement(
    Fragment,
    null,
    createElement(TextField, {
      ...props,
      id,
      type: shown ? "text" : "password",
      spellCheck: !1,
      autoCapitalize: "none",
      "aria-describedby": [props["aria-describedby"], requirements?.length && `${id}-rules`].filter(Boolean).join(" ") || void 0,
      trailing: createElement(
        Button,
        {
          variant: "ghost",
          "aria-label": shown ? text.hideName : text.revealName,
          "aria-controls": id,
          disabled: props.disabled,
          ...{
            "data-in-reveal": id,
            "data-in-hide": `${text.hide}|${text.hideName}`
          },
          // O clique não tira o foco nem a posição do cursor no campo.
          onMouseDown: (event) => event.preventDefault(),
          onClick: () => setShown(!shown)
        },
        shown ? text.hide : text.reveal
      )
    }),
    requirements?.length ? createElement(
      "ul",
      { id: `${id}-rules`, className: "in-requirements" },
      requirements.map(
        (rule) => createElement(
          "li",
          {
            key: rule.label,
            "data-in-met": rule.met ? "" : void 0,
            ...{
              "data-in-rule": rule.rule,
              "data-in-said": `${text.met}|${text.unmet}`
            }
          },
          rule.label,
          createElement(
            "span",
            { className: "in-sr-only" },
            `: ${rule.met ? text.met : text.unmet}`
          )
        )
      )
    ) : null
  );
}
function CodeField({
  length = 6,
  onChange,
  className,
  ...props
}) {
  return createElement(TextField, {
    autoComplete: "one-time-code",
    inputMode: "numeric",
    pattern: `[0-9]{${length}}`,
    ...props,
    className: ["in-code-field", className].filter(Boolean).join(" "),
    ...{ "data-in-code": length },
    onChange: (event) => {
      let digits = event.target.value.replace(/\D/g, "").slice(0, length);
      digits !== event.target.value && (event.target.value = digits), onChange?.(event);
    }
  });
}
function AccessFrame({
  brand,
  title,
  description,
  aside,
  footer,
  pending,
  step,
  children
}) {
  let id = useId(), heading = useRef(null), shown = useRef(step);
  return useEffect(() => {
    shown.current !== step && heading.current?.focus(), shown.current = step;
  }, [step]), createElement(
    "div",
    {
      className: "in-access",
      "data-in-aside": aside ? "" : void 0,
      "data-in-pending": pending ? "" : void 0
    },
    createElement(
      "main",
      { className: "in-access__entry" },
      createElement("div", { className: "in-access__brand" }, brand),
      createElement(
        "div",
        { className: "in-access__form" },
        createElement(
          "h1",
          {
            ref: heading,
            tabIndex: -1,
            ...description && { "aria-describedby": id }
          },
          title
        ),
        description && createElement("p", { id }, description),
        children
      ),
      createElement("div", null, footer)
    ),
    aside && createElement("aside", { className: "in-access__aside" }, aside)
  );
}
var Action = ({
  pending,
  pendingLabel,
  children
}) => createElement(
  "div",
  { className: "in-access__action" },
  // Sem `disabled`: o botão mantém o foco enquanto o envio acontece.
  createElement(
    Button,
    {
      type: "submit",
      "aria-disabled": pending || void 0,
      "aria-busy": pending || void 0,
      ...{ "data-in-pending-label": pendingLabel }
    },
    pending ? pendingLabel : children
  ),
  createElement(
    "span",
    { role: "status", className: "in-sr-only" },
    pending && pendingLabel
  )
), LinkButton = (props) => createElement("button", { type: "button", className: "in-access__link", ...props }), SEVERITY = {
  credentials: "danger",
  offline: "warning",
  locked: "warning",
  expired: "info",
  unknown: "danger",
  generic: "danger"
}, failureLabels = (what) => ({
  generic: () => ({
    title: what,
    text: "Verifique os dados e tente novamente."
  }),
  credentials: () => ({ title: "E-mail ou senha não conferem." }),
  offline: () => ({
    title: "Não foi possível conectar.",
    text: "Seus dados não foram o problema."
  }),
  locked: ({ time }) => ({
    title: "Muitas tentativas.",
    text: time ? `Você pode tentar de novo às ${time}.` : "Espere alguns minutos e tente de novo."
  }),
  expired: () => ({
    title: "Sua sessão terminou.",
    text: "Entre de novo e volte para a tela em que estava."
  }),
  unknown: ({ code }) => ({
    title: what,
    text: `Tente novamente.${code ? ` Código: ${code}` : ""}`
  })
});
function useSecondsLeft(target) {
  let [now, setNow] = useState(() => Date.now()), left = target ? Math.max(0, Math.ceil((target - now) / 1e3)) : 0;
  return useEffect(() => {
    if (!left) return;
    let timer2 = setTimeout(() => setNow(Date.now()), 1e3);
    return () => clearTimeout(timer2);
  }, [left, now]), useEffect(() => setNow(Date.now()), [target]), left;
}
var clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`, wait = (seconds, during, after) => ({ "data-in-wait": `${seconds}|${during("{t}")}|${after}` });
function useAccess({ error, failure, retryAt, supportCode }, failures, action) {
  let [pending, setPending] = useState(!1), [failed, setFailed] = useState(!1), sent = useRef(!1), form = useRef(null), left = useSecondsLeft(
    failure === "locked" ? retryAt?.getTime() : void 0
  ), kind = pending || failure === "locked" && !!retryAt && !left ? void 0 : failure ?? (failed ? "generic" : void 0);
  async function run(data) {
    if (!pending) {
      sent.current = !0, setPending(!0), setFailed(!1);
      try {
        await action(data);
      } catch {
        setFailed(!0);
      } finally {
        setPending(!1);
      }
    }
  }
  useEffect(() => {
    if (kind === "locked" && sent.current && (form.current?.querySelector("a") ?? form.current?.querySelector("input"))?.focus(), kind !== "credentials" && kind !== "expired") return;
    let input = form.current?.querySelector(
      '[autocomplete="current-password"]'
    );
    input && (input.value = "", sent.current && input.focus());
  }, [kind, pending]);
  let text = error && !pending ? { title: error } : kind && failures[kind]({
    // 24 horas em qualquer idioma; para outro formato, o rótulo recebe a data.
    ...retryAt && {
      retryAt,
      time: [retryAt.getHours(), retryAt.getMinutes()].map((part2) => String(part2).padStart(2, "0")).join(":")
    },
    ...supportCode && { code: supportCode }
  });
  return {
    pending,
    kind,
    run,
    form,
    notice: text && // `alert` em todos os motivos: a pessoa acabou de enviar e espera resposta.
    createElement(
      "div",
      {
        role: "alert",
        className: `in-alert in-alert--${kind ? SEVERITY[kind] : "danger"}`
      },
      createElement("strong", null, text.title),
      text.text && createElement("div", null, text.text)
    )
  };
}
var submitTo = (run) => (event) => {
  event.preventDefault(), run(new FormData(event.currentTarget));
}, value = (data, name) => String(data.get(name) ?? ""), LOGIN_LABELS = {
  email: "E-mail",
  password: "Senha",
  passwordField: {},
  remember: "Manter conectado",
  forgot: "Esqueci a senha",
  pending: "Entrando…",
  retry: "Tentar novamente",
  reset: "Redefinir a senha",
  providers: "ou continue com",
  signupPrompt: "Sem conta?",
  signup: "Criar conta",
  failures: {}
};
function LoginTemplate({
  onSubmit,
  title = "Entrar",
  defaultEmail,
  forgotHref,
  signupHref,
  remember,
  providers: providers2,
  labels,
  footer,
  ...rest
}) {
  let text = { ...LOGIN_LABELS, ...labels }, { pending, kind, run, form, notice } = useAccess(
    rest,
    { ...failureLabels("Não foi possível entrar."), ...text.failures },
    (data) => onSubmit({
      email: value(data, "email"),
      password: value(data, "password"),
      remember: data.has("remember")
    })
  ), locked = kind === "locked", enter = text.submit ?? title;
  return createElement(
    AccessFrame,
    {
      ...rest,
      title,
      pending,
      footer: footer ?? (signupHref && createElement(
        "span",
        null,
        text.signupPrompt,
        " ",
        createElement("a", { href: signupHref }, text.signup)
      ))
    },
    notice,
    createElement(
      "form",
      { ...rest.form, ref: form, onSubmit: submitTo(run) },
      rest.fields,
      createElement(TextField, {
        name: "email",
        label: text.email,
        type: "email",
        autoComplete: "username",
        autoCapitalize: "none",
        defaultValue: defaultEmail,
        readOnly: pending,
        required: !0
      }),
      !locked && createElement(PasswordField, {
        name: "password",
        label: text.password,
        autoComplete: "current-password",
        labels: text.passwordField,
        readOnly: pending,
        required: !0
      }),
      !locked && (remember || forgotHref) ? createElement(
        "div",
        { className: "in-row" },
        remember && createElement(Checkbox, { name: "remember", label: text.remember }),
        forgotHref && createElement("a", { href: forgotHref }, text.forgot)
      ) : null,
      locked && forgotHref ? createElement(
        "div",
        { className: "in-access__action" },
        createElement(
          "a",
          { className: "in-button in-button--primary", href: forgotHref },
          text.reset
        )
      ) : null,
      locked ? createElement(
        Button,
        {
          type: "submit",
          variant: "secondary",
          disabled: !0,
          ...{ "data-in-unlock": rest.retryAt?.getTime() }
        },
        enter
      ) : createElement(
        Action,
        { pending, pendingLabel: text.pending },
        kind === "offline" || kind === "unknown" ? text.retry : enter
      )
    ),
    providers2?.length && !locked ? createElement(
      "div",
      { className: "in-row" },
      createElement("p", { className: "in-access__or" }, text.providers),
      providers2.map(
        (provider) => createElement(
          Button,
          {
            key: provider.id,
            variant: "secondary",
            onClick: provider.onSelect,
            ...{
              "data-in-action": "provider",
              "data-in-detail": provider.id
            }
          },
          provider.icon,
          provider.label
        )
      )
    ) : null
  );
}
var RULE_LABELS = {
  length: (n) => `Pelo menos ${n} caracteres`,
  leak: "Não aparece em vazamentos conhecidos",
  unmet: "A senha ainda não atende aos requisitos."
};
function useNewPassword({ minLength = 12, checkLeak }, text) {
  let [password, setPassword] = useState(""), [leaked, setLeaked] = useState(), [refused, setRefused] = useState(!1), check = useRef(checkLeak);
  check.current = checkLeak, useEffect(() => {
    if (setLeaked(void 0), !check.current || password.length < minLength) return;
    let current = !0, timer2 = setTimeout(() => {
      check.current(password).then(
        (found) => current && setLeaked(found),
        // Serviço fora do ar não impede a pessoa de criar a senha.
        () => current && setLeaked("failed")
      );
    }, 400);
    return () => {
      current = !1, clearTimeout(timer2);
    };
  }, [password, minLength]);
  let requirements = [
    ...checkLeak && leaked !== "failed" ? [{ label: text.leak, met: leaked === !1, rule: "leak" }] : [],
    {
      label: text.length(minLength),
      met: password.length >= minLength,
      rule: minLength
    }
  ], accepted = password.length >= minLength && leaked !== !0;
  return {
    /** Só envia a senha aceita; se não, diz por que parou. */
    submit: (run) => (event) => {
      event.preventDefault(), accepted ? run(new FormData(event.currentTarget)) : setRefused(!0);
    },
    field: {
      name: "password",
      autoComplete: "new-password",
      required: !0,
      requirements,
      ...{ "data-in-unmet": text.unmet },
      ...refused && !accepted && { error: text.unmet },
      onChange: (event) => setPassword(event.target.value)
    }
  };
}
var SIGNUP_LABELS = {
  ...RULE_LABELS,
  email: "E-mail",
  password: "Crie uma senha",
  submit: "Criar conta",
  pending: "Criando…",
  loginPrompt: "Já tem conta?",
  login: "Entrar"
};
function SignupTemplate({
  onSubmit,
  title = "Criar conta",
  loginHref,
  minLength,
  checkLeak,
  labels,
  footer,
  ...rest
}) {
  let text = { ...SIGNUP_LABELS, ...labels }, rules = useNewPassword(
    { ...minLength && { minLength }, ...checkLeak && { checkLeak } },
    text
  ), { pending, run, form, notice } = useAccess(
    rest,
    {
      ...failureLabels("Não foi possível criar a conta."),
      ...labels?.failures
    },
    (data) => onSubmit({
      email: value(data, "email"),
      password: value(data, "password")
    })
  );
  return createElement(
    AccessFrame,
    {
      ...rest,
      title,
      pending,
      footer: footer ?? (loginHref && createElement(
        "span",
        null,
        text.loginPrompt,
        " ",
        createElement("a", { href: loginHref }, text.login)
      ))
    },
    notice,
    createElement(
      "form",
      { ...rest.form, ref: form, onSubmit: rules.submit(run) },
      rest.fields,
      createElement(TextField, {
        name: "email",
        label: text.email,
        type: "email",
        autoComplete: "username",
        autoCapitalize: "none",
        readOnly: pending,
        required: !0
      }),
      createElement(PasswordField, {
        ...rules.field,
        label: text.password,
        readOnly: pending,
        ...labels?.passwordField && { labels: labels.passwordField }
      }),
      createElement(Action, { pending, pendingLabel: text.pending }, text.submit)
    )
  );
}
var NEW_PASSWORD_LABELS = {
  ...RULE_LABELS,
  password: "Nova senha",
  submit: "Salvar senha",
  pending: "Salvando…",
  doneTitle: "Senha alterada",
  doneText: "Entre com a nova senha para continuar.",
  login: "Entrar"
};
function NewPasswordTemplate({
  onSubmit,
  title = "Criar nova senha",
  email,
  loginHref,
  done: finished = !1,
  minLength,
  checkLeak,
  labels,
  ...rest
}) {
  let text = { ...NEW_PASSWORD_LABELS, ...labels }, [done, setDone] = useState(finished), rules = useNewPassword(
    { ...minLength && { minLength }, ...checkLeak && { checkLeak } },
    text
  ), { pending, run, form, notice } = useAccess(
    rest,
    {
      ...failureLabels("Não foi possível salvar a senha."),
      expired: () => ({
        title: "Este link venceu.",
        text: "Peça outro para continuar."
      }),
      ...labels?.failures
    },
    async (data) => {
      await onSubmit({ password: value(data, "password") }), setDone(!0);
    }
  );
  return done ? createElement(
    AccessFrame,
    {
      ...rest,
      title: text.doneTitle,
      description: text.doneText,
      step: done
    },
    loginHref && createElement(
      "div",
      { className: "in-access__action" },
      createElement(
        "a",
        { className: "in-button in-button--primary", href: loginHref },
        text.login
      )
    )
  ) : createElement(
    AccessFrame,
    { ...rest, title, pending, step: done },
    notice,
    createElement(
      "form",
      { ...rest.form, ref: form, onSubmit: rules.submit(run) },
      rest.fields,
      email && createElement("input", {
        type: "text",
        autoComplete: "username",
        value: email,
        readOnly: !0,
        hidden: !0
      }),
      createElement(PasswordField, {
        ...rules.field,
        label: text.password,
        readOnly: pending,
        ...labels?.passwordField && { labels: labels.passwordField }
      }),
      createElement(Action, { pending, pendingLabel: text.pending }, text.submit)
    )
  );
}
var FORGOT_LABELS = {
  email: "E-mail",
  submit: "Enviar link",
  pending: "Enviando…",
  back: "Voltar para entrar",
  sentTitle: "Confira seu e-mail",
  /** Não diz se a conta existe. */
  sentText: (email) => `Se houver uma conta com ${email}, o link chega em alguns minutos.`,
  resend: "Enviar de novo",
  resendIn: (time) => `Enviar de novo em ${time}`,
  other: "Usar outro e-mail"
};
function ForgotPasswordTemplate({
  onSubmit,
  title = "Esqueci a senha",
  description = "Enviaremos um link para criar outra.",
  loginHref,
  sentTo,
  resendAfter = 60,
  labels,
  ...rest
}) {
  let text = { ...FORGOT_LABELS, ...labels }, [email, setEmail] = useState(sentTo ?? ""), [sent, setSent] = useState(!!sentTo), [until, setUntil] = useState(
    () => sentTo ? Date.now() + resendAfter * 1e3 : void 0
  ), left = useSecondsLeft(until), { pending, run, form, notice } = useAccess(
    rest,
    {
      ...failureLabels("Não foi possível enviar o link."),
      ...labels?.failures
    },
    async (data) => {
      let to = value(data, "email");
      await onSubmit({ email: to }), setEmail(to), setSent(!0), setUntil(Date.now() + resendAfter * 1e3);
    }
  );
  return createElement(
    AccessFrame,
    {
      ...rest,
      pending,
      title: sent ? text.sentTitle : title,
      step: sent,
      description: sent ? text.sentText(email) : description
    },
    notice,
    createElement(
      "form",
      { ...rest.form, ref: form, onSubmit: submitTo(run) },
      rest.fields,
      sent ? createElement("input", { type: "hidden", name: "email", value: email }) : createElement(TextField, {
        key: "email",
        name: "email",
        label: text.email,
        type: "email",
        autoComplete: "username",
        autoCapitalize: "none",
        defaultValue: email,
        readOnly: pending,
        required: !0
      }),
      sent && left ? createElement(
        Button,
        {
          type: "submit",
          variant: "secondary",
          disabled: !0,
          ...wait(left, text.resendIn, text.resend)
        },
        text.resendIn(clock(left))
      ) : createElement(
        Action,
        { pending, pendingLabel: text.pending },
        sent ? text.resend : text.submit
      )
    ),
    sent ? createElement(
      LinkButton,
      {
        onClick: () => setSent(!1),
        ...{ "data-in-action": "other" }
      },
      text.other
    ) : loginHref && createElement("a", { href: loginHref }, text.back)
  );
}
var CODE_LABELS = {
  code: "Código",
  submit: "Confirmar",
  pending: "Confirmando…",
  resend: "Enviar outro código",
  resendIn: (time) => `Enviar outro código em ${time}`
};
function VerifyCodeTemplate({
  onSubmit,
  title = "Digite o código",
  length = 6,
  onResend,
  resendAfter = 60,
  labels,
  ...rest
}) {
  let text = { ...CODE_LABELS, ...labels }, [until, setUntil] = useState(), left = useSecondsLeft(until), again = useRef(!1), { pending, run, form, notice } = useAccess(
    rest,
    {
      ...failureLabels("Não foi possível confirmar."),
      credentials: () => ({ title: "O código não confere." }),
      expired: () => ({
        title: "Este código venceu.",
        text: "Peça outro para continuar."
      }),
      ...labels?.failures
    },
    async (data) => {
      if (!again.current) return onSubmit({ code: value(data, "code") });
      again.current = !1, await onResend(), setUntil(Date.now() + resendAfter * 1e3);
    }
  );
  return createElement(
    AccessFrame,
    { ...rest, title, pending },
    notice,
    createElement(
      "form",
      { ...rest.form, ref: form, onSubmit: submitTo(run) },
      rest.fields,
      createElement(CodeField, {
        name: "code",
        label: text.code,
        length,
        readOnly: pending,
        required: !0
      }),
      createElement(Action, { pending, pendingLabel: text.pending }, text.submit)
    ),
    onResend && createElement(
      LinkButton,
      {
        disabled: pending || left > 0,
        ...{ "data-in-action": "resend" },
        ...wait(resendAfter, text.resendIn, text.resend),
        onClick: () => {
          again.current = !0, run(new FormData());
        }
      },
      left ? text.resendIn(clock(left)) : text.resend
    )
  );
}

// packages/react/src/system.ts
var SHELL_LABELS = {
  open: "Abrir menu",
  close: "Fechar menu",
  skip: "Pular para o conteúdo",
  navigation: "Principal"
}, line = (d) => createElement(
  "svg",
  {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": !0
  },
  createElement("path", { d })
), icon = (node) => node ? createElement("span", { className: "in-nav-item__icon", "aria-hidden": !0 }, node) : null;
function SystemShell({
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
  rail = !1,
  children,
  labels
}) {
  let text = { ...SHELL_LABELS, ...labels }, id = useId(), [open, setOpen] = useState(!1), wasOpen = useRef(!1), sidebar = useRef(null), work = useRef(null), toggle = useRef(null), narrow = rail && groups.every((group) => group.items.every((item) => item.icon)) && (!primaryAction || !!primaryAction.icon);
  useEffect(() => {
    if (work.current && (work.current.inert = open), open ? sidebar.current?.querySelector("button, a")?.focus() : wasOpen.current && toggle.current?.focus(), wasOpen.current = open, !open) return;
    let close = () => setOpen(!1), key = (event) => {
      event.key === "Escape" && !event.defaultPrevented && close();
    }, wide = matchMedia("(min-width: 768px)");
    return document.addEventListener("keydown", key), wide.addEventListener("change", close), () => {
      document.removeEventListener("keydown", key), wide.removeEventListener("change", close);
    };
  }, [open]);
  let mark = brandMark ?? (narrow ? brand.trim().charAt(0) : null);
  return createElement(
    "div",
    {
      className: "in-system",
      "data-in-menu": open ? "open" : void 0,
      "data-in-rail": narrow ? "" : void 0,
      // O fundo escurecido é da própria casca: tocar nele fecha o menu.
      onClick: (event) => {
        open && event.target === event.currentTarget && setOpen(!1);
      }
    },
    createElement(
      "a",
      { href: `#${id}-main`, className: "in-skip-link" },
      text.skip
    ),
    createElement(
      "aside",
      {
        ref: sidebar,
        id: `${id}-sidebar`,
        className: "in-system__sidebar",
        onClick: (event) => {
          event.target.closest("a[href]") && setOpen(!1);
        }
      },
      createElement(
        Button,
        {
          variant: "ghost",
          className: "in-system__close",
          "aria-label": text.close,
          ...{ "data-in-menu-close": "" },
          onClick: () => setOpen(!1)
        },
        line("M6 6l12 12M18 6L6 18")
      ),
      createElement(
        "a",
        { href: brandHref, className: "in-system__brand" },
        mark && createElement(
          "span",
          { className: "in-system__mark", "aria-hidden": !0 },
          mark
        ),
        createElement("span", { className: "in-system__text" }, brand)
      ),
      context && createElement(
        "div",
        { className: "in-system__context" },
        createElement("span", { className: "in-muted" }, context.label),
        createElement("strong", null, context.title),
        context.detail && createElement("span", { className: "in-muted" }, context.detail)
      ),
      primaryAction && createElement(
        primaryAction.href ? "a" : "button",
        {
          ...primaryAction.href ? { href: primaryAction.href } : { type: "button" },
          onClick: primaryAction.onClick,
          ...!primaryAction.href && { "data-in-action": "primary" },
          className: "in-button in-button--primary in-system__action",
          title: narrow ? primaryAction.label : void 0
        },
        icon(primaryAction.icon),
        createElement("span", { className: "in-system__text" }, primaryAction.label)
      ),
      createElement(
        "nav",
        { "aria-label": text.navigation, className: "in-system__nav" },
        groups.map(
          (group, index) => createElement(
            "div",
            {
              key: group.label ?? index,
              className: "in-nav-group",
              ...group.label && {
                role: "group",
                "aria-labelledby": `${id}-group-${index}`
              }
            },
            group.label && createElement(
              "span",
              { id: `${id}-group-${index}`, className: "in-nav-group__label" },
              createElement("span", { className: "in-system__text" }, group.label)
            ),
            group.items.map(
              (item) => createElement(
                "a",
                {
                  key: item.href,
                  href: item.href,
                  className: "in-nav-item",
                  "aria-current": item.current ? "page" : void 0,
                  title: narrow ? item.label : void 0
                },
                icon(item.icon),
                createElement("span", { className: "in-system__text" }, item.label),
                item.count !== void 0 && createElement("span", { className: "in-nav-item__count" }, item.count)
              )
            )
          )
        )
      ),
      (notice || account) && createElement(
        "div",
        { className: "in-system__foot" },
        notice && createElement("div", { className: "in-system__notice" }, notice),
        account && createElement(
          "div",
          { className: "in-system__account" },
          createElement(Avatar, {
            name: account.name,
            ...account.avatarSrc && { src: account.avatarSrc }
          }),
          // O avatar já diz o nome.
          createElement(
            "div",
            { className: "in-system__who" },
            createElement("span", { "aria-hidden": !0 }, account.name),
            account.detail && createElement("span", { className: "in-muted" }, account.detail)
          ),
          account.action
        )
      )
    ),
    createElement(
      "div",
      { ref: work, className: "in-system__work" },
      createElement(
        "header",
        { className: "in-system__topbar" },
        createElement(
          "button",
          {
            ref: toggle,
            type: "button",
            className: "in-button in-button--ghost in-system__menu",
            "aria-label": text.open,
            "aria-expanded": open,
            "aria-controls": `${id}-sidebar`,
            onClick: () => setOpen(!0),
            ...{ "data-in-menu-toggle": "" }
          },
          line("M4 7h16M4 12h16M4 17h16")
        ),
        brandMark && createElement(
          "a",
          {
            href: brandHref,
            className: "in-system__mark in-system__mark--top",
            "aria-label": brand
          },
          brandMark
        ),
        createElement(
          "div",
          { className: "in-system__where" },
          pageContext.area && createElement("span", { className: "in-muted" }, pageContext.area),
          createElement("strong", null, pageContext.title)
        ),
        actions && createElement("div", { className: "in-system__actions" }, actions)
      ),
      createElement(
        "main",
        { id: `${id}-main`, tabIndex: -1, className: "in-system__page" },
        createElement(ShellContext.Provider, { value: !0 }, children)
      )
    )
  );
}
function SectionNav({
  items,
  current,
  level: level2 = 1,
  label,
  onChange,
  controls,
  moreLabel = "Mais"
}) {
  let uid = useId(), root = useRef(null), ghost = useRef(null), more = useRef(null), focusNext = useRef(void 0), [open, setOpen] = useState(!1), [fit, setFit] = useState(), tabs = items.every((item) => !item.href), names = items.map((item) => `${item.id}
${item.label}`).join(`
`);
  useMeasure(() => {
    let row2 = ghost.current;
    if (!row2) return;
    let update = () => {
      let gap = parseFloat(getComputedStyle(row2).columnGap) || 0, widths = Array.from(
        row2.children,
        (child) => child.getBoundingClientRect().width + gap
      ), moreWidth = widths.pop() ?? 0;
      if (widths.reduce((sum, width) => sum + width, -gap) <= row2.clientWidth) return setFit(void 0);
      let at = items.findIndex((item) => item.id === current), room = row2.clientWidth - moreWidth - (widths[at] ?? 0), next = [], full = !1;
      items.forEach((item, index) => {
        if (index === at) return void next.push(item.id);
        full ||= widths[index] > room, !full && (room -= widths[index], next.push(item.id));
      }), setFit((old) => old?.join(`
`) === next.join(`
`) ? old : next);
    };
    update();
    let observer = new ResizeObserver(update);
    observer.observe(row2);
    for (let child of Array.from(row2.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [names, current, moreLabel, level2]);
  let rest = fit ? items.filter((item) => !fit.includes(item.id)) : [];
  useEffect(() => {
    rest.length || setOpen(!1);
  }, [rest.length]), useEffect(() => {
    if (!open) return;
    let close = (event) => {
      root.current?.contains(event.target) || setOpen(!1);
    };
    return document.addEventListener("pointerdown", close), () => document.removeEventListener("pointerdown", close);
  }, [open]), useEffect(() => {
    let item = root.current?.querySelector(
      ":scope > :first-child :is([aria-current], [aria-selected=true])"
    ), list = item?.parentElement?.closest(
      ".in-section-nav__list"
    );
    if (!item || !list) return;
    focusNext.current === current && (focusNext.current = void 0, item.focus());
    let [a, b] = [item.getBoundingClientRect(), list.getBoundingClientRect()];
    a.left < b.left ? list.scrollLeft -= b.left - a.left : a.right > b.right && (list.scrollLeft += a.right - b.right);
  }, [current, fit]);
  let shown = fit ? items.filter((item) => fit.includes(item.id)) : items, link = (item) => createElement(
    "a",
    {
      href: item.disabled ? void 0 : item.href,
      role: item.disabled ? "link" : void 0,
      "aria-disabled": item.disabled || void 0,
      "aria-current": item.id === current ? "page" : void 0,
      className: "in-section-nav__item"
    },
    item.label
  ), enabled = shown.filter((item) => !item.disabled).map((item) => item.id);
  return createElement(
    "div",
    {
      ref: root,
      className: `in-section-nav in-section-nav--${level2}`,
      // No HTML pronto, o inteiro.js mede e cria o “Mais”.
      ...{ "data-in-sections": level2 === 1 ? moreLabel : "" },
      onKeyDown: (event) => {
        event.key !== "Escape" || !open || (event.preventDefault(), setOpen(!1), more.current?.focus());
      },
      onBlur: (event) => {
        event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && setOpen(!1);
      }
    },
    createElement(
      tabs ? "div" : "nav",
      { "aria-label": tabs ? void 0 : label, className: "in-section-nav__bar" },
      tabs ? createElement(
        "div",
        {
          role: "tablist",
          "aria-label": label,
          ...{ "data-in-tabs": "" },
          className: "in-section-nav__list"
        },
        shown.map(
          (item) => createElement(
            "button",
            {
              key: item.id,
              type: "button",
              role: "tab",
              id: `${uid}-${item.id}`,
              "aria-selected": item.id === current,
              "aria-controls": controls,
              ...{ "data-in-detail": item.id },
              disabled: item.disabled,
              tabIndex: item.id === current ? 0 : -1,
              className: "in-section-nav__item",
              onClick: () => onChange?.(item.id),
              onKeyDown: (event) => {
                let next = nextTab(event, enabled, item.id);
                !next || next === item.id || (focusNext.current = next, onChange?.(next));
              }
            },
            item.label
          )
        )
      ) : createElement(
        "ul",
        { className: "in-section-nav__list" },
        shown.map((item) => createElement("li", { key: item.id }, link(item)))
      ),
      rest.length > 0 && createElement(
        "div",
        { className: "in-section-nav__more" },
        createElement(
          "button",
          {
            ref: more,
            type: "button",
            className: "in-section-nav__item",
            "aria-expanded": open,
            "aria-controls": `${uid}-more`,
            onClick: () => setOpen(!open)
          },
          moreLabel,
          line("M6 9l6 6 6-6")
        ),
        createElement(
          "ul",
          {
            id: `${uid}-more`,
            hidden: !open,
            className: "in-section-nav__menu",
            onClick: () => setOpen(!1)
          },
          rest.map(
            (item) => createElement(
              "li",
              { key: item.id },
              tabs ? createElement(
                "button",
                {
                  type: "button",
                  disabled: item.disabled,
                  className: "in-section-nav__item",
                  onClick: () => {
                    focusNext.current = item.id, onChange?.(item.id);
                  }
                },
                item.label
              ) : link(item)
            )
          )
        )
      )
    ),
    // Fileira invisível com todos os nomes, só para medir. O texto vem do CSS.
    level2 === 1 && !!0 && createElement(
      "div",
      { ref: ghost, "aria-hidden": !0, className: "in-section-nav__ghost" },
      [...items.map((item) => item.label), moreLabel].map(
        (name, index) => createElement("span", {
          key: index,
          "data-label": name,
          className: "in-section-nav__item"
        })
      )
    )
  );
}
var THEME_LABELS = {
  auto: "Igual ao aparelho",
  light: "Claro",
  dark: "Escuro",
  "contrast-light": "Claro com mais contraste",
  "contrast-dark": "Escuro com mais contraste"
};
function ThemeChoice({
  label = "Tema",
  contrast = !1,
  labels,
  ...props
}) {
  useEffect(() => {
    window.InteiroTheme?.sync();
  }, []);
  let text = { ...THEME_LABELS, ...labels };
  return createElement(Select, {
    defaultValue: "auto",
    ...props,
    ...{ "data-in-theme-choice": "" },
    label,
    options: Object.keys(THEME_LABELS).filter((value2) => contrast || !value2.startsWith("contrast")).map((value2) => ({ value: value2, label: text[value2] }))
  });
}
var CALENDAR_LABELS = {
  previous: "Mês anterior",
  next: "Próximo mês",
  today: "Hoje",
  more: (count2) => `mais ${count2}`,
  less: "mostrar menos",
  empty: "Nada neste mês",
  list: "Ver em lista",
  grid: "Ver em grade",
  loading: "Carregando o mês",
  failed: "Não foi possível carregar o mês."
}, utc = (date) => /* @__PURE__ */ new Date(`${date}T00:00:00Z`), iso = (date) => date.toISOString().slice(0, 10), shift = (date, days) => new Date(date.getTime() + days * 864e5), localToday = () => {
  let now = /* @__PURE__ */ new Date();
  return iso(
    new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  );
};
function MonthCalendar({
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
  labels
}) {
  let text = { ...CALENDAR_LABELS, ...labels }, id = useId(), [list, setList] = useState(!1), [opened, setOpened] = useState(), [device, setDevice] = useState();
  useEffect(() => setDevice(localToday()), []);
  let today = fixed ?? device, format = (options) => {
    let formatter = new Intl.DateTimeFormat(locale, {
      ...options,
      timeZone: "UTC"
    });
    return (date) => formatter.format(date);
  }, first = utc(`${month}-01`), near = (by) => iso(
    new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + by, 1))
  ).slice(0, 7), move = (by) => onMonthChange(near(by)), go = (to) => ({ "data-in-action": "month", "data-in-detail": to }), start = shift(first, -((first.getUTCDay() - weekStartsOn + 7) % 7)), weeks = [];
  for (let day = start; iso(day).slice(0, 7) <= month; day = shift(day, 7))
    weeks.push(Array.from({ length: 7 }, (_, index) => shift(day, index)));
  let byDay = /* @__PURE__ */ new Map();
  for (let item of [...items].sort(
    (a, b) => (a.time ?? "").localeCompare(b.time ?? "")
  ))
    byDay.set(item.date, [...byDay.get(item.date) ?? [], item]);
  let days = [...byDay.keys()].filter((day) => day.startsWith(month)).sort(), title = format({ month: "long", year: "numeric" })(first), long = format({ day: "numeric", month: "long" }), heading = format({ weekday: "long", day: "numeric", month: "long" }), short2 = format({ weekday: "short" }), full = format({ weekday: "long" }), entry = (item, extra) => {
    let content = [
      createElement(
        "span",
        { key: "date", className: "in-sr-only" },
        `${long(utc(item.date))}, `
      ),
      item.time && createElement("span", { key: "time", className: "in-calendar__time" }, item.time),
      " ",
      createElement("span", { key: "label", className: "in-calendar__label" }, item.label),
      item.status && [
        " ",
        createElement(
          "span",
          { key: "status", className: "in-calendar__status" },
          item.status
        )
      ]
    ], className = "in-calendar__item";
    return createElement(
      "li",
      { key: item.id, ...extra && { hidden: !0, "data-in-extra": "" } },
      item.href ? createElement("a", { href: item.href, className }, content) : onOpen ? createElement(
        "button",
        {
          type: "button",
          className,
          onClick: () => onOpen(item),
          ...{
            "data-in-action": "open",
            "data-in-detail": item.id
          }
        },
        content
      ) : createElement("div", { className }, content)
    );
  }, cell = (date) => {
    let day = iso(date), all2 = byDay.get(day) ?? [], expanded = opened === day, visible = all2;
    return createElement(
      "td",
      {
        key: day,
        "data-in-outside": day.startsWith(month) ? void 0 : "",
        "aria-current": day === today ? "date" : void 0
      },
      createElement(
        "time",
        { dateTime: day, className: "in-calendar__day" },
        date.getUTCDate()
      ),
      visible.length > 0 && createElement(
        "ul",
        null,
        visible.map((item, index) => entry(item, index >= maxPerDay))
      ),
      all2.length > maxPerDay && createElement(
        "button",
        {
          type: "button",
          className: "in-calendar__more",
          "aria-expanded": expanded,
          onClick: () => setOpened(expanded ? void 0 : day),
          ...{ "data-in-more": text.less }
        },
        createElement("span", null, expanded ? text.less : text.more(all2.length - maxPerDay)),
        createElement("span", { className: "in-sr-only" }, `, ${long(date)}`)
      )
    );
  }, step = (name, by, d) => createElement(
    Button,
    {
      variant: "ghost",
      className: "in-calendar__step",
      "aria-label": name,
      onClick: () => move(by),
      ...go(near(by))
    },
    line(d)
  );
  return createElement(
    "section",
    {
      className: "in-calendar",
      "aria-labelledby": `${id}-title`,
      "aria-busy": status === "loading" || void 0,
      "data-in-view": list ? "list" : void 0,
      // Sem `today`, o inteiro.js marca o dia do aparelho.
      ...!fixed && { "data-in-today": text.today }
    },
    createElement(
      "div",
      { className: "in-calendar__head" },
      createElement("h2", { id: `${id}-title`, "aria-live": "polite" }, title),
      createElement(
        "div",
        { className: "in-row" },
        createElement(
          Button,
          {
            variant: "ghost",
            className: "in-calendar__view",
            onClick: () => setList(!list),
            ...{ "data-in-view-toggle": text.grid }
          },
          list ? text.grid : text.list
        ),
        step(text.previous, -1, "M15 6l-6 6 6 6"),
        createElement(
          Button,
          {
            variant: "secondary",
            onClick: () => onMonthChange((fixed ?? localToday()).slice(0, 7)),
            ...go(fixed?.slice(0, 7) ?? "today")
          },
          text.today
        ),
        step(text.next, 1, "M9 6l6 6-6 6")
      )
    ),
    status === "failed" ? createElement(Failure, {
      title: text.failed,
      attempts: 1,
      onRetry: onRetry ?? (() => onMonthChange(month))
    }) : status === "loading" ? createElement(Skeleton, { label: text.loading }) : [
      days.length === 0 && createElement(
        "p",
        { key: "empty", role: "status", className: "in-muted" },
        text.empty
      ),
      createElement(
        "table",
        {
          key: "grid",
          className: "in-calendar__grid",
          "aria-labelledby": `${id}-title`
        },
        createElement(
          "thead",
          null,
          createElement(
            "tr",
            null,
            weeks[0].map(
              (date) => createElement(
                "th",
                { key: iso(date), scope: "col", abbr: full(date) },
                createElement("span", { "aria-hidden": !0 }, short2(date)),
                createElement("span", { className: "in-sr-only" }, full(date))
              )
            )
          )
        ),
        createElement(
          "tbody",
          null,
          weeks.map(
            (week) => createElement("tr", { key: iso(week[0]) }, week.map(cell))
          )
        )
      ),
      createElement(
        "ol",
        { key: "list", className: "in-calendar__list" },
        days.map(
          (day) => createElement(
            "li",
            {
              key: day,
              "aria-current": day === today ? "date" : void 0,
              ...{ "data-in-day": day }
            },
            createElement(
              "h3",
              null,
              heading(utc(day)),
              day === today && createElement("span", { className: "in-badge" }, text.today)
            ),
            createElement("ul", null, byDay.get(day).map((item) => entry(item)))
          )
        )
      )
    ]
  );
}

// packages/react/src/charts/index.ts
var charts_exports = {};
__export(charts_exports, {
  ChanceBars: () => ChanceBars,
  DotChart: () => DotChart,
  EventTimeline: () => EventTimeline,
  IntervalChart: () => IntervalChart,
  LineChart: () => LineChart,
  MatrixChart: () => MatrixChart,
  SampleProgress: () => SampleProgress,
  ScatterChart: () => ScatterChart,
  SmallMultiples: () => SmallMultiples,
  Sparkline: () => Sparkline,
  StageChart: () => StageChart,
  StripChart: () => StripChart
});

// packages/react/src/charts/behavior.ts
var KEY = /* @__PURE__ */ Symbol.for("inteiro.charts"), NEAR = { mouse: 16, touch: 32 }, all = (root, selector) => Array.from(root.querySelectorAll(selector)), itemsOf = (figure) => all(figure, ".in-chart__item"), keysOf = (figure) => all(figure, ".in-chart__key[data-in-group]"), centre = (item) => {
  let box = item.querySelector(".in-chart__hit").getBoundingClientRect();
  return {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
    r: box.height / 2
  };
}, nearest = (figure, event, reach) => {
  let best = null, distance = reach;
  for (let item of itemsOf(figure)) {
    let c = centre(item), d = Math.hypot(c.x - event.clientX, c.y - event.clientY);
    d <= distance && ([best, distance] = [item, d]);
  }
  return best;
};
function hide(figure) {
  let state = figure[KEY];
  state.active?.removeAttribute("data-in-active"), state.active = null, state.tip && (state.tip.hidden = !0);
}
function show(figure, item) {
  let state = figure[KEY];
  if (state.active === item && state.tip && !state.tip.hidden) return;
  hide(figure), state.active = item, item.setAttribute("data-in-active", "");
  let tip = state.tip;
  tip?.isConnected || (tip = document.createElement("div"), tip.className = "in-tooltip in-chart__tip", tip.setAttribute("aria-hidden", "true"), figure.append(tip), state.tip = tip);
  let full = item.getAttribute("aria-label") ?? "", name = item.getAttribute("data-in-name") ?? "", strong = document.createElement("strong");
  strong.textContent = name || full;
  let rest = document.createElement("span");
  rest.textContent = name && full.startsWith(name) ? full.slice(name.length).replace(/^,\s*/, "") : "", tip.replaceChildren(strong, rest), tip.hidden = !1;
  let box = figure.getBoundingClientRect(), c = centre(item), left = c.x - box.left - tip.offsetWidth / 2, above = c.y - box.top - tip.offsetHeight - 10;
  tip.style.left = `${Math.max(0, Math.min(left, box.width - tip.offsetWidth))}px`, tip.style.top = `${c.y - tip.offsetHeight - 10 < 0 ? c.y - box.top + 10 : above}px`;
}
function rove(figure, target) {
  let items = itemsOf(figure);
  if (!items.length) return;
  let current = target ?? items.find((i) => i.getAttribute("tabindex") === "0") ?? items[0];
  for (let item of items)
    item.setAttribute("tabindex", item === current ? "0" : "-1");
  figure.querySelectorAll(".in-chart__scroll:has(.in-chart__item)[tabindex]").forEach((box) => box.removeAttribute("tabindex"));
}
function paint(figure) {
  let { picked } = figure[KEY], keys = keysOf(figure);
  for (let key of keys) {
    let group = key.dataset.inGroup;
    key.setAttribute("role", "button"), key.setAttribute("tabindex", "0"), key.setAttribute(
      "aria-pressed",
      String(
        picked === void 0 ? key.hasAttribute("data-in-emphasis") : picked === group
      )
    );
  }
  for (let node of all(figure, "[data-in-group]"))
    picked === void 0 ? node.removeAttribute("data-in-picked") : node.setAttribute(
      "data-in-picked",
      node.getAttribute("data-in-group") === picked ? "on" : "off"
    );
}
function pick(figure, key) {
  let state = figure[KEY], pressed = key.getAttribute("aria-pressed") === "true";
  state.picked = pressed ? null : key.dataset.inGroup, paint(figure);
}
var SPOKEN = /* @__PURE__ */ Symbol.for("inteiro.charts.spoken"), spoken = globalThis[SPOKEN] ??= /* @__PURE__ */ new Map(), queue = /* @__PURE__ */ new Map(), timer;
function region() {
  let live = document.querySelector("[data-in-chart-live]");
  return live || (live = document.createElement("div"), live.className = "in-sr-only", live.setAttribute("aria-live", "polite"), live.setAttribute("data-in-chart-live", ""), document.body.append(live)), live;
}
function announce(figure) {
  if (!figure.id || figure.hasAttribute("aria-busy")) return;
  let read = (selector) => figure.querySelector(selector)?.textContent?.trim(), text = [
    read(".in-chart__title"),
    read(".in-chart__summary") || read(".in-chart__description") || figure.querySelector(".in-chart__canvas")?.getAttribute("aria-label") || read(".in-chart__empty")
  ].filter(Boolean).join(": "), before = spoken.get(figure.id);
  spoken.set(figure.id, text), region(), !(before === void 0 || before === text) && (queue.set(figure.id, text), clearTimeout(timer), timer = setTimeout(() => {
    region().textContent = [...queue.values()].join(" "), queue.clear();
  }, 150));
}
function listen(figure) {
  let state = figure[KEY], onTip = (event) => !!state.tip?.contains(event.target);
  figure.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || onTip(event)) return;
    let item = nearest(figure, event, NEAR.mouse);
    if (item) show(figure, item);
    else if (!figure.contains(
      document.activeElement?.closest(".in-chart__item") ?? null
    )) {
      let box = state.tip && !state.tip.hidden && state.tip.getBoundingClientRect();
      (!box || event.clientX < box.left - 14 || event.clientX > box.right + 14 || event.clientY < box.top - 14 || event.clientY > box.bottom + 14) && hide(figure);
    }
  }), figure.addEventListener("pointerleave", (event) => {
    event.pointerType !== "touch" && hide(figure);
  });
  let shownBefore = null;
  figure.addEventListener(
    "pointerdown",
    () => {
      shownBefore = state.tip && !state.tip.hidden ? state.active : null;
    },
    !0
  ), figure.addEventListener("click", (event) => {
    let target = event.target, key = target.closest(".in-chart__key[data-in-group]");
    if (key) return pick(figure, key);
    if (!event.isTrusted || !event.detail || !target.closest(".in-chart__canvas"))
      return;
    let touch = event.pointerType === "touch", item = nearest(figure, event, touch ? NEAR.touch : NEAR.mouse);
    if (!item) {
      touch && hide(figure);
      return;
    }
    let over = target.closest(".in-chart__item");
    touch && shownBefore !== item ? (event.preventDefault(), show(figure, item)) : over !== item && (event.preventDefault(), item.dispatchEvent(
      new MouseEvent("click", {
        bubbles: !0,
        cancelable: !0,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        shiftKey: event.shiftKey
      })
    ));
  }), figure.addEventListener("focusin", (event) => {
    let item = event.target.closest(".in-chart__item");
    item && (rove(figure, item), show(figure, item));
  }), figure.addEventListener("focusout", (event) => {
    event.target.closest(".in-chart__item") && hide(figure);
  }), figure.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    let target = event.target, key = target.closest(".in-chart__key[data-in-group]");
    if (key && (event.key === "Enter" || event.key === " "))
      return event.preventDefault(), pick(figure, key);
    let item = target.closest(".in-chart__item");
    if (!item) return;
    let items = itemsOf(figure), index = items.indexOf(item), mirrored = getComputedStyle(figure).direction === "rtl" && item.closest(".in-chart__canvas")?.getAttribute("data-in-flow") === "inline", forward = mirrored ? "ArrowLeft" : "ArrowRight", back = mirrored ? "ArrowRight" : "ArrowLeft", next = event.key === forward || event.key === "ArrowDown" ? index + 1 : event.key === back || event.key === "ArrowUp" ? index - 1 : event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : null;
    next !== null && (event.preventDefault(), items[Math.max(0, Math.min(items.length - 1, next))].focus());
  });
}
var global = !1;
function listenDocument() {
  global || (global = !0, document.addEventListener("keydown", (event) => {
    if (event.key === "Escape")
      for (let tip of all(document, ".in-chart__tip:not([hidden])")) {
        let figure = tip.closest(".in-chart[data-in-chart]");
        figure?.[KEY] && hide(figure);
      }
  }), document.addEventListener("pointerdown", (event) => {
    for (let tip of all(document, ".in-chart__tip:not([hidden])")) {
      let figure = tip.closest(".in-chart[data-in-chart]");
      figure?.[KEY] && !figure.contains(event.target) && hide(figure);
    }
  }));
}
function enhanceChart(node) {
  let figure = node;
  if (!figure.matches(".in-chart[data-in-chart]")) return;
  figure[KEY] || (figure[KEY] = { tip: null, active: null, picked: void 0 }, listen(figure), listenDocument());
  let state = figure[KEY];
  state.active && !state.active.isConnected && hide(figure), state.picked && !keysOf(figure).some((key) => key.dataset.inGroup === state.picked) && (state.picked = void 0), paint(figure), rove(figure), announce(figure);
}

// packages/react/src/charts/geometry.ts
var round = (n, places = 2) => {
  let f = 10 ** places, r = Math.round((n + Number.EPSILON) * f) / f;
  return Object.is(r, -0) ? 0 : r;
}, pct = (n) => `${round(n)}%`, isNumber = (n) => typeof n == "number" && Number.isFinite(n), project = (scale, v) => scale === "linear" ? v : scale === "log" ? Math.sign(v) * Math.log10(1 + Math.abs(v)) : Math.log(v);
function position(v, domain, scale = "linear") {
  let from = project(scale, domain[0]), to = project(scale, domain[1]);
  return from === to ? 50 : round(
    Math.min(
      100,
      Math.max(0, (project(scale, v) - from) / (to - from) * 100)
    )
  );
}
function niceStep(range, parts = 4) {
  let raw2 = range / parts, power = 10 ** Math.floor(Math.log10(raw2)), f = round(raw2 / power, 6);
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * power;
}
var niceCeil = (v) => {
  let power = 10 ** Math.floor(Math.log10(v)), f = round(v / power, 6);
  return round((f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * power, 9);
};
function domainOf(values2, scale = "linear", fixed) {
  let all2 = [...values2.filter(isNumber), ...fixed ?? []];
  if (!all2.length) return [0, 1];
  let min = Math.min(...all2), max = Math.max(...all2);
  if (fixed && min >= fixed[0] && max <= fixed[1]) return [fixed[0], fixed[1]];
  if (scale === "log") {
    let top = max > 0 ? niceCeil(max) : 0, bottom = min < 0 ? -niceCeil(-min) : min >= 10 ? 10 ** Math.floor(Math.log10(min)) : 0;
    return top === bottom ? [0, 1] : [bottom, top];
  }
  min >= 0 && min <= max / 2 && (min = 0), max <= 0 && max >= min / 2 && (max = 0), min === max && (max > 0 ? min = 0 : min < 0 ? max = 0 : max = 1);
  let step = niceStep(max - min);
  return [
    round(Math.floor(round(min / step, 6)) * step, 9),
    round(Math.ceil(round(max / step, 6)) * step, 9)
  ];
}
function ticks(domain, scale = "linear") {
  let [min, max] = domain;
  if (scale === "linear") {
    let step = niceStep(max - min), out = [];
    for (let v = Math.ceil(round(min / step, 6)) * step; v <= max + step / 1e6; v += step)
      out.push(round(v, 9));
    return out;
  }
  let build = (heads) => {
    let set = /* @__PURE__ */ new Set([min, max]);
    min <= 0 && max >= 0 && set.add(0);
    for (let e = 0; e <= 15; e++)
      for (let m of heads)
        for (let v of [m * 10 ** e, -m * 10 ** e])
          v > min && v < max && set.add(v);
    return [...set].sort((a, b) => a - b);
  }, list = build([1]);
  list.length < 4 && (list = build([1, 2, 5]));
  let kept = [];
  for (let v of list.reverse()) {
    let last = kept.at(-1);
    last === void 0 || position(last, domain, "log") - position(v, domain, "log") >= 12 ? kept.push(v) : v === min && (kept[kept.length - 1] = v);
  }
  return kept.reverse();
}
function neutralDomain(values2, neutral, unit) {
  if (unit === "difference") {
    let reach2 = Math.max(
      0,
      ...values2.filter(isNumber).map((v) => Math.abs(v - neutral))
    ), side2 = reach2 ? niceCeil(reach2) : 1;
    return [round(neutral - side2, 9), round(neutral + side2, 9)];
  }
  let reach = Math.max(
    1,
    ...values2.filter((v) => isNumber(v) && v > 0).map((v) => Math.max(v / neutral, neutral / v))
  ), side = [1.5, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1e3].find((s) => s >= reach) ?? niceCeil(reach);
  return [round(neutral / side, 6), round(neutral * side, 6)];
}
function median(values2) {
  let list = values2.filter(isNumber).sort((a, b) => a - b);
  if (!list.length) return null;
  let half = list.length >> 1;
  return list.length % 2 ? list[half] : round((list[half - 1] + list[half]) / 2, 9);
}
var OFFSETS = [0, 1, -1, 2, -2, 3, -3];
function lanes(positions, width = 240, size = 12) {
  let last = /* @__PURE__ */ new Map(), out = new Array(positions.length).fill(0);
  return positions.map((p, i) => ({ px: p / 100 * width, i })).sort((a, b) => a.px - b.px || a.i - b.i).forEach(({ px, i }) => {
    let lane = OFFSETS.find((o) => px - (last.get(o) ?? -1 / 0) >= size) ?? OFFSETS.reduce((a, b) => last.get(b) < last.get(a) ? b : a);
    last.set(lane, px), out[i] = lane;
  }), out;
}
function spread(points, height, width = 240, size = 12) {
  let placed = [];
  return points.map((p) => {
    let x = p.x / 100 * width, y = p.y / 100 * height, offset = OFFSETS.find(
      (o) => placed.every(
        ([a, b]) => Math.hypot(x + o * size - a, y - b) >= size - 0.01
      )
    ) ?? 0;
    return placed.push([x + offset * size, y]), offset;
  });
}
function stackLabels(ys, gap, height) {
  let order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y || a.i - b.i);
  order.forEach((o, k) => {
    k && (o.y = Math.max(o.y, order[k - 1].y + gap));
  });
  for (let k = order.length - 1; k >= 0; k--)
    order[k].y = Math.min(
      order[k].y,
      k === order.length - 1 ? height : order[k + 1].y - gap
    );
  let out = new Array(ys.length);
  for (let o of order) out[o.i] = round(o.y);
  return out;
}
var level = (count2, max) => count2 <= 0 || max <= 0 ? 0 : Math.min(5, Math.ceil(round(count2 / max * 5, 6)));
function parseTime(text) {
  if (typeof text == "number") return text;
  let m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(text);
  return m ? Date.UTC(
    +m[1],
    +m[2] - 1,
    +m[3],
    +(m[4] ?? 0),
    +(m[5] ?? 0),
    +(m[6] ?? 0)
  ) : NaN;
}
function timeDomain(times) {
  let list = times.filter(isNumber);
  if (!list.length) return [0, 864e5];
  let from = Math.floor(Math.min(...list) / 864e5) * 864e5;
  return [from, Math.max(from + 864e5, Math.ceil(Math.max(...list) / 864e5) * 864e5)];
}
var STEPS = [1, 2, 3, 7, 14, 28, 56, 91, 182, 365, 730, 1825, 3650];
function timeTicks([from, to]) {
  let days = (to - from) / 864e5, step = STEPS.find((s) => days / s <= 4) ?? Math.ceil(days / 4), out = [];
  for (let d = 0; d <= days; d += step) out.push(from + d * 864e5);
  return out;
}
function inTen(chance) {
  if (chance >= 1) return { n: 10, edge: null };
  if (chance < 0.1) return { n: 1, edge: "low" };
  let n = Math.round(round(chance * 10, 6));
  return n >= 10 ? { n: 9, edge: "high" } : { n, edge: null };
}
var anchor = (at) => at <= 2 ? "start" : at >= 98 ? "end" : "middle";
function fitTicks(list, width = 240) {
  let span = (tick) => {
    let size = tick.label.length * 7.4, x = tick.at / 100 * width, from = { start: x, end: x - size, middle: x - size / 2 }[anchor(tick.at)];
    return [from, from + size];
  }, free = (tick, kept2) => {
    let [a, b] = span(tick);
    return kept2.every((k) => {
      let [c, d] = span(k);
      return b + 8 <= c || a >= d + 8;
    });
  }, kept = [];
  for (let tick of [list[0], list.at(-1), ...list.slice(1, -1)])
    tick && !kept.includes(tick) && free(tick, kept) && kept.push(tick);
  return kept.sort((a, b) => a.at - b.at);
}

// packages/react/src/charts/shapes.ts
var SHAPES = {
  circle: "M-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0z",
  square: "M-4.43-4.43h8.86v8.86h-8.86z",
  triangle: "M0-7.77L6.73 3.89H-6.73z",
  diamond: "M0-6.27L6.27 0 0 6.27-6.27 0z",
  cross: "M-2-5.9h4v3.9h3.9v4h-3.9v3.9h-4v-3.9h-3.9v-4h3.9z",
  ring: "M-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0zM-3.8 0a3.8 3.8 0 1 1 7.6 0a3.8 3.8 0 1 1-7.6 0zM-1.85 0a1.85 1.85 0 1 0 3.7 0a1.85 1.85 0 1 0-3.7 0z"
}, SHAPE_ORDER = Object.keys(SHAPES), STRIKE = "M-7 7L7-7";

// packages/react/src/charts/base.ts
var plural = (n, one, many) => `${defaultFormat(n)} ${n === 1 ? one : many}`, chartLabels = {
  table: "Ver os números",
  reference: "valor do meio",
  missing: (n) => `${n === 1 ? "Falta" : "Faltam"} ${n} para comparar`,
  provisional: "ainda medindo",
  excluded: "fora da conta",
  noData: "sem dado",
  noDataCount: (n) => `${n} sem dado`,
  provisionalCount: (n) => `${n} ainda medindo`,
  omitted: (n) => n === 1 ? "1 item sem dado não aparece no desenho." : `${n} itens sem dado não aparecem no desenho.`,
  count: (n) => plural(n, "item", "itens"),
  span: (from, to) => `${from} a ${to}`,
  loading: "Carregando gráfico",
  emptyTitle: "Ainda não há o que mostrar",
  emptyHint: "Os números aparecem aqui depois da primeira medição.",
  neutral: "igual",
  luck: "pode ser sorte",
  direction: "indica uma direção",
  firm: "diferença firme",
  times: (n, value2) => `${n} ${Math.abs(value2) < 2 ? "vez" : "vezes"}`,
  range: (value2, low, high) => `${value2}, de ${low} a ${high}`,
  inTen: (n) => `${n} em cada 10`,
  belowOneInTen: "menos de 1 em 10",
  aboveNineInTen: "mais de 9 em 10",
  before: (text) => `antes, ${text}`,
  progress: (current, target) => `${current} de ${target}`,
  normalRange: "faixa normal",
  below: "abaixo",
  above: "acima",
  together: "Mudaram juntas: não dá para separar o efeito de cada uma.",
  ownScale: "Cada quadro tem a própria escala; as alturas não se comparam.",
  cellEmpty: "vazia",
  planned: "previsto",
  matched: "como previsto",
  diverged: "diferente do previsto",
  highlighted: "em destaque",
  less: "menos",
  more: "mais",
  moment: "Momento"
}, numberFormat = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2
}), smallFormat = new Intl.NumberFormat("pt-BR", {
  maximumSignificantDigits: 2
}), defaultFormat = (n) => (n && Math.abs(n) < 0.01 ? smallFormat : numberFormat).format(n), LETTER = 6.9, short = (o, max = 24) => {
  let text = o.shortLabel ?? o.label;
  return text.length > max ? `${text.slice(0, Math.max(1, max - 1)).trimEnd()}…` : text;
}, compactFormat = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 2
}), compact = (n) => Math.abs(n) < 1e5 ? defaultFormat(n) : compactFormat.format(n), textWidth = (texts, pad = 12) => Math.ceil(Math.max(0, ...texts.map((t) => t.length)) * 7.4 + pad);
function useChart(props) {
  let auto = useId();
  return {
    id: props.id ?? `in${auto.replace(/[^\w-]/g, "")}`,
    t: props.labels ? { ...chartLabels, ...props.labels } : chartLabels,
    format: props.formatValue ?? defaultFormat
  };
}
var on = (flag) => flag ? "" : void 0;
function Table({
  table,
  title,
  t,
  hidden
}) {
  let cell = (value2) => value2 === null ? t.noData : typeof value2 == "number" ? defaultFormat(value2) : value2, end = (value2) => typeof value2 == "number" ? "end" : void 0, node = createElement(
    "table",
    {
      className: hidden ? "in-chart__table in-sr-only" : "in-table",
      "data-in-sort": hidden ? "off" : void 0
    },
    createElement("caption", { className: hidden ? void 0 : "in-sr-only" }, title),
    createElement(
      "thead",
      null,
      createElement(
        "tr",
        null,
        table.columns.map(
          (c, i) => createElement(
            "th",
            {
              key: i,
              scope: "col",
              "data-in-align": i ? end(table.rows.find((r) => r[i] !== null)?.[i]) : void 0
            },
            c
          )
        )
      )
    ),
    createElement(
      "tbody",
      null,
      table.rows.map(
        (row2, r) => createElement(
          "tr",
          { key: r },
          row2.map(
            (value2, i) => i ? createElement(
              "td",
              {
                key: i,
                "data-in-align": end(value2),
                "data-in-value": typeof value2 == "number" ? String(value2) : void 0
              },
              cell(value2)
            ) : createElement("th", { key: i, scope: "row" }, cell(value2))
          )
        )
      )
    )
  );
  return hidden ? node : createElement("div", { className: "in-table-wrap" }, node);
}
var isAction2 = (a) => typeof a == "object" && a !== null && "href" in a && "label" in a;
function Frame({
  props,
  ctx,
  kind,
  shapes = [],
  strike,
  legend,
  isEmpty,
  skeleton = "plot",
  notes = [],
  describe,
  children
}) {
  let ref = useRef(null);
  useEffect(() => {
    ref.current && enhanceChart(ref.current);
  });
  let { id, t } = ctx, { empty, error, loading } = props, drawn = !loading && !error && !isEmpty, lines = [...drawn ? notes : [], props.note].filter(
    Boolean
  ), used = drawn ? SHAPE_ORDER.filter((s) => shapes.includes(s)) : [];
  return createElement(
    "figure",
    {
      ref,
      id,
      className: "in-chart",
      "data-in-chart": kind,
      "aria-labelledby": `${id}-title`,
      "aria-describedby": drawn && describe ? `${id}-description` : void 0,
      "aria-busy": loading || void 0
    },
    used.length ? createElement(
      "svg",
      {
        className: "in-chart__shapes",
        width: 0,
        height: 0,
        "aria-hidden": !0
      },
      used.map(
        (name) => createElement(
          "symbol",
          { key: name, id: `${id}-${name}`, overflow: "visible" },
          createElement("path", { d: SHAPES[name] })
        )
      ),
      strike ? createElement(
        "symbol",
        { id: `${id}-strike`, overflow: "visible" },
        createElement("path", { d: STRIKE })
      ) : null
    ) : null,
    createElement(
      "figcaption",
      { className: "in-chart__head" },
      createElement(
        "strong",
        { className: "in-chart__title", id: `${id}-title` },
        props.title
      ),
      props.summary ? createElement("span", { className: "in-chart__summary" }, props.summary) : null
    ),
    drawn && describe ? createElement(
      "p",
      {
        className: "in-chart__description in-sr-only",
        id: `${id}-description`
      },
      props.description
    ) : null,
    drawn ? legend : null,
    loading ? createElement(
      "div",
      { className: "in-chart__loading", role: "status" },
      createElement("span", { className: "in-sr-only" }, t.loading),
      skeleton === "plot" ? createElement("span", { className: "in-skeleton", "data-in-size": "plot" }) : Array.from(
        { length: skeleton },
        (_, i) => createElement("span", {
          key: i,
          className: "in-skeleton",
          "data-in-size": "row"
        })
      )
    ) : error ? createElement(
      "div",
      { className: "in-alert in-alert--danger", role: "alert" },
      error
    ) : isEmpty ? createElement(
      "div",
      { className: "in-chart__empty" },
      createElement("strong", null, empty?.title ?? t.emptyTitle),
      createElement("span", null, empty ? empty.hint : t.emptyHint),
      isAction2(empty?.action) ? createElement(
        "a",
        {
          className: "in-button in-button--secondary",
          href: empty.action.href
        },
        empty.action.label
      ) : empty?.action
    ) : children,
    lines.length ? createElement(
      "div",
      { className: "in-chart__note" },
      lines.map((line2, i) => createElement("p", { key: i }, line2))
    ) : null,
    !loading && props.table.rows.length ? createElement(
      "details",
      { className: "in-chart__data", open: props.tableOpen || void 0 },
      createElement("summary", null, t.table),
      createElement(Table, { table: props.table, title: props.title, t })
    ) : null
  );
}
var shapeOf = (groups) => {
  let map = new Map(
    groups.map((g, i) => [
      g.id,
      g.shape ?? SHAPE_ORDER[i % SHAPE_ORDER.length]
    ])
  );
  return (group) => map.get(group ?? "") ?? "circle";
};
function groupsIn(items, groups) {
  let used = new Set(items.map((i) => i.group));
  return groups.filter((g) => used.has(g.id));
}
function Legend({
  ctx,
  groups,
  shape,
  highlight,
  extra
}) {
  return groups.length < 2 && !extra ? null : createElement(
    "ul",
    { className: "in-chart__legend" },
    groups.length > 1 ? groups.map(
      (g) => createElement(
        "li",
        { key: g.id },
        createElement(
          "span",
          {
            className: "in-chart__key",
            "data-in-group": g.id,
            "data-in-emphasis": on(g.id === highlight)
          },
          createElement(
            "svg",
            { width: 16, height: 16, "aria-hidden": !0 },
            createElement("use", {
              className: "in-chart__mark",
              href: `#${ctx.id}-${shape(g.id)}`,
              x: "50%",
              y: "50%"
            })
          ),
          g.label
        )
      )
    ) : null,
    extra
  );
}
var legendSample = (kind, label) => createElement(
  "li",
  { key: kind },
  createElement(
    "span",
    { className: "in-chart__sample" },
    createElement(
      "svg",
      { width: 16, height: 16, "aria-hidden": !0 },
      kind === "seam" ? createElement("line", {
        className: "in-chart__seam",
        x1: 0,
        x2: "100%",
        y1: "50%",
        y2: "50%"
      }) : createElement("rect", {
        className: "in-chart__band",
        width: "100%",
        height: "100%"
      })
    ),
    label
  )
);
function Item({
  ctx,
  item,
  x,
  y,
  dx = 0,
  dy = 0,
  shape,
  emphasis,
  text,
  groupLabel,
  quiet,
  rank
}) {
  let { t, id } = ctx, state = item.state ?? "final", name = [
    item.label,
    groupLabel,
    text,
    state === "provisional" ? t.provisional : state === "excluded" ? t.excluded : null,
    item.detail
  ].filter(Boolean).join(", "), at = { x: pct(x), y: pct(y) };
  return createElement(
    item.href ? "a" : "g",
    {
      className: "in-chart__item",
      ...item.href ? { href: item.href } : { role: "img" },
      "aria-label": name,
      "data-in-name": item.label,
      "data-in-group": item.group,
      "data-in-state": state === "final" ? void 0 : state,
      "data-in-emphasis": on(emphasis),
      "data-in-quiet": on(quiet),
      "data-in-series": rank,
      transform: dx || dy ? `translate(${round(dx)} ${round(dy)})` : void 0
    },
    createElement("circle", { className: "in-chart__hit", cx: at.x, cy: at.y, r: 12 }),
    createElement("use", { className: "in-chart__mark", href: `#${id}-${shape}`, ...at }),
    state === "excluded" ? createElement("use", {
      className: "in-chart__strike",
      href: `#${id}-strike`,
      ...at
    }) : null
  );
}
var counted = (items) => items.flatMap(
  (i) => (i.state ?? "final") === "final" && isNumber(i.value) ? [i.value] : []
);
function referenceOf(values2, reference, min, given) {
  return given !== void 0 ? given : typeof reference == "number" ? reference : reference === "median" && values2.length >= min ? median(values2) : null;
}
var PLOT = 200;
function Canvas({
  ctx,
  label,
  yTicks,
  xTicks,
  flow,
  plot = PLOT,
  top = 16,
  lane,
  width,
  interactive,
  scrollable,
  end,
  before,
  children
}) {
  let laneHeight = lane ? 24 : 0, height = top + plot + laneHeight + (xTicks.length ? 32 : 10), area = { y: top, width: "100%", height: plot, overflow: "visible" }, canvas = createElement(
    "svg",
    {
      className: "in-chart__canvas",
      width,
      height,
      role: interactive ? "group" : "img",
      "aria-label": label,
      "data-in-flow": flow
    },
    createElement(
      "svg",
      area,
      yTicks.map(
        (tick) => createElement("line", {
          key: tick.at,
          className: "in-chart__grid",
          x1: 0,
          x2: "100%",
          y1: pct(100 - tick.at),
          y2: pct(100 - tick.at)
        })
      ),
      before,
      children
    ),
    xTicks.map(
      (tick, i) => createElement(
        "text",
        {
          key: i,
          className: "in-chart__text",
          x: pct(tick.at),
          y: height - 8,
          textAnchor: anchor(tick.at),
          "aria-hidden": !0
        },
        tick.label
      )
    )
  ), names = [...yTicks.map((tick) => tick.label), ...lane ? [lane] : []];
  return createElement(
    "div",
    { className: "in-chart__plot" },
    names.length ? createElement(
      "svg",
      {
        className: "in-chart__axis",
        "data-in-flow": "inline",
        width: textWidth(names),
        height,
        "aria-hidden": !0
      },
      createElement(
        "svg",
        area,
        yTicks.map(
          (tick) => createElement(
            "text",
            {
              key: tick.at,
              className: "in-chart__text",
              x: "100%",
              y: pct(100 - tick.at),
              dy: "0.35em",
              textAnchor: "end"
            },
            tick.label
          )
        )
      ),
      lane ? createElement(
        "text",
        {
          className: "in-chart__text",
          x: "100%",
          y: top + plot + 20,
          dy: "0.35em",
          textAnchor: "end"
        },
        lane
      ) : null
    ) : null,
    scrollable ? createElement(
      "div",
      {
        className: "in-chart__scroll",
        role: "group",
        "aria-labelledby": `${ctx.id}-title`,
        tabIndex: scrollable === "focus" ? 0 : void 0
      },
      canvas
    ) : createElement("div", { className: "in-chart__area" }, canvas),
    end
  );
}
function RowAxis({ ticks: list }) {
  return createElement(
    "div",
    { className: "in-chart__row", "data-in-axis": "x", "aria-hidden": !0 },
    createElement(
      "svg",
      { className: "in-chart__axis", height: 20 },
      fitTicks(list).map(
        (tick) => createElement(
          "text",
          {
            key: tick.at,
            className: "in-chart__text",
            x: pct(tick.at),
            y: 14,
            textAnchor: anchor(tick.at)
          },
          tick.label
        )
      )
    )
  );
}
var seamAcross = (key, y, x1, x2) => createElement("line", {
  key,
  className: "in-chart__seam",
  x1: pct(x1),
  x2: pct(x2),
  y1: pct(100 - y),
  y2: pct(100 - y)
}), seamDown = (key, x, attrs = {}) => createElement("line", {
  key,
  className: "in-chart__seam",
  x1: pct(x),
  x2: pct(x),
  y1: 0,
  y2: "100%",
  ...attrs
}), place = (domain, scale) => (v) => position(v, domain, scale), axis = (values2, at, format) => values2.map((v) => ({ at: at(v), label: format(v) }));

// packages/react/src/charts/points.ts
var values = (items) => items.flatMap((i) => isNumber(i.value) ? [i.value] : []), isLit = (item, highlight, single, band) => highlight == null ? single : item.id === highlight || item.group === highlight || band === highlight, usedShapes = (items, groups, shape) => [...items.map((i) => shape(i.group)), ...groups.map((g) => shape(g.id))];
function bandsOf(items, bands, groups, keyOf, options) {
  let out = (bands ?? (items.some((i) => keyOf(i)) ? groupsIn(
    items.map((i) => ({ group: keyOf(i) ?? "" })),
    groups
  ) : [{ id: "", label: "" }])).map((band) => {
    let own = items.filter((i) => (keyOf(i) ?? "") === band.id), finals = counted(own);
    return {
      ...band,
      items: own,
      count: finals.length,
      line: referenceOf(finals, options.reference, options.min, band.reference),
      missing: options.reference === "median" && band.reference === void 0 ? Math.max(0, options.min - finals.length) : 0
    };
  });
  return options.sort === "value" ? out.map((b, i) => ({ b, i })).sort(
    (x, y) => (y.b.line ?? -1 / 0) - (x.b.line ?? -1 / 0) || x.i - y.i
  ).map(({ b }) => b) : out;
}
function DotChart(props) {
  let {
    items,
    columns,
    groups = [],
    reference = "median",
    minForReference = 3,
    highlight,
    scale = "linear"
  } = props, ctx = useChart(props), { t, format } = ctx, shape = shapeOf(groups), legend = groupsIn(items, groups), single = legend.length < 2, bands = bandsOf(items, columns, groups, (i) => i.column ?? i.group, {
    reference,
    min: minForReference,
    sort: props.sort ?? "given"
  }), domain = domainOf(
    [...values(items), ...bands.flatMap((b) => b.line ?? [])],
    scale,
    props.domain
  ), at = place(domain, scale), widths = bands.map(
    (b) => Math.max(48, b.items.length * 24 + 16, short(b).length * 6.6 + 16)
  ), total = Math.ceil(widths.reduce((a, b) => a + b, 0)), missing = values(items).length < items.length, offset = 0, drawn = bands.map((band, b) => {
    let width = widths[b], from = offset;
    offset += width;
    let px = (n) => (from + n) / total * 100, start = (width - band.items.length * 24) / 2;
    return {
      tick: { at: px(width / 2), label: short(band) },
      node: createElement(
        "g",
        { key: band.id },
        b ? createElement("line", {
          className: "in-chart__grid",
          x1: pct(px(0)),
          x2: pct(px(0)),
          y1: 0,
          y2: "100%"
        }) : null,
        band.line === null ? null : seamAcross("ref", at(band.line), px(6), px(width - 6)),
        band.items.map(
          (item, i) => createElement(Item, {
            key: item.id,
            ctx,
            item,
            x: px(start + 24 * (i + 0.5)),
            y: isNumber(item.value) ? 100 - at(item.value) : 100,
            dy: isNumber(item.value) ? 0 : 20,
            shape: shape(item.group),
            emphasis: isLit(item, highlight, single, band.id),
            groupLabel: legend.find((g) => g.id === item.group)?.label,
            text: isNumber(item.value) ? format(item.value) : t.noData
          })
        )
      )
    };
  });
  return createElement(
    Frame,
    {
      props,
      ctx,
      kind: "pontos",
      strike: items.some((i) => i.state === "excluded"),
      shapes: usedShapes(items, legend, shape),
      isEmpty: !items.length,
      notes: bands.filter((b) => b.missing && b.items.length).map(
        (b) => b.label ? `${b.label}: ${t.missing(b.missing).toLowerCase()}.` : `${t.missing(b.missing)}.`
      ),
      legend: createElement(Legend, {
        ctx,
        groups: legend,
        shape,
        highlight,
        extra: bands.some((b) => b.line !== null) && reference === "median" ? legendSample("seam", t.reference) : null
      })
    },
    createElement(
      Canvas,
      {
        ctx,
        label: props.description,
        yTicks: axis(ticks(domain, scale), at, format),
        xTicks: drawn.map((d) => d.tick).filter((d) => d.label),
        flow: "inline",
        width: total,
        lane: missing ? t.noData : void 0,
        interactive: !0,
        scrollable: items.some((i) => i.href) || "focus"
      },
      drawn.map((d) => d.node)
    )
  );
}
function StripChart(props) {
  let {
    items,
    rows,
    groups = [],
    reference = "median",
    minForReference = 3,
    highlight,
    scale = "linear"
  } = props, ctx = useChart(props), { t, format } = ctx, shape = shapeOf(groups), legend = groupsIn(items, groups), byRow = !rows, bands = bandsOf(items, rows, groups, (i) => i.row ?? i.group, {
    reference,
    min: minForReference,
    sort: props.sort ?? "value"
  }), single = byRow || legend.length < 2, domain = domainOf(
    [...values(items), ...bands.flatMap((b) => b.line ?? [])],
    scale,
    props.domain
  ), at = place(domain, scale), marks = ticks(domain, scale), grid = marks.map(
    (v) => createElement("line", {
      key: `g${v}`,
      className: "in-chart__grid",
      x1: pct(at(v)),
      x2: pct(at(v)),
      y1: 0,
      y2: "100%"
    })
  );
  return createElement(
    Frame,
    {
      props,
      ctx,
      kind: "fileiras",
      strike: items.some((i) => i.state === "excluded"),
      shapes: usedShapes(items, byRow ? [] : legend, shape),
      isEmpty: !items.length,
      skeleton: bands.length || 4,
      describe: !0,
      legend: createElement(Legend, {
        ctx,
        groups: byRow ? [] : legend,
        shape,
        highlight,
        extra: bands.some((b) => b.line !== null) && reference === "median" ? legendSample("seam", t.reference) : null
      })
    },
    createElement(
      "div",
      { className: "in-chart__rows" },
      bands.map((band) => {
        let shown = band.items.filter((i) => isNumber(i.value)), lane = lanes(shown.map((i) => at(i.value))), reach = Math.max(0, ...lane.map(Math.abs)), pending = band.items.filter((i) => !isNumber(i.value)), waiting = band.items.filter(
          (i) => i.state === "provisional"
        ).length, missing = pending.filter((i) => i.state !== "provisional").length, facts = [
          t.count(band.count),
          waiting ? t.provisionalCount(waiting) : null,
          missing ? t.noDataCount(missing) : null
        ].filter(Boolean), value2 = band.line !== null ? format(band.line) : band.missing ? t.missing(band.missing) : "";
        return createElement(
          "div",
          {
            key: band.id,
            className: "in-chart__row",
            "data-in-emphasis": on(band.id === highlight)
          },
          createElement("span", { className: "in-chart__label" }, band.label),
          createElement(
            "svg",
            {
              className: "in-chart__canvas",
              height: (2 * reach + 1) * 12 + 8,
              role: "group",
              "aria-label": [band.label, value2, ...facts].filter(Boolean).join(", ")
            },
            grid,
            band.line === null ? null : createElement("line", {
              className: "in-chart__seam",
              x1: pct(at(band.line)),
              x2: pct(at(band.line)),
              y1: "10%",
              y2: "90%"
            }),
            shown.map(
              (item, i) => createElement(Item, {
                key: item.id,
                ctx,
                item,
                x: at(item.value),
                y: 50,
                dy: lane[i] * 12,
                shape: shape(item.group),
                emphasis: isLit(item, highlight, single, band.id),
                groupLabel: byRow ? void 0 : legend.find((g) => g.id === item.group)?.label,
                text: format(item.value)
              })
            )
          ),
          createElement(
            "span",
            {
              className: "in-chart__value",
              "data-in-muted": on(band.line === null)
            },
            value2 ? createElement("span", null, value2) : null,
            createElement("small", null, facts.join(", "))
          )
        );
      }),
      createElement(RowAxis, { ticks: axis(marks, at, format) })
    )
  );
}
var utc2 = (options) => {
  let f = new Intl.DateTimeFormat("pt-BR", { ...options, timeZone: "UTC" });
  return (ms) => f.format(ms);
}, dayMonth = utc2({ day: "2-digit", month: "2-digit" }), monthYear = utc2({ month: "2-digit", year: "numeric" }), dateLabel = (span) => span > 300 * 864e5 ? monthYear : dayMonth;
function EventTimeline(props) {
  let {
    groups = [],
    highlight,
    scale = "linear",
    segmentReference = "median",
    minForReference = 3
  } = props, ctx = useChart(props), { t, format } = ctx, items = props.items.map((item) => ({ ...item, time: parseTime(item.date) })).filter((i) => isNumber(i.time)).sort((a, b) => a.time - b.time), events = (props.events ?? []).map((event) => ({ ...event, time: parseTime(event.date) })).filter((e) => isNumber(e.time)).sort((a, b) => a.time - b.time), shape = shapeOf(groups), legend = groupsIn(items, groups), single = legend.length < 2, time = timeDomain([...items, ...events].map((i) => i.time)), x = (ms) => position(ms, time), domain = domainOf(values(items), scale, props.domain), at = place(domain, scale), label = props.formatDate ?? dateLabel(time[1] - time[0]), edges = [time[0], ...events.map((e) => e.time), time[1] + 1], segments = edges.slice(1).flatMap((to, i) => {
    let from = edges[i], own = items.filter((item) => item.time >= from && item.time < to), finals = counted(own);
    return own.length ? [
      {
        from,
        to: Math.min(to, time[1]),
        n: finals.length,
        line: finals.length >= minForReference ? median(finals) : null
      }
    ] : [];
  }), points = items.map((i) => ({
    x: x(i.time),
    y: isNumber(i.value) ? 100 - at(i.value) : 110
  })), shift2 = spread(points, PLOT), numbers = lanes(
    events.map((e) => x(e.time)),
    void 0,
    24
  ), top = 28 + 20 * Math.max(0, ...numbers.map((n) => Math.abs(n) * 2 - (n > 0 ? 1 : 0))), short_ = segments.find((s) => s.line === null);
  return createElement(
    Frame,
    {
      props,
      ctx,
      kind: "linha-do-tempo",
      strike: items.some((i) => i.state === "excluded"),
      shapes: usedShapes(items, legend, shape),
      isEmpty: !items.length,
      notes: [
        segmentReference && short_ ? `${t.missing(minForReference - short_.n)}${events.length ? ` (${t.span(label(short_.from), label(short_.to))})` : ""}.` : null
      ],
      legend: createElement(Legend, {
        ctx,
        groups: legend,
        shape,
        highlight,
        extra: segmentReference && segments.some((s) => s.line !== null) ? legendSample("seam", t.reference) : null
      })
    },
    createElement(
      Canvas,
      {
        ctx,
        label: props.description,
        yTicks: axis(ticks(domain, scale), at, format),
        xTicks: fitTicks(
          timeTicks(time).map((ms) => ({ at: x(ms), label: label(ms) }))
        ),
        flow: "inline",
        top,
        lane: values(items).length < items.length ? t.noData : void 0,
        interactive: !0
      },
      events.map((event, i) => {
        let n = numbers[i], rise = Math.abs(n) * 2 - (n > 0 ? 1 : 0);
        return createElement(
          "g",
          { key: `e${i}`, "aria-hidden": !0 },
          createElement("line", {
            className: "in-chart__seam",
            x1: pct(x(event.time)),
            x2: pct(x(event.time)),
            y1: -8 - rise * 20,
            y2: "100%"
          }),
          createElement(
            "text",
            {
              className: "in-chart__text",
              "data-in-strong": "",
              x: pct(x(event.time)),
              y: -12 - rise * 20,
              textAnchor: "middle"
            },
            i + 1
          )
        );
      }),
      segmentReference ? segments.map(
        (s, i) => s.line === null ? null : seamAcross(`s${i}`, at(s.line), x(s.from), x(s.to))
      ) : null,
      items.map(
        (item, i) => createElement(Item, {
          key: item.id,
          ctx,
          item,
          x: points[i].x,
          y: isNumber(item.value) ? points[i].y : 100,
          dx: shift2[i] * 12,
          dy: isNumber(item.value) ? 0 : 20,
          shape: shape(item.group),
          emphasis: isLit(item, highlight, single),
          groupLabel: legend.find((g) => g.id === item.group)?.label,
          text: `${isNumber(item.value) ? format(item.value) : t.noData}, ${label(item.time)}`
        })
      )
    ),
    events.length ? createElement(
      "ol",
      { className: "in-chart__events" },
      events.map(
        (event, i) => createElement(
          "li",
          { key: i },
          createElement("time", { dateTime: event.date }, label(event.time)),
          createElement("strong", null, event.label),
          event.changes?.length ? createElement("span", null, event.changes.join("; ")) : null,
          (event.changes?.length ?? 0) > 1 ? createElement("small", null, t.together) : null
        )
      )
    ) : null
  );
}
function ScatterChart(props) {
  let {
    groups = [],
    highlight,
    dividers = "median",
    minForReference = 5,
    corners
  } = props, ctx = useChart(props), { t } = ctx, shown = props.items.filter(
    (i) => isNumber(i.x) && isNumber(i.y)
  ).sort((a, b) => a.x - b.x || a.y - b.y), shape = shapeOf(groups), legend = groupsIn(props.items, groups), single = legend.length < 2, side = (a, list) => {
    let scale = a.scale ?? "linear", domain = domainOf(list, scale, a.domain), format = a.formatValue ?? ctx.format, at = place(domain, scale);
    return { at, format, ticks: axis(ticks(domain, scale), at, format) };
  }, h_ = side(
    props.x,
    shown.map((i) => i.x)
  ), v_ = side(
    props.y,
    shown.map((i) => i.y)
  ), finals = shown.filter((i) => (i.state ?? "final") === "final"), split = dividers && finals.length >= minForReference, shift2 = spread(
    shown.map((i) => ({ x: h_.at(i.x), y: 100 - v_.at(i.y) })),
    260
  ), omitted = props.items.length - shown.length, named = (from) => split && corners ? createElement(
    "div",
    { className: "in-chart__corners" },
    createElement("span", null, corners[from]),
    createElement("span", null, corners[from + 1])
  ) : null;
  return createElement(
    Frame,
    {
      props,
      ctx,
      kind: "dispersao",
      strike: shown.some((i) => i.state === "excluded"),
      shapes: usedShapes(shown, legend, shape),
      isEmpty: !shown.length,
      notes: [
        dividers && !split ? `${t.missing(minForReference - finals.length)}.` : null,
        omitted ? t.omitted(omitted) : null
      ],
      legend: createElement(Legend, {
        ctx,
        groups: legend,
        shape,
        highlight,
        extra: split ? legendSample("seam", t.reference) : null
      })
    },
    createElement(
      "div",
      { className: "in-chart__cross" },
      createElement(
        "p",
        { className: "in-chart__axis-name", "data-in-axis": "y" },
        `↑ ${props.y.label}`
      ),
      named(0),
      createElement(
        Canvas,
        {
          ctx,
          label: props.description,
          yTicks: v_.ticks,
          xTicks: fitTicks(h_.ticks),
          plot: 260,
          interactive: !0,
          before: split ? [
            seamDown("x", h_.at(median(finals.map((i) => i.x)))),
            seamAcross("y", v_.at(median(finals.map((i) => i.y))), 0, 100)
          ] : null
        },
        shown.map(
          (item, i) => createElement(Item, {
            key: item.id,
            ctx,
            item,
            x: h_.at(item.x),
            y: round(100 - v_.at(item.y)),
            dx: shift2[i] * 12,
            shape: shape(item.group),
            emphasis: isLit(item, highlight, single),
            groupLabel: legend.find((g) => g.id === item.group)?.label,
            text: `${props.x.label} ${h_.format(item.x)}, ${props.y.label} ${v_.format(item.y)}`
          })
        )
      ),
      named(2),
      createElement(
        "p",
        { className: "in-chart__axis-name", "data-in-axis": "x" },
        `${props.x.label} →`
      )
    )
  );
}

// packages/react/src/charts/series.ts
function horizontal(series, type, breaks, format) {
  let raw2 = series.flatMap((s) => s.points.map((p) => p.x));
  if (type === "category") {
    let names = [...new Set(raw2)], at2 = (x) => names.length < 2 ? 50 : round(names.indexOf(x) / (names.length - 1) * 100), label2 = (x) => format ? format(x) : String(x), longest = Math.max(1, ...names.map((n) => label2(n).length)), every = Math.max(
      1,
      Math.ceil(names.length * (longest * 7 + 8) / 260)
    );
    return {
      at: at2,
      label: label2,
      ticks: fitTicks(
        names.filter((_, i) => !(i % every)).map((n) => ({ at: at2(n), label: label2(n) }))
      ),
      cuts: breaks.flatMap((b) => {
        let i = names.indexOf(b.x);
        return i < 1 ? [] : [
          {
            at: round((at2(names[i - 1]) + at2(names[i])) / 2),
            reason: b.reason,
            label: label2(b.x)
          }
        ];
      })
    };
  }
  let number = (x) => type === "time" ? parseTime(x) : Number(x), all2 = raw2.map(number).filter(isNumber), domain = type === "time" ? timeDomain(all2) : all2.length && Math.min(...all2) !== Math.max(...all2) ? [Math.min(...all2), Math.max(...all2)] : domainOf(all2), at = (x) => position(number(x), domain), dated = dateLabel(domain[1] - domain[0]), plain = new Intl.NumberFormat("pt-BR"), label = (x) => format ? format(x) : type === "time" ? dated(number(x)) : plain.format(number(x)), marks = type === "time" ? timeTicks(domain) : ticks(domain);
  return {
    at,
    label,
    ticks: fitTicks(
      marks.map((v) => ({ at: position(v, domain), label: label(v) }))
    ),
    cuts: breaks.filter((b) => isNumber(number(b.x))).map((b) => ({ at: at(b.x), reason: b.reason, label: label(b.x) }))
  };
}
function runs(points, cuts) {
  let out = [], run = [], zone = -1;
  for (let p of points) {
    let now = cuts.filter((c) => p.x >= c).length;
    (p.y === null || zone !== now && run.length) && (run.length && out.push(run), run = []), zone = now, p.y !== null && run.push({ x: p.x, y: p.y });
  }
  return run.length && out.push(run), out;
}
var pathOf = (list, step = !1) => list.filter((r) => r.length > 1).map(
  (r) => r.map(
    (p, i) => i && step ? `H${p.x}V${round(100 - p.y)}` : `${i ? "L" : "M"}${p.x} ${round(100 - p.y)}`
  ).join("")
).join(""), stretch = (children) => createElement(
  "svg",
  {
    viewBox: "0 0 100 100",
    preserveAspectRatio: "none",
    width: "100%",
    height: "100%",
    overflow: "visible"
  },
  children
), lineOf = (key, d, attrs) => d ? createElement("path", {
  key,
  className: "in-chart__line",
  d,
  vectorEffect: "non-scaling-stroke",
  ...attrs
}) : null;
function placeSeries(series, x, y, highlight) {
  let known = series.some((s) => s.id === highlight);
  return series.map((s, i) => {
    let lit2 = known ? s.id === highlight : series.length === 1;
    return {
      ...s,
      lit: lit2,
      rank: known || series.length > 3 || series.length === 1 ? void 0 : i + 1,
      spots: s.points.map((p) => ({
        x: x(p.x),
        y: isNumber(p.y) ? y(p.y) : null,
        raw: p
      }))
    };
  });
}
function spotsOf(ctx, s, label, now) {
  let filled = s.spots.filter((p) => p.y !== null), ahead = { ...ctx, t: { ...ctx.t, provisional: ctx.t.planned } }, planned = (x) => now !== void 0 && x > now;
  return filled.map(
    (p, i) => createElement(Item, {
      key: `${s.id}-${i}`,
      ctx: planned(p.x) ? ahead : ctx,
      item: {
        label: s.label,
        group: s.id,
        ...planned(p.x) && { state: "provisional" }
      },
      x: p.x,
      y: 100 - p.y,
      shape: SHAPE_ORDER[(s.rank ?? 1) - 1],
      emphasis: s.lit,
      rank: s.rank,
      quiet: (now === void 0 ? filled.length > 12 : p.x !== now) && i < filled.length - 1,
      text: `${label(p.raw.x)}, ${ctx.format(p.raw.y)}`
    })
  );
}
var cutList = (cuts) => cuts.length ? createElement(
  "ol",
  { className: "in-chart__events" },
  cuts.map(
    (c, i) => createElement(
      "li",
      { key: i },
      createElement("time", null, c.label),
      createElement("strong", null, c.reason)
    )
  )
) : null, cutMarks = (cuts) => cuts.map(
  (c, i) => createElement(
    "g",
    { key: `c${i}`, "aria-hidden": !0 },
    seamDown("s", c.at, { y1: -8 }),
    createElement(
      "text",
      {
        className: "in-chart__text",
        "data-in-strong": "",
        x: pct(c.at),
        y: -12,
        textAnchor: "middle"
      },
      i + 1
    )
  )
), allValues = (series) => series.flatMap((s) => s.points.flatMap((p) => isNumber(p.y) ? [p.y] : [])), attrsOf = (s) => ({
  "data-in-group": s.id,
  "data-in-emphasis": on(s.lit),
  "data-in-series": s.rank
});
function LineChart(props) {
  let {
    series,
    xType = "category",
    breaks = [],
    highlight,
    scale = "linear",
    forecastFrom,
    nowLabel = "hoje",
    step
  } = props, ctx = useChart(props), list = allValues(series), x = horizontal(series, xType, breaks, props.formatX), now = forecastFrom === void 0 ? void 0 : x.at(forecastFrom), domain = domainOf(list, scale, props.domain), at = place(domain, scale), placed = placeSeries(series, x.at, at, highlight).filter(
    (s) => s.spots.some((p) => p.y !== null)
  ), top = x.cuts.length ? 28 : 16, tips = placed.map(
    (s) => top + (100 - s.spots.filter((p) => p.y !== null).at(-1).y) / 100 * PLOT
  ), labels = stackLabels(tips, 16, top + PLOT), named = placed.length > 1, marked = placed.filter((s) => s.lit || s.rank), order = [...placed].sort((a, b) => Number(a.lit) - Number(b.lit));
  return createElement(
    Frame,
    {
      props,
      ctx,
      kind: "linhas",
      shapes: ["circle", ...placed.map((s) => SHAPE_ORDER[(s.rank ?? 1) - 1])],
      isEmpty: !placed.length,
      legend: named ? createElement(
        "ul",
        { className: "in-chart__legend", "data-in-when": "narrow" },
        placed.map(
          (s) => createElement(
            "li",
            { key: s.id },
            createElement(
              "span",
              { className: "in-chart__key", ...attrsOf(s) },
              createElement(
                "svg",
                { width: 32, height: 16, "aria-hidden": !0 },
                createElement("line", {
                  className: "in-chart__line",
                  x1: 0,
                  x2: "100%",
                  y1: "50%",
                  y2: "50%"
                })
              ),
              s.label
            )
          )
        )
      ) : null
    },
    createElement(
      Canvas,
      {
        ctx,
        label: props.description,
        yTicks: axis(ticks(domain, scale), at, ctx.format),
        xTicks: x.ticks,
        ...xType === "number" ? {} : { flow: "inline" },
        top,
        interactive: marked.length > 0,
        end: named ? createElement(
          "svg",
          {
            className: "in-chart__ends",
            width: textWidth(
              placed.map((o) => short(o)),
              16
            ),
            height: top + PLOT + 32,
            "data-in-flow": "inline",
            "aria-hidden": !0
          },
          placed.map(
            (s, i) => createElement(
              "g",
              { key: s.id, ...attrsOf(s) },
              /* Nome afastado da ponta ganha um fio até ela. */
              Math.abs(labels[i] - tips[i]) > 4 ? createElement("line", {
                className: "in-chart__leader",
                x1: 4,
                x2: 10,
                y1: round(tips[i]),
                y2: labels[i]
              }) : null,
              createElement(
                "text",
                {
                  className: "in-chart__text",
                  x: 12,
                  y: labels[i],
                  dy: "0.35em"
                },
                short(s)
              )
            )
          )
        ) : null
      },
      cutMarks(x.cuts),
      now === void 0 ? null : createElement(
        "g",
        { "aria-hidden": !0 },
        createElement("line", {
          className: "in-chart__leader",
          x1: pct(now),
          x2: pct(now),
          y1: 0,
          y2: "100%"
        }),
        createElement(
          "text",
          { className: "in-chart__text", x: pct(now), dx: 6, y: 10 },
          nowLabel
        )
      ),
      stretch(
        order.flatMap((s) => {
          let cuts = x.cuts.map((c) => c.at), draw = (key, spots, extra = {}) => lineOf(key, pathOf(runs(spots, cuts), step), {
            ...attrsOf(s),
            ...extra
          });
          return now === void 0 ? [draw(s.id, s.spots)] : [
            draw(s.id, s.spots.filter((p) => p.x <= now)),
            draw(`${s.id}-previsto`, s.spots.filter((p) => p.x >= now), {
              "data-in-forecast": ""
            })
          ];
        })
      ),
      marked.map((s) => spotsOf(ctx, s, x.label, now)),
      placed.filter((s) => !marked.includes(s)).map((s) => {
        let last = s.spots.filter((p) => p.y !== null).at(-1);
        return createElement("use", {
          key: `t${s.id}`,
          className: "in-chart__mark",
          "data-in-group": s.id,
          href: `#${ctx.id}-circle`,
          x: pct(last.x),
          y: pct(100 - last.y)
        });
      })
    ),
    cutList(x.cuts)
  );
}
function SmallMultiples(props) {
  let {
    series,
    xType = "category",
    breaks = [],
    highlight,
    scale = "linear",
    sharedScale = !0
  } = props, ctx = useChart(props), x = horizontal(series, xType, breaks, props.formatX), shared = domainOf(allValues(series), scale, props.domain), known = series.some((s) => s.id === highlight), edge = [
    x.ticks[0],
    x.ticks.length > 1 ? x.ticks.at(-1) : void 0
  ].filter((v) => !!v);
  return createElement(
    Frame,
    {
      props,
      ctx,
      kind: "quadros",
      shapes: ["circle"],
      isEmpty: !allValues(series).length,
      notes: [!sharedScale && ctx.t.ownScale],
      describe: !0
    },
    createElement(
      "ul",
      { className: "in-chart__panels" },
      series.map((s) => {
        let own = allValues([s]), domain = sharedScale ? shared : domainOf(own, scale), at = place(domain, scale), [p] = placeSeries([s], x.at, at, null), lit2 = !known || s.id === highlight, last = p.spots.filter((v) => v.y !== null).at(-1), text = own.length ? `${ctx.format(own[0])} → ${ctx.format(own.at(-1))}` : ctx.t.noData;
        return createElement(
          "li",
          { key: s.id, className: "in-chart__panel" },
          createElement(
            "div",
            { className: "in-chart__panel-head" },
            createElement("span", { className: "in-chart__label" }, s.label),
            createElement("span", { className: "in-chart__value" }, text)
          ),
          createElement(
            Canvas,
            {
              ctx,
              label: `${s.label}: ${text}`,
              yTicks: axis([domain[0], domain[1]], at, ctx.format),
              xTicks: edge,
              ...xType === "number" ? {} : { flow: "inline" },
              plot: 96,
              top: 8
            },
            x.cuts.map((c, i) => seamDown(`c${i}`, c.at)),
            stretch(
              lineOf(
                s.id,
                pathOf(
                  runs(
                    p.spots,
                    x.cuts.map((c) => c.at)
                  )
                ),
                { "data-in-emphasis": on(lit2) }
              )
            ),
            last ? createElement("use", {
              className: "in-chart__mark",
              "data-in-emphasis": on(lit2),
              href: `#${ctx.id}-circle`,
              x: pct(last.x),
              y: pct(100 - last.y)
            }) : null
          )
        );
      })
    ),
    cutList(x.cuts)
  );
}
function Sparkline(props) {
  let { series, xType = "category", scale = "linear" } = props, ctx = useChart(props), { t, id } = ctx, own = series.slice(0, 1), list = allValues(own), x = horizontal(own, xType, []), at = place(domainOf(list, scale, props.domain), scale), spots = own.flatMap(
    (s) => s.points.map((p) => ({ x: x.at(p.x), y: isNumber(p.y) ? at(p.y) : null }))
  ), last = spots.filter((p) => p.y !== null).at(-1), table = props.table ?? {
    columns: [ctx.t.moment, own[0]?.label ?? ""],
    rows: (own[0]?.points ?? []).map((p) => [
      x.label(p.x),
      p.y === null ? null : ctx.format(p.y)
    ])
  };
  return createElement(
    "figure",
    {
      id,
      className: "in-chart",
      "data-in-chart": "faisca",
      "aria-labelledby": `${id}-title`,
      "aria-busy": props.loading || void 0
    },
    createElement(
      "figcaption",
      { className: "in-sr-only", id: `${id}-title` },
      props.title
    ),
    props.loading ? createElement(
      "span",
      { className: "in-skeleton", "data-in-size": "spark", role: "status" },
      createElement("span", { className: "in-sr-only" }, t.loading)
    ) : last ? createElement(
      "svg",
      {
        className: "in-chart__canvas",
        width: 96,
        height: 24,
        role: "img",
        "aria-label": props.description,
        "data-in-flow": xType === "number" ? void 0 : "inline"
      },
      stretch(
        lineOf("l", pathOf(runs(spots, [])), { "data-in-emphasis": "" })
      ),
      createElement("circle", {
        className: "in-chart__tip-dot",
        "data-in-emphasis": "",
        cx: pct(last.x),
        cy: pct(100 - last.y),
        r: 3
      })
    ) : null,
    props.loading ? null : createElement(
      "span",
      { className: "in-chart__value", "data-in-muted": on(!last) },
      last ? ctx.format(list.at(-1)) : t.noData
    ),
    !props.loading && table.rows.length ? createElement(Table, { table, title: props.title, t, hidden: !0 }) : null
  );
}

// packages/react/src/charts/measures.ts
var row = (key, name, drawing, text, attrs = {}) => createElement(
  "div",
  { key, className: "in-chart__row", ...attrs },
  createElement("span", { className: "in-chart__label" }, name),
  drawing,
  createElement("span", { className: "in-chart__value" }, text)
), lit = (id, highlight) => highlight == null || id === highlight;
function IntervalChart(props) {
  let {
    items,
    unit = "ratio",
    neutral = unit === "ratio" ? 1 : 0,
    highlight
  } = props, ctx = useChart(props), { t } = ctx, ratio = unit === "ratio", text = (n) => ratio && !props.formatValue ? t.times(ctx.format(n), n) : ctx.format(n), list = items.flatMap((i) => [i.effect, i.low, i.high]).filter(isNumber), domain = props.domain ?? neutralDomain(list, neutral, unit), at = (v) => position(
    ratio ? Math.max(v, domain[0]) : v,
    domain,
    ratio ? "ratio" : "linear"
  ), seam = createElement("line", {
    className: "in-chart__seam",
    x1: pct(at(neutral)),
    x2: pct(at(neutral)),
    y1: 0,
    y2: "100%"
  });
  return createElement(
    Frame,
    {
      props,
      ctx,
      kind: "intervalos",
      shapes: ["circle"],
      isEmpty: !items.length,
      skeleton: items.length || 4,
      describe: !0
    },
    createElement(
      "div",
      { className: "in-chart__rows" },
      items.map((item) => {
        let { effect, low, high } = item;
        if (!isNumber(effect) || !isNumber(low) || !isNumber(high))
          return row(
            item.id,
            item.label,
            createElement(
              "svg",
              {
                className: "in-chart__canvas",
                role: "img",
                "aria-label": `${item.label}: ${t.noData}`
              },
              seam
            ),
            createElement("span", null, t.noData),
            { "data-in-muted": "" }
          );
        let verdict = low <= neutral && high >= neutral ? "none" : item.verdict ?? "direction", answer = verdict === "none" != ((item.verdict ?? verdict) === "none") || !item.verdictLabel ? { none: t.luck, direction: t.direction, firm: t.firm }[verdict] : item.verdictLabel;
        return row(
          item.id,
          item.label,
          createElement(
            "svg",
            {
              className: "in-chart__canvas",
              role: "img",
              "aria-label": `${item.label}: ${t.range(text(effect), ctx.format(low), ctx.format(high))}. ${answer.charAt(0).toUpperCase()}${answer.slice(1)}.`
            },
            seam,
            createElement("line", {
              className: "in-chart__interval",
              x1: pct(at(low)),
              x2: pct(at(high)),
              y1: "50%",
              y2: "50%"
            }),
            createElement("use", {
              className: "in-chart__mark",
              "data-in-verdict": verdict,
              "data-in-emphasis": on(
                verdict !== "none" && lit(item.id, highlight)
              ),
              href: `#${ctx.id}-circle`,
              x: pct(at(effect)),
              y: "50%"
            })
          ),
          createElement(
            Fragment,
            null,
            createElement("span", null, text(effect)),
            createElement("small", null, answer)
          ),
          { "data-in-emphasis": on(item.id === highlight) }
        );
      }),
      createElement(RowAxis, {
        ticks: [
          { at: at(domain[0]), label: ctx.format(domain[0]) },
          { at: at(neutral), label: t.neutral },
          { at: at(domain[1]), label: ctx.format(domain[1]) }
        ]
      })
    )
  );
}
var percent = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  maximumFractionDigits: 0
});
function ChanceBars(props) {
  let { items, phrasing = "in-ten", highlight } = props, ctx = useChart(props), { t } = ctx, say = (chance) => {
    if (phrasing === "percent") return percent.format(chance);
    let { n, edge } = inTen(chance);
    return edge === "low" ? t.belowOneInTen : edge === "high" ? t.aboveNineInTen : t.inTen(n);
  }, share = (n) => pct(Math.min(1, Math.max(0, n)) * 100);
  return createElement(
    Frame,
    {
      props,
      ctx,
      kind: "barras-chance",
      isEmpty: !items.length,
      skeleton: items.length || 4,
      describe: !0
    },
    createElement(
      "div",
      { className: "in-chart__rows" },
      items.map((item) => {
        let now = isNumber(item.chance) ? say(item.chance) : t.noData, facts = [isNumber(item.previous) ? t.before(say(item.previous)) : null, item.detail].filter(Boolean).join(", ");
        return row(
          item.id,
          item.label,
          createElement(
            "svg",
            {
              className: "in-chart__canvas",
              role: "img",
              "aria-label": [`${item.label}: ${now}`, facts].filter(Boolean).join(", ")
            },
            isNumber(item.chance) ? createElement(
              "svg",
              { y: "50%", overflow: "visible" },
              createElement("rect", {
                className: "in-chart__track",
                y: -6,
                width: "100%",
                height: 12,
                rx: 2
              }),
              createElement("rect", {
                className: "in-chart__bar",
                "data-in-emphasis": on(lit(item.id, highlight)),
                y: -6,
                width: share(item.chance),
                height: 12,
                rx: 2
              }),
              isNumber(item.previous) ? createElement("line", {
                className: "in-chart__seam",
                x1: share(item.previous),
                x2: share(item.previous),
                y1: -11,
                y2: 11
              }) : null
            ) : null
          ),
          createElement(
            Fragment,
            null,
            createElement("span", null, now),
            facts ? createElement("small", null, facts) : null
          ),
          {
            "data-in-emphasis": on(item.id === highlight),
            "data-in-muted": on(!isNumber(item.chance))
          }
        );
      })
    )
  );
}
function SampleProgress(props) {
  let { items, form = "slots", highlight } = props, ctx = useChart(props), { t, format } = ctx;
  return createElement(
    Frame,
    {
      props,
      ctx,
      kind: "progresso",
      isEmpty: !items.length,
      skeleton: items.length || 4,
      describe: !0
    },
    createElement(
      "div",
      { className: "in-chart__rows" },
      items.map((item) => {
        let current = Math.max(0, item.current), slots = form === "slots" && Number.isInteger(item.target) && item.target > 0 && item.target <= 12, max = Math.max(current, item.target, 1), text = t.progress(format(item.current), format(item.target)), emphasis = on(lit(item.id, highlight));
        return row(
          item.id,
          item.label,
          createElement(
            "svg",
            {
              className: "in-chart__canvas",
              role: "img",
              "aria-label": [`${item.label}: ${text}`, item.detail].filter(Boolean).join(", ")
            },
            createElement(
              "svg",
              { y: "50%", overflow: "visible" },
              slots ? Array.from(
                { length: item.target },
                (_, i) => createElement("rect", {
                  key: i,
                  className: "in-chart__slot",
                  "data-in-filled": on(i < Math.floor(current)),
                  "data-in-emphasis": emphasis,
                  x: 1 + i * 16,
                  y: -6,
                  width: 12,
                  height: 12,
                  rx: 2
                })
              ) : [
                createElement("rect", {
                  key: "t",
                  className: "in-chart__track",
                  y: -6,
                  width: "100%",
                  height: 12,
                  rx: 2
                }),
                createElement("rect", {
                  key: "b",
                  className: "in-chart__bar",
                  "data-in-emphasis": emphasis,
                  y: -6,
                  width: pct(current / max * 100),
                  height: 12,
                  rx: 2
                }),
                createElement("line", {
                  key: "m",
                  className: "in-chart__seam",
                  x1: pct(item.target / max * 100),
                  x2: pct(item.target / max * 100),
                  y1: -11,
                  y2: 11
                })
              ]
            )
          ),
          createElement(
            Fragment,
            null,
            createElement("span", null, text),
            item.detail ? createElement("small", null, item.detail) : null
          ),
          { "data-in-emphasis": on(item.id === highlight) }
        );
      })
    )
  );
}
var SMALLEST = 220;
function StageChart(props) {
  let { stages, items, highlight, scale = "linear" } = props, ctx = useChart(props), { t } = ctx, shape = (i) => SHAPE_ORDER[i % SHAPE_ORDER.length], some = stages.some((s) => items.some((i) => isNumber(i.values[s.id])));
  return createElement(
    Frame,
    {
      props,
      ctx,
      kind: "etapas",
      shapes: items.map((_, i) => shape(i)),
      isEmpty: !some,
      describe: !0,
      legend: stages.some((s) => s.normal) ? createElement(
        "ul",
        { className: "in-chart__legend" },
        legendSample("band", t.normalRange)
      ) : null
    },
    createElement(
      "ol",
      { className: "in-chart__stages" },
      stages.map((stage) => {
        let format = stage.formatValue ?? ctx.format, tight = stage.formatValue ?? props.formatValue ?? compact, own = items.flatMap((item, i) => {
          let value2 = item.values[stage.id];
          return isNumber(value2) ? [{ item, i, value: value2 }] : [];
        }), absent = items.filter((item) => !isNumber(item.values[stage.id])), band = stage.normal, domain = domainOf(
          [...own.map((o) => o.value), ...band ? [band.low, band.high] : []],
          scale
        ), at = place(domain, scale), flag = (v) => band && v < band.low ? ["↓", t.below] : band && v > band.high ? ["↑", t.above] : null, names = stackLabels(
          own.map((o) => (100 - at(o.value)) / 100 * PLOT),
          16,
          PLOT
        ), tracks = [], track = own.map((o) => {
          let y = (100 - at(o.value)) / 100 * PLOT, free = tracks.findIndex(
            (ys) => ys.every((other) => Math.abs(other - y) >= 12)
          ), k = free < 0 ? tracks.length : free;
          return (tracks[k] ??= []).push(y), k;
        }), left = 14 + (Math.max(1, tracks.length) - 1) * 12, yTicks = axis(ticks(domain, scale), at, tight), room = (SMALLEST - textWidth(yTicks.map((tick) => tick.label)) - left - 18) / LETTER, lines = own.map(({ item, value: value2 }) => {
          let [arrow, word] = flag(value2) ?? [], text = arrow ? `${tight(value2)} ${arrow}` : tight(value2);
          return {
            name: short(item, Math.floor(room - text.length - 1)),
            text,
            word: word ? ` ${word}` : "",
            full: [item.label, format(value2), arrow, word].filter(Boolean).join(" ")
          };
        });
        return createElement(
          "li",
          { key: stage.id, className: "in-chart__stage" },
          createElement(
            "div",
            { className: "in-chart__panel-head" },
            createElement("span", { className: "in-chart__label" }, stage.label),
            createElement("small", null, stage.unit)
          ),
          own.length ? createElement(
            Canvas,
            {
              ctx,
              label: `${stage.label}, ${stage.unit}: ${lines.map((l) => l.full).join("; ")}`,
              yTicks,
              xTicks: [],
              before: band ? createElement("rect", {
                className: "in-chart__band",
                width: "100%",
                y: pct(100 - at(band.high)),
                height: pct(Math.max(1, at(band.high) - at(band.low)))
              }) : null
            },
            own.map(({ item, i, value: value2 }, k) => {
              let y = 100 - at(value2), emphasis = on(
                item.id === highlight || highlight == null && items.length === 1
              );
              return createElement(
                "g",
                { key: item.id, "data-in-emphasis": emphasis },
                Math.abs(names[k] - y / 100 * PLOT) > 4 ? createElement("line", {
                  className: "in-chart__leader",
                  x1: left + 8,
                  x2: left + 16,
                  y1: pct(y),
                  y2: names[k]
                }) : null,
                createElement("use", {
                  className: "in-chart__mark",
                  "data-in-emphasis": emphasis,
                  href: `#${ctx.id}-${shape(i)}`,
                  x: 14 + track[k] * 12,
                  y: pct(y)
                }),
                createElement(
                  "text",
                  {
                    className: "in-chart__text",
                    x: left + 18,
                    y: names[k],
                    dy: "0.35em"
                  },
                  lines[k].name,
                  " ",
                  createElement(
                    "tspan",
                    { className: "in-chart__number" },
                    lines[k].text,
                    lines[k].word ? createElement(
                      "tspan",
                      { className: "in-chart__word" },
                      lines[k].word
                    ) : null
                  )
                )
              );
            })
          ) : createElement("p", { className: "in-chart__absent" }, t.noData),
          own.length && absent.length ? createElement(
            "p",
            { className: "in-chart__absent" },
            `${t.noData}: ${absent.map((a) => a.label).join(", ")}`
          ) : null
        );
      })
    )
  );
}
function matrixCell(ctx, cell, mode, max) {
  let { t, format } = ctx, count2 = cell?.count ?? null, mark = cell?.mark;
  return cell && count2 === null ? { level: 0, mark, body: createElement("small", null, cell.text ?? t.noData) } : !cell || !count2 ? {
    level: 0,
    mark,
    empty: !0,
    body: mark === "planned" ? createElement("small", null, cell?.text ?? t.planned) : createElement("span", { className: "in-sr-only" }, t.cellEmpty)
  } : mode === "check" ? mark === "diverged" ? {
    level: 0,
    mark,
    body: createElement(
      Fragment,
      null,
      createElement("span", { className: "in-sr-only" }, `${t.diverged}: `),
      createElement("span", null, cell.text ?? t.diverged)
    )
  } : {
    level: 0,
    mark,
    body: createElement(
      Fragment,
      null,
      createElement(
        "span",
        { "aria-hidden": !0, className: "in-chart__quiet" },
        "·"
      ),
      createElement("span", { className: "in-sr-only" }, t.matched)
    )
  } : {
    level: level(count2, max),
    mark,
    body: createElement(
      Fragment,
      null,
      createElement("span", null, cell.text ?? format(count2)),
      cell.text ? createElement("small", null, t.count(count2)) : null,
      mark === "highlight" ? createElement("span", { className: "in-sr-only" }, `, ${t.highlighted}`) : null,
      mark === "planned" ? createElement("small", null, t.planned) : null
    )
  };
}
function MatrixChart(props) {
  let { rows, columns, cells, mode = "quantity", highlight } = props, ctx = useChart(props), { t, format } = ctx, byPlace = new Map(cells.map((c) => [`${c.row}
${c.column}`, c])), max = Math.max(0, ...cells.map((c) => c.count ?? 0)), levels = /* @__PURE__ */ new Map();
  if (mode !== "check") {
    for (let c of cells)
      if (c.count) {
        let l = level(c.count, max), [a, b] = levels.get(l) ?? [c.count, c.count];
        levels.set(l, [Math.min(a, c.count), Math.max(b, c.count)]);
      }
  }
  return createElement(
    Frame,
    {
      props,
      ctx,
      kind: "matriz",
      isEmpty: !rows.length || !columns.length || !cells.length,
      skeleton: rows.length || 4,
      describe: !0,
      legend: levels.size ? createElement(
        "ul",
        { className: "in-chart__legend" },
        [...levels].sort(([a], [b]) => a - b).map(
          ([l, [a, b]]) => createElement(
            "li",
            { key: l },
            createElement(
              "span",
              { className: "in-chart__sample" },
              createElement("span", {
                className: "in-chart__swatch",
                "data-in-level": l,
                "aria-hidden": !0
              }),
              a === b ? t.count(a) : t.span(format(a), t.count(b))
            )
          )
        )
      ) : null
    },
    createElement(
      "div",
      {
        className: "in-chart__scroll",
        role: "group",
        "aria-labelledby": `${ctx.id}-title`,
        tabIndex: 0
      },
      createElement(
        "table",
        {
          className: "in-chart__matrix",
          "data-in-mode": mode,
          "data-in-sort": "off"
        },
        createElement(
          "thead",
          null,
          createElement(
            "tr",
            null,
            createElement("td", null),
            columns.map(
              (c) => createElement(
                "th",
                {
                  key: c.id,
                  scope: "col",
                  "data-in-emphasis": on(c.id === highlight)
                },
                c.label
              )
            )
          )
        ),
        createElement(
          "tbody",
          null,
          rows.map(
            (r) => createElement(
              "tr",
              { key: r.id },
              createElement(
                "th",
                { scope: "row", "data-in-emphasis": on(r.id === highlight) },
                r.label
              ),
              columns.map((c) => {
                let cell = matrixCell(
                  ctx,
                  byPlace.get(`${r.id}
${c.id}`),
                  mode,
                  max
                );
                return createElement(
                  "td",
                  {
                    key: c.id,
                    "data-in-level": cell.level || void 0,
                    "data-in-mark": cell.mark,
                    "data-in-empty": on(cell.empty)
                  },
                  createElement("div", { className: "in-chart__cell" }, cell.body)
                );
              })
            )
          )
        )
      )
    )
  );
}

// <stdin>
var el = createElement, part = (type) => (props, ...content) => createElement(type, props, ...content), Button3 = part(("Button" in src_exports ? src_exports : charts_exports).Button), IconButton2 = part(("IconButton" in src_exports ? src_exports : charts_exports).IconButton), TextField2 = part(("TextField" in src_exports ? src_exports : charts_exports).TextField), PasswordField2 = part(("PasswordField" in src_exports ? src_exports : charts_exports).PasswordField), CodeField2 = part(("CodeField" in src_exports ? src_exports : charts_exports).CodeField), Textarea2 = part(("Textarea" in src_exports ? src_exports : charts_exports).Textarea), Select2 = part(("Select" in src_exports ? src_exports : charts_exports).Select), MultiSelect2 = part(("MultiSelect" in src_exports ? src_exports : charts_exports).MultiSelect), Search2 = part(("Search" in src_exports ? src_exports : charts_exports).Search), Checkbox2 = part(("Checkbox" in src_exports ? src_exports : charts_exports).Checkbox), Radio2 = part(("Radio" in src_exports ? src_exports : charts_exports).Radio), Switch2 = part(("Switch" in src_exports ? src_exports : charts_exports).Switch), FileField2 = part(("FileField" in src_exports ? src_exports : charts_exports).FileField), ThemeChoice2 = part(("ThemeChoice" in src_exports ? src_exports : charts_exports).ThemeChoice), DatePicker2 = part(("DatePicker" in src_exports ? src_exports : charts_exports).DatePicker), TimePicker2 = part(("TimePicker" in src_exports ? src_exports : charts_exports).TimePicker), Form2 = part(("Form" in src_exports ? src_exports : charts_exports).Form), FormSection2 = part(("FormSection" in src_exports ? src_exports : charts_exports).FormSection), FormFooter2 = part(("FormFooter" in src_exports ? src_exports : charts_exports).FormFooter), InlineEdit2 = part(("InlineEdit" in src_exports ? src_exports : charts_exports).InlineEdit), Badge2 = part(("Badge" in src_exports ? src_exports : charts_exports).Badge), Tag2 = part(("Tag" in src_exports ? src_exports : charts_exports).Tag), Avatar2 = part(("Avatar" in src_exports ? src_exports : charts_exports).Avatar), AvatarGroup2 = part(("AvatarGroup" in src_exports ? src_exports : charts_exports).AvatarGroup), Card3 = part(("Card" in src_exports ? src_exports : charts_exports).Card), CardHeader2 = part(("CardHeader" in src_exports ? src_exports : charts_exports).CardHeader), CardBody2 = part(("CardBody" in src_exports ? src_exports : charts_exports).CardBody), CardFooter2 = part(("CardFooter" in src_exports ? src_exports : charts_exports).CardFooter), Panel2 = part(("Panel" in src_exports ? src_exports : charts_exports).Panel), Heading2 = part(("Heading" in src_exports ? src_exports : charts_exports).Heading), Text2 = part(("Text" in src_exports ? src_exports : charts_exports).Text), Code2 = part(("Code" in src_exports ? src_exports : charts_exports).Code), CodeBlock2 = part(("CodeBlock" in src_exports ? src_exports : charts_exports).CodeBlock), List2 = part(("List" in src_exports ? src_exports : charts_exports).List), Grid2 = part(("Grid" in src_exports ? src_exports : charts_exports).Grid), Dialog2 = part(("Dialog" in src_exports ? src_exports : charts_exports).Dialog), Drawer2 = part(("Drawer" in src_exports ? src_exports : charts_exports).Drawer), Tooltip2 = part(("Tooltip" in src_exports ? src_exports : charts_exports).Tooltip), Popover2 = part(("Popover" in src_exports ? src_exports : charts_exports).Popover), Alert3 = part(("Alert" in src_exports ? src_exports : charts_exports).Alert), Banner2 = part(("Banner" in src_exports ? src_exports : charts_exports).Banner), Toast2 = part(("Toast" in src_exports ? src_exports : charts_exports).Toast), Failure2 = part(("Failure" in src_exports ? src_exports : charts_exports).Failure), Progress2 = part(("Progress" in src_exports ? src_exports : charts_exports).Progress), Spinner2 = part(("Spinner" in src_exports ? src_exports : charts_exports).Spinner), Skeleton2 = part(("Skeleton" in src_exports ? src_exports : charts_exports).Skeleton), Navigation2 = part(("Navigation" in src_exports ? src_exports : charts_exports).Navigation), SideNav2 = part(("SideNav" in src_exports ? src_exports : charts_exports).SideNav), SectionNav2 = part(("SectionNav" in src_exports ? src_exports : charts_exports).SectionNav), Breadcrumbs2 = part(("Breadcrumbs" in src_exports ? src_exports : charts_exports).Breadcrumbs), Tabs2 = part(("Tabs" in src_exports ? src_exports : charts_exports).Tabs), Pagination2 = part(("Pagination" in src_exports ? src_exports : charts_exports).Pagination), Kpi2 = part(("Kpi" in src_exports ? src_exports : charts_exports).Kpi), Mechanism2 = part(("Mechanism" in src_exports ? src_exports : charts_exports).Mechanism), Reading2 = part(("Reading" in src_exports ? src_exports : charts_exports).Reading), DataTable2 = part(("DataTable" in src_exports ? src_exports : charts_exports).DataTable), MonthCalendar2 = part(("MonthCalendar" in src_exports ? src_exports : charts_exports).MonthCalendar), Chart2 = part(("Chart" in src_exports ? src_exports : charts_exports).Chart), DotChart2 = part(("DotChart" in src_exports ? src_exports : charts_exports).DotChart), StripChart2 = part(("StripChart" in src_exports ? src_exports : charts_exports).StripChart), IntervalChart2 = part(("IntervalChart" in src_exports ? src_exports : charts_exports).IntervalChart), LineChart2 = part(("LineChart" in src_exports ? src_exports : charts_exports).LineChart), EventTimeline2 = part(("EventTimeline" in src_exports ? src_exports : charts_exports).EventTimeline), SmallMultiples2 = part(("SmallMultiples" in src_exports ? src_exports : charts_exports).SmallMultiples), StageChart2 = part(("StageChart" in src_exports ? src_exports : charts_exports).StageChart), MatrixChart2 = part(("MatrixChart" in src_exports ? src_exports : charts_exports).MatrixChart), ChanceBars2 = part(("ChanceBars" in src_exports ? src_exports : charts_exports).ChanceBars), SampleProgress2 = part(("SampleProgress" in src_exports ? src_exports : charts_exports).SampleProgress), ScatterChart2 = part(("ScatterChart" in src_exports ? src_exports : charts_exports).ScatterChart), Sparkline2 = part(("Sparkline" in src_exports ? src_exports : charts_exports).Sparkline), PageTemplate2 = part(("PageTemplate" in src_exports ? src_exports : charts_exports).PageTemplate), AppShell2 = part(("AppShell" in src_exports ? src_exports : charts_exports).AppShell), SystemShell2 = part(("SystemShell" in src_exports ? src_exports : charts_exports).SystemShell), LoginTemplate2 = part(("LoginTemplate" in src_exports ? src_exports : charts_exports).LoginTemplate), SignupTemplate2 = part(("SignupTemplate" in src_exports ? src_exports : charts_exports).SignupTemplate), ForgotPasswordTemplate2 = part(("ForgotPasswordTemplate" in src_exports ? src_exports : charts_exports).ForgotPasswordTemplate), NewPasswordTemplate2 = part(("NewPasswordTemplate" in src_exports ? src_exports : charts_exports).NewPasswordTemplate), VerifyCodeTemplate2 = part(("VerifyCodeTemplate" in src_exports ? src_exports : charts_exports).VerifyCodeTemplate), AccessFrame2 = part(("AccessFrame" in src_exports ? src_exports : charts_exports).AccessFrame), DashboardTemplate2 = part(("DashboardTemplate" in src_exports ? src_exports : charts_exports).DashboardTemplate), MasterDetailTemplate2 = part(("MasterDetailTemplate" in src_exports ? src_exports : charts_exports).MasterDetailTemplate), SettingsTemplate2 = part(("SettingsTemplate" in src_exports ? src_exports : charts_exports).SettingsTemplate), DataTemplate2 = part(("DataTemplate" in src_exports ? src_exports : charts_exports).DataTemplate), EmptyState2 = part(("EmptyState" in src_exports ? src_exports : charts_exports).EmptyState), ErrorTemplate2 = part(("ErrorTemplate" in src_exports ? src_exports : charts_exports).ErrorTemplate), SortHeader2 = part(("SortHeader" in src_exports ? src_exports : charts_exports).SortHeader), ThemeToggle2 = part(("ThemeToggle" in src_exports ? src_exports : charts_exports).ThemeToggle);
export {
  AccessFrame2 as AccessFrame,
  Alert3 as Alert,
  AppShell2 as AppShell,
  Avatar2 as Avatar,
  AvatarGroup2 as AvatarGroup,
  Badge2 as Badge,
  Banner2 as Banner,
  Breadcrumbs2 as Breadcrumbs,
  Button3 as Button,
  Card3 as Card,
  CardBody2 as CardBody,
  CardFooter2 as CardFooter,
  CardHeader2 as CardHeader,
  ChanceBars2 as ChanceBars,
  Chart2 as Chart,
  Checkbox2 as Checkbox,
  Code2 as Code,
  CodeBlock2 as CodeBlock,
  CodeField2 as CodeField,
  DashboardTemplate2 as DashboardTemplate,
  DataTable2 as DataTable,
  DataTemplate2 as DataTemplate,
  DatePicker2 as DatePicker,
  Dialog2 as Dialog,
  DotChart2 as DotChart,
  Drawer2 as Drawer,
  EmptyState2 as EmptyState,
  ErrorTemplate2 as ErrorTemplate,
  EventTimeline2 as EventTimeline,
  Failure2 as Failure,
  FileField2 as FileField,
  ForgotPasswordTemplate2 as ForgotPasswordTemplate,
  Form2 as Form,
  FormFooter2 as FormFooter,
  FormSection2 as FormSection,
  Grid2 as Grid,
  Heading2 as Heading,
  Html,
  IconButton2 as IconButton,
  InlineEdit2 as InlineEdit,
  IntervalChart2 as IntervalChart,
  Kpi2 as Kpi,
  LineChart2 as LineChart,
  List2 as List,
  LoginTemplate2 as LoginTemplate,
  MasterDetailTemplate2 as MasterDetailTemplate,
  MatrixChart2 as MatrixChart,
  Mechanism2 as Mechanism,
  MonthCalendar2 as MonthCalendar,
  MultiSelect2 as MultiSelect,
  Navigation2 as Navigation,
  NewPasswordTemplate2 as NewPasswordTemplate,
  PageTemplate2 as PageTemplate,
  Pagination2 as Pagination,
  Panel2 as Panel,
  PasswordField2 as PasswordField,
  Popover2 as Popover,
  Progress2 as Progress,
  Radio2 as Radio,
  Reading2 as Reading,
  SampleProgress2 as SampleProgress,
  ScatterChart2 as ScatterChart,
  Search2 as Search,
  SectionNav2 as SectionNav,
  Select2 as Select,
  SettingsTemplate2 as SettingsTemplate,
  SideNav2 as SideNav,
  SignupTemplate2 as SignupTemplate,
  Skeleton2 as Skeleton,
  SmallMultiples2 as SmallMultiples,
  SortHeader2 as SortHeader,
  Sparkline2 as Sparkline,
  Spinner2 as Spinner,
  StageChart2 as StageChart,
  StripChart2 as StripChart,
  Switch2 as Switch,
  SystemShell2 as SystemShell,
  Tabs2 as Tabs,
  Tag2 as Tag,
  Text2 as Text,
  TextField2 as TextField,
  Textarea2 as Textarea,
  ThemeChoice2 as ThemeChoice,
  ThemeToggle2 as ThemeToggle,
  TimePicker2 as TimePicker,
  Toast2 as Toast,
  Tooltip2 as Tooltip,
  VerifyCodeTemplate2 as VerifyCodeTemplate,
  confidenceFrom,
  el,
  idPrefix,
  raw
};
