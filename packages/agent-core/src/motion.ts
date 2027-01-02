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
  typeContrast,
  typeFloor,
  typeLevels,
  typeScale,
  captionBox,
  UI_TO_VIDEO,
  voices,
} from "@inteiro/motion";
import { OBJECT_COUNTS, objectSceneCode, objectsFor } from "./objects.ts";
import { cenarios } from "@inteiro/motion/cenarios";
import { findScenes, sceneByName, sceneScripts, sceneStart } from "./scene.ts";
import { fold, matchesAll } from "./search.ts";
import { codigoDoExemplo, itensDaCena } from "@inteiro/motion/cena";
import kit from "@inteiro/motion/kit.catalog.json" with { type: "json" };

export interface MotionComposition {
  id: string;
  /** Ids que esta composição já teve. */
  substitui?: string[];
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
  /** Seção (durations, easings, formats, gestures, transitions, compositions, runtime, scene, safety, loudness, voices, typography, delivery) ou busca livre por cena, gesto ou variável. */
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
    { name: "impacto", signature: "impacto(tl, targets, at, options?)", does: "Dar peso à palavra ou ao número principal: vem de 2,5 vezes o tamanho, desfocado, e freia em 0,3 s." },
    { name: "transformar", signature: "transformar(tl, from, to, at, options?)", does: "Mostrar que uma coisa virou outra: a nova nasce no lugar e no tamanho da antiga." },
    { name: "montar", signature: "montar(tl, parts, at, { de = [0, -90], duration? })", does: "Explicar do que algo é feito: as partes chegam em ordem." },
    { name: "desmontar", signature: "desmontar(tl, parts, at, { para = [0, -90], duration? })", does: "Abrir ou desfazer: as partes saem da última para a primeira." },
    { name: "empurrar", signature: "empurrar(tl, next, previous, at, { lado = \"esquerda\" | \"direita\" | \"cima\" | \"baixo\" })", does: "Trocar de assunto na mesma cena: o novo entra e leva o antigo para fora." },
    { name: "freada", signature: "freada(u)", does: "Curva de chegada dos gestos fortes: entra depressa e freia, sem passar do ponto." },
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

/** Cena contínua: mesma API para o palco 2D (SVG) e o 3D (Three.js). Teste em tests/cena.test.ts confere com o runtime. */
export const MOTION_SCENE = {
  load: "Depois das peças: inteiro-fala.js, inteiro-cena.js, inteiro-cena-partes.js, inteiro-mecanismos.js, inteiro-cena-graficos.js, inteiro-modelos.js e, no 3D, os arquivos do catálogo 3D e inteiro-cena-3d.js. arquivosDaCena({ dimensao, objetos }) de @inteiro/motion/pecas devolve a lista na ordem.",
  global: "window.InteiroCena, window.InteiroFala",
  create: 'window.__timelines["<id>"] = InteiroCena.compor("#<id>-palco", { dimensao: "2d" | "3d", fala }, (cena) => { … })',
  speech: 'InteiroFala.criar({ cues, palavras, desde? }) lê os .cues.json e .words.json da narração. "quando" é um número em segundos ou "frase:palavra", com "#2" para a segunda vez e "+0,3" para deslocar. Palavra que não foi dita é erro.',
  contract:
    "Cada elemento guarda o próprio estado e cada gesto parte dele; a ordem das linhas não importa e qualquer quadro pode ser pedido em qualquer ordem. Coordenadas em px do quadro, com x e y no centro do elemento. fixo: true prende à frente da câmera. No 3D, z em px traz para perto: o que fica sobre um bloco ou uma caixa precisa de z maior que o dele, senão some atrás. A câmera é exceção ao limite de zoom de interface (safety.maxZoom): aproxima até 4 vezes, e mais perto que isso é mergulhar, e gira de -40 a 40 graus, um movimento por vez.",
  colors: ["claro", "tinta", "superficie", "fundo", "painel", "elevado", "rebaixado", "texto", "texto2", "texto3", "inverso", "borda", "neutro", "forte", "escolha", "escolhaSutil", "real", "ok", "alerta", "perigo", "info", "serie-1", "serie-2", "serie-3", "serie-4", "serie-5"],
  start: "npx inteiro motion add cena-continua --id <nome> --out <pasta> --inserir (ou cena-continua-3d)",
  choose: "Comece por um modelo se a história for conhecida; senão, combine mecanismos. Peças simples só para o que faltar. Tudo vale em 2D e 3D. As partes de um mecanismo têm nome próprio (\"porta.batente\") e aceitam seta, câmera, mover e realcar.",
  functions: [
    { name: "modelo", signature: "modelo(nome, dados, { momento: quando })", does: "Monta uma cena pronta com os seus dados, na horizontal ou na vertical. O momento sem marco se distribui pela cena." },
    { name: "cenario", signature: "cenario(id, { estado?, lados?, costura?, animacao?, paleta?, claro?, giro?, intensidade? })", does: "Escolher onde a cena acontece, entre os lugares de sets. O padrão é estudio, sem divisão. estado diz o que a cena vive: tensao, ruptura, decisao ou resolucao, com a Costura entre os dois lados; com tempo, \"tensao@0; ruptura@3\". lados: luz, dia-e-noite, cor-e-traco ou traco. costura: inclinada, reta, degraus ou perfil (de um rosto). animacao: viva, calma ou parada. Os ids 3d- aceitam giro e pedem vendor/three.min.js e inteiro-cenarios-3d.js. Use o estado quando a frase o pede, nunca como enfeite. Chame antes das peças." },
    { name: "impacto", signature: "impacto(ids, quando, { dur? })", does: "Dar peso à palavra ou ao número principal: vem de 2,5 vezes o tamanho, freia, e a luz responde." },
    { name: "transformar", signature: "transformar(de, para, quando, { dur? })", does: "Mostrar que uma coisa virou outra: a nova nasce no lugar e no tamanho da antiga." },
    { name: "montar", signature: "montar(ids, quando, { dur? })", does: "Explicar do que algo é feito: as partes chegam em ordem." },
    { name: "desmontar", signature: "desmontar(ids, quando, { dur?, fica? })", does: "Abrir ou desfazer: as partes saem em ordem. fica: true deixa o objeto aberto na tela." },
    { name: "empurrar", signature: "empurrar(novos, antigos, quando, { lado?, dur? })", does: "Trocar de assunto na mesma cena: o novo empurra o antigo para fora." },
    { name: "mergulhar", signature: "mergulhar(\"placa.chip\", quando, { dur?, zoom?, ocupa? })", does: "Entrar no detalhe: a câmera vai do todo a uma parte, até 12 vezes mais perto." },
    { name: "rotular", signature: "rotular(\"placa.aletas\", { texto, apoio?, cor?, lado? }, quando?)", does: "Dizer como se chama uma parte: o nome fica preso a ela por uma linha que acompanha giro e câmera, sem cobri-la." },
    { name: "medir", signature: "medir(\"placa.chip\", { valor, unidade?, max?, min?, de?, apoio?, casas?, cor? }, quando?)", does: "Mostrar quanto: temperatura, velocidade, preço preso a uma parte. O número precisa vir de uma fonte; o kit não inventa." },
    { name: "fluir", signature: "fluir(id, { por: [partes ou pontos], tipo?: \"ar\" | \"calor\" | \"energia\" | \"liquido\", cor?, quantidade? }, quando?)", does: "Mostrar o que passa por dentro ou por fora: ar, calor, energia ou líquido pelas partes com nome." },
    { name: "escala", signature: "escala([\"pessoa\", \"rack\"], { medidas: { rack: 2.2 } }, quando?)", does: "Mostrar o tamanho de verdade: objetos no mesmo chão, com a medida real em metros. \"pessoa\" entra sozinha com 1,75 m." },
    { name: "multidao", signature: "multidao(id, { objeto, quantidade, destaque?, rotulo?, x?, y?, w?, h? }, quando?)", does: "Mostrar que é muita coisa, ou que são poucos no meio de muitos: desenha a quantidade informada e destaca alguns por cor e altura." },
    { name: "fazer", signature: "fazer(id, verbo, quando, dados?)", does: "Pede a um mecanismo ou gráfico um dos verbos dele. Objeto 3D com partes aceita separar e juntar (vista explodida), cortar e fechar (mostrar o interior)." },
    { name: "grafico", signature: "grafico(id, { x, y, w, h, tipo, dados, titulo?, limite?, prefixo?, sufixo? })", does: "Gráfico como peça da cena: aceita seta, câmera e verbos." },
    { name: "caixa", signature: "caixa(id, { x, y, w?, h?, titulo?, texto?, cor?, objeto? })", does: "Caixa cheia, com rótulo de até 2 palavras e um objeto do catálogo, que ocupa mais da metade dela. Sem objeto, vira uma ficha menor. O texto de apoio só aparece na horizontal." },
    { name: "ficha", signature: "ficha(id, { x, y, texto, mono? })", does: "Texto curto numa pílula que se mede sozinha." },
    { name: "rotulo", signature: "rotulo(id, { x, y, texto, f?, cor?, voz?, w? })", does: "Texto solto." },
    { name: "ponto", signature: "ponto(id, { r?, cor? })", does: "Ponto que representa algo que anda." },
    { name: "seta", signature: "seta(id, { de, ate, tipo?: \"poder\" | \"pedido\" | \"recusa\", texto?, curva?, pontos?, saiPor?, chegaPor?, tracejada? })", does: "Seta grossa que se desenha e acompanha os elementos ligados. Poder é a mais grossa, pedido é a mais fina, recusa é tracejada, para antes e termina em X. tracejada: true é caminho que não se concluiu." },
    { name: "sinal", signature: "sinal(id, { x, y, tipo?: \"certo\" | \"errado\" | \"recusa\" | \"duvida\", tam? })", does: "Dizer se deu certo, se está errado, se foi recusado ou se é dúvida, com cor, forma e símbolo juntos." },
    { name: "contador", signature: "contador(id, { x, y, valor, rotulo?, prefixo?, sufixo?, casas? })", does: "Número que conta." },
    { name: "barra", signature: "barra(id, { x, y, w?, valor, max?, rotulo?, sufixo? })", does: "Barra de proporção." },
    { name: "terminal", signature: "terminal(id, { x, y, linhas, nome?, w?, h? })", does: "Terminal como painel. Linha com $ é comando, + certo, ! erro. No vertical, até 3 linhas." },
    { name: "bloco", signature: "bloco(id, { x, y, w, h, r?, cor?, nivel?, texto?, origem?, objeto? })", does: "Retângulo que muda de tamanho e se enche." },
    { name: "tracado", signature: "tracado(id, { x, y, pontos, cor?, largura?, tracejado?, base?, fecha? })", does: "Linha por pontos que se desenha; base pinta a área abaixo e fecha preenche a forma." },
    { name: "setor", signature: "setor(id, { x, y, r, r0?, de?, ate?, cor? })", does: "Fatia de círculo ou anel, em graus, com 0 em cima." },
    { name: "malha", signature: "malha(id, { x, y, cols, lins, lado?, folga?, nivel?, textos?, cor? })", does: "Muitas células num desenho só." },
    { name: "celula", signature: "celula(id, índice | [linha, coluna] | lista | \"todas\", { nivel?, cor?, opacidade?, texto? }, quando)", does: "Muda células de uma malha." },
    { name: "vazio", signature: "vazio(id, { x, y, w?, h? })", does: "Lugar sem desenho: serve de ponta de seta e acende um contorno quando realçado." },
    { name: "prender", signature: "prender(id, alvo, quando, { dx?, dy?, dur?, escala? })", does: "Leva um elemento até outro e o faz acompanhá-lo; um mover posterior o solta." },
    { name: "objeto", signature: "objeto(id, { x, y, w?, h?, objeto: \"3d-…\" | \"2d-…\", nome?, t0?, parado? })", does: "Objeto do catálogo dentro da cena, com tempo próprio. nome é escrito embaixo; parado espera um tocar ou tempo. Aceita seta, câmera, mover, viajar, prender e realcar." },
    { name: "mostrar", signature: "mostrar(ids, quando, { gesto?: \"chegar\" | \"impacto\" | \"assentar\" | \"nenhum\", dur?, intervalo? })", does: "Traz para a tela: seta e sinal se desenham, número vem com impacto, texto solto assenta, o resto chega crescendo." },
    { name: "esconder", signature: "esconder(ids, quando, { dur? })", does: "Tira da tela e guarda a posição. Com uma parte de objeto (\"placa.carcaca\"), tira a parte da frente e mostra o que há atrás; mostrar a devolve." },
    { name: "mover", signature: "mover(ids, { x?, y?, z?, dx?, dy?, dz?, escala?, giro?, opacidade?, cor? }, quando, { dur? })", does: "Leva do estado atual ao pedido." },
    { name: "viajar", signature: "viajar(id, seta | [pontos], quando, { dur?, some? })", does: "Faz um elemento viajar por um caminho." },
    { name: "escrever", signature: "escrever(id, texto | { titulo?, texto? }, quando)", does: "Troca o texto no lugar." },
    { name: "contar", signature: "contar(id, valor, quando, { dur? })", does: "Leva o contador ou a barra ao novo valor." },
    { name: "realcar", signature: "realcar(ids, quando, { por?, cor?, ligado? })", does: "Acende a moldura; com por, volta sozinha." },
    { name: "linha", signature: "linha(id, n | [n] | \"todas\", quando, { intervalo? })", does: "Mostra linhas inteiras do terminal." },
    { name: "tocar", signature: "tocar(id, quando, { velocidade?, de?, ate?, repetir? })", does: "Toca o relógio do objeto." },
    { name: "tempo", signature: "tempo(id, segundosDoObjeto, quando, { dur? })", does: "Leva o objeto até um instante dele e para ali." },
    { name: "camera", signature: "camera(ids | \"tudo\" | { x, y, zoom } | { por }, quando, { dur?, zoom?, margem?, giro?, inclinacao? })", does: "Câmera: enquadra elementos ou percorre o desenho, até 4 vezes. Mais perto que isso é mergulhar. Giro e inclinação só no 3D. Entre um movimento e outro ela deriva sozinha." },
    { name: "legenda", signature: "legenda({ f?, base?, largura? })", does: "Legenda falada, fora da câmera. No vertical são 2 a 4 palavras grandes por vez, com a dita em cor." },
  ],
  withObjects: [
    "Objeto e cena são uma coisa só. Mecanismos e modelos aceitam objetos: { \"nome do item\": \"3d-geral-celular\" }; o nome é o mesmo escrito na cena. Nome que não existe vira erro com a lista dos aceitos.",
    "Todo modelo aceita quem: \"3d-geral-pessoa-generica\", um personagem ao lado. caixa e bloco aceitam objeto.",
    "Os 3d- servem aos dois palcos; os 2d- só ao palco 2D, ou com fixo: true no 3D. Sem prefixo, o id segue o palco.",
    "cor, em qualquer peça, é um dos nomes de colors na seção scene (escolha, ok, perigo, alerta, info, neutro…), nunca hexadecimal.",
    "O objeto colocado num item é a parte \"<cena>.<item>.objeto\": use tocar(parte, \"f1:palavra\") para ele agir na palavra falada.",
    "Carregue os scripts dos objetos usados antes de inteiro-cena-3d.js: sceneStart.scripts traz a lista na ordem, e inteiro_get_objects com o id traz os arquivos de outro objeto.",
  ],
  sets: cenarios.map((c) => ({ id: c.id, name: c.nome.pt, when: c.serve.pt })),
  catalog: itensDaCena.map((x) => ({ id: x.item, name: x.nome.pt, does: x.descricao.pt, when: x.quando })),
  catalogNote: "Busque pelo assunto da narração, com quantas palavras quiser: voltam os itens que o contam, os objetos que o mostram e um roteiro que roda. Busque pelo id para receber tudo de um item. npx inteiro motion add <id> --id <nome> --out <pasta> --inserir cria a composição; --palco 3d e --assunto 2 escolhem o palco e o exemplo.",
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
    typography: { family: "Recursive", levels: typeLevels, contrast: typeContrast, floor: typeFloor, captionBox, typeScale },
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
    scene: MOTION_SCENE,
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
  scene: "scene", cena: "scene", "cena continua": "scene", mecanismos: "scene", modelos: "scene", "catalogo de cena": "scene", fala: "scene", narracao: "scene",
  runtime: "runtime", api: "runtime", gsap: "runtime",
  delivery: "delivery", entrega: "delivery", producao: "delivery",
};

const catalogRow = (x: (typeof itensDaCena)[number]) => ({ id: x.item, name: x.nome.pt, does: x.descricao.pt, when: x.quando });
const fullItem = (x: (typeof itensDaCena)[number]) => ({
  id: x.item, kind: x.grupo, name: x.nome.pt, does: x.descricao.pt, when: x.quando, options: x.opcoes, takesObjects: x.recebeObjetos, [x.grupo === "modelo" ? "moments" : "verbs"]: x.verbos,
  examples: x.exemplos.map((e) => ({ subject: e.assunto.pt, seconds: e.segundos, code: codigoDoExemplo(e) })), frame: x.quadro,
});

function matches(query: string) {
  const hit = (...values: unknown[]) => matchesAll(query, ...values);
  const all = sections();
  return {
    compositions: all.compositions.filter((item) => hit(item.id, item.description, ...item.variables.flatMap((variable) => [variable.id, variable.label]))),
    gestures: all.gestures.filter((item) => hit(item.id, item.color)),
    transitions: all.transitions.filter((item) => hit(item.id, item.file)),
    runtime: MOTION_RUNTIME.functions.filter((item) => hit(item.name, item.does)),
    scene: MOTION_SCENE.functions.filter((item) => hit(item.name, item.does)),
    formats: all.formats.filter((item) => hit(item.id, item.ratio)),
  };
}

/** Do assunto ao roteiro: itens que o contam, objetos que o mostram e um ponto de partida que roda. Nunca volta vazio. */
function sceneFor(query: string) {
  const exact = sceneByName(query);
  if (exact.length) {
    // "porta" e "prazo" são nome de mecanismo e também assunto: os objetos vêm junto. O id completo pede só o item.
    const byId = exact.some((x) => x.item === query);
    return { sceneItems: exact.map(fullItem), ...(byId ? {} : { objects: objectsFor(query) }), sceneStart: sceneStart(exact[0]!, query) };
  }
  const found = findScenes(query), objects = objectsFor(query), first = found[0]?.item;
  return {
    sceneItems: found.map(({ item, hits }, i) => (i === 0 || found.length <= 3 ? { ...fullItem(item), matched: hits } : { ...catalogRow(item), matched: hits })),
    objects,
    ...(first ? { sceneStart: sceneStart(first, query) } : { ...(objects[0] ? { sceneStart: { item: objects[0].id, code: objectSceneCode(objects[0].id), scripts: sceneScripts(objectSceneCode(objects[0].id)) } } : {}), menu: itensDaCena.filter((x) => x.grupo !== "grafico").map((x) => ({ id: x.item, when: x.quando })) }),
    combine: MOTION_SCENE.withObjects,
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

  const story = sceneFor(query), found = { sceneItems: story.sceneItems, ...matches(query) };
  const total = Object.values(found).reduce((sum, list) => sum + list.length, 0);
  return {
    fps: FPS,
    query,
    total,
    ...story,
    ...found,
    ...(total === 0 ? { hint: `Nenhuma cena com essas palavras. Escolha em menu pela história que a fala conta, ou uma seção: ${[...new Set(Object.values(SECTION_ALIASES))].join(", ")}.` } : {}),
    ...(measured ? { measured } : {}),
  };
}
