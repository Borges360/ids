// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cleanup, render } from "@testing-library/react";
import axe from "axe-core";
import { DashboardTemplate, Mechanism } from "../packages/react/src/index.ts";
afterEach(cleanup);

const rows = [
  { label: "Contas fixas", value: "R$ 2.900" },
  { label: "Parcela nova", value: "R$ 250" },
];

describe("Mechanism", () => {
  it("nasce fechado no HTML inicial", () => {
    const html = renderToStaticMarkup(h(Mechanism, { rows }));
    expect(html).toContain("<details");
    expect(html).not.toMatch(/<details[^>]*\sopen/);
    expect(
      renderToStaticMarkup(h(Mechanism, { rows, defaultOpen: true })),
    ).toMatch(/<details[^>]*\sopen/);
  });
  it("sem linhas não gera nenhum HTML", () => {
    expect(
      renderToStaticMarkup(
        h(Mechanism, { rows: [], note: "x", total: rows[0]! }),
      ),
    ).toBe("");
  });
  it("marca só o total e mostra a nota", () => {
    const { container } = render(
      h(Mechanism, {
        rows,
        total: { label: "Previsto", value: "R$ 3.150" },
        note: "Não inclui viagens.",
      }),
    );
    expect(container.querySelector("summary")!.textContent).toBe(
      "Como foi calculado",
    );
    expect(container.querySelectorAll(".in-dl > div")).toHaveLength(3);
    const total = container.querySelectorAll("[data-total]");
    expect(total).toHaveLength(1);
    expect(total[0]!.textContent).toBe("PrevistoR$ 3.150");
    expect(container.querySelector(".in-mechanism__note")!.textContent).toBe(
      "Não inclui viagens.",
    );
  });
  it("no painel, só a métrica com mechanism mostra o gatilho", () => {
    const { container } = render(
      h(DashboardTemplate, {
        title: "Operação",
        data: [{ label: "Hoje", value: 12 }],
        metrics: [
          {
            label: "Latência p95",
            value: "18 ms",
            mechanism: [
              { label: "Comparado com", value: "20,5 ms nas 24h anteriores" },
            ],
          },
          { label: "Fila", value: "0" },
        ],
      }),
    );
    const cards = Array.from(container.querySelectorAll(".in-grid > *"));
    expect(cards).toHaveLength(2);
    expect(cards[0]!.querySelectorAll(".in-mechanism")).toHaveLength(1);
    expect(cards[1]!.querySelector(".in-mechanism")).toBeNull();
  });
  it("não tem violação de acessibilidade", async () => {
    const { container } = render(h(Mechanism, { rows, defaultOpen: true }));
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations).toEqual([]);
  });
});
