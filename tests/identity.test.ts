// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement as h, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import axe from "axe-core";
import {
  DashboardTemplate,
  Failure,
  Mechanism,
  Reading,
  confidenceFrom,
} from "../packages/react/src/index.ts";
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
    expect(cards[0]!.querySelector("summary")!.textContent).toBe(
      "Como foi calculado",
    );
  });
  it("o painel aceita o texto do gatilho em outro idioma", () => {
    const { container } = render(
      h(DashboardTemplate, {
        title: "Operations",
        data: [{ label: "Today", value: 12 }],
        metrics: [{ label: "p95", value: "18 ms", mechanism: rows }],
        mechanismLabel: "How it was calculated",
        chartTitle: "Trend",
        chartLabels: {
          series: "Series",
          value: "Value",
          data: "data",
          table: "See the numbers",
        },
      }),
    );
    expect(container.textContent).toContain("See the numbers");
    expect(container.textContent).not.toMatch(
      /Evolução|Ver os números|Série|dados/,
    );
    expect(
      container.querySelector(".in-mechanism > summary")!.textContent,
    ).toBe("How it was calculated");
  });
  it("não tem violação de acessibilidade", async () => {
    const { container } = render(h(Mechanism, { rows, defaultOpen: true }));
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations).toEqual([]);
  });
});

describe("Failure", () => {
  const all = {
    title: "Não foi possível salvar.",
    cause: "A conexão foi interrompida.",
    draft: "saved",
    onRetry: () => {},
    onExport: () => {},
    supportCode: "SV-1043",
  } as const;
  const names = () =>
    screen.getAllByRole("button").map((button) => button.textContent);

  it("na primeira falha só oferece tentar novamente, mesmo com todas as props", () => {
    const { container } = render(h(Failure, { ...all, attempts: 1 }));
    expect(names()).toEqual(["Tentar novamente"]);
    expect(container.textContent).toBe(
      "Não foi possível salvar.A conexão foi interrompida.Tentar novamente",
    );
  });
  it("na segunda diz o que houve com o texto, oferece outra saída e mostra o código", () => {
    const { container } = render(h(Failure, { ...all, attempts: 2 }));
    expect(names()).toEqual(["Tentar novamente", "Baixar uma cópia"]);
    expect(container.textContent).toContain("guardado neste navegador");
    expect(container.textContent).toContain(
      "Foram 2 tentativas. Se continuar, informe este código ao suporte: SV-1043",
    );
    expect(screen.getByRole("alert")).toBe(container.firstElementChild);
  });
  it("não fala de rascunho que o produto não confirmou", () => {
    const { draft: _, ...rest } = all;
    const { container } = render(h(Failure, { ...rest, attempts: 2 }));
    expect(container.textContent).not.toContain("guardado");
  });
  it("com o texto em risco, baixar uma cópia vem primeiro e é a ação principal", () => {
    render(h(Failure, { ...all, attempts: 2, draft: "unsaved" }));
    expect(names()).toEqual(["Baixar uma cópia", "Tentar novamente"]);
    expect(
      screen.getAllByRole("button").map((b) => b.className.includes("primary")),
    ).toEqual([true, false]);
  });
  it("sem onExport, tentar novamente continua principal", () => {
    const { onExport: _, ...rest } = all;
    render(h(Failure, { ...rest, attempts: 2, draft: "unsaved" }));
    expect(names()).toEqual(["Tentar novamente"]);
    expect(screen.getByRole("button").className).toContain("primary");
  });
  it("dois cliques rápidos repetem a ação uma vez, sem tirar o foco do botão", async () => {
    const retry = vi.fn();
    function Product() {
      const [retrying, setRetrying] = useState(false);
      return h(Failure, {
        ...all,
        attempts: 2,
        retrying,
        onRetry: () => {
          retry();
          setRetrying(true);
        },
      });
    }
    render(h(Product));
    const button = screen.getByRole("button", { name: "Tentar novamente" });
    await userEvent.dblClick(button);
    await userEvent.keyboard("{Enter}");
    expect(retry).toHaveBeenCalledTimes(1);
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(document.activeElement).toBe(button);
  });
  it("aceita textos em outro idioma e não tem violação de acessibilidade", async () => {
    const { container } = render(
      h(Failure, { ...all, attempts: 2, labels: { retry: "Try again" } }),
    );
    expect(names()).toEqual(["Try again", "Baixar uma cópia"]);
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations).toEqual([]);
  });
});

describe("confidenceFrom", () => {
  it.each([
    [3, 3, "high"],
    [2, 2, "medium"],
    [2, 3, "medium"],
    [5, 6, "medium"],
    [1, 1, "low"],
    [1, 3, "low"],
  ] as const)("%i de %i é %s", (agree, total, level) =>
    expect(confidenceFrom(agree, total)).toBe(level),
  );
  it.each([
    [0, 0],
    [4, 3],
    [-1, 3],
  ])("recusa %i de %i", (agree, total) =>
    expect(() => confidenceFrom(agree, total)).toThrow(RangeError),
  );
});

describe("Reading", () => {
  const base = {
    conclusion: "A causa provável é o último deploy.",
    sources: { agree: 2, total: 3 },
  };
  it("escreve o nível e, sem os opcionais, não deixa nada vazio", () => {
    const { container } = render(h(Reading, base));
    expect(container.textContent).toBe(
      "A causa provável é o último deploy.Confiança média: 2 de 3 fontes",
    );
    expect(container.querySelector("dl, footer, button")).toBeNull();
    expect(container.querySelector("[aria-live=polite]")!.textContent).toBe(
      base.conclusion,
    );
  });
  it("o nível informado pelo produto prevalece", () => {
    const { container } = render(h(Reading, { ...base, level: "high" }));
    expect(container.textContent).toContain("Confiança alta: 2 de 3 fontes");
  });
  it("uma fonte fica no singular", () => {
    const { container } = render(
      h(Reading, { ...base, sources: { agree: 1, total: 1 } }),
    );
    expect(container.textContent).toMatch(/1 de 1 fonte$/);
  });
  it("um traço por fonte até cinco; acima disso, só o texto", () => {
    const { container, rerender } = render(h(Reading, base));
    expect(container.querySelectorAll(".in-reading__meter > i")).toHaveLength(
      3,
    );
    expect(container.querySelectorAll("[data-on]")).toHaveLength(2);
    rerender(h(Reading, { ...base, sources: { agree: 5, total: 6 } }));
    expect(container.querySelector(".in-reading__meter")).toBeNull();
  });
  it("liga a leitura antiga, o que mudou e o que falta saber, e deixa discordar", async () => {
    const disagree = vi.fn();
    const { container } = render(
      h(Reading, {
        ...base,
        previous: {
          conclusion: "A suspeita era a rede",
          changed: "Chegou o log do deploy",
        },
        unknown: "Se o banco ficou lento",
        onDisagree: disagree,
      }),
    );
    expect(
      Array.from(container.querySelectorAll("[data-step]")).map((step) => [
        step.getAttribute("data-step"),
        step.textContent,
      ]),
    ).toEqual([
      ["previous", "AntesA suspeita era a rede"],
      ["changed", "O que mudouChegou o log do deploy"],
      ["unknown", "Falta saberSe o banco ficou lento"],
    ]);
    await userEvent.click(screen.getByRole("button", { name: "Discordar" }));
    expect(disagree).toHaveBeenCalledTimes(1);
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations).toEqual([]);
  });
  it("aceita textos em outro idioma", () => {
    const { container } = render(
      h(Reading, {
        ...base,
        unknown: "x",
        labels: {
          unknown: "Still unknown",
          confidence: (level, agree, total) => `${level}: ${agree} of ${total}`,
        },
      }),
    );
    expect(container.textContent).toContain("medium: 2 of 3");
    expect(container.textContent).toContain("Still unknown");
  });
});
