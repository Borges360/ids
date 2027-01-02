/* O que os componentes usam do React, para virar texto HTML sem React.
   Só existe dentro do inteiro-html.js: a montagem troca "react" por este módulo. */
type Props = Record<string, unknown> & { children?: unknown };
type Component = (props: Props) => unknown;
type Type = string | symbol | Component;

export const Fragment = Symbol("Fragment");
const RAW = Symbol("raw");

/** Um pedaço de HTML. Vira texto onde for usado: `innerHTML`, template ou `String(...)`. */
export class Html {
  type: Type;
  props: Props;
  key: string | null;
  constructor(type: Type, props: Props, key: string | null) {
    this.type = type;
    this.props = props;
    this.key = key;
  }
  toString(): string {
    return render(this);
  }
  toJSON(): string {
    return render(this);
  }
}

export function createElement(
  type: Type,
  props?: Props | null,
  ...children: unknown[]
): Html {
  const { key, ref: _ref, ...rest } = props ?? {};
  if (children.length)
    rest.children = children.length === 1 ? children[0] : children;
  return new Html(type, rest, key == null ? null : String(key));
}
/** HTML já pronto e confiável, como um ícone do produto. Nunca passe texto de usuário. */
export const raw = (html: string): Html =>
  new Html(RAW, { children: html }, null);

export const isValidElement = (node: unknown): node is Html =>
  node instanceof Html;
export const Children = {
  toArray(children: unknown): unknown[] {
    return (Array.isArray(children) ? children.flat(Infinity) : [children])
      .filter((child) => child != null && typeof child !== "boolean")
      .map((child, index) =>
        child instanceof Html && child.key === null
          ? new Html(child.type, child.props, `.${index}`)
          : child,
      );
  },
};

/* ---- Contexto e estado ---- */
interface Context {
  (props: Props): unknown;
  Provider: Component;
  stack: unknown[];
}
const providers = new WeakMap<object, Context>();
export function createContext(initial: unknown): Context {
  const context = ((props: Props) => props.children) as Context;
  context.stack = [initial];
  context.Provider = (props) => props.children;
  providers.set(context.Provider, context);
  return context;
}
export const useContext = (context: Context) => context.stack.at(-1);

/* Dois pedaços na mesma página, gerados em momentos diferentes, não podem repetir id. */
let seed = Math.random().toString(36).slice(2, 7);
let count = 0;
/** Fixa o começo dos ids. Use em teste ou quando a saída precisa ser sempre igual. */
export function idPrefix(value: string): void {
  seed = value;
  count = 0;
}
export const useId = () => `in-${seed}-${(count++).toString(36)}`;
export const useState = (initial: unknown) => [
  typeof initial === "function" ? (initial as () => unknown)() : initial,
  () => {},
];
export const useRef = (current: unknown) => ({ current });
export const useEffect = () => {};
export const useLayoutEffect = useEffect;
export const useMemo = (make: () => unknown) => make();

/* ---- Texto ---- */
const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};
const escape = (value: unknown) =>
  String(value).replace(/[&<>"]/g, (char) => ESCAPES[char]!);
const VOID = new Set("area br col embed hr img input link meta source track wbr".split(" "));
const NAMES: Record<string, string> = {
  className: "class",
  htmlFor: "for",
  defaultValue: "value",
  defaultChecked: "checked",
};
/** Atributos do SVG com hífen. Os outros, como `viewBox`, ficam como estão. */
const HYPHEN = /^(?:stroke|text|vector|fill|clip|font|stop|marker|dominant)[A-Z]/;
const SVG_CASE = /^(?:viewBox|preserveAspectRatio|textLength|markerWidth|markerHeight)$/;
const attribute = (name: string) =>
  NAMES[name] ??
  (HYPHEN.test(name) && !SVG_CASE.test(name)
    ? name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
    : SVG_CASE.test(name) || name.includes("-")
      ? name
      : name.toLowerCase());
/** Nestes, `true` e `false` são texto. Nos outros, são presença e ausência. */
const textual = (name: string) =>
  /^(?:aria|data)-/.test(name) || name === "spellcheck";
const style = (value: object) =>
  Object.entries(value)
    .filter(([, v]) => v != null && v !== "")
    .map(
      ([name, v]) =>
        `${name.startsWith("--") ? name : name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${v}`,
    )
    .join(";");

function attributes(tag: string, props: Props): string {
  let text = "";
  for (const [key, value] of Object.entries(props)) {
    if (
      value == null ||
      key === "children" ||
      typeof value === "function" ||
      /^on[A-Z]/.test(key) ||
      (/^(?:value|defaultValue)$/.test(key) && /^(?:select|textarea)$/.test(tag))
    )
      continue;
    const name = attribute(key);
    // Endereço vindo de dado não pode virar código.
    if (/^(?:href|src|action|formaction|xlink:href)$/.test(name) && /^[\s\u0000-\u001f]*javascript:/i.test(String(value)))
      continue;
    if (!/^[A-Za-z_:][\w:.-]*$/.test(name)) continue;
    if (typeof value === "boolean" && !textual(name)) {
      if (value) text += ` ${name}=""`;
    } else
      text += ` ${name}="${escape(key === "style" ? style(value as object) : value)}"`;
  }
  return text;
}

export function render(node: unknown, chosen?: unknown): string {
  if (node == null || typeof node === "boolean") return "";
  if (Array.isArray(node)) return node.map((n) => render(n, chosen)).join("");
  if (!(node instanceof Html)) return escape(node);
  const { type, props } = node;
  if (type === RAW) return String(props.children);
  if (type === Fragment) return render(props.children, chosen);
  if (typeof type === "function") {
    const context = providers.get(type);
    if (!context) return render(type(props), chosen);
    context.stack.push(props.value);
    try {
      return render(props.children, chosen);
    } finally {
      context.stack.pop();
    }
  }
  const tag = String(type);
  const value = props.value ?? props.defaultValue;
  let extra = "";
  // O HTML marca a opção, e não o `select`.
  if (tag === "option" && chosen !== undefined)
    if ((Array.isArray(chosen) ? chosen : [chosen]).map(String).includes(String(props.value)))
      extra = ' selected=""';
  const open = `<${tag}${attributes(tag, props)}${extra}>`;
  if (VOID.has(tag)) return open;
  const inner =
    tag === "textarea"
      ? escape(value ?? "")
      : render(props.children, tag === "select" ? value : chosen);
  return `${open}${inner}</${tag}>`;
}
/* Formas que o JSX compilado chama. */
export const jsx = (type: Type, props: Props, key?: string): Html =>
  new Html(type, props, key ?? null);
export const jsxs = jsx;
