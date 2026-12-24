// INTEIRO Motion para agentes: vocabulário de vídeo, formatos, limites e o kit HyperFrames.
// Os números vêm de @inteiro/motion (video-motion.js); as cenas, do catálogo gerado a partir
// das composições (kit.catalog.json, mantido por scripts/generate-motion.mjs --check).
import {
  durations,
  easings,
  exitRatio,
  formats,
  FPS,
  gestures,
  hold,
  holdFor,
  loudness,
  safety,
  seconds,
  settleDistance,
  stagger,
  transitions,
  typeScale,
  UI_TO_VIDEO,
  voices,
} from "@inteiro/motion";
import { OBJECT_COUNTS } from "./objects.ts";
import kit from "@inteiro/motion/kit.catalog.json" with { type: "json" };

export interface MotionComposition {
  id: string;
  kind: "scene" | "transition" | "placeholder";
  file: string;
  width: number;
  height: number;
  seconds: number | null;
  limitPerPiece?: number | null;
  description: string;
  variables: Array<{ id: string; type: string; label: string; default?: unknown; [key: string]: unknown }>;
}

export interface MotionRequest {
  /** Seção (durations, easings, formats, gestures, transitions, compositions, runtime, safety, loudness, voices, typography, delivery) ou busca livre por cena, gesto ou variável. */
  query?: string;
  /** Frase a medir: devolve quanto tempo ela precisa ficar parada na tela. */
  text?: string;
  density?: "calm" | "focus";
  last?: boolean;
}

const COMPOSITIONS = (kit as { compositions: MotionComposition[] }).compositions;

export const MOTION_PRINCIPLES = [
  "Violeta escolhe, laranja torna real, a Costura dá forma à tensão, e o resto fica parado.",
  "Corte seco é o padrão; transição de autoria só quando a passagem significa algo.",
  "Laranja (color.identity.commit) aparece uma vez por peça: Compromisso ou a ação do encerramento, nunca os dois.",
  "Saída é mais curta que a entrada (exitRatio) e acelera; entrada desacelera e para, sem overshoot nem bounce.",
  "Números contam em voz machine; texto nunca é digitado letra a letra.",
  "Cores, fonte e easings vêm do catálogo de tokens; nenhum hexadecimal escrito à mão.",
  "Durações de vídeo ≈ 2,5× o token de UI, em quadros inteiros a 30 fps.",
] as const;

export const MOTION_RUNTIME = {
  load: [
    '<script src="assets/inteiro-motion.tokens.js"></script>',
    '<script src="assets/inteiro-motion.js"></script>',
  ],
  global: "window.InteiroMotion",
  contract:
    "Cada gesto recebe a timeline GSAP da cena, os alvos e o instante (segundos locais) e devolve o instante em que termina. Só fromTo. Registre a timeline em window.__timelines[<data-composition-id>].",
  functions: [
    { name: "costurar", signature: "costurar(tl, seam, at, options?)", does: "O traço de 2px se desenha no início lógico e o conteúdo se prende a ele." },
    { name: "assentar", signature: "assentar(tl, targets, at, options?)", does: "Chega pelo eixo de bloco, desacelera e para. Sem overshoot, sem bounce." },
    { name: "sair", signature: "sair(tl, targets, at, options?)", does: "Uma só saída, mais curta que a entrada, acelerando." },
    { name: "escolher", signature: "escolher(tl, previous, next, at, options?)", does: "O anterior perde a cor antes de o escolhido ganhar. Um escolhido por vez." },
    { name: "tornarReal", signature: "tornarReal(tl, fill, at, options?)", does: "O laranja preenche do início ao fim e fica. Uma vez por peça." },
    { name: "trocarVoz", signature: "trocarVoz(tl, el, at, { from = \"rational\", to = \"human\", duration? })", does: "Anima os eixos MONO e CASL da Recursive (vozes machine, rational, signal, human, reflection; CASL limitado ao teto)." },
    { name: "contar", signature: "contar(tl, el, at, { to, from = 0, decimals = 0, locale = \"pt-BR\", prefix?, suffix?, duration? })", does: "Número em voz machine, algarismos tabulares, do valor inicial ao final. Sem `to`, lê data-valor." },
    { name: "respirar", signature: "respirar(tl, veil, at, { down?, hold = 0.3, up? })", does: "Escurece para o canvas Obsidian (nunca preto), segura e volta." },
    { name: "palavras", signature: "palavras(el)", does: "Separa o texto em span.in-mo-palavra, preservando espaços." },
    { name: "segurar", signature: "segurar(text, { density?, last? })", does: "Tempo parado que uma frase precisa (mesma regra de holdFor)." },
    { name: "cor", signature: "cor(name)", does: "Valor resolvido de um token de cor (ex.: \"color-identity-primary\")." },
    { name: "bezier", signature: "bezier(x1, y1, x2, y2)", does: "Curva cúbica igual à do CSS, como função de t." },
    { name: "ease", signature: "ease.<enter|exit|standard|emphasis|linear>", does: "Easings do catálogo prontos para GSAP." },
    { name: "dur", signature: "dur.<cut|snap|fast|normal|deliberate|slow|ambient>", does: "Durações de vídeo em segundos." },
    { name: "tokens", signature: "tokens", does: "Todos os números do runtime (window.INTEIRO_MOTION_TOKENS)." },
  ],
} as const;

export const MOTION_DELIVERY = {
  package: "@inteiro/motion",
  cssTokens: "@inteiro/motion/css (custom properties --in-video-*; atributo data-in-video-format para formato)",
  exportKit: "node scripts/generate-motion.mjs --to <estudio>/engines/hyperframes/inteiro (no repositório do IDS; copia o kit com as fontes)",
  check: "npm run check:motion",
  validate: "hf lint e hf check sem erros; o aviso film_silent é esperado (o kit não traz som).",
  reel: "hyperframes/index.html (reel de 43 s com todas as cenas)",
  transitionsNote: "Transições ficam sobrepostas ao corte, com o corte no meio da duração. Cada id aparece uma vez por página: para repetir, copie o arquivo com outro id.",
} as const;

function sections() {
  return {
    durations: durations.map((item) => ({ ...item, seconds: seconds(item.frames) })),
    easings,
    stagger: Object.fromEntries(Object.entries(stagger).map(([key, frames]) => [key, { frames, seconds: seconds(frames) }])),
    hold: { ...hold, exitRatio, settleDistance },
    typography: { family: "Recursive", typeScale },
    formats,
    gestures: gestures.map((item) => ({ ...item, seconds: seconds(item.frames) })),
    transitions: transitions.map((item) => ({
      ...item,
      seconds: seconds(item.frames),
      file: COMPOSITIONS.find((composition) => composition.id === `transicao-${item.id}`)?.file ?? null,
    })),
    voices,
    safety,
    loudness,
    compositions: COMPOSITIONS,
    runtime: MOTION_RUNTIME,
    delivery: MOTION_DELIVERY,
  };
}

type SectionName = keyof ReturnType<typeof sections>;

const SECTION_ALIASES: Record<string, SectionName> = {
  durations: "durations", duracao: "durations", duracoes: "durations", duration: "durations",
  easings: "easings", easing: "easings", curvas: "easings",
  stagger: "stagger", intervalo: "stagger", intervalos: "stagger",
  hold: "hold", leitura: "hold", "tempo de leitura": "hold",
  typography: "typography", tipografia: "typography", type: "typography", fonte: "typography",
  formats: "formats", formatos: "formats", format: "formats", "area segura": "formats",
  gestures: "gestures", gestos: "gestures",
  transitions: "transitions", transicoes: "transitions", transicao: "transitions",
  voices: "voices", vozes: "voices", voz: "voices",
  safety: "safety", acessibilidade: "safety", a11y: "safety", legendas: "safety",
  loudness: "loudness", audio: "loudness", lufs: "loudness",
  compositions: "compositions", kit: "compositions", cenas: "compositions", scenes: "compositions", hyperframes: "compositions",
  runtime: "runtime", api: "runtime", gsap: "runtime",
  delivery: "delivery", entrega: "delivery", producao: "delivery",
};

// Sem acento, minúsculo, hífen e sublinhado como espaço: "lower third" encontra "lower-third".
const fold = (value: string) =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[-_\s]+/g, " ").trim();

function matches(query: string) {
  const q = fold(query);
  const hit = (...values: unknown[]) => values.some((value) => fold(String(value ?? "")).includes(q));
  const all = sections();
  return {
    compositions: all.compositions.filter((item) =>
      hit(item.id, item.description, ...item.variables.flatMap((variable) => [variable.id, variable.label])),
    ),
    gestures: all.gestures.filter((item) => hit(item.id, item.color)),
    transitions: all.transitions.filter((item) => hit(item.id, item.file)),
    runtime: MOTION_RUNTIME.functions.filter((item) => hit(item.name, item.does)),
    formats: all.formats.filter((item) => hit(item.id, item.ratio)),
  };
}

export function getMotion(request: MotionRequest = {}) {
  const query = request.query?.trim();
  const measured =
    request.text === undefined
      ? undefined
      : {
          text: request.text,
          words: request.text.trim().split(/\s+/).filter(Boolean).length,
          density: request.density ?? "focus",
          last: request.last ?? false,
          holdSeconds: holdFor(request.text, { density: request.density ?? "focus", last: request.last ?? false }),
        };

  // Só a frase: devolve a medida e a regra, sem o catálogo inteiro.
  if (!query && measured) return { fps: FPS, measured, rule: { ...hold, exitRatio } };

  if (!query) {
    return {
      fps: FPS,
      uiToVideo: UI_TO_VIDEO,
      principles: MOTION_PRINCIPLES,
      ...sections(),
      objects: { total: OBJECT_COUNTS.total, tool: "inteiro_get_objects", note: `${OBJECT_COUNTS["3d"]} objetos 3D e ${OBJECT_COUNTS["2d"]} elementos 2D animados, por id, com código para página e vídeo.` },
    };
  }

  const section = SECTION_ALIASES[fold(query)];
  if (section) return { fps: FPS, section, [section]: sections()[section], ...(measured ? { measured } : {}) };

  const found = matches(query);
  const total = Object.values(found).reduce((sum, list) => sum + list.length, 0);
  return {
    fps: FPS,
    query,
    total,
    ...found,
    ...(total === 0 ? { hint: `Sem resultado. Seções: ${[...new Set(Object.values(SECTION_ALIASES))].join(", ")}.` } : {}),
    ...(measured ? { measured } : {}),
  };
}
