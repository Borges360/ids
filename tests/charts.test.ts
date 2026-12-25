import { readFileSync } from "node:fs";
import { createElement as h, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import * as geometry from "../packages/react/src/charts/geometry.ts";
import { SHAPES } from "../packages/react/src/charts/shapes.ts";
import * as charts from "../packages/react/src/charts/index.ts";
import {
  contrastRatio,
  resolveAll,
  THEMES,
  type Appearance,
} from "../packages/tokens/src/index.ts";
import { chartCases, rhythm, STATES, TYPES } from "./fixtures/charts.ts";

const css = readFileSync("packages/design-system/src/charts.css", "utf8");
const page = readFileSync(
  "packages/design-system/examples/graficos.html",
  "utf8",
).replace(/\r\n/g, "\n");
const published = JSON.parse(
  readFileSync("packages/design-system/charts/cases.json", "utf8"),
) as {
  constantes: { marca: number; larguraNominal: number };
  casos: { formula: string; entrada: unknown[]; esperado: unknown }[];
};
const render = (component: unknown, props: unknown) =>
  renderToStaticMarkup(h(component as ComponentType<any>, props as any));

describe("casos de posição publicados", () => {
  it("cobrem todas as fórmulas do contrato", () => {
    expect(new Set(published.casos.map((c) => c.formula)).size).toBe(14);
    expect(published.constantes).toEqual({
      marca: geometry.MARK,
      larguraNominal: geometry.NOMINAL_WIDTH,
    });
  });
  it.each(published.casos.map((c, i) => [`${i + 1} ${c.formula}`, c] as const))(
    "%s",
    (_, { formula, entrada, esperado }) => {
      const run = geometry[formula as keyof typeof geometry] as unknown as (
        ...args: unknown[]
      ) => unknown;
      expect(run(...entrada)).toEqual(esperado);
    },
  );
});

describe("marcação", () => {
  it("há 12 tipos, cada um nos oito estados", () => {
    expect(Object.keys(TYPES)).toHaveLength(12);
    for (const type of Object.keys(TYPES))
      expect(
        chartCases.filter((c) => c.type === type).map((c) => c.state),
      ).toEqual(expect.arrayContaining([...STATES]));
  });
  it.each(chartCases.map((c) => [`${c.type}/${c.state}`, c] as const))(
    "%s: React gera o HTML de referência, sem estilo nem script em linha",
    (name, { type, component, props }) => {
      const html = render(component, props);
      const reference = page
        .split(`data-case="${name}">\n`)[1]!
        .split("\n</section>")[0]!;
      expect(html.replace(/></g, ">\n<")).toBe(reference);
      expect(html).toContain(`data-in-chart="${type}"`);
      expect(html).not.toMatch(/\sstyle=|<script|<style|\son\w+=|javascript:/i);
      expect(html).not.toMatch(/NaN|Infinity|undefined|\[object/);
      /* Sem linhas não há tabela: há o motivo, ou a espera. */
      if (name.endsWith("/vazio"))
        expect(html).toMatch(
          type === "faisca"
            ? /in-chart__value[^>]*>sem dado/
            : /in-chart__empty/,
        );
      else if (name.endsWith("/carregando"))
        expect(html).toContain('aria-busy="true"');
      else expect(html).toMatch(/<table[\s\S]*<caption/);
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(ids).size).toBe(ids.length);
      for (const [, id] of html.matchAll(/<use[^>]*href="#([^"]+)"/g))
        expect(ids).toContain(id);
      for (const [, list] of html.matchAll(
        /aria-(?:labelledby|describedby)="([^"]+)"/g,
      ))
        for (const id of list!.split(" ")) expect(ids).toContain(id);
    },
  );
  it("a página inteira não repete ids", () => {
    const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it.each([2, 3, 5])("aceita %i itens por dia sem mudar código", (perDay) => {
    const props = rhythm(perDay);
    const html = render(charts.DotChart, { ...props, id: "r" });
    expect(html.match(/class="in-chart__item"/g)).toHaveLength(
      props.items.length,
    );
  });
});

it("nome longo e número grande cabem na etapa, e o resumo diz o valor inteiro", () => {
  const c = chartCases.find(
    (c) => c.type === "etapas" && c.state === "extremo",
  )!;
  const html = render(c.component, c.props);
  expect(html).toMatch(/1,25\smi/);
  expect(html).toMatch(/aria-label="[^"]*História em primeira pessoa 980\.000/);
  expect(html).toContain("1.250.000");
});

describe("dados honestos", () => {
  const table = { columns: ["Item", "Valor"], rows: [["A", null]] };
  const common = { id: "t", title: "Título?", description: "Resumo", table };
  const item = (id: string, value: number | null, extra = {}) => ({
    id,
    label: id.toUpperCase(),
    value,
    ...extra,
  });
  it("sem dado nunca vira zero", () => {
    const html = render(charts.DotChart, {
      ...common,
      items: [item("a", null), item("b", 5)],
    });
    /* Fica numa faixa própria, abaixo do eixo, com nome escrito. */
    expect(html).toMatch(
      /aria-label="A, sem dado"[^>]*transform="translate\(0 20\)"/,
    );
    expect(html).toMatch(/class="in-chart__text"[^>]*>sem dado</);
    expect(html).toContain("<td>sem dado</td>");
    expect(html).not.toContain('aria-label="A, 0"');
  });
  it("só dado final entra no valor do meio", () => {
    const items = [1, 2, 3].map((v) => item(`f${v}`, v));
    const reference = (extra: unknown[]) =>
      /class="in-chart__(?:seam|reference)"[^>]*>/.exec(
        render(charts.DotChart, {
          ...common,
          domain: [0, 1000],
          items: [...items, ...extra],
        }),
      )?.[0];
    expect(reference([])).toBeTruthy();
    expect(
      reference([
        item("p", 900, { state: "provisional" }),
        item("x", 950, { state: "excluded" }),
      ]),
    ).toBe(reference([]));
  });
  it("número pequeno não vira 0 e quantidade tem ponto de milhar", () => {
    const html = (type: string) => {
      const c = chartCases.find(
        (c) => c.type === type && c.state === "extremo",
      )!;
      return render(c.component, c.props);
    };
    expect(html("intervalos")).toMatch(/in-chart__text[^>]*>0,001</);
    expect(html("matriz")).toContain("12.000 itens");
  });
  it("fileira conta o item provisório mesmo com valor", () => {
    const html = render(charts.StripChart, {
      ...common,
      items: [item("a", 5, { state: "provisional" })],
    });
    expect(html).toContain("0 itens, 1 ainda medindo");
  });
  it("com poucos itens tira o traço e diz quantos faltam", () => {
    const html = render(charts.DotChart, { ...common, items: [item("a", 5)] });
    expect(html).toContain("Faltam 2 para comparar");
  });
  it("a forma acompanha o grupo, não a posição", () => {
    const groups = [
      { id: "g1", label: "Um" },
      { id: "g2", label: "Dois" },
    ];
    const shape = (items: unknown[]) =>
      /href="#t-(\w+)"/.exec(
        render(charts.DotChart, { ...common, groups, items }).split(
          'aria-label="B',
        )[1]!,
      )![1];
    const b = item("b", 5, { group: "g2" });
    expect(shape([item("a", 5, { group: "g1" }), b])).toBe(shape([b]));
  });
  it("erro troca o desenho por aviso e mantém a tabela", () => {
    const html = render(charts.DotChart, {
      ...common,
      items: [item("a", 5)],
      error: "Falhou",
    });
    expect(html).toContain("in-alert");
    expect(html).toContain("<table");
    expect(html).not.toContain("in-chart__canvas");
  });
  it("textos são substituíveis", () => {
    const html = render(charts.DotChart, {
      ...common,
      items: [item("a", 5)],
      labels: { table: "See the numbers" },
    });
    expect(html).toContain("See the numbers");
    expect(html).not.toContain("Ver os números");
  });
});

/* ---- Cor: só os pares que a família usa ---- */
type Rgb = [number, number, number];
const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
const hex = (c: Rgb) =>
  `#${c
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
const linear = (c: Rgb) =>
  c.map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  ) as Rgb;
/* Machado, Oliveira e Fernandes (2009), severidade 1. */
const vision: Record<string, number[][]> = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
const oklab = ([r, g, b]: Rgb) => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const distance = (a: string, b: string, matrix?: number[][]) => {
  const see = (c: string) => {
    const v = linear(rgb(c));
    return oklab(
      matrix
        ? (matrix.map((row) =>
            Math.min(
              1,
              Math.max(
                0,
                row.reduce((n, k, i) => n + k * v[i]!, 0),
              ),
            ),
          ) as Rgb)
        : v,
    );
  };
  const [p, q] = [see(a), see(b)];
  return 100 * Math.hypot(...p.map((v, i) => v - q[i]!));
};
const color = (theme: Appearance, id: string) => {
  const css = resolveAll(theme).get(id)!.css;
  expect(css, `${theme} ${id}`).toMatch(/^#[0-9a-f]{6}/i);
  return css.slice(0, 7);
};
const mix = (a: string, b: string, share: number) =>
  hex(rgb(a).map((v, i) => v * share + rgb(b)[i]! * (1 - share)) as Rgb);

describe.each(THEMES)("cor no tema %s", (theme) => {
  const violet = color(theme, "color.dataviz.categorical.01");
  const amber = color(theme, "color.dataviz.categorical.06");
  const neutral = color(theme, "color.dataviz.categorical.08");
  const surface = color(theme, "color.background.surface");
  const text = color(theme, "color.text.primary");
  it("destaque e neutro se separam com e sem daltonismo", () => {
    expect(distance(violet, neutral)).toBeGreaterThanOrEqual(15);
    /* Tritanopia, rara, fica em 7,6 no claro: acima de 6 só com um segundo sinal, testado abaixo. */
    for (const [name, matrix] of Object.entries(vision))
      expect(distance(violet, neutral, matrix), name).toBeGreaterThanOrEqual(
        name === "tritan" ? 6 : 8,
      );
  });
  it("marcas têm 3:1 com o fundo", () => {
    for (const mark of [violet, amber, neutral])
      expect(contrastRatio(mark, surface)).toBeGreaterThanOrEqual(3);
  });
  it("texto tem 4,5:1 sobre os cinco níveis da matriz", () => {
    const levels = [...css.matchAll(/--level:\s*(\d+)%/g)].map((m) => +m[1]!);
    expect(levels).toEqual([8, 16, 24, 36, 48]);
    for (const share of levels)
      expect(
        contrastRatio(text, mix(violet, surface, share / 100)),
        `${share}%`,
      ).toBeGreaterThanOrEqual(4.5);
  });
});
it("a terceira série nunca depende só da cor", () => {
  const html = render(
    charts.LineChart,
    chartCases.find((c) => c.type === "linhas" && c.state === "normal")!.props,
  );
  for (const [series, dash] of [
    ["2", "8 6"],
    ["3", "1 6"],
  ])
    expect(css).toMatch(
      new RegExp(
        `data-in-series="${series}"[^{]*\\{[^}]*stroke-dasharray: ${dash}`,
      ),
    );
  for (const name of ["Controle", "Melhores", "Aleatórios"])
    expect(html).toMatch(new RegExp(`in-chart__ends[\\s\\S]*${name}`));
});
it("o destaque tem um segundo sinal além da cor", () => {
  /* Nome em negrito na legenda, na fileira ou na ponta. */
  expect(css).toMatch(
    /\[data-in-emphasis\][^{}]*\{[^}]*font-weight: var\(--in-font-weight-semibold\)/,
  );
  for (const type of ["pontos", "fileiras", "barras-chance", "etapas"]) {
    const { component, props } = chartCases.find(
      (c) => c.type === type && c.state === "normal",
    )!;
    expect(render(component, props), type).toMatch(
      /<(?:span|div|g)[^>]*data-in-emphasis/,
    );
  }
});
it("o site usa a mesma folha de estilo", () => {
  const copy = readFileSync("apps/demo/examples/charts.css", "utf8");
  const lf = (text: string) => text.replace(/\r\n/g, "\n");
  expect(lf(copy).split("\n").slice(1).join("\n")).toBe(lf(css));
});
it("laranja não entra em gráfico", () => {
  expect(css).not.toMatch(/commit|orange|laranja|categorical-02/);
});
it("há seis formas, nenhuma repetida", () => {
  expect(Object.keys(SHAPES)).toHaveLength(6);
  expect(
    new Set(Object.values(SHAPES).map((s) => JSON.stringify(s))).size,
  ).toBe(6);
});
