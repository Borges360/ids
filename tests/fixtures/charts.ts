/** Estados de cada gráfico: usados pelas stories, pelo HTML de referência e pelos testes. */
import * as I from "../../packages/react/src/charts/index.ts";
import type {
  ChartGroup,
  ChartItem,
  ChartTable,
} from "../../packages/react/src/charts/index.ts";

export const STATES = [
  "normal",
  "um-item",
  "poucos-dados",
  "provisorio",
  "vazio",
  "carregando",
  "negativo",
  "extremo",
] as const;
export type ChartState = (typeof STATES)[number];
export interface ChartCase {
  type: string;
  state: string;
  component: (props: never) => unknown;
  props: Record<string, unknown>;
}

const groups: ChartGroup[] = [
  { id: "controle", label: "Controle", shape: "square" },
  { id: "melhores", label: "Melhores", shape: "triangle" },
  { id: "aleatorios", label: "Aleatórios", shape: "circle" },
  { id: "livre", label: "Sem grupo", shape: "diamond" },
];
const label = (id?: string) => groups.find((g) => g.id === id)?.label ?? "";
const stateText = {
  final: "medido",
  provisional: "ainda medindo",
  excluded: "fora da conta",
};
const itemTable = (
  items: (ChartItem & { column?: string; row?: string; date?: string })[],
  place: string,
): ChartTable => ({
  columns: ["Item", place, "Grupo", "Visualizações", "Situação"],
  rows: items.map((i) => [
    i.label,
    i.column ?? i.row ?? i.date?.slice(0, 10) ?? null,
    label(i.group) || null,
    i.value,
    stateText[i.state ?? "final"],
  ]),
});
const empty = {
  title: "Ainda não há o que mostrar",
  hint: "O primeiro número sai três dias depois da publicação.",
  action: { label: "Ver agenda", href: "#agenda" },
};

type Raw = [
  value: number | null,
  group: string,
  state?: "provisional" | "excluded",
];
/** Rodadas de qualquer tamanho: nada no gráfico supõe quantos itens há por dia. */
export function rounds(list: Raw[][], start = "2026-12-14") {
  let n = 0;
  return list.flatMap((round, r) =>
    round.map(([value, group, state], i) => {
      n++;
      const day = new Date(Date.parse(`${start}T00:00:00Z`) + r * 86_400_000)
        .toISOString()
        .slice(0, 10);
      return {
        id: `v${n}`,
        label: `V${String(n).padStart(2, "0")}`,
        value,
        group,
        column: `G${r}`,
        date: `${day}T${String(9 + i * 3).padStart(2, "0")}:00`,
        href: `#v${n}`,
        ...(state ? { state } : {}),
      };
    }),
  );
}
const normalRounds: Raw[][] = [
  [
    [31, "livre"],
    [18, "livre"],
    [44, "livre"],
    [27, "livre"],
  ],
  [
    [52, "controle"],
    [12, "aleatorios"],
    [38, "aleatorios"],
    [897, "livre"],
  ],
  [
    [64, "controle"],
    [41, "melhores"],
    [23, "aleatorios"],
    [70, "melhores"],
    [35, "aleatorios"],
  ],
  [
    [58, "controle"],
    [91, "melhores"],
    [47, "provisional" as string],
  ].map(([v, g]) =>
    g === "provisional" ? [v, "aleatorios", "provisional"] : [v, g],
  ) as Raw[],
];
const roundsByState: Record<ChartState, Raw[][]> = {
  normal: normalRounds,
  "um-item": [[[34, "controle"]]],
  "poucos-dados": [
    [
      [34, "controle"],
      [51, "aleatorios"],
    ],
    [[12, "controle"]],
  ],
  provisorio: [
    [
      [34, "controle"],
      [51, "aleatorios"],
      [40, "melhores"],
    ],
    [
      [12, "controle", "provisional"],
      [null, "aleatorios", "provisional"],
      [65, "melhores", "excluded"],
    ],
  ],
  vazio: [],
  carregando: [],
  negativo: [
    [
      [-12, "controle"],
      [0, "aleatorios"],
      [18, "melhores"],
    ],
    [
      [-4, "controle"],
      [-30, "aleatorios"],
      [9, "melhores"],
    ],
  ],
  extremo: [
    [
      [0, "controle"],
      [3, "aleatorios"],
      [12, "melhores"],
    ],
    [
      [1_250_000, "livre"],
      [40, "controle"],
      [40, "aleatorios"],
      [40, "melhores"],
    ],
  ],
};
const columnsOf = (items: { column: string }[]) =>
  [...new Set(items.map((i) => i.column))].map((id) => ({
    id,
    label: `Rodada ${id.slice(1)}`,
  }));

function base(
  type: string,
  state: ChartState,
  title: string,
  summary: string,
  description: string,
) {
  return {
    id: `${type}-${state}`,
    title,
    ...(state === "vazio" || state === "carregando" ? {} : { summary }),
    description,
    empty,
    ...(state === "carregando" ? { loading: true } : {}),
  };
}
const none = (state: ChartState) => state === "vazio" || state === "carregando";
const logged = (state: ChartState) =>
  state === "normal" || state === "extremo" ? { scale: "log" as const } : {};

function dots(state: ChartState) {
  const items = rounds(roundsByState[state]);
  return {
    ...base(
      "pontos",
      state,
      "Como foi cada vídeo?",
      "Um vídeo passou muito dos outros; o do meio subiu a cada rodada.",
      "Pontos por rodada. O maior valor e o do meio de cada rodada estão na tabela.",
    ),
    items,
    columns: columnsOf(items),
    groups,
    ...logged(state),
    ...(state === "normal" ? { highlight: "melhores" } : {}),
    table: itemTable(items, "Rodada"),
  };
}
const options = [
  "Pergunta direta",
  "Promessa com prazo",
  "História em primeira pessoa",
  "Lista",
];
function strips(state: ChartState) {
  const items = rounds(roundsByState[state]).map((i, n) => ({
    ...i,
    row:
      state === "um-item"
        ? options[0]!
        : options[state === "poucos-dados" ? n % 2 : (n * 7) % 4]!,
  }));
  const rows = none(state)
    ? []
    : [...new Set(items.map((i) => i.row))].map((id) => ({ id, label: id }));
  return {
    ...base(
      "fileiras",
      state,
      "O que rendeu mais?",
      "Promessa com prazo está na frente até aqui.",
      "Uma fileira por abertura, da maior para a menor no valor do meio.",
    ),
    items,
    rows,
    groups,
    ...logged(state),
    ...(state === "normal" ? { highlight: "Promessa com prazo" } : {}),
    note: "Mostra o que aconteceu. Se dá para confiar, está em “Dá para confiar?”.",
    table: itemTable(items, "Abertura"),
  };
}
function intervals(state: ChartState) {
  const sets: Record<
    ChartState,
    [string, number | null, number | null, number | null, I.Verdict?][]
  > = {
    normal: [
      ["Pergunta direta", 1.4, 0.7, 2.6, "none"],
      ["Promessa com prazo", 2.1, 1.3, 3.4, "firm"],
      ["História em primeira pessoa", 0.6, 0.38, 0.95, "direction"],
    ],
    "um-item": [["Pergunta direta", 1.4, 0.7, 2.6, "none"]],
    "poucos-dados": [
      ["Pergunta direta", 1.2, 0.2, 7.5, "none"],
      ["Lista", null, null, null],
    ],
    provisorio: [
      ["Pergunta direta", 1.8, 0.9, 3.6, "firm"],
      ["Lista", null, null, null],
    ],
    vazio: [],
    carregando: [],
    negativo: [
      ["Pergunta direta", -3, -8, 2],
      ["Promessa com prazo", 6, 2, 10, "firm"],
      ["Lista", 0, 0, 0],
    ],
    extremo: [
      ["Pergunta direta", 40, 3, 800, "direction"],
      ["Lista", 0.01, 0.001, 0.4, "direction"],
    ],
  };
  const items = sets[state].map(([name, effect, low, high, verdict]) => ({
    id: name,
    label: name,
    effect,
    low,
    high,
    ...(verdict ? { verdict } : {}),
  }));
  return {
    ...base(
      "intervalos",
      state,
      "Dá para confiar?",
      state === "normal"
        ? "Só uma abertura se separa das outras com folga."
        : "Nenhuma opção se separa das outras ainda.",
      "Efeito de cada abertura com a margem. A linha do meio é o igual às outras.",
    ),
    items,
    ...(state === "negativo" ? { unit: "difference" as const } : {}),
    note: "4 comparações feitas; por sorte, 1 em cada 5 pareceria boa.",
    table: {
      columns: ["Abertura", "Efeito", "De", "Até"],
      rows: items.map((i) => [i.label, i.effect, i.low, i.high]),
    },
  };
}
const days = Array.from({ length: 6 }, (_, i) => `G${i}`);
function seriesFor(state: ChartState): I.ChartSeries[] {
  const make = (id: string, name: string, ys: (number | null)[]) => ({
    id,
    label: name,
    points: ys.map((y, i) => ({ x: days[i]!, y })),
  });
  switch (state) {
    case "normal":
      return [
        make("controle", "Controle", [30, 34, 33, 36, 35, 38]),
        make("melhores", "Melhores", [30, 41, 46, 58, 71, 84]),
        make("aleatorios", "Aleatórios", [28, 26, 35, 30, 41, 39]),
      ];
    case "um-item":
      return [make("controle", "Controle", [34])];
    case "poucos-dados":
      return [
        make("controle", "Controle", [30, 34]),
        make("melhores", "Melhores", [null, 41]),
      ];
    case "provisorio":
      return [make("controle", "Controle", [30, null, 33, 36, null, 38])];
    case "negativo":
      return [
        make("controle", "Controle", [-4, 0, 6, -9, 3, 5]),
        make("melhores", "Melhores", [2, 5, -3, 8, 12, 9]),
      ];
    case "extremo":
      return [
        make("controle", "Controle", [0, 3, 40, 900, 12_000, 1_250_000]),
        make("melhores", "Melhores", [7, 7, 7, 7, 7, 7]),
      ];
    default:
      return [];
  }
}
const seriesTable = (series: I.ChartSeries[], first = "Rodada"): ChartTable => {
  const xs = [...new Set(series.flatMap((s) => s.points.map((p) => p.x)))];
  return {
    columns: [first, ...series.map((s) => s.label)],
    rows: xs.map((x) => [
      String(x),
      ...series.map((s) => s.points.find((p) => p.x === x)?.y ?? null),
    ]),
  };
};
function lines(state: ChartState) {
  const series = seriesFor(state);
  return {
    ...base(
      "linhas",
      state,
      "O canal está melhorando?",
      "Os melhores sobem desde a segunda rodada; os outros ficaram no lugar.",
      "Valor do meio por rodada, uma linha por grupo. Melhores termina em 84, o maior.",
    ),
    series,
    ...(state === "extremo" ? { scale: "log" as const } : {}),
    ...(state === "normal"
      ? { breaks: [{ x: "G4", reason: "Cadência, visual e voz mudaram" }] }
      : {}),
    table: seriesTable(series),
  };
}
const eventsFor = [
  {
    date: "2026-12-15",
    label: "Legenda maior",
    changes: ["Tamanho da legenda de 42 para 56"],
  },
  {
    date: "2026-12-17",
    label: "Nova fase",
    changes: ["Três vídeos por dia", "Visual novo", "Voz nova"],
  },
];
function timeline(state: ChartState) {
  const items = rounds(roundsByState[state]);
  return {
    ...base(
      "linha-do-tempo",
      state,
      "O que veio depois de cada mudança?",
      "O valor do meio subiu depois da legenda maior.",
      "Um ponto por vídeo, na data de publicação, com as mudanças numeradas.",
    ),
    items,
    events: none(state)
      ? []
      : state === "normal"
        ? eventsFor
        : eventsFor.slice(0, 1),
    groups,
    ...logged(state),
    note: "Mostra o que veio depois da mudança, não que foi por causa dela.",
    table: itemTable(items, "Data"),
  };
}
function multiples(state: ChartState) {
  const source = seriesFor(state);
  const series =
    state === "normal"
      ? [
          ...source,
          ...source.map((s, i) => ({
            ...s,
            id: `${s.id}-2`,
            label: `${s.label}, noite`,
            points: s.points.map((p) => ({
              ...p,
              y: p.y === null ? null : Math.round(p.y * (0.6 + i * 0.3)),
            })),
          })),
        ]
      : source;
  return {
    ...base(
      "quadros",
      state,
      "Como cada opção cresce?",
      "Todos na mesma escala: só os melhores saem do lugar.",
      "Um quadro por opção, com a mesma escala.",
    ),
    series,
    ...(state === "extremo" ? { scale: "log" as const } : {}),
    ...(state === "poucos-dados" ? { sharedScale: false } : {}),
    table: seriesTable(series),
  };
}
function stages(state: ChartState) {
  const list: I.ChartStage[] = [
    {
      id: "alcance",
      label: "Apareceu",
      unit: "visualizações",
      normal: { low: 24, high: 60 },
    },
    {
      id: "inicio",
      label: "Passaram do início",
      unit: "% de quem viu",
      normal: { low: 55, high: 72 },
    },
    {
      id: "fim",
      label: "Quanto assistiram",
      unit: "% do vídeo",
      normal: { low: 48, high: 66 },
    },
  ];
  const v = (
    alcance: number | null,
    inicio: number | null,
    fim: number | null,
  ) => ({ alcance, inicio, fim });
  const sets: Record<ChartState, [string, Record<string, number | null>][]> = {
    normal: [
      ["Pergunta direta", v(41, 63, 58)],
      ["Promessa com prazo", v(72, 70, 59)],
      ["Primeira pessoa", v(30, 42, 104)],
    ],
    "um-item": [["Pergunta direta", v(41, 63, 58)]],
    "poucos-dados": [
      ["Pergunta direta", v(41, null, null)],
      ["Lista", v(38, null, null)],
    ],
    provisorio: [
      ["Pergunta direta", v(41, 63, null)],
      ["Lista", v(41, 63, 50)],
    ],
    vazio: [],
    carregando: [],
    negativo: [
      ["Pergunta direta", v(-5, 0, 12)],
      ["Lista", v(8, -20, 12)],
    ],
    extremo: [
      ["Pergunta direta", v(1_250_000, 100, 340)],
      ["História em primeira pessoa", v(980_000, 62, 104)],
      ["Lista", v(0, 0, 0)],
    ],
  };
  const items = sets[state].map(([name, values]) => ({
    id: name,
    label: name,
    values,
  }));
  return {
    ...base(
      "etapas",
      state,
      "Onde se perde gente?",
      "Primeira pessoa perde no início, mas quem fica revê.",
      "Três etapas com escala própria e a faixa normal do canal.",
    ),
    stages: list,
    items,
    ...(state === "normal" ? { highlight: "Primeira pessoa" } : {}),
    note: "Acima de 100% quando reveem o vídeo.",
    table: {
      columns: ["Abertura", ...list.map((s) => `${s.label} (${s.unit})`)],
      rows: items.map((i) => [
        i.label,
        ...list.map((s) => i.values[s.id] ?? null),
      ]),
    },
  };
}
export function matrix(
  state: ChartState,
  mode: "quantity" | "coverage" | "check" = "quantity",
) {
  const rows = ["Pergunta direta", "Promessa com prazo", "Primeira pessoa"].map(
    (id) => ({ id, label: id }),
  );
  const columns = ["Narradora", "Narrador", "Sem voz", "Duas vozes"].map(
    (id) => ({ id, label: id }),
  );
  const counts: Record<ChartState, (number | null)[]> = {
    normal: [6, 2, 1, 0, 3, 5, 0, 0, 1, 1, 4, 2],
    "um-item": [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    "poucos-dados": [1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    provisorio: [2, null, 1, 0, 1, 1, null, 0, 0, 0, 2, 1],
    vazio: [],
    carregando: [],
    negativo: [2, 1, 0, 0, 3, 1, 0, 0, 1, 0, 0, 0],
    extremo: [12_000, 1, 0, 0, 40, 300, 0, 0, 1, 2, 3, 9_000],
  };
  const texts =
    state === "negativo"
      ? ["−12", "0", "", "", "+8", "−3"]
      : ["34", "51", "28", "", "72", "64", "", "", "19", "40", "38", "55"];
  const cells = counts[state].map((count, i): I.MatrixCell => {
    const cell: I.MatrixCell = {
      row: rows[Math.floor(i / 4)]!.id,
      column: columns[i % 4]!.id,
      count,
    };
    if (mode === "check")
      return i % 5 === 1
        ? {
            ...cell,
            count: 1,
            mark: "diverged",
            text: "pediu 16 a 30 s, saiu 31 a 60 s",
          }
        : { ...cell, count: count === null ? null : 1 };
    if (mode === "quantity" && count && texts[i]) cell.text = texts[i]!;
    if (mode === "quantity" && state === "normal" && i === 0)
      cell.mark = "highlight";
    if (mode === "coverage" && !count && i === 3) cell.mark = "planned";
    return cell;
  });
  const titles = {
    quantity: [
      "O que há em cada combinação?",
      "Quase metade das combinações tem um vídeo ou nenhum.",
    ],
    coverage: [
      "O que ainda não foi testado?",
      "9 de 12 combinações já testadas.",
    ],
    check: [
      "Saiu como planejado?",
      "Duas combinações saíram com outra duração.",
    ],
  }[mode];
  return {
    ...base(
      mode === "quantity" ? "matriz" : `matriz-${mode}`,
      state,
      titles[0]!,
      titles[1]!,
      "Abertura nas linhas, voz nas colunas.",
    ),
    rows: none(state) ? [] : rows,
    columns: none(state) ? [] : columns,
    cells,
    mode,
    note: "A cor mostra quantos itens há, não o resultado.",
    table: {
      columns: ["Abertura", "Voz", "Vídeos", "Valor do meio"],
      rows: cells.map((c) => [c.row, c.column, c.count, c.text ?? null]),
    },
  };
}
function chances(state: ChartState) {
  const sets: Record<
    ChartState,
    [string, number | null, (number | undefined)?, string?][]
  > = {
    normal: [
      ["Narradora", 0.72],
      ["Narrador", 0.24],
      ["Sem voz", 0.04],
    ],
    "um-item": [["Narradora", 1]],
    "poucos-dados": [
      ["Narradora", 0.55],
      ["Narrador", 0.45],
      ["Sem voz", null, undefined, "faltam 2 vídeos"],
    ],
    provisorio: [
      ["Narradora", 0.25, 0.77],
      ["Narrador", 0.66, 0.2],
      ["Sem voz", 0.09, 0.03],
    ],
    vazio: [],
    carregando: [],
    negativo: [
      ["Narradora", 0],
      ["Narrador", 1],
    ],
    extremo: [
      ["Narradora", 0.999],
      ["Narrador", 0.001],
    ],
  };
  const items = sets[state].map(([name, chance, previous, detail]) => ({
    id: name,
    label: name,
    chance,
    ...(previous === undefined ? {} : { previous }),
    ...(detail ? { detail } : {}),
  }));
  return {
    ...base(
      "barras-chance",
      state,
      "Em qual opção apostar hoje?",
      "Narradora, em 7 de cada 10 simulações.",
      "Chance de cada voz ser a melhor.",
    ),
    items,
    ...(state === "normal" ? { highlight: "Narradora" } : {}),
    note: "É um palpite, não uma prova.",
    table: {
      columns: ["Voz", "Chance (%)", "Antes (%)"],
      rows: items.map((i) => [
        i.label,
        i.chance === null ? null : Math.round(i.chance * 100),
        "previous" in i ? Math.round(i.previous! * 100) : null,
      ]),
    },
  };
}
function progress(state: ChartState) {
  const sets: Record<ChartState, [string, number, number, string?][]> = {
    normal: [
      ["Programa inteiro", 12, 32, "cada rodada nova pede mais 1"],
      ["Pergunta direta", 3, 5],
      ["Promessa com prazo", 5, 5, "pronto para comparar"],
      ["Lista", 0, 5],
    ],
    "um-item": [["Pergunta direta", 3, 5]],
    "poucos-dados": [
      ["Pergunta direta", 0, 5],
      ["Lista", 1, 5],
    ],
    provisorio: [["Pergunta direta", 2, 5, "1 ainda medindo"]],
    vazio: [],
    carregando: [],
    negativo: [
      ["Pergunta direta", 0, 0],
      ["Lista", 7, 5, "2 além da meta"],
    ],
    extremo: [
      ["Programa inteiro", 48_000, 32_000],
      ["Lista", 1, 1_000_000],
    ],
  };
  const items = sets[state].map(([name, current, target, detail]) => ({
    id: name,
    label: name,
    current,
    target,
    ...(detail ? { detail } : {}),
  }));
  return {
    ...base(
      "progresso",
      state,
      "Quanto falta para comparar?",
      "Uma abertura já tem o mínimo.",
      "Vídeos medidos sobre o mínimo, por abertura.",
    ),
    items,
    table: {
      columns: ["Abertura", "Medidos", "Mínimo"],
      rows: items.map((i) => [i.label, i.current, i.target]),
    },
  };
}
function scatter(state: ChartState) {
  const watched = [
    58, 61, 44, 70, 66, 39, 52, 30, 63, 72, 41, 68, 59, 75, 80, 47,
  ];
  const items = rounds(roundsByState[state]).map(
    ({ value, column: _c, date: _d, ...i }, n) => ({
      ...i,
      x: value,
      y:
        value === null
          ? null
          : state === "negativo"
            ? watched[n]! - 60
            : watched[n]!,
    }),
  );
  return {
    ...base(
      "dispersao",
      state,
      "Quem apareceu muito foi assistido?",
      "O vídeo que estourou foi pouco assistido.",
      "Visualizações para o lado, quanto assistiram para cima.",
    ),
    items,
    groups,
    x: { label: "Visualizações", ...logged(state) },
    y: { label: "Quanto assistiram (%)" },
    corners: [
      "pouca gente, muita atenção",
      "muita gente, muita atenção",
      "pouca gente, pouca atenção",
      "muita gente, pouca atenção",
    ],
    ...(state === "normal" ? { highlight: "v8" } : {}),
    table: {
      columns: ["Vídeo", "Grupo", "Visualizações", "Assistiram (%)"],
      rows: items.map((i) => [i.label, label(i.group), i.x, i.y]),
    },
  };
}
function spark(state: ChartState) {
  const {
    empty: _e,
    summary: _s,
    ...rest
  } = base(
    "faisca",
    state,
    "Visualizações por rodada",
    "",
    "Subiu de 30 para 84 em seis rodadas.",
  ) as Record<string, unknown>;
  const all = seriesFor(state);
  return {
    ...rest,
    series: state === "normal" ? [all[1]!] : all.slice(0, 1),
    ...(state === "extremo" ? { scale: "log" } : {}),
  };
}

export const TYPES = {
  pontos: [I.DotChart, dots],
  fileiras: [I.StripChart, strips],
  intervalos: [I.IntervalChart, intervals],
  linhas: [I.LineChart, lines],
  "linha-do-tempo": [I.EventTimeline, timeline],
  quadros: [I.SmallMultiples, multiples],
  etapas: [I.StageChart, stages],
  matriz: [I.MatrixChart, (s: ChartState) => matrix(s)],
  "barras-chance": [I.ChanceBars, chances],
  progresso: [I.SampleProgress, progress],
  dispersao: [I.ScatterChart, scatter],
  faisca: [I.Sparkline, spark],
} as const;
export type ChartType = keyof typeof TYPES;

export const chartCase = (type: ChartType, state: ChartState): ChartCase => ({
  type,
  state,
  component: TYPES[type][0] as ChartCase["component"],
  props: TYPES[type][1](state) as Record<string, unknown>,
});
export const chartCases: ChartCase[] = [
  ...(Object.keys(TYPES) as ChartType[]).flatMap((type) =>
    STATES.map((state) => chartCase(type, state)),
  ),
  ...(["coverage", "check"] as const).map((mode): ChartCase => ({
    type: "matriz",
    state: mode === "coverage" ? "cobertura" : "conferencia",
    component: I.MatrixChart as ChartCase["component"],
    props: matrix("normal", mode),
  })),
];

/** 2, 3 e 5 itens por dia e grupos de tamanhos diferentes: só mudam os dados. */
export const rhythm = (perDay: number) => {
  const names = groups.map((g) => g.id);
  const items = rounds(
    Array.from({ length: 6 }, (_, d) =>
      Array.from({ length: d === 5 ? perDay + 2 : perDay }, (_, i): Raw => [
        18 + ((d * 17 + i * 29) % 60),
        names[(d + i) % (d < 3 ? 2 : 4)]!,
      ]),
    ),
  );
  return {
    items,
    columns: columnsOf(items),
    groups,
    title: `Com ${perDay} vídeos por dia`,
    description: `${items.length} vídeos em 6 dias.`,
    table: itemTable(items, "Rodada"),
  };
};
