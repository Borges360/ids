/* Fórmulas dos gráficos de análise. Sem DOM e sem React: qualquer linguagem reproduz.
   Contrato em docs/CHARTS.md; casos em packages/design-system/charts/cases.json. */

export type ScaleName = "linear" | "log" | "ratio";
export type Domain = readonly [number, number];
export type XType = "time" | "number" | "category";

/** Diâmetro da marca com o anel de superfície, em px. */
export const MARK = 12;
/** Largura de caixa usada para o desvio de sobreposição: a menor que o gráfico atende. */
export const NOMINAL_WIDTH = 240;
/** Um dia, em ms. */
const DAY = 86_400_000;

export const round = (n: number, places = 2) => {
  const f = 10 ** places;
  const r = Math.round((n + Number.EPSILON) * f) / f;
  return Object.is(r, -0) ? 0 : r;
};
export const pct = (n: number) => `${round(n)}%`;
export const isNumber = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n);

/** log aceita zero e negativo: sinal × log10(1 + |v|). ratio compara multiplicações: ln(v). */
export const project = (scale: ScaleName, v: number) =>
  scale === "linear"
    ? v
    : scale === "log"
      ? Math.sign(v) * Math.log10(1 + Math.abs(v))
      : Math.log(v);

/** Posição de 0 a 100 dentro do domínio. */
export function position(
  v: number,
  domain: Domain,
  scale: ScaleName = "linear",
) {
  const from = project(scale, domain[0]);
  const to = project(scale, domain[1]);
  if (from === to) return 50;
  return round(
    Math.min(
      100,
      Math.max(0, ((project(scale, v) - from) / (to - from)) * 100),
    ),
  );
}

/** Menor passo 1, 2 ou 5 × 10ⁿ que cobre a faixa em até `parts` partes. */
export function niceStep(range: number, parts = 4) {
  const raw = range / parts;
  const power = 10 ** Math.floor(Math.log10(raw));
  const f = round(raw / power, 6);
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * power;
}
/** Próximo 1, 2 ou 5 × 10ⁿ que é maior ou igual a v (v > 0). */
const niceCeil = (v: number) => {
  const power = 10 ** Math.floor(Math.log10(v));
  const f = round(v / power, 6);
  return round((f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * power, 9);
};

/** Domínio dos dados. `fixed` garante um mínimo; dado fora dele amplia, para nunca sumir. */
export function domainOf(
  values: readonly number[],
  scale: "linear" | "log" = "linear",
  fixed?: Domain,
): [number, number] {
  const all = [...values.filter(isNumber), ...(fixed ?? [])];
  if (!all.length) return [0, 1];
  let min = Math.min(...all);
  let max = Math.max(...all);
  if (fixed && min >= fixed[0] && max <= fixed[1]) return [fixed[0], fixed[1]];
  if (scale === "log") {
    const top = max > 0 ? niceCeil(max) : 0;
    const bottom =
      min < 0
        ? -niceCeil(-min)
        : min >= 10
          ? 10 ** Math.floor(Math.log10(min))
          : 0;
    return top === bottom ? [0, 1] : [bottom, top];
  }
  /* O zero entra quando está perto: faixa estreita e longe dele continua legível. */
  if (min >= 0 && min <= max / 2) min = 0;
  if (max <= 0 && max >= min / 2) max = 0;
  if (min === max) {
    if (max > 0) min = 0;
    else if (min < 0) max = 0;
    else max = 1;
  }
  const step = niceStep(max - min);
  return [
    round(Math.floor(round(min / step, 6)) * step, 9),
    round(Math.ceil(round(max / step, 6)) * step, 9),
  ];
}

/** Números do eixo, do menor para o maior; os extremos sempre ficam. */
export function ticks(domain: Domain, scale: "linear" | "log" = "linear") {
  const [min, max] = domain;
  if (scale === "linear") {
    const step = niceStep(max - min);
    const out: number[] = [];
    for (
      let v = Math.ceil(round(min / step, 6)) * step;
      v <= max + step / 1e6;
      v += step
    )
      out.push(round(v, 9));
    return out;
  }
  const build = (heads: number[]) => {
    const set = new Set<number>([min, max]);
    if (min <= 0 && max >= 0) set.add(0);
    for (let e = 0; e <= 15; e++)
      for (const m of heads)
        for (const v of [m * 10 ** e, -m * 10 ** e])
          if (v > min && v < max) set.add(v);
    return [...set].sort((a, b) => a - b);
  };
  let list = build([1]);
  if (list.length < 4) list = build([1, 2, 5]);
  const kept: number[] = [];
  for (const v of list.reverse()) {
    const last = kept.at(-1);
    if (
      last === undefined ||
      position(last, domain, "log") - position(v, domain, "log") >= 12
    )
      kept.push(v);
    else if (v === min) kept[kept.length - 1] = v;
  }
  return kept.reverse();
}

/** Domínio simétrico em torno do neutro, para o dobro e a metade ficarem à mesma distância. */
export function neutralDomain(
  values: readonly number[],
  neutral: number,
  unit: "ratio" | "difference",
): [number, number] {
  if (unit === "difference") {
    const reach = Math.max(
      0,
      ...values.filter(isNumber).map((v) => Math.abs(v - neutral)),
    );
    const side = reach ? niceCeil(reach) : 1;
    return [round(neutral - side, 9), round(neutral + side, 9)];
  }
  const reach = Math.max(
    1,
    ...values
      .filter((v) => isNumber(v) && v > 0)
      .map((v) => Math.max(v / neutral, neutral / v)),
  );
  const side =
    [1.5, 2, 3, 5, 10, 20, 50, 100, 200, 500, 1000].find((s) => s >= reach) ??
    niceCeil(reach);
  return [round(neutral / side, 6), round(neutral * side, 6)];
}

/** Valor do meio. Com quantidade par, a média dos dois centrais. */
export function median(values: readonly number[]) {
  const list = values.filter(isNumber).sort((a, b) => a - b);
  if (!list.length) return null;
  const half = list.length >> 1;
  return list.length % 2
    ? list[half]!
    : round((list[half - 1]! + list[half]!) / 2, 9);
}

const OFFSETS = [0, 1, -1, 2, -2, 3, -3];
/** Faixa de cada ponto numa fileira: 0 no eixo, depois +1, −1, +2, −2, +3, −3. */
export function lanes(
  positions: readonly number[],
  width = NOMINAL_WIDTH,
  size = MARK,
) {
  const last = new Map<number, number>();
  const out = new Array<number>(positions.length).fill(0);
  positions
    .map((p, i) => ({ px: (p / 100) * width, i }))
    .sort((a, b) => a.px - b.px || a.i - b.i)
    .forEach(({ px, i }) => {
      const free = OFFSETS.find((o) => px - (last.get(o) ?? -Infinity) >= size);
      const lane =
        free ?? OFFSETS.reduce((a, b) => (last.get(b)! < last.get(a)! ? b : a));
      last.set(lane, px);
      out[i] = lane;
    });
  return out;
}
/** Desvio horizontal, em marcas, de pontos sobrepostos em duas dimensões. */
export function spread(
  points: readonly { x: number; y: number }[],
  height: number,
  width = NOMINAL_WIDTH,
  size = MARK,
) {
  const placed: [number, number][] = [];
  return points.map((p) => {
    const x = (p.x / 100) * width;
    const y = (p.y / 100) * height;
    const offset =
      OFFSETS.find((o) =>
        placed.every(
          ([a, b]) => Math.hypot(x + o * size - a, y - b) >= size - 0.01,
        ),
      ) ?? 0;
    placed.push([x + offset * size, y]);
    return offset;
  });
}
/** Afasta nomes na vertical, sem sair de 0 a `height` px. Devolve px na ordem de entrada. */
export function stackLabels(
  ys: readonly number[],
  gap: number,
  height: number,
) {
  const order = ys
    .map((y, i) => ({ y, i }))
    .sort((a, b) => a.y - b.y || a.i - b.i);
  order.forEach((o, k) => {
    if (k) o.y = Math.max(o.y, order[k - 1]!.y + gap);
  });
  for (let k = order.length - 1; k >= 0; k--)
    order[k]!.y = Math.min(
      order[k]!.y,
      k === order.length - 1 ? height : order[k + 1]!.y - gap,
    );
  const out = new Array<number>(ys.length);
  for (const o of order) out[o.i] = round(o.y);
  return out;
}

/** Nível de cor de uma casa: 0 vazia, 1 a 5 em partes iguais do maior valor. */
export const level = (count: number, max: number) =>
  count <= 0 || max <= 0
    ? 0
    : Math.min(5, Math.ceil(round((count / max) * 5, 6)));

/** Data e hora como estão escritas. O fuso não desloca o ponto para outro dia. */
export function parseTime(text: string | number) {
  if (typeof text === "number") return text;
  const m =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(text);
  return m
    ? Date.UTC(
        +m[1]!,
        +m[2]! - 1,
        +m[3]!,
        +(m[4] ?? 0),
        +(m[5] ?? 0),
        +(m[6] ?? 0),
      )
    : NaN;
}
/** Dias inteiros que contêm todos os instantes. */
export function timeDomain(times: readonly number[]): [number, number] {
  const list = times.filter(isNumber);
  if (!list.length) return [0, DAY];
  const from = Math.floor(Math.min(...list) / DAY) * DAY;
  return [from, Math.max(from + DAY, Math.ceil(Math.max(...list) / DAY) * DAY)];
}
const STEPS = [1, 2, 3, 7, 14, 28, 56, 91, 182, 365, 730, 1825, 3650];
/** Até 5 datas, em passos inteiros de dias, a partir do primeiro dia. */
export function timeTicks([from, to]: Domain) {
  const days = (to - from) / DAY;
  const step = STEPS.find((s) => days / s <= 4) ?? Math.ceil(days / 4);
  const out: number[] = [];
  for (let d = 0; d <= days; d += step) out.push(from + d * DAY);
  return out;
}

/** Chance em linguagem comum: [n, 10], sem prometer certeza nas pontas. */
export function inTen(chance: number): {
  n: number;
  edge: "low" | "high" | null;
} {
  if (chance >= 1) return { n: 10, edge: null };
  if (chance < 0.1) return { n: 1, edge: "low" };
  const n = Math.round(round(chance * 10, 6));
  return n >= 10 ? { n: 9, edge: "high" } : { n, edge: null };
}

/** Âncora do texto no eixo: os nomes das pontas não passam da caixa. */
export const anchor = (at: number) =>
  at <= 2 ? "start" : at >= 98 ? "end" : "middle";
/** Nomes do eixo que cabem lado a lado na menor caixa; os extremos têm prioridade. */
export function fitTicks<T extends { at: number; label: string }>(
  list: readonly T[],
  width = NOMINAL_WIDTH,
) {
  const span = (tick: T) => {
    const size = tick.label.length * 7.4;
    const x = (tick.at / 100) * width;
    const from = { start: x, end: x - size, middle: x - size / 2 }[
      anchor(tick.at)
    ];
    return [from, from + size] as const;
  };
  const free = (tick: T, kept: T[]) => {
    const [a, b] = span(tick);
    return kept.every((k) => {
      const [c, d] = span(k);
      return b + 8 <= c || a >= d + 8;
    });
  };
  const kept: T[] = [];
  for (const tick of [list[0], list.at(-1), ...list.slice(1, -1)])
    if (tick && !kept.includes(tick) && free(tick, kept)) kept.push(tick);
  return kept.sort((a, b) => a.at - b.at);
}
