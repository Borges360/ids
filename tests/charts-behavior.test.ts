// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement as h } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DotChart } from "../packages/react/src/charts/index.ts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.runAllTimers();
  vi.useRealTimers();
  document.querySelector("[data-in-chart-live]")?.remove();
});
const props = {
  id: "visitas",
  title: "Como foi cada vídeo?",
  description: "Três vídeos.",
  groups: [
    { id: "a", label: "Controle" },
    { id: "b", label: "Teste" },
  ],
  items: [
    { id: "v1", label: "V01", value: 10, group: "a", href: "#v1" },
    { id: "v2", label: "V02", value: 20, group: "b", href: "#v2" },
    { id: "v3", label: "V03", value: 30, group: "b", href: "#v3" },
  ],
  table: { columns: ["Vídeo", "Valor"], rows: [["V01", 10]] },
};
const stops = (root: Element) =>
  root.querySelectorAll('.in-chart__item[tabindex="0"]');

it("em React: uma parada de Tab, setas, dica e destaque sobrevivem à atualização", () => {
  const view = render(h(DotChart, { ...props, summary: "Tudo." }));
  const root = view.container;
  expect(stops(root)).toHaveLength(1);
  const items = root.querySelectorAll<SVGElement>(".in-chart__item");
  items[0]!.focus();
  fireEvent.keyDown(items[0]!, { key: "ArrowRight" });
  expect(document.activeElement).toBe(items[1]);
  expect(root.querySelector(".in-chart__tip")!.textContent).toContain("V02");
  const key = screen.getByRole("button", { name: "Teste" });
  fireEvent.click(key);
  expect(key.getAttribute("aria-pressed")).toBe("true");
  view.rerender(
    h(DotChart, { ...props, summary: "Outro.", items: props.items.slice(0, 2) }),
  );
  expect(stops(root)).toHaveLength(1);
  expect(
    screen.getByRole("button", { name: "Teste" }).getAttribute("aria-pressed"),
  ).toBe("true");
});
it("em React: um filtro é anunciado uma vez, e nada é dito ao abrir", () => {
  const view = render(h(DotChart, { ...props, id: "filtro", summary: "A." }));
  vi.runAllTimers();
  const live = document.querySelector("[data-in-chart-live]")!;
  expect(live.textContent).toBe("");
  view.rerender(h(DotChart, { ...props, id: "filtro", summary: "B." }));
  view.rerender(h(DotChart, { ...props, id: "filtro", summary: "B." }));
  vi.runAllTimers();
  expect(live.textContent).toBe("Como foi cada vídeo?: B.");
  live.textContent = "";
  view.rerender(h(DotChart, { ...props, id: "filtro", summary: "B." }));
  vi.runAllTimers();
  expect(live.textContent).toBe("");
});
