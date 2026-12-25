/* Entrada do inteiro-charts.js: liga os gráficos da página e os que chegarem depois (htmx, React). */
import { enhanceChart } from "./behavior.ts";

const SELECTOR = ".in-chart[data-in-chart]";
const scan = (root: ParentNode) =>
  root.querySelectorAll<HTMLElement>(SELECTOR).forEach(enhanceChart);
function start() {
  scan(document);
  new MutationObserver((records) => {
    const figures = new Set<HTMLElement>();
    for (const { target, addedNodes } of records)
      for (const node of Array.from(addedNodes)) {
        if (!(node instanceof Element) || node.closest(".in-chart__tip"))
          continue;
        const owner = (target as Element).closest<HTMLElement>(SELECTOR);
        if (owner) figures.add(owner);
        if (node.matches(SELECTOR)) figures.add(node as HTMLElement);
        node
          .querySelectorAll<HTMLElement>(SELECTOR)
          .forEach((f) => figures.add(f));
      }
    figures.forEach(enhanceChart);
  }).observe(document.body, { childList: true, subtree: true });
}
const scope = window as Window & {
  InteiroCharts?: { enhance: typeof enhanceChart };
};
if (!scope.InteiroCharts) {
  scope.InteiroCharts = { enhance: enhanceChart };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
}
