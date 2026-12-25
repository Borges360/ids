/* Gráficos de medida: intervalos, barras de chance, progresso, etapas, matriz. */
import { createElement as h, Fragment, type ReactNode } from "react";
import {
  compact,
  short,
  textWidth,
  LETTER,
  axis,
  Canvas,
  Frame,
  legendSample,
  on,
  place,
  PLOT,
  RowAxis,
  useChart,
  type ChartBaseProps,
  type Context,
} from "./base.ts";
import {
  domainOf,
  inTen,
  isNumber,
  level,
  MARK,
  neutralDomain,
  pct,
  position,
  stackLabels,
  ticks,
} from "./geometry.ts";
import { SHAPE_ORDER } from "./shapes.ts";

type Bare = Omit<ChartBaseProps, "scale" | "domain">;
/** Fileira comum: nome, desenho, texto à direita. */
const row = (
  key: string,
  name: string,
  drawing: ReactNode,
  text: ReactNode,
  attrs: Record<string, unknown> = {},
) =>
  h(
    "div",
    { key, className: "in-chart__row", ...attrs },
    h("span", { className: "in-chart__label" }, name),
    drawing,
    h("span", { className: "in-chart__value" }, text),
  );
const lit = (id: string, highlight: string | null | undefined) =>
  highlight == null || id === highlight;

export type Verdict = "none" | "direction" | "firm";
export interface IntervalItem {
  id: string;
  label: string;
  effect: number | null;
  low: number | null;
  high: number | null;
  /** Se a margem cruza a linha de igual, vale sempre "pode ser sorte". */
  verdict?: Verdict;
  verdictLabel?: string;
}
export interface IntervalChartProps extends Omit<ChartBaseProps, "scale"> {
  items: IntervalItem[];
  /** Onde não há diferença. 1 para "vezes", 0 para diferença. */
  neutral?: number;
  unit?: "ratio" | "difference";
}
export function IntervalChart(props: IntervalChartProps) {
  const {
    items,
    unit = "ratio",
    neutral = unit === "ratio" ? 1 : 0,
    highlight,
  } = props;
  const ctx = useChart(props);
  const { t } = ctx;
  const ratio = unit === "ratio";
  const text = (n: number) =>
    ratio && !props.formatValue ? t.times(ctx.format(n), n) : ctx.format(n);
  const list = items.flatMap((i) => [i.effect, i.low, i.high]).filter(isNumber);
  const domain = props.domain ?? neutralDomain(list, neutral, unit);
  const at = (v: number) =>
    position(
      ratio ? Math.max(v, domain[0]) : v,
      domain,
      ratio ? "ratio" : "linear",
    );
  const seam = h("line", {
    className: "in-chart__seam",
    x1: pct(at(neutral)),
    x2: pct(at(neutral)),
    y1: 0,
    y2: "100%",
  });
  return h(
    Frame,
    {
      props,
      ctx,
      kind: "intervalos",
      shapes: ["circle"],
      isEmpty: !items.length,
      skeleton: items.length || 4,
      describe: true,
    },
    h(
      "div",
      { className: "in-chart__rows" },
      items.map((item) => {
        const { effect, low, high } = item;
        if (!isNumber(effect) || !isNumber(low) || !isNumber(high))
          return row(
            item.id,
            item.label,
            h(
              "svg",
              {
                className: "in-chart__canvas",
                role: "img",
                "aria-label": `${item.label}: ${t.noData}`,
              },
              seam,
            ),
            h("span", null, t.noData),
            { "data-in-muted": "" },
          );
        const verdict: Verdict =
          low <= neutral && high >= neutral
            ? "none"
            : (item.verdict ?? "direction");
        const answer =
          (verdict === "none") !== ((item.verdict ?? verdict) === "none") ||
          !item.verdictLabel
            ? { none: t.luck, direction: t.direction, firm: t.firm }[verdict]
            : item.verdictLabel;
        return row(
          item.id,
          item.label,
          h(
            "svg",
            {
              className: "in-chart__canvas",
              role: "img",
              "aria-label": `${item.label}: ${t.range(text(effect), ctx.format(low), ctx.format(high))}. ${answer.charAt(0).toUpperCase()}${answer.slice(1)}.`,
            },
            seam,
            h("line", {
              className: "in-chart__interval",
              x1: pct(at(low)),
              x2: pct(at(high)),
              y1: "50%",
              y2: "50%",
            }),
            h("use", {
              className: "in-chart__mark",
              "data-in-verdict": verdict,
              "data-in-emphasis": on(
                verdict !== "none" && lit(item.id, highlight),
              ),
              href: `#${ctx.id}-circle`,
              x: pct(at(effect)),
              y: "50%",
            }),
          ),
          h(
            Fragment,
            null,
            h("span", null, text(effect)),
            h("small", null, answer),
          ),
          { "data-in-emphasis": on(item.id === highlight) },
        );
      }),
      h(RowAxis, {
        ticks: [
          { at: at(domain[0]), label: ctx.format(domain[0]) },
          { at: at(neutral), label: t.neutral },
          { at: at(domain[1]), label: ctx.format(domain[1]) },
        ],
      }),
    ),
  );
}

export interface ChanceItem {
  id: string;
  label: string;
  /** De 0 a 1. `null`: ainda não dá para dizer. */
  chance: number | null;
  /** A chance de antes, para comparar. */
  previous?: number | null;
  detail?: string;
}
export interface ChanceBarsProps extends Bare {
  items: ChanceItem[];
  phrasing?: "in-ten" | "percent";
}
const percent = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  maximumFractionDigits: 0,
});
export function ChanceBars(props: ChanceBarsProps) {
  const { items, phrasing = "in-ten", highlight } = props;
  const ctx = useChart(props);
  const { t } = ctx;
  const say = (chance: number) => {
    if (phrasing === "percent") return percent.format(chance);
    const { n, edge } = inTen(chance);
    return edge === "low"
      ? t.belowOneInTen
      : edge === "high"
        ? t.aboveNineInTen
        : t.inTen(n);
  };
  const share = (n: number) => pct(Math.min(1, Math.max(0, n)) * 100);
  return h(
    Frame,
    {
      props,
      ctx,
      kind: "barras-chance",
      isEmpty: !items.length,
      skeleton: items.length || 4,
      describe: true,
    },
    h(
      "div",
      { className: "in-chart__rows" },
      items.map((item) => {
        const now = isNumber(item.chance) ? say(item.chance) : t.noData;
        const before = isNumber(item.previous)
          ? t.before(say(item.previous))
          : null;
        const facts = [before, item.detail].filter(Boolean).join(", ");
        return row(
          item.id,
          item.label,
          h(
            "svg",
            {
              className: "in-chart__canvas",
              role: "img",
              "aria-label": [`${item.label}: ${now}`, facts]
                .filter(Boolean)
                .join(", "),
            },
            isNumber(item.chance)
              ? h(
                  "svg",
                  { y: "50%", overflow: "visible" },
                  h("rect", {
                    className: "in-chart__track",
                    y: -6,
                    width: "100%",
                    height: 12,
                    rx: 2,
                  }),
                  h("rect", {
                    className: "in-chart__bar",
                    "data-in-emphasis": on(lit(item.id, highlight)),
                    y: -6,
                    width: share(item.chance),
                    height: 12,
                    rx: 2,
                  }),
                  isNumber(item.previous)
                    ? h("line", {
                        className: "in-chart__seam",
                        x1: share(item.previous),
                        x2: share(item.previous),
                        y1: -11,
                        y2: 11,
                      })
                    : null,
                )
              : null,
          ),
          h(
            Fragment,
            null,
            h("span", null, now),
            facts ? h("small", null, facts) : null,
          ),
          {
            "data-in-emphasis": on(item.id === highlight),
            "data-in-muted": on(!isNumber(item.chance)),
          },
        );
      }),
    ),
  );
}

export interface ProgressItem {
  id: string;
  label: string;
  current: number;
  target: number;
  detail?: string;
}
export interface SampleProgressProps extends Bare {
  items: ProgressItem[];
  /** Casas até 12; acima disso, sempre barra. Sem valor, o alvo decide. */
  form?: "slots" | "bar";
}
export function SampleProgress(props: SampleProgressProps) {
  const { items, form = "slots", highlight } = props;
  const ctx = useChart(props);
  const { t, format } = ctx;
  return h(
    Frame,
    {
      props,
      ctx,
      kind: "progresso",
      isEmpty: !items.length,
      skeleton: items.length || 4,
      describe: true,
    },
    h(
      "div",
      { className: "in-chart__rows" },
      items.map((item) => {
        const current = Math.max(0, item.current);
        const slots =
          form === "slots" &&
          Number.isInteger(item.target) &&
          item.target > 0 &&
          item.target <= 12;
        const max = Math.max(current, item.target, 1);
        const text = t.progress(format(item.current), format(item.target));
        const emphasis = on(lit(item.id, highlight));
        return row(
          item.id,
          item.label,
          h(
            "svg",
            {
              className: "in-chart__canvas",
              role: "img",
              "aria-label": [`${item.label}: ${text}`, item.detail]
                .filter(Boolean)
                .join(", "),
            },
            h(
              "svg",
              { y: "50%", overflow: "visible" },
              slots
                ? Array.from({ length: item.target }, (_, i) =>
                    h("rect", {
                      key: i,
                      className: "in-chart__slot",
                      "data-in-filled": on(i < Math.floor(current)),
                      "data-in-emphasis": emphasis,
                      x: 1 + i * 16,
                      y: -6,
                      width: 12,
                      height: 12,
                      rx: 2,
                    }),
                  )
                : [
                    h("rect", {
                      key: "t",
                      className: "in-chart__track",
                      y: -6,
                      width: "100%",
                      height: 12,
                      rx: 2,
                    }),
                    h("rect", {
                      key: "b",
                      className: "in-chart__bar",
                      "data-in-emphasis": emphasis,
                      y: -6,
                      width: pct((current / max) * 100),
                      height: 12,
                      rx: 2,
                    }),
                    h("line", {
                      key: "m",
                      className: "in-chart__seam",
                      x1: pct((item.target / max) * 100),
                      x2: pct((item.target / max) * 100),
                      y1: -11,
                      y2: 11,
                    }),
                  ],
            ),
          ),
          h(
            Fragment,
            null,
            h("span", null, text),
            item.detail ? h("small", null, item.detail) : null,
          ),
          { "data-in-emphasis": on(item.id === highlight) },
        );
      }),
    ),
  );
}

export interface ChartStage {
  id: string;
  label: string;
  unit: string;
  /** Faixa em que os itens costumam ficar. */
  normal?: { low: number; high: number };
  formatValue?: (n: number) => string;
}
export interface StageItem {
  id: string;
  label: string;
  shortLabel?: string;
  /** Um valor por etapa. */
  values: Record<string, number | null>;
}
export interface StageChartProps extends Omit<ChartBaseProps, "domain"> {
  stages: ChartStage[];
  items: StageItem[];
}
const SMALLEST = 220;
export function StageChart(props: StageChartProps) {
  const { stages, items, highlight, scale = "linear" } = props;
  const ctx = useChart(props);
  const { t } = ctx;
  const shape = (i: number) => SHAPE_ORDER[i % SHAPE_ORDER.length]!;
  const some = stages.some((s) => items.some((i) => isNumber(i.values[s.id])));
  return h(
    Frame,
    {
      props,
      ctx,
      kind: "etapas",
      shapes: items.map((_, i) => shape(i)),
      isEmpty: !some,
      describe: true,
      legend: stages.some((s) => s.normal)
        ? h(
            "ul",
            { className: "in-chart__legend" },
            legendSample("band", t.normalRange),
          )
        : null,
    },
    h(
      "ol",
      { className: "in-chart__stages" },
      stages.map((stage) => {
        const format = stage.formatValue ?? ctx.format;
        /* Onde o espaço é curto, 1.250.000 vira "1,25 mi"; o resumo diz o valor inteiro. */
        const tight = stage.formatValue ?? props.formatValue ?? compact;
        const own = items.flatMap((item, i) => {
          const value = item.values[stage.id];
          return isNumber(value) ? [{ item, i, value }] : [];
        });
        const absent = items.filter((item) => !isNumber(item.values[stage.id]));
        const band = stage.normal;
        const domain = domainOf(
          [...own.map((o) => o.value), ...(band ? [band.low, band.high] : [])],
          scale,
        );
        const at = place(domain, scale);
        const flag = (v: number) =>
          band && v < band.low
            ? (["↓", t.below] as const)
            : band && v > band.high
              ? (["↑", t.above] as const)
              : null;
        const names = stackLabels(
          own.map((o) => ((100 - at(o.value)) / 100) * PLOT),
          16,
          PLOT,
        );
        /* Marcas à mesma altura ficam lado a lado. */
        const tracks: number[][] = [];
        const track = own.map((o) => {
          const y = ((100 - at(o.value)) / 100) * PLOT;
          const free = tracks.findIndex((ys) =>
            ys.every((other) => Math.abs(other - y) >= MARK),
          );
          const k = free < 0 ? tracks.length : free;
          (tracks[k] ??= []).push(y);
          return k;
        });
        const left = 14 + (Math.max(1, tracks.length) - 1) * MARK;
        const yTicks = axis(ticks(domain, scale), at, tight);
        /* Letras que cabem na menor caixa (320 px, densidade calm), depois da marca, do valor e da seta. */
        const room =
          (SMALLEST - textWidth(yTicks.map((tick) => tick.label)) - left - 18) /
          LETTER;
        const lines = own.map(({ item, value }) => {
          const [arrow, word] = flag(value) ?? [];
          const text = arrow ? `${tight(value)} ${arrow}` : tight(value);
          return {
            name: short(item, Math.floor(room - text.length - 1)),
            text,
            word: word ? ` ${word}` : "",
            full: [item.label, format(value), arrow, word]
              .filter(Boolean)
              .join(" "),
          };
        });
        return h(
          "li",
          { key: stage.id, className: "in-chart__stage" },
          h(
            "div",
            { className: "in-chart__panel-head" },
            h("span", { className: "in-chart__label" }, stage.label),
            h("small", null, stage.unit),
          ),
          own.length
            ? h(
                Canvas,
                {
                  ctx,
                  label: `${stage.label}, ${stage.unit}: ${lines.map((l) => l.full).join("; ")}`,
                  yTicks,
                  xTicks: [],
                  before: band
                    ? h("rect", {
                        className: "in-chart__band",
                        width: "100%",
                        y: pct(100 - at(band.high)),
                        height: pct(Math.max(1, at(band.high) - at(band.low))),
                      })
                    : null,
                },
                own.map(({ item, i, value }, k) => {
                  const y = 100 - at(value);
                  const emphasis = on(
                    item.id === highlight ||
                      (highlight == null && items.length === 1),
                  );
                  return h(
                    "g",
                    { key: item.id, "data-in-emphasis": emphasis },
                    Math.abs(names[k]! - (y / 100) * PLOT) > 4
                      ? h("line", {
                          className: "in-chart__leader",
                          x1: left + 8,
                          x2: left + 16,
                          y1: pct(y),
                          y2: names[k]!,
                        })
                      : null,
                    h("use", {
                      className: "in-chart__mark",
                      "data-in-emphasis": emphasis,
                      href: `#${ctx.id}-${shape(i)}`,
                      x: 14 + track[k]! * MARK,
                      y: pct(y),
                    }),
                    h(
                      "text",
                      {
                        className: "in-chart__text",
                        x: left + 18,
                        y: names[k]!,
                        dy: "0.35em",
                      },
                      lines[k]!.name,
                      " ",
                      h(
                        "tspan",
                        { className: "in-chart__number" },
                        lines[k]!.text,
                        lines[k]!.word
                          ? h(
                              "tspan",
                              { className: "in-chart__word" },
                              lines[k]!.word,
                            )
                          : null,
                      ),
                    ),
                  );
                }),
              )
            : h("p", { className: "in-chart__absent" }, t.noData),
          own.length && absent.length
            ? h(
                "p",
                { className: "in-chart__absent" },
                `${t.noData}: ${absent.map((a) => a.label).join(", ")}`,
              )
            : null,
        );
      }),
    ),
  );
}

export type MatrixMark = "highlight" | "planned" | "diverged";
export interface MatrixCell {
  row: string;
  column: string;
  /** Quantos itens há. `null` é "sem dado". */
  count: number | null;
  /** O resultado, escrito. A cor nunca o representa. */
  text?: string;
  mark?: MatrixMark;
}
export interface MatrixChartProps extends Bare {
  rows: { id: string; label: string }[];
  columns: { id: string; label: string }[];
  cells: MatrixCell[];
  /** quantidade, o que falta ou esperado × obtido. */
  mode?: "quantity" | "coverage" | "check";
}
function matrixCell(
  ctx: Context,
  cell: MatrixCell | undefined,
  mode: string,
  max: number,
) {
  const { t, format } = ctx;
  const count = cell?.count ?? null;
  const mark = cell?.mark;
  if (cell && count === null)
    return { level: 0, mark, body: h("small", null, cell.text ?? t.noData) };
  if (!cell || !count) {
    const planned = mark === "planned";
    return {
      level: 0,
      mark,
      empty: true,
      body: planned
        ? h("small", null, cell?.text ?? t.planned)
        : h("span", { className: "in-sr-only" }, t.cellEmpty),
    };
  }
  if (mode === "check")
    return mark === "diverged"
      ? {
          level: 0,
          mark,
          body: h(
            Fragment,
            null,
            h("span", { className: "in-sr-only" }, `${t.diverged}: `),
            h("span", null, cell.text ?? t.diverged),
          ),
        }
      : {
          level: 0,
          mark,
          body: h(
            Fragment,
            null,
            h(
              "span",
              { "aria-hidden": true, className: "in-chart__quiet" },
              "·",
            ),
            h("span", { className: "in-sr-only" }, t.matched),
          ),
        };
  return {
    level: level(count, max),
    mark,
    body: h(
      Fragment,
      null,
      h("span", null, cell.text ?? format(count)),
      cell.text ? h("small", null, t.count(count)) : null,
      mark === "highlight"
        ? h("span", { className: "in-sr-only" }, `, ${t.highlighted}`)
        : null,
      mark === "planned" ? h("small", null, t.planned) : null,
    ),
  };
}
export function MatrixChart(props: MatrixChartProps) {
  const { rows, columns, cells, mode = "quantity", highlight } = props;
  const ctx = useChart(props);
  const { t, format } = ctx;
  const byPlace = new Map(cells.map((c) => [`${c.row}\n${c.column}`, c]));
  const max = Math.max(0, ...cells.map((c) => c.count ?? 0));
  /* Só os níveis que existem: com 2 itens no máximo, 5 amostras seriam invenção. */
  const levels = new Map<number, [number, number]>();
  if (mode !== "check")
    for (const c of cells)
      if (c.count) {
        const l = level(c.count, max);
        const [a, b] = levels.get(l) ?? [c.count, c.count];
        levels.set(l, [Math.min(a, c.count), Math.max(b, c.count)]);
      }
  return h(
    Frame,
    {
      props,
      ctx,
      kind: "matriz",
      isEmpty: !rows.length || !columns.length || !cells.length,
      skeleton: rows.length || 4,
      describe: true,
      legend: levels.size
        ? h(
            "ul",
            { className: "in-chart__legend" },
            [...levels]
              .sort(([a], [b]) => a - b)
              .map(([l, [a, b]]) =>
                h(
                  "li",
                  { key: l },
                  h(
                    "span",
                    { className: "in-chart__sample" },
                    h("span", {
                      className: "in-chart__swatch",
                      "data-in-level": l,
                      "aria-hidden": true,
                    }),
                    a === b ? t.count(a) : t.span(format(a), t.count(b)),
                  ),
                ),
              ),
          )
        : null,
    },
    h(
      "div",
      {
        className: "in-chart__scroll",
        role: "group",
        "aria-labelledby": `${ctx.id}-title`,
        tabIndex: 0,
      },
      h(
        "table",
        {
          className: "in-chart__matrix",
          "data-in-mode": mode,
          "data-in-sort": "off",
        },
        h(
          "thead",
          null,
          h(
            "tr",
            null,
            h("td", null),
            columns.map((c) =>
              h(
                "th",
                {
                  key: c.id,
                  scope: "col",
                  "data-in-emphasis": on(c.id === highlight),
                },
                c.label,
              ),
            ),
          ),
        ),
        h(
          "tbody",
          null,
          rows.map((r) =>
            h(
              "tr",
              { key: r.id },
              h(
                "th",
                { scope: "row", "data-in-emphasis": on(r.id === highlight) },
                r.label,
              ),
              columns.map((c) => {
                const cell = matrixCell(
                  ctx,
                  byPlace.get(`${r.id}\n${c.id}`),
                  mode,
                  max,
                );
                return h(
                  "td",
                  {
                    key: c.id,
                    "data-in-level": cell.level || undefined,
                    "data-in-mark": cell.mark,
                    "data-in-empty": on(cell.empty),
                  },
                  h("div", { className: "in-chart__cell" }, cell.body),
                );
              }),
            ),
          ),
        ),
      ),
    ),
  );
}
