import { createElement as h } from "react";
import {
  DotChart,
  EventTimeline,
  StripChart,
} from "../packages/react/src/charts/index.ts";
import {
  chartCases,
  rhythm,
  type ChartType,
} from "../tests/fixtures/charts.ts";

export default { title: "Gráficos/Análise", tags: ["autodocs"] };

/** Todos os estados do tipo: normal, um item, poucos dados, provisório, vazio, carregando, negativo e extremo. */
const states = (type: ChartType) => ({
  render: () =>
    h(
      "div",
      { className: "in-stack" },
      chartCases
        .filter((c) => c.type === type)
        .map((c) =>
          h(
            "section",
            {
              key: c.state,
              className: "in-card",
              "data-case": `${type}/${c.state}`,
            },
            h("p", { className: "in-eyebrow" }, c.state.replaceAll("-", " ")),
            h(c.component as any, c.props as any),
          ),
        ),
    ),
});
export const Pontos = states("pontos");
export const Fileiras = states("fileiras");
export const Intervalos = states("intervalos");
export const Linhas = states("linhas");
export const LinhaDoTempo = states("linha-do-tempo");
export const Quadros = states("quadros");
export const Etapas = states("etapas");
export const Matriz = states("matriz");
export const BarrasChance = states("barras-chance");
export const Progresso = states("progresso");
export const Dispersao = states("dispersao");
export const Faisca = states("faisca");

/** 2, 3 e 5 itens por dia, com grupos de tamanhos diferentes: só os dados mudam. */
export const Ritmo = {
  render: () =>
    h(
      "div",
      { className: "in-stack" },
      [2, 3, 5].map((perDay) => {
        const { columns, ...data } = rhythm(perDay);
        const rows = data.groups;
        return h(
          "section",
          { key: perDay, className: "in-card in-stack" },
          h(DotChart, { ...data, columns, id: `ritmo-pontos-${perDay}` }),
          h(StripChart, {
            ...data,
            id: `ritmo-fileiras-${perDay}`,
            rows,
            items: data.items.map((i) => ({ ...i, row: i.group })),
          }),
          h(EventTimeline, { ...data, id: `ritmo-tempo-${perDay}` }),
        );
      }),
    ),
};
