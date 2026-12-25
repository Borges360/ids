/* Dica, setas do teclado, destaque pela legenda e aviso de mudança. O gráfico é completo sem isto.
   Fonte única: o React usa este módulo e scripts/generate-charts.mjs gera o inteiro-charts.js dele. */

interface State {
  tip: HTMLElement | null;
  active: Element | null;
  /** `undefined`: destaque original. `null`: nenhum. */
  picked: string | null | undefined;
}
const KEY = Symbol.for("inteiro.charts");
type Enhanced = HTMLElement & { [KEY]?: State };
const NEAR = { mouse: 16, touch: 32 };

const all = <T extends Element = HTMLElement>(
  root: ParentNode,
  selector: string,
) => Array.from(root.querySelectorAll<T>(selector));
const itemsOf = (figure: Element) => all<SVGElement>(figure, ".in-chart__item");
const keysOf = (figure: Element) =>
  all(figure, ".in-chart__key[data-in-group]");
const centre = (item: Element) => {
  const box = item.querySelector(".in-chart__hit")!.getBoundingClientRect();
  return {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
    r: box.height / 2,
  };
};
const nearest = (figure: Element, event: MouseEvent, reach: number) => {
  let best: SVGElement | null = null;
  let distance = reach;
  for (const item of itemsOf(figure)) {
    const c = centre(item);
    const d = Math.hypot(c.x - event.clientX, c.y - event.clientY);
    if (d <= distance) [best, distance] = [item, d];
  }
  return best;
};

function hide(figure: Enhanced) {
  const state = figure[KEY]!;
  state.active?.removeAttribute("data-in-active");
  state.active = null;
  if (state.tip) state.tip.hidden = true;
}
function show(figure: Enhanced, item: Element) {
  const state = figure[KEY]!;
  if (state.active === item && state.tip && !state.tip.hidden) return;
  hide(figure);
  state.active = item;
  item.setAttribute("data-in-active", "");
  let tip = state.tip;
  if (!tip?.isConnected) {
    tip = document.createElement("div");
    tip.className = "in-tooltip in-chart__tip";
    /* O nome da marca já diz o mesmo ao leitor de tela. */
    tip.setAttribute("aria-hidden", "true");
    figure.append(tip);
    state.tip = tip;
  }
  const full = item.getAttribute("aria-label") ?? "";
  const name = item.getAttribute("data-in-name") ?? "";
  const strong = document.createElement("strong");
  strong.textContent = name || full;
  const rest = document.createElement("span");
  rest.textContent =
    name && full.startsWith(name)
      ? full.slice(name.length).replace(/^,\s*/, "")
      : "";
  tip.replaceChildren(strong, rest);
  tip.hidden = false;
  /* CSSOM: permitido por style-src 'self', ao contrário de style="". */
  const box = figure.getBoundingClientRect();
  const c = centre(item);
  const left = c.x - box.left - tip.offsetWidth / 2;
  const above = c.y - box.top - tip.offsetHeight - 10;
  tip.style.left = `${Math.max(0, Math.min(left, box.width - tip.offsetWidth))}px`;
  tip.style.top = `${c.y - tip.offsetHeight - 10 < 0 ? c.y - box.top + 10 : above}px`;
}

function rove(figure: Element, target?: Element | null) {
  const items = itemsOf(figure);
  if (!items.length) return;
  const current =
    target ??
    items.find((i) => i.getAttribute("tabindex") === "0") ??
    items[0]!;
  for (const item of items)
    item.setAttribute("tabindex", item === current ? "0" : "-1");
  /* Com as marcas no teclado, a caixa que rola não precisa de outra parada. */
  figure
    .querySelectorAll(".in-chart__scroll:has(.in-chart__item)[tabindex]")
    .forEach((box) => box.removeAttribute("tabindex"));
}

function paint(figure: Enhanced) {
  const { picked } = figure[KEY]!;
  const keys = keysOf(figure);
  for (const key of keys) {
    const group = key.dataset.inGroup;
    key.setAttribute("role", "button");
    key.setAttribute("tabindex", "0");
    key.setAttribute(
      "aria-pressed",
      String(
        picked === undefined
          ? key.hasAttribute("data-in-emphasis")
          : picked === group,
      ),
    );
  }
  for (const node of all(figure, "[data-in-group]"))
    if (picked === undefined) node.removeAttribute("data-in-picked");
    else
      node.setAttribute(
        "data-in-picked",
        node.getAttribute("data-in-group") === picked ? "on" : "off",
      );
}
function pick(figure: Enhanced, key: HTMLElement) {
  const state = figure[KEY]!;
  const pressed = key.getAttribute("aria-pressed") === "true";
  state.picked = pressed ? null : key.dataset.inGroup!;
  paint(figure);
}

/* ---- Aviso de mudança: uma região na página, uma fala por filtro ---- */
const SPOKEN = Symbol.for("inteiro.charts.spoken");
/* Partilhado: React e inteiro-charts.js na mesma página não repetem a fala. */
const spoken: Map<string, string> = ((
  globalThis as { [SPOKEN]?: Map<string, string> }
)[SPOKEN] ??= new Map());
/* Trocas seguidas do mesmo gráfico: só a última é falada. */
const queue = new Map<string, string>();
let timer: ReturnType<typeof setTimeout> | undefined;
function region() {
  let live = document.querySelector<HTMLElement>("[data-in-chart-live]");
  if (!live) {
    live = document.createElement("div");
    live.className = "in-sr-only";
    live.setAttribute("aria-live", "polite");
    live.setAttribute("data-in-chart-live", "");
    document.body.append(live);
  }
  return live;
}
function announce(figure: HTMLElement) {
  if (!figure.id || figure.hasAttribute("aria-busy")) return;
  const read = (selector: string) =>
    figure.querySelector(selector)?.textContent?.trim();
  const text = [
    read(".in-chart__title"),
    read(".in-chart__summary") ||
      read(".in-chart__description") ||
      figure.querySelector(".in-chart__canvas")?.getAttribute("aria-label") ||
      read(".in-chart__empty"),
  ]
    .filter(Boolean)
    .join(": ");
  const before = spoken.get(figure.id);
  spoken.set(figure.id, text);
  region();
  if (before === undefined || before === text) return;
  queue.set(figure.id, text);
  clearTimeout(timer);
  timer = setTimeout(() => {
    region().textContent = [...queue.values()].join(" ");
    queue.clear();
  }, 150);
}

function listen(figure: Enhanced) {
  const state = figure[KEY]!;
  const onTip = (event: Event) => !!state.tip?.contains(event.target as Node);
  figure.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || onTip(event)) return;
    const item = nearest(figure, event, NEAR.mouse);
    if (item) show(figure, item);
    else if (
      !figure.contains(
        document.activeElement?.closest(".in-chart__item") ?? null,
      )
    ) {
      /* Folga para o ponteiro chegar à dica. */
      const box =
        state.tip && !state.tip.hidden && state.tip.getBoundingClientRect();
      if (
        !box ||
        event.clientX < box.left - 14 ||
        event.clientX > box.right + 14 ||
        event.clientY < box.top - 14 ||
        event.clientY > box.bottom + 14
      )
        hide(figure);
    }
  });
  figure.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "touch") hide(figure);
  });
  /* O clique abre a marca mostrada, não a que ficou por cima. No toque, o primeiro mostra. */
  let shownBefore: Element | null = null;
  figure.addEventListener(
    "pointerdown",
    () => {
      shownBefore = state.tip && !state.tip.hidden ? state.active : null;
    },
    true,
  );
  figure.addEventListener("click", (event) => {
    const target = event.target as Element;
    const key = target.closest<HTMLElement>(".in-chart__key[data-in-group]");
    if (key) return pick(figure, key);
    if (
      !event.isTrusted ||
      !event.detail ||
      !target.closest(".in-chart__canvas")
    )
      return;
    const touch = (event as PointerEvent).pointerType === "touch";
    const item = nearest(figure, event, touch ? NEAR.touch : NEAR.mouse);
    if (!item) {
      if (touch) hide(figure);
      return;
    }
    const over = target.closest(".in-chart__item");
    if (touch && shownBefore !== item) {
      event.preventDefault();
      show(figure, item);
    } else if (over !== item) {
      event.preventDefault();
      item.dispatchEvent(
        new MouseEvent("click", {
          bubbles: true,
          cancelable: true,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          shiftKey: event.shiftKey,
        }),
      );
    }
  });
  figure.addEventListener("focusin", (event) => {
    const item = (event.target as Element).closest(".in-chart__item");
    if (!item) return;
    rove(figure, item);
    show(figure, item);
  });
  figure.addEventListener("focusout", (event) => {
    if ((event.target as Element).closest(".in-chart__item")) hide(figure);
  });
  figure.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as Element;
    const key = target.closest<HTMLElement>(".in-chart__key[data-in-group]");
    if (key && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      return pick(figure, key);
    }
    const item = target.closest<SVGElement>(".in-chart__item");
    if (!item) return;
    const items = itemsOf(figure);
    const index = items.indexOf(item);
    const mirrored =
      getComputedStyle(figure).direction === "rtl" &&
      item.closest(".in-chart__canvas")?.getAttribute("data-in-flow") ===
        "inline";
    const forward = mirrored ? "ArrowLeft" : "ArrowRight";
    const back = mirrored ? "ArrowRight" : "ArrowLeft";
    const next =
      event.key === forward || event.key === "ArrowDown"
        ? index + 1
        : event.key === back || event.key === "ArrowUp"
          ? index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? items.length - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    items[Math.max(0, Math.min(items.length - 1, next))]!.focus();
  });
}

let global = false;
function listenDocument() {
  if (global) return;
  global = true;
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    for (const tip of all(document, ".in-chart__tip:not([hidden])")) {
      const figure = tip.closest<Enhanced>(".in-chart[data-in-chart]");
      if (figure?.[KEY]) hide(figure);
    }
  });
  document.addEventListener("pointerdown", (event) => {
    for (const tip of all(document, ".in-chart__tip:not([hidden])")) {
      const figure = tip.closest<Enhanced>(".in-chart[data-in-chart]");
      if (figure?.[KEY] && !figure.contains(event.target as Node)) hide(figure);
    }
  });
}

/** Liga os comportamentos a uma figura. Pode ser chamada de novo após cada mudança. */
export function enhanceChart(node: HTMLElement) {
  const figure = node as Enhanced;
  if (!figure.matches(".in-chart[data-in-chart]")) return;
  if (!figure[KEY]) {
    figure[KEY] = { tip: null, active: null, picked: undefined };
    listen(figure);
    listenDocument();
  }
  const state = figure[KEY]!;
  if (state.active && !state.active.isConnected) hide(figure);
  if (
    state.picked &&
    !keysOf(figure).some((key) => key.dataset.inGroup === state.picked)
  )
    state.picked = undefined;
  paint(figure);
  rove(figure);
  announce(figure);
}
