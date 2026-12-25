/* INTEIRO: dica, setas do teclado e destaque pela legenda dos gráficos. Opcional.
   Um <script defer>, sem inline, compatível com CSP e htmx.
   Gerado por scripts/generate-charts.mjs. Não editar. */
"use strict";
(() => {
  // packages/react/src/charts/behavior.ts
  var KEY = /* @__PURE__ */ Symbol.for("inteiro.charts");
  var NEAR = { mouse: 16, touch: 32 };
  var all = (root, selector) => Array.from(root.querySelectorAll(selector));
  var itemsOf = (figure) => all(figure, ".in-chart__item");
  var keysOf = (figure) => all(figure, ".in-chart__key[data-in-group]");
  var centre = (item) => {
    const box = item.querySelector(".in-chart__hit").getBoundingClientRect();
    return {
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
      r: box.height / 2
    };
  };
  var nearest = (figure, event, reach) => {
    let best = null;
    let distance = reach;
    for (const item of itemsOf(figure)) {
      const c = centre(item);
      const d = Math.hypot(c.x - event.clientX, c.y - event.clientY);
      if (d <= distance) [best, distance] = [item, d];
    }
    return best;
  };
  function hide(figure) {
    const state = figure[KEY];
    state.active?.removeAttribute("data-in-active");
    state.active = null;
    if (state.tip) state.tip.hidden = true;
  }
  function show(figure, item) {
    const state = figure[KEY];
    if (state.active === item && state.tip && !state.tip.hidden) return;
    hide(figure);
    state.active = item;
    item.setAttribute("data-in-active", "");
    let tip = state.tip;
    if (!tip?.isConnected) {
      tip = document.createElement("div");
      tip.className = "in-tooltip in-chart__tip";
      tip.setAttribute("aria-hidden", "true");
      figure.append(tip);
      state.tip = tip;
    }
    const full = item.getAttribute("aria-label") ?? "";
    const name = item.getAttribute("data-in-name") ?? "";
    const strong = document.createElement("strong");
    strong.textContent = name || full;
    const rest = document.createElement("span");
    rest.textContent = name && full.startsWith(name) ? full.slice(name.length).replace(/^,\s*/, "") : "";
    tip.replaceChildren(strong, rest);
    tip.hidden = false;
    const box = figure.getBoundingClientRect();
    const c = centre(item);
    const left = c.x - box.left - tip.offsetWidth / 2;
    const above = c.y - box.top - tip.offsetHeight - 10;
    tip.style.left = `${Math.max(0, Math.min(left, box.width - tip.offsetWidth))}px`;
    tip.style.top = `${c.y - tip.offsetHeight - 10 < 0 ? c.y - box.top + 10 : above}px`;
  }
  function rove(figure, target) {
    const items = itemsOf(figure);
    if (!items.length) return;
    const current = target ?? items.find((i) => i.getAttribute("tabindex") === "0") ?? items[0];
    for (const item of items)
      item.setAttribute("tabindex", item === current ? "0" : "-1");
    figure.querySelectorAll(".in-chart__scroll:has(.in-chart__item)[tabindex]").forEach((box) => box.removeAttribute("tabindex"));
  }
  function paint(figure) {
    const { picked } = figure[KEY];
    const keys = keysOf(figure);
    for (const key of keys) {
      const group = key.dataset.inGroup;
      key.setAttribute("role", "button");
      key.setAttribute("tabindex", "0");
      key.setAttribute(
        "aria-pressed",
        String(
          picked === void 0 ? key.hasAttribute("data-in-emphasis") : picked === group
        )
      );
    }
    for (const node of all(figure, "[data-in-group]"))
      if (picked === void 0) node.removeAttribute("data-in-picked");
      else
        node.setAttribute(
          "data-in-picked",
          node.getAttribute("data-in-group") === picked ? "on" : "off"
        );
  }
  function pick(figure, key) {
    const state = figure[KEY];
    const pressed = key.getAttribute("aria-pressed") === "true";
    state.picked = pressed ? null : key.dataset.inGroup;
    paint(figure);
  }
  var SPOKEN = /* @__PURE__ */ Symbol.for("inteiro.charts.spoken");
  var spoken = globalThis[SPOKEN] ??= /* @__PURE__ */ new Map();
  var queue = /* @__PURE__ */ new Map();
  var timer;
  function region() {
    let live = document.querySelector("[data-in-chart-live]");
    if (!live) {
      live = document.createElement("div");
      live.className = "in-sr-only";
      live.setAttribute("aria-live", "polite");
      live.setAttribute("data-in-chart-live", "");
      document.body.append(live);
    }
    return live;
  }
  function announce(figure) {
    if (!figure.id || figure.hasAttribute("aria-busy")) return;
    const read = (selector) => figure.querySelector(selector)?.textContent?.trim();
    const text = [
      read(".in-chart__title"),
      read(".in-chart__summary") || read(".in-chart__description") || figure.querySelector(".in-chart__canvas")?.getAttribute("aria-label") || read(".in-chart__empty")
    ].filter(Boolean).join(": ");
    const before = spoken.get(figure.id);
    spoken.set(figure.id, text);
    region();
    if (before === void 0 || before === text) return;
    queue.set(figure.id, text);
    clearTimeout(timer);
    timer = setTimeout(() => {
      region().textContent = [...queue.values()].join(" ");
      queue.clear();
    }, 150);
  }
  function listen(figure) {
    const state = figure[KEY];
    const onTip = (event) => !!state.tip?.contains(event.target);
    figure.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch" || onTip(event)) return;
      const item = nearest(figure, event, NEAR.mouse);
      if (item) show(figure, item);
      else if (!figure.contains(
        document.activeElement?.closest(".in-chart__item") ?? null
      )) {
        const box = state.tip && !state.tip.hidden && state.tip.getBoundingClientRect();
        if (!box || event.clientX < box.left - 14 || event.clientX > box.right + 14 || event.clientY < box.top - 14 || event.clientY > box.bottom + 14)
          hide(figure);
      }
    });
    figure.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "touch") hide(figure);
    });
    let shownBefore = null;
    figure.addEventListener(
      "pointerdown",
      () => {
        shownBefore = state.tip && !state.tip.hidden ? state.active : null;
      },
      true
    );
    figure.addEventListener("click", (event) => {
      const target = event.target;
      const key = target.closest(".in-chart__key[data-in-group]");
      if (key) return pick(figure, key);
      if (!event.isTrusted || !event.detail || !target.closest(".in-chart__canvas"))
        return;
      const touch = event.pointerType === "touch";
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
            shiftKey: event.shiftKey
          })
        );
      }
    });
    figure.addEventListener("focusin", (event) => {
      const item = event.target.closest(".in-chart__item");
      if (!item) return;
      rove(figure, item);
      show(figure, item);
    });
    figure.addEventListener("focusout", (event) => {
      if (event.target.closest(".in-chart__item")) hide(figure);
    });
    figure.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      const key = target.closest(".in-chart__key[data-in-group]");
      if (key && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        return pick(figure, key);
      }
      const item = target.closest(".in-chart__item");
      if (!item) return;
      const items = itemsOf(figure);
      const index = items.indexOf(item);
      const mirrored = getComputedStyle(figure).direction === "rtl" && item.closest(".in-chart__canvas")?.getAttribute("data-in-flow") === "inline";
      const forward = mirrored ? "ArrowLeft" : "ArrowRight";
      const back = mirrored ? "ArrowRight" : "ArrowLeft";
      const next = event.key === forward || event.key === "ArrowDown" ? index + 1 : event.key === back || event.key === "ArrowUp" ? index - 1 : event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : null;
      if (next === null) return;
      event.preventDefault();
      items[Math.max(0, Math.min(items.length - 1, next))].focus();
    });
  }
  var global = false;
  function listenDocument() {
    if (global) return;
    global = true;
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      for (const tip of all(document, ".in-chart__tip:not([hidden])")) {
        const figure = tip.closest(".in-chart[data-in-chart]");
        if (figure?.[KEY]) hide(figure);
      }
    });
    document.addEventListener("pointerdown", (event) => {
      for (const tip of all(document, ".in-chart__tip:not([hidden])")) {
        const figure = tip.closest(".in-chart[data-in-chart]");
        if (figure?.[KEY] && !figure.contains(event.target)) hide(figure);
      }
    });
  }
  function enhanceChart(node) {
    const figure = node;
    if (!figure.matches(".in-chart[data-in-chart]")) return;
    if (!figure[KEY]) {
      figure[KEY] = { tip: null, active: null, picked: void 0 };
      listen(figure);
      listenDocument();
    }
    const state = figure[KEY];
    if (state.active && !state.active.isConnected) hide(figure);
    if (state.picked && !keysOf(figure).some((key) => key.dataset.inGroup === state.picked))
      state.picked = void 0;
    paint(figure);
    rove(figure);
    announce(figure);
  }

  // packages/react/src/charts/browser.ts
  var SELECTOR = ".in-chart[data-in-chart]";
  var scan = (root) => root.querySelectorAll(SELECTOR).forEach(enhanceChart);
  function start() {
    scan(document);
    new MutationObserver((records) => {
      const figures = /* @__PURE__ */ new Set();
      for (const { target, addedNodes } of records)
        for (const node of Array.from(addedNodes)) {
          if (!(node instanceof Element) || node.closest(".in-chart__tip"))
            continue;
          const owner = target.closest(SELECTOR);
          if (owner) figures.add(owner);
          if (node.matches(SELECTOR)) figures.add(node);
          node.querySelectorAll(SELECTOR).forEach((f) => figures.add(f));
        }
      figures.forEach(enhanceChart);
    }).observe(document.body, { childList: true, subtree: true });
  }
  var scope = window;
  if (!scope.InteiroCharts) {
    scope.InteiroCharts = { enhance: enhanceChart };
    if (document.readyState === "loading")
      document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})();
