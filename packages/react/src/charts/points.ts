/* Gráficos de um ponto por item: pontos, fileiras, linha do tempo, dispersão. */
import { createElement as h } from "react";
import {
  axis,
  Canvas,
  counted,
  fitTicks,
  Frame,
  groupsIn,
  Item,
  Legend,
  legendSample,
  on,
  place,
  PLOT,
  referenceOf,
  RowAxis,
  seamAcross,
  seamDown,
  shapeOf,
  short,
  useChart,
  type ChartBand,
  type ChartBaseProps,
  type ChartGroup,
  type ChartItem,
  type Reference,
} from "./base.ts";
import {
  domainOf,
  isNumber,
  lanes,
  MARK,
  median,
  parseTime,
  pct,
  position,
  round,
  spread,
  ticks,
  timeDomain,
  timeTicks,
} from "./geometry.ts";
import type { ShapeName } from "./shapes.ts";

interface PointProps extends ChartBaseProps {
  /** Grupos dizem a forma. */
  groups?: ChartGroup[];
  /** Traço de cada faixa: valor do meio, número fixo ou nenhum. */
  reference?: Reference;
  /** Itens finais necessários para o traço aparecer. */
  minForReference?: number;
}
export interface DotItem extends ChartItem {
  /** Coluna do item. Sem ela, vale o grupo. */
  column?: string;
}
export interface StripItem extends ChartItem {
  /** Fileira do item. Sem ela, vale o grupo. */
  row?: string;
}
type Sort = "given" | "value";

const values = (items: readonly { value: number | null }[]) =>
  items.flatMap((i) => (isNumber(i.value) ? [i.value] : []));
const isLit = (
  item: { id: string; group?: string },
  highlight: string | null | undefined,
  single: boolean,
  band?: string,
) =>
  highlight == null
    ? single
    : item.id === highlight || item.group === highlight || band === highlight;
const usedShapes = (
  items: readonly { group?: string }[],
  groups: readonly ChartGroup[],
  shape: (g?: string) => ShapeName,
) => [...items.map((i) => shape(i.group)), ...groups.map((g) => shape(g.id))];

function bandsOf<T extends ChartItem>(
  items: readonly T[],
  bands: readonly ChartBand[] | undefined,
  groups: readonly ChartGroup[],
  keyOf: (item: T) => string | undefined,
  options: { reference: Reference; min: number; sort: Sort },
) {
  const list: readonly ChartBand[] =
    bands ??
    (items.some((i) => keyOf(i))
      ? groupsIn(
          items.map((i) => ({ group: keyOf(i) ?? "" })),
          groups,
        )
      : [{ id: "", label: "" }]);
  const out = list.map((band) => {
    const own = items.filter((i) => (keyOf(i) ?? "") === band.id);
    const finals = counted(own);
    return {
      ...band,
      items: own,
      count: finals.length,
      line: referenceOf(finals, options.reference, options.min, band.reference),
      missing:
        options.reference === "median" && band.reference === undefined
          ? Math.max(0, options.min - finals.length)
          : 0,
    };
  });
  return options.sort === "value"
    ? out
        .map((b, i) => ({ b, i }))
        .sort(
          (x, y) =>
            (y.b.line ?? -Infinity) - (x.b.line ?? -Infinity) || x.i - y.i,
        )
        .map(({ b }) => b)
    : out;
}

export interface DotChartProps extends PointProps {
  items: DotItem[];
  columns?: ChartBand[];
  sort?: Sort;
}
export function DotChart(props: DotChartProps) {
  const {
    items,
    columns,
    groups = [],
    reference = "median",
    minForReference = 3,
    highlight,
    scale = "linear",
  } = props;
  const ctx = useChart(props);
  const { t, format } = ctx;
  const shape = shapeOf(groups);
  const legend = groupsIn(items, groups);
  const single = legend.length < 2;
  const bands = bandsOf(items, columns, groups, (i) => i.column ?? i.group, {
    reference,
    min: minForReference,
    sort: props.sort ?? "given",
  });
  const domain = domainOf(
    [...values(items), ...bands.flatMap((b) => b.line ?? [])],
    scale,
    props.domain,
  );
  const at = place(domain, scale);
  /* 24 px por marca (chart.density.compact); a coluna nunca é menor que o nome dela. */
  const widths = bands.map((b) =>
    Math.max(48, b.items.length * 24 + 16, short(b).length * 6.6 + 16),
  );
  const total = Math.ceil(widths.reduce((a, b) => a + b, 0));
  const missing = values(items).length < items.length;
  let offset = 0;
  const drawn = bands.map((band, b) => {
    const width = widths[b]!;
    const from = offset;
    offset += width;
    const px = (n: number) => ((from + n) / total) * 100;
    const start = (width - band.items.length * 24) / 2;
    return {
      tick: { at: px(width / 2), label: short(band) },
      node: h(
        "g",
        { key: band.id },
        b
          ? h("line", {
              className: "in-chart__grid",
              x1: pct(px(0)),
              x2: pct(px(0)),
              y1: 0,
              y2: "100%",
            })
          : null,
        band.line === null
          ? null
          : seamAcross("ref", at(band.line), px(6), px(width - 6)),
        band.items.map((item, i) =>
          h(Item, {
            key: item.id,
            ctx,
            item,
            x: px(start + 24 * (i + 0.5)),
            y: isNumber(item.value) ? 100 - at(item.value) : 100,
            dy: isNumber(item.value) ? 0 : 20,
            shape: shape(item.group),
            emphasis: isLit(item, highlight, single, band.id),
            groupLabel: legend.find((g) => g.id === item.group)?.label,
            text: isNumber(item.value) ? format(item.value) : t.noData,
          }),
        ),
      ),
    };
  });
  return h(
    Frame,
    {
      props,
      ctx,
      kind: "pontos",
      strike: items.some((i) => i.state === "excluded"),
      shapes: usedShapes(items, legend, shape),
      isEmpty: !items.length,
      notes: bands
        .filter((b) => b.missing && b.items.length)
        .map((b) =>
          b.label
            ? `${b.label}: ${t.missing(b.missing).toLowerCase()}.`
            : `${t.missing(b.missing)}.`,
        ),
      legend: h(Legend, {
        ctx,
        groups: legend,
        shape,
        highlight,
        extra:
          bands.some((b) => b.line !== null) && reference === "median"
            ? legendSample("seam", t.reference)
            : null,
      }),
    },
    h(
      Canvas,
      {
        ctx,
        label: props.description,
        yTicks: axis(ticks(domain, scale), at, format),
        xTicks: drawn.map((d) => d.tick).filter((d) => d.label),
        flow: "inline",
        width: total,
        lane: missing ? t.noData : undefined,
        interactive: true,
        scrollable: items.some((i) => i.href) || "focus",
      },
      drawn.map((d) => d.node),
    ),
  );
}

export interface StripChartProps extends PointProps {
  items: StripItem[];
  rows?: ChartBand[];
  /** `value`: maior valor do meio primeiro; sem traço, no fim. */
  sort?: Sort;
}
export function StripChart(props: StripChartProps) {
  const {
    items,
    rows,
    groups = [],
    reference = "median",
    minForReference = 3,
    highlight,
    scale = "linear",
  } = props;
  const ctx = useChart(props);
  const { t, format } = ctx;
  const shape = shapeOf(groups);
  const legend = groupsIn(items, groups);
  const byRow = !rows;
  const bands = bandsOf(items, rows, groups, (i) => i.row ?? i.group, {
    reference,
    min: minForReference,
    sort: props.sort ?? "value",
  });
  const single = byRow || legend.length < 2;
  const domain = domainOf(
    [...values(items), ...bands.flatMap((b) => b.line ?? [])],
    scale,
    props.domain,
  );
  const at = place(domain, scale);
  const marks = ticks(domain, scale);
  const grid = marks.map((v) =>
    h("line", {
      key: `g${v}`,
      className: "in-chart__grid",
      x1: pct(at(v)),
      x2: pct(at(v)),
      y1: 0,
      y2: "100%",
    }),
  );
  return h(
    Frame,
    {
      props,
      ctx,
      kind: "fileiras",
      strike: items.some((i) => i.state === "excluded"),
      shapes: usedShapes(items, byRow ? [] : legend, shape),
      isEmpty: !items.length,
      skeleton: bands.length || 4,
      describe: true,
      legend: h(Legend, {
        ctx,
        groups: byRow ? [] : legend,
        shape,
        highlight,
        extra:
          bands.some((b) => b.line !== null) && reference === "median"
            ? legendSample("seam", t.reference)
            : null,
      }),
    },
    h(
      "div",
      { className: "in-chart__rows" },
      bands.map((band) => {
        const shown = band.items.filter((i) => isNumber(i.value));
        const lane = lanes(shown.map((i) => at(i.value!)));
        const reach = Math.max(0, ...lane.map(Math.abs));
        const pending = band.items.filter((i) => !isNumber(i.value));
        const waiting = band.items.filter(
          (i) => i.state === "provisional",
        ).length;
        const missing = pending.filter((i) => i.state !== "provisional").length;
        const facts = [
          t.count(band.count),
          waiting ? t.provisionalCount(waiting) : null,
          missing ? t.noDataCount(missing) : null,
        ].filter(Boolean);
        const value =
          band.line !== null
            ? format(band.line)
            : band.missing
              ? t.missing(band.missing)
              : "";
        return h(
          "div",
          {
            key: band.id,
            className: "in-chart__row",
            "data-in-emphasis": on(band.id === highlight),
          },
          h("span", { className: "in-chart__label" }, band.label),
          h(
            "svg",
            {
              className: "in-chart__canvas",
              height: (2 * reach + 1) * MARK + 8,
              role: "group",
              "aria-label": [band.label, value, ...facts]
                .filter(Boolean)
                .join(", "),
            },
            grid,
            band.line === null
              ? null
              : h("line", {
                  className: "in-chart__seam",
                  x1: pct(at(band.line)),
                  x2: pct(at(band.line)),
                  y1: "10%",
                  y2: "90%",
                }),
            shown.map((item, i) =>
              h(Item, {
                key: item.id,
                ctx,
                item,
                x: at(item.value!),
                y: 50,
                dy: lane[i]! * MARK,
                shape: shape(item.group),
                emphasis: isLit(item, highlight, single, band.id),
                groupLabel: byRow
                  ? undefined
                  : legend.find((g) => g.id === item.group)?.label,
                text: format(item.value!),
              }),
            ),
          ),
          h(
            "span",
            {
              className: "in-chart__value",
              "data-in-muted": on(band.line === null),
            },
            value ? h("span", null, value) : null,
            h("small", null, facts.join(", ")),
          ),
        );
      }),
      h(RowAxis, { ticks: axis(marks, at, format) }),
    ),
  );
}
export interface TimelineItem extends ChartItem {
  /** Data e hora ISO, como aconteceu no local. O fuso não desloca o ponto. */
  date: string;
}
export interface TimelineEvent {
  date: string;
  label: string;
  changes?: string[];
}
export interface EventTimelineProps extends Omit<PointProps, "reference"> {
  items: TimelineItem[];
  events?: TimelineEvent[];
  /** Traço do valor do meio entre dois eventos. */
  segmentReference?: "median" | null;
  formatDate?: (ms: number) => string;
}
const utc = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("pt-BR", { ...options, timeZone: "UTC" });
  return (ms: number) => f.format(ms);
};
const dayMonth = utc({ day: "2-digit", month: "2-digit" });
const monthYear = utc({ month: "2-digit", year: "numeric" });
export const dateLabel = (span: number) =>
  span > 300 * 86_400_000 ? monthYear : dayMonth;

export function EventTimeline(props: EventTimelineProps) {
  const {
    groups = [],
    highlight,
    scale = "linear",
    segmentReference = "median",
    minForReference = 3,
  } = props;
  const ctx = useChart(props);
  const { t, format } = ctx;
  const items = props.items
    .map((item) => ({ ...item, time: parseTime(item.date) }))
    .filter((i) => isNumber(i.time))
    .sort((a, b) => a.time - b.time);
  const events = (props.events ?? [])
    .map((event) => ({ ...event, time: parseTime(event.date) }))
    .filter((e) => isNumber(e.time))
    .sort((a, b) => a.time - b.time);
  const shape = shapeOf(groups);
  const legend = groupsIn(items, groups);
  const single = legend.length < 2;
  const time = timeDomain([...items, ...events].map((i) => i.time));
  const x = (ms: number) => position(ms, time);
  const domain = domainOf(values(items), scale, props.domain);
  const at = place(domain, scale);
  const label = props.formatDate ?? dateLabel(time[1] - time[0]);
  const edges = [time[0], ...events.map((e) => e.time), time[1] + 1];
  const segments = edges.slice(1).flatMap((to, i) => {
    const from = edges[i]!;
    const own = items.filter((item) => item.time >= from && item.time < to);
    const finals = counted(own);
    return own.length
      ? [
          {
            from,
            to: Math.min(to, time[1]),
            n: finals.length,
            line: finals.length >= minForReference ? median(finals) : null,
          },
        ]
      : [];
  });
  const points = items.map((i) => ({
    x: x(i.time),
    y: isNumber(i.value) ? 100 - at(i.value) : 110,
  }));
  const shift = spread(points, PLOT);
  const numbers = lanes(
    events.map((e) => x(e.time)),
    undefined,
    24,
  );
  const top =
    28 +
    20 * Math.max(0, ...numbers.map((n) => Math.abs(n) * 2 - (n > 0 ? 1 : 0)));
  const short_ = segments.find((s) => s.line === null);
  return h(
    Frame,
    {
      props,
      ctx,
      kind: "linha-do-tempo",
      strike: items.some((i) => i.state === "excluded"),
      shapes: usedShapes(items, legend, shape),
      isEmpty: !items.length,
      notes: [
        segmentReference && short_
          ? `${t.missing(minForReference - short_.n)}${events.length ? ` (${t.span(label(short_.from), label(short_.to))})` : ""}.`
          : null,
      ],
      legend: h(Legend, {
        ctx,
        groups: legend,
        shape,
        highlight,
        extra:
          segmentReference && segments.some((s) => s.line !== null)
            ? legendSample("seam", t.reference)
            : null,
      }),
    },
    h(
      Canvas,
      {
        ctx,
        label: props.description,
        yTicks: axis(ticks(domain, scale), at, format),
        xTicks: fitTicks(
          timeTicks(time).map((ms) => ({ at: x(ms), label: label(ms) })),
        ),
        flow: "inline",
        top,
        lane: values(items).length < items.length ? t.noData : undefined,
        interactive: true,
      },
      events.map((event, i) => {
        const n = numbers[i]!;
        const rise = Math.abs(n) * 2 - (n > 0 ? 1 : 0);
        return h(
          "g",
          { key: `e${i}`, "aria-hidden": true },
          h("line", {
            className: "in-chart__seam",
            x1: pct(x(event.time)),
            x2: pct(x(event.time)),
            y1: -8 - rise * 20,
            y2: "100%",
          }),
          h(
            "text",
            {
              className: "in-chart__text",
              "data-in-strong": "",
              x: pct(x(event.time)),
              y: -12 - rise * 20,
              textAnchor: "middle",
            },
            i + 1,
          ),
        );
      }),
      segmentReference
        ? segments.map((s, i) =>
            s.line === null
              ? null
              : seamAcross(`s${i}`, at(s.line), x(s.from), x(s.to)),
          )
        : null,
      items.map((item, i) =>
        h(Item, {
          key: item.id,
          ctx,
          item,
          x: points[i]!.x,
          y: isNumber(item.value) ? points[i]!.y : 100,
          dx: shift[i]! * MARK,
          dy: isNumber(item.value) ? 0 : 20,
          shape: shape(item.group),
          emphasis: isLit(item, highlight, single),
          groupLabel: legend.find((g) => g.id === item.group)?.label,
          text: `${isNumber(item.value) ? format(item.value) : t.noData}, ${label(item.time)}`,
        }),
      ),
    ),
    events.length
      ? h(
          "ol",
          { className: "in-chart__events" },
          events.map((event, i) =>
            h(
              "li",
              { key: i },
              h("time", { dateTime: event.date }, label(event.time)),
              h("strong", null, event.label),
              event.changes?.length
                ? h("span", null, event.changes.join("; "))
                : null,
              (event.changes?.length ?? 0) > 1
                ? h("small", null, t.together)
                : null,
            ),
          ),
        )
      : null,
  );
}

export interface ScatterItem extends Omit<ChartItem, "value"> {
  x: number | null;
  y: number | null;
}
export interface ScatterAxis {
  label: string;
  scale?: "linear" | "log";
  domain?: readonly [number, number];
  formatValue?: (n: number) => string;
}
export interface ScatterChartProps extends Omit<
  ChartBaseProps,
  "scale" | "domain"
> {
  items: ScatterItem[];
  groups?: ChartGroup[];
  x: ScatterAxis;
  y: ScatterAxis;
  /** Costura no valor do meio de cada eixo. */
  dividers?: "median" | null;
  /** Itens finais necessários para dividir. */
  minForReference?: number;
  /** Alto à esquerda, alto à direita, baixo à esquerda, baixo à direita. */
  corners?: [string, string, string, string];
}
export function ScatterChart(props: ScatterChartProps) {
  const {
    groups = [],
    highlight,
    dividers = "median",
    minForReference = 5,
    corners,
  } = props;
  const ctx = useChart(props);
  const { t } = ctx;
  const shown = props.items
    .filter(
      (i): i is ScatterItem & { x: number; y: number } =>
        isNumber(i.x) && isNumber(i.y),
    )
    .sort((a, b) => a.x - b.x || a.y - b.y);
  const shape = shapeOf(groups);
  const legend = groupsIn(props.items, groups);
  const single = legend.length < 2;
  const side = (a: ScatterAxis, list: number[]) => {
    const scale = a.scale ?? "linear";
    const domain = domainOf(list, scale, a.domain);
    const format = a.formatValue ?? ctx.format;
    const at = place(domain, scale);
    return { at, format, ticks: axis(ticks(domain, scale), at, format) };
  };
  const h_ = side(
    props.x,
    shown.map((i) => i.x),
  );
  const v_ = side(
    props.y,
    shown.map((i) => i.y),
  );
  const finals = shown.filter((i) => (i.state ?? "final") === "final");
  const split = dividers && finals.length >= minForReference;
  const shift = spread(
    shown.map((i) => ({ x: h_.at(i.x), y: 100 - v_.at(i.y) })),
    260,
  );
  const omitted = props.items.length - shown.length;
  const named = (from: 0 | 2) =>
    split && corners
      ? h(
          "div",
          { className: "in-chart__corners" },
          h("span", null, corners[from]),
          h("span", null, corners[from + 1]),
        )
      : null;
  return h(
    Frame,
    {
      props,
      ctx,
      kind: "dispersao",
      strike: shown.some((i) => i.state === "excluded"),
      shapes: usedShapes(shown, legend, shape),
      isEmpty: !shown.length,
      notes: [
        dividers && !split
          ? `${t.missing(minForReference - finals.length)}.`
          : null,
        omitted ? t.omitted(omitted) : null,
      ],
      legend: h(Legend, {
        ctx,
        groups: legend,
        shape,
        highlight,
        extra: split ? legendSample("seam", t.reference) : null,
      }),
    },
    h(
      "div",
      { className: "in-chart__cross" },
      h(
        "p",
        { className: "in-chart__axis-name", "data-in-axis": "y" },
        `↑ ${props.y.label}`,
      ),
      named(0),
      h(
        Canvas,
        {
          ctx,
          label: props.description,
          yTicks: v_.ticks,
          xTicks: fitTicks(h_.ticks),
          plot: 260,
          interactive: true,
          before: split
            ? [
                seamDown("x", h_.at(median(finals.map((i) => i.x))!)),
                seamAcross("y", v_.at(median(finals.map((i) => i.y))!), 0, 100),
              ]
            : null,
        },
        shown.map((item, i) =>
          h(Item, {
            key: item.id,
            ctx,
            item,
            x: h_.at(item.x),
            y: round(100 - v_.at(item.y)),
            dx: shift[i]! * MARK,
            shape: shape(item.group),
            emphasis: isLit(item, highlight, single),
            groupLabel: legend.find((g) => g.id === item.group)?.label,
            text: `${props.x.label} ${h_.format(item.x)}, ${props.y.label} ${v_.format(item.y)}`,
          }),
        ),
      ),
      named(2),
      h(
        "p",
        { className: "in-chart__axis-name", "data-in-axis": "x" },
        `${props.x.label} →`,
      ),
    ),
  );
}
