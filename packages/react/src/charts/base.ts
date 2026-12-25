import {
  createElement as h,
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";
import { enhanceChart } from "./behavior.ts";
import {
  isNumber,
  median,
  NOMINAL_WIDTH,
  pct,
  position,
  round,
  type Domain,
} from "./geometry.ts";
import { SHAPES, SHAPE_ORDER, STRIKE, type ShapeName } from "./shapes.ts";

export type ChartCell = string | number | null;
export interface ChartTable {
  columns: string[];
  /** A primeira célula de cada linha é o cabeçalho dela. `null` vira "sem dado". */
  rows: ChartCell[][];
}
export interface ChartEmpty {
  title: string;
  hint?: string;
  action?: { label: string; href: string } | ReactNode;
}
/** Todo texto que o gráfico escreve sozinho. Troque para outro idioma. */
export interface ChartLabels {
  table: string;
  reference: string;
  missing: (n: number) => string;
  provisional: string;
  excluded: string;
  noData: string;
  noDataCount: (n: number) => string;
  provisionalCount: (n: number) => string;
  omitted: (n: number) => string;
  count: (n: number) => string;
  /** Intervalo de datas ou quantidades. */
  span: (from: string, to: string) => string;
  loading: string;
  emptyTitle: string;
  emptyHint: string;
  neutral: string;
  luck: string;
  direction: string;
  firm: string;
  times: (n: string, value: number) => string;
  range: (value: string, low: string, high: string) => string;
  inTen: (n: number) => string;
  belowOneInTen: string;
  aboveNineInTen: string;
  before: (text: string) => string;
  progress: (current: string, target: string) => string;
  normalRange: string;
  below: string;
  above: string;
  together: string;
  ownScale: string;
  cellEmpty: string;
  planned: string;
  matched: string;
  diverged: string;
  highlighted: string;
  less: string;
  more: string;
  /** Primeira coluna da tabela da faísca. */
  moment: string;
}
const plural = (n: number, one: string, many: string) =>
  `${defaultFormat(n)} ${n === 1 ? one : many}`;
export const chartLabels: ChartLabels = {
  table: "Ver os números",
  reference: "valor do meio",
  missing: (n) => `${n === 1 ? "Falta" : "Faltam"} ${n} para comparar`,
  provisional: "ainda medindo",
  excluded: "fora da conta",
  noData: "sem dado",
  noDataCount: (n) => `${n} sem dado`,
  provisionalCount: (n) => `${n} ainda medindo`,
  omitted: (n) =>
    n === 1
      ? "1 item sem dado não aparece no desenho."
      : `${n} itens sem dado não aparecem no desenho.`,
  count: (n) => plural(n, "item", "itens"),
  span: (from, to) => `${from} a ${to}`,
  loading: "Carregando gráfico",
  emptyTitle: "Ainda não há o que mostrar",
  emptyHint: "Os números aparecem aqui depois da primeira medição.",
  neutral: "igual",
  luck: "pode ser sorte",
  direction: "indica uma direção",
  firm: "diferença firme",
  times: (n, value) => `${n} ${Math.abs(value) < 2 ? "vez" : "vezes"}`,
  range: (value, low, high) => `${value}, de ${low} a ${high}`,
  inTen: (n) => `${n} em cada 10`,
  belowOneInTen: "menos de 1 em 10",
  aboveNineInTen: "mais de 9 em 10",
  before: (text) => `antes, ${text}`,
  progress: (current, target) => `${current} de ${target}`,
  normalRange: "faixa normal",
  below: "abaixo",
  above: "acima",
  together: "Mudaram juntas: não dá para separar o efeito de cada uma.",
  ownScale: "Cada quadro tem a própria escala; as alturas não se comparam.",
  cellEmpty: "vazia",
  planned: "previsto",
  matched: "como previsto",
  diverged: "diferente do previsto",
  highlighted: "em destaque",
  less: "menos",
  more: "mais",
  moment: "Momento",
};

export interface ChartBaseProps {
  /** Identidade do gráfico na página. Sem ela, o React gera uma. */
  id?: string;
  /** Pergunta ou conclusão. Dá nome ao gráfico. */
  title: string;
  /** Uma frase de leitura. */
  summary?: string;
  /** Resumo para leitor de tela: tipo, maior, menor, destaque. */
  description: string;
  /** `id` do grupo ou item em violeta. */
  highlight?: string | null;
  formatValue?: (n: number) => string;
  /** `log` para contagens muito diferentes; aceita zero. */
  scale?: "linear" | "log";
  /** Fixa a escala. Dado fora dela amplia o eixo, para não sumir. */
  domain?: Domain;
  note?: string;
  empty?: ChartEmpty;
  loading?: boolean;
  /** Troca o desenho por um aviso; a tabela continua. */
  error?: string;
  /** Os mesmos números do desenho. */
  table: ChartTable;
  tableOpen?: boolean;
  labels?: Partial<ChartLabels>;
}
export type ItemState = "final" | "provisional" | "excluded";
export interface ChartGroup {
  id: string;
  label: string;
  shape?: ShapeName;
}
/** Coluna, fileira ou opção. `reference` pronta substitui o cálculo do valor do meio. */
export interface ChartBand {
  id: string;
  label: string;
  reference?: number | null;
}
export interface ChartItem {
  id: string;
  label: string;
  shortLabel?: string;
  /** `null` é "sem dado", nunca zero. */
  value: number | null;
  /** Define a forma. */
  group?: string;
  /** Só `final` entra nas contas. */
  state?: ItemState;
  href?: string;
  /** Complemento da dica: "33 vezes os outros". */
  detail?: string;
}

const numberFormat = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});
const smallFormat = new Intl.NumberFormat("pt-BR", {
  maximumSignificantDigits: 2,
});
/** Valor pequeno não vira "0": 0,001 continua 0,001. */
export const defaultFormat = (n: number) =>
  (n && Math.abs(n) < 0.01 ? smallFormat : numberFormat).format(n);
export const short = (o: { label: string; shortLabel?: string }) => {
  const text = o.shortLabel ?? o.label;
  return text.length > 24 ? `${text.slice(0, 23).trimEnd()}…` : text;
};
/** Largura reservada para texto de 12 px na voz de máquina. */
export const textWidth = (texts: readonly string[], pad = 12) =>
  Math.ceil(Math.max(0, ...texts.map((t) => t.length)) * 7.4 + pad);

export interface Context {
  id: string;
  t: ChartLabels;
  format: (n: number) => string;
}
export function useChart(props: ChartBaseProps): Context {
  const auto = useId();
  return {
    id: props.id ?? `in${auto.replace(/[^\w-]/g, "")}`,
    t: props.labels ? { ...chartLabels, ...props.labels } : chartLabels,
    format: props.formatValue ?? defaultFormat,
  };
}

export const on = (flag: unknown) => (flag ? "" : undefined);

export function Table({
  table,
  title,
  t,
  hidden,
}: {
  table: ChartTable;
  title: string;
  t: ChartLabels;
  hidden?: boolean;
}) {
  const cell = (value: ChartCell) =>
    value === null
      ? t.noData
      : typeof value === "number"
        ? defaultFormat(value)
        : value;
  const end = (value: ChartCell | undefined) =>
    typeof value === "number" ? "end" : undefined;
  const node = h(
    "table",
    {
      className: hidden ? "in-chart__table in-sr-only" : "in-table",
      "data-in-sort": hidden ? "off" : undefined,
    },
    h("caption", { className: hidden ? undefined : "in-sr-only" }, title),
    h(
      "thead",
      null,
      h(
        "tr",
        null,
        table.columns.map((c, i) =>
          h(
            "th",
            {
              key: i,
              scope: "col",
              "data-in-align": i
                ? end(table.rows.find((r) => r[i] !== null)?.[i])
                : undefined,
            },
            c,
          ),
        ),
      ),
    ),
    h(
      "tbody",
      null,
      table.rows.map((row, r) =>
        h(
          "tr",
          { key: r },
          row.map((value, i) =>
            i
              ? h(
                  "td",
                  {
                    key: i,
                    "data-in-align": end(value),
                    "data-in-value":
                      typeof value === "number" ? String(value) : undefined,
                  },
                  cell(value),
                )
              : h("th", { key: i, scope: "row" }, cell(value)),
          ),
        ),
      ),
    ),
  );
  return hidden ? node : h("div", { className: "in-table-wrap" }, node);
}

const isAction = (
  a: ChartEmpty["action"],
): a is { label: string; href: string } =>
  typeof a === "object" && a !== null && "href" in a && "label" in a;

/** A moldura comum: título, legenda, desenho, avisos e tabela. */
export function Frame({
  props,
  ctx,
  kind,
  shapes = [],
  strike,
  legend,
  isEmpty,
  skeleton = "plot",
  notes = [],
  describe,
  children,
}: {
  props: ChartBaseProps;
  ctx: Context;
  kind: string;
  shapes?: readonly ShapeName[];
  strike?: boolean;
  legend?: ReactNode;
  isEmpty: boolean;
  /** Altura reservada na espera: desenho inteiro ou número de fileiras. */
  skeleton?: "plot" | number;
  notes?: (string | false | null | undefined)[];
  /** Quando nenhum SVG único leva a descrição. */
  describe?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (ref.current) enhanceChart(ref.current);
  });
  const { id, t } = ctx;
  const { empty, error, loading } = props;
  const drawn = !loading && !error && !isEmpty;
  const lines = [...(drawn ? notes : []), props.note].filter(
    Boolean,
  ) as string[];
  const used = drawn ? SHAPE_ORDER.filter((s) => shapes.includes(s)) : [];
  return h(
    "figure",
    {
      ref,
      id,
      className: "in-chart",
      "data-in-chart": kind,
      "aria-labelledby": `${id}-title`,
      "aria-describedby": drawn && describe ? `${id}-description` : undefined,
      "aria-busy": loading || undefined,
    },
    used.length
      ? h(
          "svg",
          {
            className: "in-chart__shapes",
            width: 0,
            height: 0,
            "aria-hidden": true,
          },
          used.map((name) =>
            h(
              "symbol",
              { key: name, id: `${id}-${name}`, overflow: "visible" },
              h("path", { d: SHAPES[name] }),
            ),
          ),
          strike
            ? h(
                "symbol",
                { id: `${id}-strike`, overflow: "visible" },
                h("path", { d: STRIKE }),
              )
            : null,
        )
      : null,
    h(
      "figcaption",
      { className: "in-chart__head" },
      h(
        "strong",
        { className: "in-chart__title", id: `${id}-title` },
        props.title,
      ),
      props.summary
        ? h("span", { className: "in-chart__summary" }, props.summary)
        : null,
    ),
    drawn && describe
      ? h(
          "p",
          {
            className: "in-chart__description in-sr-only",
            id: `${id}-description`,
          },
          props.description,
        )
      : null,
    drawn ? legend : null,
    loading
      ? h(
          "div",
          { className: "in-chart__loading", role: "status" },
          h("span", { className: "in-sr-only" }, t.loading),
          skeleton === "plot"
            ? h("span", { className: "in-skeleton", "data-in-size": "plot" })
            : Array.from({ length: skeleton }, (_, i) =>
                h("span", {
                  key: i,
                  className: "in-skeleton",
                  "data-in-size": "row",
                }),
              ),
        )
      : error
        ? h(
            "div",
            { className: "in-alert in-alert--danger", role: "alert" },
            error,
          )
        : isEmpty
          ? h(
              "div",
              { className: "in-chart__empty" },
              h("strong", null, empty?.title ?? t.emptyTitle),
              h("span", null, empty ? empty.hint : t.emptyHint),
              isAction(empty?.action)
                ? h(
                    "a",
                    {
                      className: "in-button in-button--secondary",
                      href: empty.action.href,
                    },
                    empty.action.label,
                  )
                : empty?.action,
            )
          : children,
    lines.length
      ? h(
          "div",
          { className: "in-chart__note" },
          lines.map((line, i) => h("p", { key: i }, line)),
        )
      : null,
    !loading && props.table.rows.length
      ? h(
          "details",
          { className: "in-chart__data", open: props.tableOpen || undefined },
          h("summary", null, t.table),
          h(Table, { table: props.table, title: props.title, t }),
        )
      : null,
  );
}

/** Forma por grupo, na ordem em que os grupos foram declarados. Filtrar não muda a forma. */
export const shapeOf = (groups: readonly ChartGroup[]) => {
  const map = new Map(
    groups.map((g, i) => [
      g.id,
      g.shape ?? SHAPE_ORDER[i % SHAPE_ORDER.length]!,
    ]),
  );
  return (group?: string): ShapeName => map.get(group ?? "") ?? "circle";
};
export function groupsIn(
  items: readonly { group?: string }[],
  groups: readonly ChartGroup[],
) {
  const used = new Set(items.map((i) => i.group));
  return groups.filter((g) => used.has(g.id));
}

export function Legend({
  ctx,
  groups,
  shape,
  highlight,
  extra,
}: {
  ctx: Context;
  groups: readonly ChartGroup[];
  shape: (group?: string) => ShapeName;
  highlight?: string | null | undefined;
  extra?: ReactNode;
}) {
  if (groups.length < 2 && !extra) return null;
  return h(
    "ul",
    { className: "in-chart__legend" },
    groups.length > 1
      ? groups.map((g) =>
          h(
            "li",
            { key: g.id },
            h(
              "span",
              {
                className: "in-chart__key",
                "data-in-group": g.id,
                "data-in-emphasis": on(g.id === highlight),
              },
              h(
                "svg",
                { width: 16, height: 16, "aria-hidden": true },
                h("use", {
                  className: "in-chart__mark",
                  href: `#${ctx.id}-${shape(g.id)}`,
                  x: "50%",
                  y: "50%",
                }),
              ),
              g.label,
            ),
          ),
        )
      : null,
    extra,
  );
}
/** Amostra de legenda sem interação: traço, faixa. */
export const legendSample = (kind: "seam" | "band", label: string) =>
  h(
    "li",
    { key: kind },
    h(
      "span",
      { className: "in-chart__sample" },
      h(
        "svg",
        { width: 16, height: 16, "aria-hidden": true },
        kind === "seam"
          ? h("line", {
              className: "in-chart__seam",
              x1: 0,
              x2: "100%",
              y1: "50%",
              y2: "50%",
            })
          : h("rect", {
              className: "in-chart__band",
              width: "100%",
              height: "100%",
            }),
      ),
      label,
    ),
  );

/** Uma marca com nome completo. Vira link quando há `href`. */
export function Item({
  ctx,
  item,
  x,
  y,
  dx = 0,
  dy = 0,
  shape,
  emphasis,
  text,
  groupLabel,
  quiet,
  rank,
}: {
  ctx: Context;
  item: Pick<ChartItem, "label" | "state" | "href" | "detail" | "group">;
  x: number;
  y: number;
  dx?: number;
  dy?: number;
  shape: ShapeName;
  emphasis: boolean;
  text: string;
  groupLabel?: string | undefined;
  quiet?: boolean;
  rank?: number | undefined;
}) {
  const { t, id } = ctx;
  const state = item.state ?? "final";
  const name = [
    item.label,
    groupLabel,
    text,
    state === "provisional"
      ? t.provisional
      : state === "excluded"
        ? t.excluded
        : null,
    item.detail,
  ]
    .filter(Boolean)
    .join(", ");
  const at = { x: pct(x), y: pct(y) };
  return h(
    item.href ? "a" : "g",
    {
      className: "in-chart__item",
      ...(item.href ? { href: item.href } : { role: "img" }),
      "aria-label": name,
      "data-in-name": item.label,
      "data-in-group": item.group,
      "data-in-state": state === "final" ? undefined : state,
      "data-in-emphasis": on(emphasis),
      "data-in-quiet": on(quiet),
      "data-in-series": rank,
      transform: dx || dy ? `translate(${round(dx)} ${round(dy)})` : undefined,
    } as Record<string, unknown>,
    h("circle", { className: "in-chart__hit", cx: at.x, cy: at.y, r: 12 }),
    h("use", { className: "in-chart__mark", href: `#${id}-${shape}`, ...at }),
    state === "excluded"
      ? h("use", {
          className: "in-chart__strike",
          href: `#${id}-strike`,
          ...at,
        })
      : null,
  );
}

export const counted = (
  items: readonly { value: number | null; state?: ItemState }[],
) =>
  items.flatMap((i) =>
    (i.state ?? "final") === "final" && isNumber(i.value) ? [i.value] : [],
  );

export type Reference = "median" | number | null;
/** Referência da faixa: a pronta, a fixa ou a calculada quando há itens suficientes. */
export function referenceOf(
  values: readonly number[],
  reference: Reference,
  min: number,
  given?: number | null,
) {
  if (given !== undefined) return given;
  if (typeof reference === "number") return reference;
  return reference === "median" && values.length >= min ? median(values) : null;
}

export interface Tick {
  at: number;
  label: string;
}
export const PLOT = 200;
const anchor = (at: number) =>
  at <= 2 ? "start" : at >= 98 ? "end" : "middle";
/** Nomes do eixo que cabem lado a lado na menor caixa; os extremos têm prioridade. */
export function fitTicks(list: readonly Tick[], width = NOMINAL_WIDTH) {
  const span = (tick: Tick) => {
    const size = tick.label.length * 7.4;
    const x = (tick.at / 100) * width;
    const from = { start: x, end: x - size, middle: x - size / 2 }[
      anchor(tick.at)
    ];
    return [from, from + size] as const;
  };
  const free = (tick: Tick, kept: Tick[]) => {
    const [a, b] = span(tick);
    return kept.every((k) => {
      const [c, d] = span(k);
      return b + 8 <= c || a >= d + 8;
    });
  };
  const kept: Tick[] = [];
  for (const tick of [list[0], list.at(-1), ...list.slice(1, -1)])
    if (tick && !kept.includes(tick) && free(tick, kept)) kept.push(tick);
  return kept.sort((a, b) => a.at - b.at);
}
/** Desenho com eixo vertical fixo, grade e eixo horizontal. Altura em px, largura em %. */
export function Canvas({
  ctx,
  label,
  yTicks,
  xTicks,
  flow,
  plot = PLOT,
  top = 16,
  lane,
  width,
  interactive,
  scrollable,
  end,
  before,
  children,
}: {
  ctx: Context;
  label: string;
  yTicks: Tick[];
  xTicks: Tick[];
  /** `inline`: o eixo acompanha a direção do texto (tempo e ordem). */
  flow?: "inline";
  plot?: number;
  top?: number;
  /** Nome da faixa abaixo do eixo, para itens sem número. */
  lane?: string | undefined;
  width?: number;
  interactive?: boolean;
  /** `focus` quando nada dentro recebe foco: a rolagem precisa do teclado. */
  scrollable?: boolean | "focus";
  end?: ReactNode;
  before?: ReactNode;
  children?: ReactNode;
}) {
  const laneHeight = lane ? 24 : 0;
  const height = top + plot + laneHeight + (xTicks.length ? 32 : 10);
  const area = { y: top, width: "100%", height: plot, overflow: "visible" };
  const canvas = h(
    "svg",
    {
      className: "in-chart__canvas",
      width,
      height,
      role: interactive ? "group" : "img",
      "aria-label": label,
      "data-in-flow": flow,
    },
    h(
      "svg",
      area,
      yTicks.map((tick) =>
        h("line", {
          key: tick.at,
          className: "in-chart__grid",
          x1: 0,
          x2: "100%",
          y1: pct(100 - tick.at),
          y2: pct(100 - tick.at),
        }),
      ),
      before,
      children,
    ),
    xTicks.map((tick, i) =>
      h(
        "text",
        {
          key: i,
          className: "in-chart__text",
          x: pct(tick.at),
          y: height - 8,
          textAnchor: anchor(tick.at),
          "aria-hidden": true,
        },
        tick.label,
      ),
    ),
  );
  const names = [...yTicks.map((tick) => tick.label), ...(lane ? [lane] : [])];
  return h(
    "div",
    { className: "in-chart__plot" },
    names.length
      ? h(
          "svg",
          {
            className: "in-chart__axis",
            "data-in-flow": "inline",
            width: textWidth(names),
            height,
            "aria-hidden": true,
          },
          h(
            "svg",
            area,
            yTicks.map((tick) =>
              h(
                "text",
                {
                  key: tick.at,
                  className: "in-chart__text",
                  x: "100%",
                  y: pct(100 - tick.at),
                  dy: "0.35em",
                  textAnchor: "end",
                },
                tick.label,
              ),
            ),
          ),
          lane
            ? h(
                "text",
                {
                  className: "in-chart__text",
                  x: "100%",
                  y: top + plot + 20,
                  dy: "0.35em",
                  textAnchor: "end",
                },
                lane,
              )
            : null,
        )
      : null,
    scrollable
      ? h(
          "div",
          {
            className: "in-chart__scroll",
            role: "group",
            "aria-labelledby": `${ctx.id}-title`,
            tabIndex: scrollable === "focus" ? 0 : undefined,
          },
          canvas,
        )
      : h("div", { className: "in-chart__area" }, canvas),
    end,
  );
}
/** Números do eixo horizontal das fileiras, na coluna do desenho. */
export function RowAxis({ ticks: list }: { ticks: Tick[] }) {
  return h(
    "div",
    { className: "in-chart__row", "data-in-axis": "x", "aria-hidden": true },
    h(
      "svg",
      { className: "in-chart__axis", height: 20 },
      fitTicks(list).map((tick) =>
        h(
          "text",
          {
            key: tick.at,
            className: "in-chart__text",
            x: pct(tick.at),
            y: 14,
            textAnchor: anchor(tick.at),
          },
          tick.label,
        ),
      ),
    ),
  );
}
/** Traço de referência na horizontal, entre dois pontos do eixo. */
export const seamAcross = (key: string, y: number, x1: number, x2: number) =>
  h("line", {
    key,
    className: "in-chart__seam",
    x1: pct(x1),
    x2: pct(x2),
    y1: pct(100 - y),
    y2: pct(100 - y),
  });
export const seamDown = (
  key: string,
  x: number,
  attrs: Record<string, unknown> = {},
) =>
  h("line", {
    key,
    className: "in-chart__seam",
    x1: pct(x),
    x2: pct(x),
    y1: 0,
    y2: "100%",
    ...attrs,
  });

export const place = (domain: Domain, scale: "linear" | "log") => (v: number) =>
  position(v, domain, scale);
export const axis = (
  values: number[],
  at: (v: number) => number,
  format: (n: number) => string,
) => values.map((v) => ({ at: at(v), label: format(v) }));
