/* Gráficos de sequência: linhas, quadros, faísca. */
import { createElement as h, type ReactNode } from "react";
import {
  axis,
  Canvas,
  Frame,
  Item,
  on,
  place,
  PLOT,
  seamDown,
  short,
  Table,
  textWidth,
  useChart,
  type ChartBaseProps,
  type ChartTable,
  type Context,
  type Tick,
} from "./base.ts";
import {
  fitTicks,
  domainOf,
  isNumber,
  parseTime,
  pct,
  position,
  round,
  stackLabels,
  ticks,
  timeDomain,
  timeTicks,
  type Domain,
  type XType,
} from "./geometry.ts";
import { SHAPE_ORDER } from "./shapes.ts";
import { dateLabel } from "./points.ts";

export interface ChartSeriesPoint {
  x: string | number;
  /** `null` interrompe a linha: é "sem dado", nunca zero. */
  y: number | null;
}
export interface ChartSeries {
  id: string;
  label: string;
  shortLabel?: string;
  points: ChartSeriesPoint[];
}
export interface ChartBreak {
  /** Primeiro ponto que já não se compara com os anteriores. */
  x: string | number;
  reason: string;
}
interface SeriesProps extends ChartBaseProps {
  series: ChartSeries[];
  xType?: XType;
  formatX?: (x: string | number) => string;
  /** Onde a linha se interrompe, e por quê. */
  breaks?: ChartBreak[];
}
type Cut = { at: number; reason: string; label: string };

function horizontal(
  series: readonly ChartSeries[],
  type: XType,
  breaks: readonly ChartBreak[],
  format?: (x: string | number) => string,
) {
  const raw = series.flatMap((s) => s.points.map((p) => p.x));
  if (type === "category") {
    const names = [...new Set(raw)];
    const at = (x: string | number) =>
      names.length < 2
        ? 50
        : round((names.indexOf(x) / (names.length - 1)) * 100);
    const label = (x: string | number) => (format ? format(x) : String(x));
    const longest = Math.max(1, ...names.map((n) => label(n).length));
    const every = Math.max(
      1,
      Math.ceil((names.length * (longest * 7 + 8)) / 260),
    );
    return {
      at,
      label,
      ticks: fitTicks(
        names
          .filter((_, i) => !(i % every))
          .map((n): Tick => ({ at: at(n), label: label(n) })),
      ),
      cuts: breaks.flatMap((b): Cut[] => {
        const i = names.indexOf(b.x);
        /* Entre o último comparável e o primeiro que já não é. */
        return i < 1
          ? []
          : [
              {
                at: round((at(names[i - 1]!) + at(names[i]!)) / 2),
                reason: b.reason,
                label: label(b.x),
              },
            ];
      }),
    };
  }
  const number = (x: string | number) =>
    type === "time" ? parseTime(x) : Number(x);
  const all = raw.map(number).filter(isNumber);
  const domain: Domain =
    type === "time"
      ? timeDomain(all)
      : all.length && Math.min(...all) !== Math.max(...all)
        ? [Math.min(...all), Math.max(...all)]
        : domainOf(all);
  const at = (x: string | number) => position(number(x), domain);
  const dated = dateLabel(domain[1] - domain[0]);
  const plain = new Intl.NumberFormat("pt-BR");
  const label = (x: string | number) =>
    format
      ? format(x)
      : type === "time"
        ? dated(number(x))
        : plain.format(number(x));
  const marks = type === "time" ? timeTicks(domain) : ticks(domain);
  return {
    at,
    label,
    ticks: fitTicks(
      marks.map((v): Tick => ({ at: position(v, domain), label: label(v) })),
    ),
    cuts: breaks
      .filter((b) => isNumber(number(b.x)))
      .map((b): Cut => ({ at: at(b.x), reason: b.reason, label: label(b.x) })),
  };
}

/** Trechos contínuos: a linha para em dado ausente e em cada interrupção. */
export function runs(
  points: readonly { x: number; y: number | null }[],
  cuts: readonly number[],
) {
  const out: { x: number; y: number }[][] = [];
  let run: { x: number; y: number }[] = [];
  let zone = -1;
  for (const p of points) {
    const now = cuts.filter((c) => p.x >= c).length;
    if (p.y === null || (zone !== now && run.length)) {
      if (run.length) out.push(run);
      run = [];
    }
    zone = now;
    if (p.y !== null) run.push({ x: p.x, y: p.y });
  }
  if (run.length) out.push(run);
  return out;
}
const pathOf = (list: { x: number; y: number }[][], step = false) =>
  list
    .filter((r) => r.length > 1)
    .map((r) =>
      r
        .map((p, i) =>
          i && step
            ? `H${p.x}V${round(100 - p.y)}`
            : `${i ? "L" : "M"}${p.x} ${round(100 - p.y)}`,
        )
        .join(""),
    )
    .join("");
/** O traço estica com a caixa; a espessura não. */
const stretch = (children: ReactNode) =>
  h(
    "svg",
    {
      viewBox: "0 0 100 100",
      preserveAspectRatio: "none",
      width: "100%",
      height: "100%",
      overflow: "visible",
    },
    children,
  );
const lineOf = (key: string, d: string, attrs: Record<string, unknown>) =>
  d
    ? h("path", {
        key,
        className: "in-chart__line",
        d,
        vectorEffect: "non-scaling-stroke",
        ...attrs,
      })
    : null;

type Placed = ChartSeries & {
  spots: { x: number; y: number | null; raw: ChartSeriesPoint }[];
  lit: boolean;
  /** 1 a 3: cor e traço próprios. Vazio: neutra. */
  rank: number | undefined;
};
function placeSeries(
  series: readonly ChartSeries[],
  x: (v: string | number) => number,
  y: (v: number) => number,
  highlight: string | null | undefined,
): Placed[] {
  const known = series.some((s) => s.id === highlight);
  return series.map((s, i) => {
    const lit = known ? s.id === highlight : series.length === 1;
    return {
      ...s,
      lit,
      rank:
        known || series.length > 3 || series.length === 1 ? undefined : i + 1,
      spots: s.points.map((p) => ({
        x: x(p.x),
        y: isNumber(p.y) ? y(p.y) : null,
        raw: p,
      })),
    };
  });
}
/** Marcas dos pontos. Séries longas só mostram a marca em foco e na ponta. */
function spotsOf(
  ctx: Context,
  s: Placed,
  label: (x: string | number) => string,
  now?: number,
) {
  const filled = s.spots.filter((p) => p.y !== null);
  /* Previsto usa a marca vazada do provisório, com o próprio nome. */
  const ahead = { ...ctx, t: { ...ctx.t, provisional: ctx.t.planned } };
  const planned = (x: number) => now !== undefined && x > now;
  return filled.map((p, i) =>
    h(Item, {
      key: `${s.id}-${i}`,
      ctx: planned(p.x) ? ahead : ctx,
      item: {
        label: s.label,
        group: s.id,
        ...(planned(p.x) && { state: "provisional" as const }),
      },
      x: p.x,
      y: 100 - p.y!,
      shape: SHAPE_ORDER[(s.rank ?? 1) - 1]!,
      emphasis: s.lit,
      rank: s.rank,
      quiet:
        (now === undefined ? filled.length > 12 : p.x !== now) &&
        i < filled.length - 1,
      text: `${label(p.raw.x)}, ${ctx.format(p.raw.y!)}`,
    }),
  );
}
const cutList = (cuts: readonly Cut[]) =>
  cuts.length
    ? h(
        "ol",
        { className: "in-chart__events" },
        cuts.map((c, i) =>
          h(
            "li",
            { key: i },
            h("time", null, c.label),
            h("strong", null, c.reason),
          ),
        ),
      )
    : null;
const cutMarks = (cuts: readonly Cut[]) =>
  cuts.map((c, i) =>
    h(
      "g",
      { key: `c${i}`, "aria-hidden": true },
      seamDown("s", c.at, { y1: -8 }),
      h(
        "text",
        {
          className: "in-chart__text",
          "data-in-strong": "",
          x: pct(c.at),
          y: -12,
          textAnchor: "middle",
        },
        i + 1,
      ),
    ),
  );
const allValues = (series: readonly ChartSeries[]) =>
  series.flatMap((s) => s.points.flatMap((p) => (isNumber(p.y) ? [p.y] : [])));
const attrsOf = (s: Placed) => ({
  "data-in-group": s.id,
  "data-in-emphasis": on(s.lit),
  "data-in-series": s.rank,
});

export interface LineChartProps extends SeriesProps {
  /** Último ponto que aconteceu. Dali em diante a linha é tracejada: é previsão. */
  forecastFrom?: string | number;
  /** Nome da marca em `forecastFrom`. */
  nowLabel?: string;
  /** Degraus: o valor vale até o próximo ponto, como um saldo. */
  step?: boolean;
}
export function LineChart(props: LineChartProps) {
  const {
    series,
    xType = "category",
    breaks = [],
    highlight,
    scale = "linear",
    forecastFrom,
    nowLabel = "hoje",
    step,
  } = props;
  const ctx = useChart(props);
  const list = allValues(series);
  const x = horizontal(series, xType, breaks, props.formatX);
  const now = forecastFrom === undefined ? undefined : x.at(forecastFrom);
  const domain = domainOf(list, scale, props.domain);
  const at = place(domain, scale);
  const placed = placeSeries(series, x.at, at, highlight).filter((s) =>
    s.spots.some((p) => p.y !== null),
  );
  const top = x.cuts.length ? 28 : 16;
  const tips = placed.map(
    (s) =>
      top +
      ((100 - s.spots.filter((p) => p.y !== null).at(-1)!.y!) / 100) * PLOT,
  );
  const labels = stackLabels(tips, 16, top + PLOT);
  const named = placed.length > 1;
  /* Acima de 3 séries sem destaque, só as pontas viram marca: 40 linhas não são 40 paradas. */
  const marked = placed.filter((s) => s.lit || s.rank);
  const order = [...placed].sort((a, b) => Number(a.lit) - Number(b.lit));
  return h(
    Frame,
    {
      props,
      ctx,
      kind: "linhas",
      shapes: ["circle", ...placed.map((s) => SHAPE_ORDER[(s.rank ?? 1) - 1]!)],
      isEmpty: !placed.length,
      legend: named
        ? h(
            "ul",
            { className: "in-chart__legend", "data-in-when": "narrow" },
            placed.map((s) =>
              h(
                "li",
                { key: s.id },
                h(
                  "span",
                  { className: "in-chart__key", ...attrsOf(s) },
                  h(
                    "svg",
                    { width: 32, height: 16, "aria-hidden": true },
                    h("line", {
                      className: "in-chart__line",
                      x1: 0,
                      x2: "100%",
                      y1: "50%",
                      y2: "50%",
                    }),
                  ),
                  s.label,
                ),
              ),
            ),
          )
        : null,
    },
    h(
      Canvas,
      {
        ctx,
        label: props.description,
        yTicks: axis(ticks(domain, scale), at, ctx.format),
        xTicks: x.ticks,
        ...(xType === "number" ? {} : { flow: "inline" as const }),
        top,
        interactive: marked.length > 0,
        end: named
          ? h(
              "svg",
              {
                className: "in-chart__ends",
                width: textWidth(
                  placed.map((o) => short(o)),
                  16,
                ),
                height: top + PLOT + 32,
                "data-in-flow": "inline",
                "aria-hidden": true,
              },
              placed.map((s, i) =>
                h(
                  "g",
                  { key: s.id, ...attrsOf(s) },
                  /* Nome afastado da ponta ganha um fio até ela. */
                  Math.abs(labels[i]! - tips[i]!) > 4
                    ? h("line", {
                        className: "in-chart__leader",
                        x1: 4,
                        x2: 10,
                        y1: round(tips[i]!),
                        y2: labels[i]!,
                      })
                    : null,
                  h(
                    "text",
                    {
                      className: "in-chart__text",
                      x: 12,
                      y: labels[i]!,
                      dy: "0.35em",
                    },
                    short(s),
                  ),
                ),
              ),
            )
          : null,
      },
      cutMarks(x.cuts),
      now === undefined
        ? null
        : h(
            "g",
            { "aria-hidden": true },
            h("line", {
              className: "in-chart__leader",
              x1: pct(now),
              x2: pct(now),
              y1: 0,
              y2: "100%",
            }),
            h(
              "text",
              { className: "in-chart__text", x: pct(now), dx: 6, y: 10 },
              nowLabel,
            ),
          ),
      stretch(
        order.flatMap((s) => {
          const cuts = x.cuts.map((c) => c.at);
          const draw = (key: string, spots: typeof s.spots, extra = {}) =>
            lineOf(key, pathOf(runs(spots, cuts), step), {
              ...attrsOf(s),
              ...extra,
            });
          return now === undefined
            ? [draw(s.id, s.spots)]
            : [
                draw(s.id, s.spots.filter((p) => p.x <= now)),
                draw(`${s.id}-previsto`, s.spots.filter((p) => p.x >= now), {
                  "data-in-forecast": "",
                }),
              ];
        }),
      ),
      marked.map((s) => spotsOf(ctx, s, x.label, now)),
      placed
        .filter((s) => !marked.includes(s))
        .map((s) => {
          const last = s.spots.filter((p) => p.y !== null).at(-1)!;
          return h("use", {
            key: `t${s.id}`,
            className: "in-chart__mark",
            "data-in-group": s.id,
            href: `#${ctx.id}-circle`,
            x: pct(last.x),
            y: pct(100 - last.y!),
          });
        }),
    ),
    cutList(x.cuts),
  );
}

export interface SmallMultiplesProps extends SeriesProps {
  /** Mesma escala em todos. Falso avisa o leitor. */
  sharedScale?: boolean;
}
export function SmallMultiples(props: SmallMultiplesProps) {
  const {
    series,
    xType = "category",
    breaks = [],
    highlight,
    scale = "linear",
    sharedScale = true,
  } = props;
  const ctx = useChart(props);
  const x = horizontal(series, xType, breaks, props.formatX);
  const shared = domainOf(allValues(series), scale, props.domain);
  const known = series.some((s) => s.id === highlight);
  const edge = [
    x.ticks[0],
    x.ticks.length > 1 ? x.ticks.at(-1) : undefined,
  ].filter((v): v is Tick => !!v);
  return h(
    Frame,
    {
      props,
      ctx,
      kind: "quadros",
      shapes: ["circle"],
      isEmpty: !allValues(series).length,
      notes: [!sharedScale && ctx.t.ownScale],
      describe: true,
    },
    h(
      "ul",
      { className: "in-chart__panels" },
      series.map((s) => {
        const own = allValues([s]);
        const domain = sharedScale ? shared : domainOf(own, scale);
        const at = place(domain, scale);
        const [p] = placeSeries([s], x.at, at, null);
        const lit = !known || s.id === highlight;
        const last = p!.spots.filter((v) => v.y !== null).at(-1);
        const text = own.length
          ? `${ctx.format(own[0]!)} → ${ctx.format(own.at(-1)!)}`
          : ctx.t.noData;
        return h(
          "li",
          { key: s.id, className: "in-chart__panel" },
          h(
            "div",
            { className: "in-chart__panel-head" },
            h("span", { className: "in-chart__label" }, s.label),
            h("span", { className: "in-chart__value" }, text),
          ),
          h(
            Canvas,
            {
              ctx,
              label: `${s.label}: ${text}`,
              yTicks: axis([domain[0], domain[1]], at, ctx.format),
              xTicks: edge,
              ...(xType === "number" ? {} : { flow: "inline" as const }),
              plot: 96,
              top: 8,
            },
            x.cuts.map((c, i) => seamDown(`c${i}`, c.at)),
            stretch(
              lineOf(
                s.id,
                pathOf(
                  runs(
                    p!.spots,
                    x.cuts.map((c) => c.at),
                  ),
                ),
                { "data-in-emphasis": on(lit) },
              ),
            ),
            last
              ? h("use", {
                  className: "in-chart__mark",
                  "data-in-emphasis": on(lit),
                  href: `#${ctx.id}-circle`,
                  x: pct(last.x),
                  y: pct(100 - last.y!),
                })
              : null,
          ),
        );
      }),
    ),
    cutList(x.cuts),
  );
}

export interface SparklineProps extends Omit<
  ChartBaseProps,
  "table" | "tableOpen" | "summary" | "note" | "empty" | "error" | "highlight"
> {
  series: ChartSeries[];
  xType?: XType;
  /** Sem ela, a tabela para leitor de tela sai da própria série. */
  table?: ChartTable;
}
/** Tendência em uma célula: linha sem eixo e último valor escrito. */
export function Sparkline(props: SparklineProps) {
  const { series, xType = "category", scale = "linear" } = props;
  const ctx = useChart(props as unknown as ChartBaseProps);
  const { t, id } = ctx;
  const own = series.slice(0, 1);
  const list = allValues(own);
  const x = horizontal(own, xType, []);
  const at = place(domainOf(list, scale, props.domain), scale);
  const spots = own.flatMap((s) =>
    s.points.map((p) => ({ x: x.at(p.x), y: isNumber(p.y) ? at(p.y) : null })),
  );
  const last = spots.filter((p) => p.y !== null).at(-1);
  const table = props.table ?? {
    columns: [ctx.t.moment, own[0]?.label ?? ""],
    rows: (own[0]?.points ?? []).map((p) => [
      x.label(p.x),
      p.y === null ? null : ctx.format(p.y),
    ]),
  };
  return h(
    "figure",
    {
      id,
      className: "in-chart",
      "data-in-chart": "faisca",
      "aria-labelledby": `${id}-title`,
      "aria-busy": props.loading || undefined,
    },
    h(
      "figcaption",
      { className: "in-sr-only", id: `${id}-title` },
      props.title,
    ),
    props.loading
      ? h(
          "span",
          { className: "in-skeleton", "data-in-size": "spark", role: "status" },
          h("span", { className: "in-sr-only" }, t.loading),
        )
      : last
        ? h(
            "svg",
            {
              className: "in-chart__canvas",
              width: 96,
              height: 24,
              role: "img",
              "aria-label": props.description,
              "data-in-flow": xType === "number" ? undefined : "inline",
            },
            stretch(
              lineOf("l", pathOf(runs(spots, [])), { "data-in-emphasis": "" }),
            ),
            h("circle", {
              className: "in-chart__tip-dot",
              "data-in-emphasis": "",
              cx: pct(last.x),
              cy: pct(100 - last.y!),
              r: 3,
            }),
          )
        : null,
    props.loading
      ? null
      : h(
          "span",
          { className: "in-chart__value", "data-in-muted": on(!last) },
          last ? ctx.format(list.at(-1)!) : t.noData,
        ),
    !props.loading && table.rows.length
      ? h(Table, { table, title: props.title, t, hidden: true })
      : null,
  );
}
