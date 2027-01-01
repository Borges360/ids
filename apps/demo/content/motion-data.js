// Gerado por scripts/generate-motion.mjs a partir de packages/motion/src/video-motion.js. Não editar.
// INTEIRO Motion — vocabulário de movimento para vídeo e motion graphics.
//
// Fonte única dos números. Dela saem:
//   - packages/motion/css/inteiro-motion.css            (custom properties --in-video-* e gestos em CSS)
//   - packages/motion/hyperframes/assets/inteiro-motion.tokens.js  (os mesmos números para o runtime GSAP)
//   - a seção Motion da documentação (apps/demo/content/motion.js)
//
// Cores, fonte e easings NÃO são definidos aqui: vêm do catálogo de tokens (packages/tokens).
// O gerador (scripts/generate-motion.mjs) falha se um easing daqui divergir do catálogo.

/** Quadros por segundo de referência. A 60 fps, cada valor em quadros dobra. */
export const FPS = 30;

/**
 * Vídeo não tem clique: quem assiste não provocou o movimento e precisa de tempo para lê-lo.
 * As durações de vídeo ficam perto de 2,5× o token de UI equivalente, arredondadas a quadros inteiros.
 */
export const UI_TO_VIDEO = 2.5;

/** Durações de vídeo em quadros a 30 fps. `ui` aponta o token de UI de origem. */
export const durations = Object.freeze([
  { id: "cut", ui: "motion.none", frames: 0 },
  { id: "snap", ui: "motion.snap", frames: 6 },
  { id: "fast", ui: "motion.fast", frames: 10 },
  { id: "normal", ui: "motion.normal", frames: 15 },
  { id: "deliberate", ui: "motion.deliberate", frames: 24 },
  { id: "slow", ui: "motion.slow", frames: 36 },
  { id: "ambient", ui: "motion.ambient", frames: 60 },
]);

/** Easings do catálogo usados em vídeo, com o papel de cada um. Os valores vêm do token `ease.*`. */
export const easings = Object.freeze([
  { id: "enter", token: "ease.enter", bezier: [0, 0, 0.2, 1] },
  { id: "exit", token: "ease.exit", bezier: [0.4, 0, 1, 1] },
  { id: "standard", token: "ease.standard", bezier: [0.2, 0, 0, 1] },
  { id: "emphasis", token: "ease.emphasis", bezier: [0.2, 0.8, 0.2, 1] },
  { id: "linear", token: "ease.linear", bezier: [0, 0, 1, 1] },
]);

/** Intervalo entre elementos de um mesmo grupo, em quadros a 30 fps. */
export const stagger = Object.freeze({ letter: 1, word: 2, item: 2, line: 4 });

/** Leitura: quanto um texto precisa ficar parado depois de assentar. */
export const hold = Object.freeze({
  base: 0.5, // segundos
  perWord: 0.3, // segundos por palavra
  last: 2, // a última frase da peça fica pelo menos isto
  calm: 1.5, // multiplicador em densidade calm
  focus: 1, // multiplicador em densidade focus
});

/** Saída dura menos que a entrada. Fração da entrada. */
export const exitRatio = 0.6;

/** Distância do gesto Assentar, em px a 1080 de altura. Sem overshoot, sem bounce. */
export const settleDistance = Object.freeze({ text: 12, block: 24 });

/**
 * Os cinco níveis de texto em vídeo, em px, por formato. Recursive em todos.
 * O texto ocupa a largura livre dentro da faixa do nível; se nem o menor tamanho couber, a peça dá erro e pede texto mais curto.
 * `palavras` é quanto cabe no nível; `letra` é o espaço entre letras, em em.
 */
export const typeLevels = Object.freeze({
  landscape: {
    impacto: { min: 180, max: 240, peso: 1000, entrelinha: 0.92, letra: -0.05, palavras: 2 },
    titulo: { min: 100, max: 120, peso: 900, entrelinha: 1, letra: -0.02, palavras: 5 },
    rotulo: { min: 48, max: 48, peso: 800, entrelinha: 1.05, letra: -0.01, palavras: 3 },
    nota: { min: 34, max: 34, peso: 500, entrelinha: 1.25, letra: 0, palavras: 12 },
  },
  portrait: {
    impacto: { min: 200, max: 280, peso: 1000, entrelinha: 0.92, letra: -0.05, palavras: 2 },
    titulo: { min: 120, max: 140, peso: 900, entrelinha: 1, letra: -0.02, palavras: 5 },
    legenda: { min: 96, max: 120, peso: 900, entrelinha: 1.04, letra: -0.02, palavras: 4 },
    rotulo: { min: 60, max: 60, peso: 800, entrelinha: 1.05, letra: -0.01, palavras: 3 },
    nota: { min: 40, max: 40, peso: 500, entrelinha: 1.25, letra: 0, palavras: 12 },
  },
});

/** Entre o texto principal e o de apoio, o tamanho difere pelo menos isto. */
export const typeContrast = 1.8;

/** Menor texto permitido em vídeo, em px: o nível `nota` de cada formato. */
export const typeFloor = Object.freeze({ landscape: 34, portrait: 40 });

/**
 * Papéis de texto das peças com dados (gráficos, tabelas, diagramas), presos aos níveis acima.
 * Ali o texto divide espaço com o desenho: parte do papel e pode descer até o piso, nunca abaixo dele.
 */
export const typeScale = Object.freeze({
  landscape: { display: 200, title: 110, heading: 76, body: 48, caption: 40, legend: 56, label: 34 },
  portrait: { display: 220, title: 126, heading: 96, body: 60, caption: 48, legend: 108, label: 40 },
});

/**
 * Faixa do 9:16 que TikTok, Reels e Shorts deixam livre ao mesmo tempo, em fração do quadro.
 * As peças prontas põem todo o texto aqui dentro; é mais estreita que o titleSafe, que é orientação geral.
 */
export const safeBox = Object.freeze({ portrait: { left: 0.112, right: 0.822, top: 0.151, bottom: 0.649 } });

/** Faixa da legenda de impacto no 9:16, logo abaixo da área das peças. Mais embaixo, só cenário. */
export const captionBox = Object.freeze({ portrait: { left: 0.112, right: 0.822, top: 0.66, bottom: 0.78 } });

/**
 * Formatos de entrega. `titleSafe` é a fração do quadro onde texto pode ficar.
 * Em vertical, `reserved` marca topo e base ocupados pela interface das plataformas (orientação, não contrato).
 */
export const formats = Object.freeze([
  { id: "landscape", ratio: "16:9", width: 1920, height: 1080, titleSafe: 0.9, actionSafe: 0.93, scale: "landscape" },
  { id: "portrait", ratio: "9:16", width: 1080, height: 1920, titleSafe: 0.8, actionSafe: 0.9, scale: "portrait", reserved: { top: 0.12, bottom: 0.22 } },
  { id: "square", ratio: "1:1", width: 1080, height: 1080, titleSafe: 0.86, actionSafe: 0.93, scale: "landscape" },
  { id: "feed", ratio: "4:5", width: 1080, height: 1350, titleSafe: 0.86, actionSafe: 0.93, scale: "portrait" },
]);

/** Gestos de assinatura. `frames` é a duração típica a 30 fps; `ease` aponta um easing acima. */
export const gestures = Object.freeze([
  { id: "costurar", ease: "emphasis", frames: 24, color: "color.identity.primary" },
  { id: "assentar", ease: "enter", frames: 15, color: null },
  { id: "escolher", ease: "standard", frames: 10, color: "color.identity.primary" },
  { id: "tornar-real", ease: "emphasis", frames: 24, color: "color.identity.commit" },
  { id: "respirar", ease: "standard", frames: 36, color: "color.background.canvas" },
  { id: "duas-verdades", ease: "standard", frames: 36, color: null },
  { id: "impacto", ease: "enter", frames: 9, color: null },
  { id: "transformar", ease: "standard", frames: 24, color: null },
  { id: "montar", ease: "enter", frames: 36, color: null },
  { id: "empurrar", ease: "enter", frames: 15, color: null },
  { id: "mergulhar", ease: "standard", frames: 45, color: null },
]);

/** Impacto: de quantas vezes o tamanho vem, com quanto desfoque (px), em quantos segundos. Freia sem passar do ponto. */
export const impact = Object.freeze({ from: 2.5, blur: 18, seconds: 0.3 });
/** Duração padrão dos outros gestos que mexem na forma ou no lugar, em segundos. */
export const transform = Object.freeze({ seconds: 0.8 });
export const assemble = Object.freeze({ seconds: 1.2 });
export const push = Object.freeze({ seconds: 0.5 });
export const dive = Object.freeze({ seconds: 1.5 });

/** Transições do kit, com duração total em quadros a 30 fps e quantas vezes podem aparecer numa peça. */
export const transitions = Object.freeze([
  { id: "corte", frames: 0, limit: null },
  { id: "costura", frames: 36, limit: null },
  { id: "encontro", frames: 36, limit: null },
  { id: "respiro", frames: 39, limit: null },
  { id: "compromisso", frames: 36, limit: 1 },
  { id: "iris", frames: 36, limit: null },
  { id: "persiana", frames: 36, limit: null },
  { id: "mosaico", frames: 36, limit: null },
  { id: "pilha", frames: 36, limit: null },
  { id: "dobra", frames: 36, limit: null },
  { id: "varredura", frames: 36, limit: null },
]);

/** Eixos da Recursive animáveis em vídeo, e o teto de cada um. */
export const voices = Object.freeze({
  machine: { MONO: 1, CASL: 0 },
  rational: { MONO: 0, CASL: 0 },
  signal: { MONO: 0, CASL: 0.1 },
  human: { MONO: 0, CASL: 0.35 },
  reflection: { MONO: 0, CASL: 0.4 },
  ceiling: { CASL: 0.5 },
});

/** Limites de acessibilidade aplicados a todo vídeo. */
export const safety = Object.freeze({
  maxFlashesPerSecond: 3,
  maxZoom: 1.15, // só para a deriva, que dura a cena inteira
  cameraZoom: 4, // câmera que enquadra
  diveZoom: 12, // mergulho numa parte
  minTextContrast: 4.5,
  captionCharsPerLine: 42,
  captionLines: 2,
  captionCharsPerSecond: 17,
});

/** Loudness integrada por destino, em LUFS, e pico verdadeiro em dBTP. */
export const loudness = Object.freeze([
  { id: "online", lufs: -14, truePeak: -1 },
  { id: "aula", lufs: -16, truePeak: -1 },
  { id: "broadcast", lufs: -23, truePeak: -1 },
]);

/** Segundos de uma duração em quadros. */
export const seconds = (frames, fps = FPS) => Math.round((frames / fps) * 1000) / 1000;

/** Tempo parado que uma frase precisa, em segundos. */
export function holdFor(text, { density = "focus", last = false } = {}) {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  const base = (hold.base + hold.perWord * words) * (density === "calm" ? hold.calm : hold.focus);
  return Math.round(Math.max(base, last ? hold.last : 0) * 100) / 100;
}

/** Tudo o que o runtime de vídeo precisa, em segundos. */
export function runtimeTokens() {
  return {
    fps: FPS,
    duration: Object.fromEntries(durations.map((item) => [item.id, seconds(item.frames)])),
    easing: Object.fromEntries(easings.map((item) => [item.id, item.bezier])),
    stagger: Object.fromEntries(Object.entries(stagger).map(([key, frames]) => [key, seconds(frames)])),
    hold: { ...hold },
    exitRatio,
    settleDistance: { ...settleDistance },
    voices: JSON.parse(JSON.stringify(voices)),
    safety: { ...safety },
    impact: { ...impact },
    transform: { ...transform },
    assemble: { ...assemble },
    push: { ...push },
    dive: { ...dive },
    type: Object.fromEntries(Object.keys(typeScale).map((f) => [f, { ...typeScale[f], floor: typeFloor[f], niveis: JSON.parse(JSON.stringify(typeLevels[f])) }])),
    typeContrast,
    safeBox: JSON.parse(JSON.stringify(safeBox)),
    captionBox: JSON.parse(JSON.stringify(captionBox)),
  };
}
