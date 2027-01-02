// Gera o INTEIRO Motion a partir do catálogo de tokens e de packages/motion/src/video-motion.js.
//
//   node scripts/generate-motion.mjs            grava as saídas
//   node scripts/generate-motion.mjs --check    falha se alguma saída versionada estiver desatualizada
//   node scripts/generate-motion.mjs --to <dir> grava e copia o kit HyperFrames completo (com fontes) para <dir>
//
// Saídas versionadas:
//   packages/motion/css/video-tokens.css                         --in-video-* para páginas e prévias
//   packages/motion/hyperframes/assets/inteiro-motion.tokens.js  números do runtime GSAP
//   packages/motion/hyperframes/assets/inteiro-brand.css         cores do tema escuro, voz e @font-face do kit
//   packages/motion/kit.catalog.json                             cenas e transições do kit, lidas das composições (MCP)
//   packages/motion/objetos.catalog.json                         objetos 3D e 2D, com o texto e o número padrão de cada um
// Cópias para o site (a imagem de deploy só serve apps/demo e alguns dist; ver tests/motion.test.ts):
//   apps/demo/content/motion-data.js   cópia de packages/motion/src/video-motion.js
//   apps/demo/content/objetos-data.js  cópia de packages/motion/src/objetos.js
//   apps/demo/content/objetos-itens.js cópia de packages/motion/src/objetos-itens.js
//   apps/demo/content/cenarios-data.js cópia de packages/motion/src/cenarios.js
//   apps/demo/kit/                     motores e desenhos dos objetos, mais a cópia fixada do Three.js
//   apps/demo/kit/cena.html, cena-exemplo.js e apps/demo/content/cena-exemplo.js  prévia e código da cena contínua, tirados das composições de exemplo
//   apps/demo/motion.css               video-tokens.css + packages/motion/css/specimens.css
// Saída não versionada (binários já versionados em packages/composition/fonts):
//   packages/motion/hyperframes/assets/fonts/*.woff2
//
//   packages/motion/hyperframes/assets/objetos/paleta.js         papéis de cor dos objetos, com três tons, e o relógio deles
//
// Nenhum hexadecimal é escrito à mão: cada cor vem de packages/tokens/dist/json/tokens.json. A exceção é
// packages/motion/src/cores-proprias.json: o castor e os tons de pele e cabelo.
import { readFile, readdir, writeFile, mkdir, copyFile, cp, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  durations, easings, formats, runtimeTokens, seconds, stagger, transitions, typeLevels, typeScale,
} from "../packages/motion/src/video-motion.js";
import { arquivosDaCena, cenasContinuas, composicaoHtml, pecas } from "../packages/motion/src/pecas.js";
import { arquivosDeObjeto, objetos, tracosDoObjeto } from "../packages/motion/src/objetos.js";
import vm from "node:vm";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const check = args.includes("--check");
const toIndex = args.indexOf("--to");
const exportTo = toIndex >= 0 ? args[toIndex + 1] : undefined;
if (toIndex >= 0 && !exportTo) throw new Error("--to exige um diretório de destino");

const tokens = JSON.parse(await readFile(join(root, "packages/tokens/dist/json/tokens.json"), "utf8"));
const dark = tokens.dark;
const read = (path) => {
  const node = dark[path];
  const value = node && typeof node === "object" ? (node.$value ?? node.value) : node;
  if (value === undefined) throw new Error(`Token ausente no tema escuro: ${path}`);
  return value;
};

// Easings: o vídeo usa as mesmas curvas da interface. Divergência é erro, não ajuste.
for (const item of easings) {
  const expected = `cubic-bezier(${item.bezier.join(", ")})`;
  if (read(item.token) !== expected) {
    throw new Error(`Easing ${item.id} diverge do catálogo: ${item.token} = ${read(item.token)}, video-motion.js = ${expected}`);
  }
}

const header = (what) => `/* INTEIRO Motion — ${what}. Gerado por scripts/generate-motion.mjs. Não editar. */\n`;

// 1. Variáveis de vídeo para páginas e prévias (temas vêm de @inteiro/tokens).
function videoTokensCss() {
  const lines = [header("tokens de vídeo"), ":root {"];
  for (const item of durations) lines.push(`  --in-video-duration-${item.id}: ${seconds(item.frames)}s;`);
  for (const item of easings) lines.push(`  --in-video-ease-${item.id}: var(--in-${item.token.replace(".", "-")});`);
  for (const [key, frames] of Object.entries(stagger)) lines.push(`  --in-video-stagger-${key}: ${seconds(frames)}s;`);
  for (const [role, px] of Object.entries(typeScale.landscape)) lines.push(`  --in-video-type-${role}: ${px};`);
  for (const [nivel, v] of Object.entries(typeLevels.landscape)) lines.push(`  --in-video-${nivel}: ${v.max};`, `  --in-video-${nivel}-min: ${v.min};`, `  --in-video-${nivel}-peso: ${v.peso};`);
  lines.push("}", "");
  lines.push('[data-in-video-format="portrait"], [data-in-video-format="feed"] {');
  for (const [role, px] of Object.entries(typeScale.portrait)) lines.push(`  --in-video-type-${role}: ${px};`);
  for (const [nivel, v] of Object.entries(typeLevels.portrait)) lines.push(`  --in-video-${nivel}: ${v.max};`, `  --in-video-${nivel}-min: ${v.min};`, `  --in-video-${nivel}-peso: ${v.peso};`);
  lines.push("}", "");
  for (const format of formats) {
    lines.push(`[data-in-video-format="${format.id}"] {`);
    lines.push(`  --in-video-width: ${format.width};`);
    lines.push(`  --in-video-height: ${format.height};`);
    lines.push(`  --in-video-title-safe: ${format.titleSafe};`);
    lines.push(`  --in-video-action-safe: ${format.actionSafe};`);
    lines.push("}", "");
  }
  return lines.join("\n");
}

// 2. Números do runtime GSAP.
function runtimeJs() {
  return `// INTEIRO Motion — números do runtime. Gerado por scripts/generate-motion.mjs. Não editar.\nwindow.INTEIRO_MOTION_TOKENS = Object.freeze(${JSON.stringify(runtimeTokens(), null, 2)});\n`;
}

// 3. Marca do kit: o vídeo sai no tema escuro (Obsidian), com Recursive embutida.
const BRAND = [
  "color.neutral.050",
  "color.neutral.100",
  "color.neutral.200",
  "color.neutral.300",
  "color.background.canvas",
  "color.background.surface",
  "color.background.raised",
  "color.background.sunken",
  "color.text.primary",
  "color.text.secondary",
  "color.text.tertiary",
  "color.text.inverse",
  "color.border.subtle",
  "color.border.interactive",
  "color.border.strong",
  "color.identity.primary",
  "color.identity.primary-hover",
  "color.identity.commit",
  "color.identity.commit-hover",
  "color.identity.subtle",
  "color.status.success",
  "color.status.warning",
  "color.status.danger",
  "color.status.info",
  "color.dataviz.categorical.01",
  "color.dataviz.categorical.02",
  "color.dataviz.categorical.03",
  "color.dataviz.categorical.04",
  "color.dataviz.categorical.05",
  "color.dataviz.categorical.06",
  "color.dataviz.categorical.07",
  "color.dataviz.categorical.08",
  "font.voice.rational",
  "font.voice.human",
  "font.voice.signal",
  "font.voice.machine",
  "font.voice.editorial-reflection",
];
const FONTS = ["recursive-latin-full-normal.woff2", "recursive-latin-ext-full-normal.woff2"];

function brandCss() {
  const lines = [header("marca do kit HyperFrames (tema escuro)")];
  lines.push(
    "/* Recursive (SIL OFL 1.1): eixos wght, CASL, MONO, slnt e CRSV. Arquivos em assets/fonts. */",
    "@font-face {",
    '  font-family: "Recursive";',
    "  font-style: oblique 0deg 15deg;",
    "  font-weight: 300 1000;",
    "  font-display: block;",
    '  src: url("fonts/recursive-latin-full-normal.woff2") format("woff2-variations");',
    "  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;",
    "}",
    "@font-face {",
    '  font-family: "Recursive";',
    "  font-style: oblique 0deg 15deg;",
    "  font-weight: 300 1000;",
    "  font-display: block;",
    '  src: url("fonts/recursive-latin-ext-full-normal.woff2") format("woff2-variations");',
    "  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;",
    "}",
    "",
    ":root {",
  );
  for (const path of BRAND) lines.push(`  --in-${path.replaceAll(".", "-")}: ${read(path)};`);
  lines.push(`  --in-font-family-sans: ${read("font.family.sans")};`);
  for (const item of easings) lines.push(`  --in-${item.token.replace(".", "-")}: ${read(item.token)};`);
  lines.push("  --in-seam-width: 2px;");
  lines.push("  --in-mo-mono: 0;");
  lines.push("  --in-mo-casl: 0;");
  lines.push("}", "");
  lines.push("/* Voz animável: trocarVoz() interpola --in-mo-mono e --in-mo-casl. */");
  lines.push('.in-mo-voz { font-variation-settings: "MONO" var(--in-mo-mono), "CASL" var(--in-mo-casl); }');
  lines.push("");
  return lines.join("\n");
}

// 4. Catálogo do kit para agentes (MCP inteiro_get_motion). Fonte: as próprias composições.
// Variáveis vêm de data-composition-variables; descrição e duração, do comentário de cabeçalho.
const compositionsDir = join(root, "packages/motion/hyperframes/compositions");
const prontas = new Map(pecas.map((peca) => [peca.id, peca]));
if (prontas.size !== pecas.length) throw new Error("pecas.js tem id repetido");
async function kitCatalogJson() {
  const files = [...new Set([...(await readdir(compositionsDir)).filter((name) => name.endsWith(".html")), ...[...prontas.keys()].map((id) => `${id}.html`)])].sort();
  const items = [];
  for (const file of files) {
    const peca = prontas.get(file.replace(/\.html$/, ""));
    const html = peca ? composicaoHtml(peca) : (await readFile(join(compositionsDir, file), "utf8")).replace(/\r\n/g, "\n");
    const rootTag = html.match(/<div id="root"([^>]*)>/);
    if (!rootTag) throw new Error(`Composição sem #root: ${file}`);
    const attr = (name) => rootTag[1].match(new RegExp(`${name}=(?:"([^"]*)"|'([^']*)')`))?.slice(1).find((v) => v !== undefined);
    const id = attr("data-composition-id");
    if (id !== file.replace(/\.html$/, "")) throw new Error(`data-composition-id diverge do arquivo: ${file} → ${id}`);
    const description = (html.match(/<!--([\s\S]*?)-->/)?.[1] ?? "").replace(/\s+/g, " ").trim();
    if (!description) throw new Error(`Composição sem comentário de cabeçalho: ${file}`);
    const kind = id.startsWith("transicao-") ? "transition" : id === "demo-tela" ? "placeholder" : "scene";
    const transition = transitions.find((item) => `transicao-${item.id}` === id);
    if (kind === "transition" && !transition) throw new Error(`Transição sem entrada em video-motion.js: ${id}`);
    const stated = description.match(/(\d+(?:,\d+)?) s\b/);
    const duration = transition ? seconds(transition.frames) : stated ? Number(stated[1].replace(",", ".")) : null;
    if (peca && transition && peca.segundos !== duration) throw new Error(`${id}: ${peca.segundos} s em pecas.js e ${duration} s em video-motion.js`);
    const cena = cenasContinuas.find((item) => item.id === id);
    if (id.startsWith("cena-continua") && !cena) throw new Error(`Cena contínua sem entrada em pecas.js: ${id}`);
    if (cena && cena.segundos !== duration) throw new Error(`${id}: ${cena.segundos} s em pecas.js e ${duration} s no cabeçalho`);
    const variablesAttr = attr("data-composition-variables");
    // Ids antigos: em pecas.js ou, na composição escrita à mão, em data-substitui='["id-antigo"]' no #root.
    const substituiAttr = attr("data-substitui");
    const substitui = peca?.substitui ?? cena?.substitui ?? (substituiAttr ? JSON.parse(substituiAttr) : undefined);
    items.push({
      id,
      ...(substitui ? { substitui } : {}),
      kind,
      category: peca?.categoria ?? cena?.categoria ?? (kind === "transition" ? "transicoes" : "marca"),
      file: `hyperframes/compositions/${file}`,
      width: Number(attr("data-width")),
      height: Number(attr("data-height")),
      seconds: duration,
      ...(cena ? { dimension: cena.dimensao, objects: cena.objetos, scripts: arquivosDaCena(cena) } : {}),
      ...(transition ? { limitPerPiece: transition.limit } : {}),
      description: peca ? peca.descricao : description,
      ...(peca ? { when: peca.quando, limits: peca.limites } : {}),
      variables: peca ? peca.variaveis : variablesAttr ? JSON.parse(variablesAttr) : [],
    });
  }
  return `${JSON.stringify({ generatedBy: "scripts/generate-motion.mjs", reel: "hyperframes/index.html", compositions: items }, null, 2)}\n`;
}

// 5. Cópias servidas pelo site. A página não importa nada de packages/motion: a imagem não o copia.
const motionSource = await readFile(join(root, "packages/motion/src/video-motion.js"), "utf8");
const specimensSource = await readFile(join(root, "packages/motion/css/specimens.css"), "utf8");
const siteData = `// Gerado por scripts/generate-motion.mjs a partir de packages/motion/src/video-motion.js. Não editar.\n${motionSource.replace(/\r\n/g, "\n")}`;
const siteCss = `${videoTokensCss()}\n/* Espécimes: cópia de packages/motion/css/specimens.css. */\n${specimensSource.replace(/\r\n/g, "\n")}` + `\n/* Cores do kit de vídeo num elemento só: a galeria de cenários as lê sem depender do tema da página. */\n.in-mo-kit-cores {\n${[...brandCss().matchAll(/^ +--in-(?:ref-)?color-[^\n]+/gm)].map(([l]) => l).join("\n")}\n}\n`;

const lf = (text) => text.replace(/\r\n/g, "\n");
// Paleta dos objetos: os papéis saem do catálogo de tokens; só o castor e as pessoas têm cor própria.
const LUZ = 0.45, SOMBRA = 0.42; // quanto cada tom anda até o branco e até a tinta
async function paletaJs() {
  const c = (nome) => read(`color.${nome}`).toLowerCase();
  const mistura = (a, b, k) => { const n = (h) => parseInt(h.slice(1), 16), A = n(a), B = n(b); return `#${[16, 8, 0].map((s) => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k).toString(16).padStart(2, "0")).join("")}`; };
  const tinta = c("text.inverse"), branco = c("neutral.050"), principal = c("identity.primary"), escuro = mistura(principal, tinta, SOMBRA);
  const papel = {
    fundo: c("neutral.100"), contorno: tinta, tinta, papel: c("neutral.100"), branco,
    // O coadjuvante não é cinza: é o violeta da casa, na sombra.
    base: mistura(c("background.raised"), escuro, 0.18), corpo: mistura(c("border.subtle"), escuro, 0.5), metal: mistura(c("text.primary"), c("status.info"), 0.12),
    principal, destaque: c("identity.commit"), apoio: c("status.success"), ouro: c("status.warning"), azul: c("status.info"), perigo: c("status.danger"),
    madeira: mistura(c("orange.700"), c("neutral.400"), 0.45), suave: c("violet.200"),
  };
  const temas = {
    papel,
    noite: { ...papel, fundo: c("background.canvas"), contorno: c("text.primary"), corpo: mistura(papel.corpo, principal, 0.12) },
    violeta: { ...papel, fundo: c("violet.200"), metal: mistura(papel.metal, c("neutral.600"), 0.35) },
  };
  const proprias = JSON.parse(await readFile(join(root, "packages/motion/src/cores-proprias.json"), "utf8"));
  const cores = { temas, tons: { luz: LUZ, sombra: SOMBRA }, castor: proprias.castor, gente: proprias.gente, recorte: proprias.recorte };
  return `// Gerado por scripts/generate-motion.mjs a partir dos tokens e de packages/motion/src/paleta.fonte.js. Não editar.\n${lf(await readFile(join(root, "packages/motion/src/paleta.fonte.js"), "utf8")).replace("__CORES__", JSON.stringify(cores, null, 2).replace(/\n/g, "\n  "))}`;
}

// 6. Catálogo de objetos. Os padrões são lidos do próprio desenho: cada objeto é criado e posado uma vez.
const assetsDir = join(root, "packages/motion/hyperframes/assets");
const kitFiles = [...new Set([...arquivosDeObjeto["3d"], ...arquivosDeObjeto["2d"]])];
const paletaPath = "objetos/paleta.js";
const kitSource = new Map(await Promise.all([...kitFiles, "vendor/three.LICENSE"].map(async (file) => [file, file === paletaPath ? await paletaJs() : lf(await readFile(join(assetsDir, file), "utf8"))])));
function objetosCatalogJson() {
  globalThis.self = globalThis;
  for (const file of kitFiles) vm.runInThisContext(kitSource.get(file), { filename: file });
  const motores = { "3d": globalThis.InteiroObjetos3D, "2d": globalThis.InteiroObjetos2D };
  for (const [d, motor] of Object.entries(motores)) {
    const declarados = new Set(objetos.filter((o) => o.dimensao === d).map((o) => o.id));
    const semDesenho = [...declarados].filter((id) => !motor.registro[id]), semRegistro = motor.ids().filter((id) => !declarados.has(id));
    if (semDesenho.length || semRegistro.length) throw new Error(`Catálogo ${d} incoerente. Sem desenho: ${semDesenho.join(", ") || "nenhum"}. Fora do manifesto: ${semRegistro.join(", ") || "nenhum"}.`);
  }
  const linhas = objetos.map((o) => {
    const x = motores[o.dimensao].criar(o.id);
    for (const t of [0.5, 1.5, 3]) o.dimensao === "3d" ? x.pose(t) : x.svg(t);
    const { texto, valor, imagens } = x.k.padroes, papel = globalThis.InteiroPaleta.temas.papel;
    // Só entram as cores que o desenho pediu à paleta: é a lista do que vale a pena trocar.
    const cores = Object.fromEntries([...(x.k.usadas ?? [])].filter((c) => !["contorno", "tinta", "papel", "branco", "fundo"].includes(c)).sort().map((c) => [c, papel[c]]));
    const linha = { ...o, segundos: x.duracao, ...(texto !== undefined ? { texto: String(texto) } : {}), ...(valor !== undefined ? { valor } : {}), ...(imagens ? { imagens: true } : {}), ...(x.k.temPessoa ? { pessoas: true } : {}), ...(o.dimensao === "3d" && x.giro !== -22 ? { giro: Math.round(x.giro) } : {}), cores, ...(o.dimensao === "3d" ? { detalhe: x.k.modelo || o.tema === "castor" ? "completo" : "simples", ...(Object.keys(x.k.partes ?? {}).length ? { partes: Object.keys(x.k.partes) } : {}) } : {}), tracos: tracosDoObjeto(o) };
    x.destruir();
    return `    ${JSON.stringify(linha)}`;
  });
  return `{\n  "generatedBy": "scripts/generate-motion.mjs",\n  "objetos": [\n${linhas.join(",\n")}\n  ]\n}\n`;
}
const objetosSource = lf(await readFile(join(root, "packages/motion/src/objetos.js"), "utf8"));
// 7. Entrada do pacote para empacotadores: um import por arquivo, com caminho fixo, para cada tema virar um pedaço separado.
const elementoSource = `// Gerado por scripts/generate-motion.mjs. Não editar.
// Forma simples de usar o catálogo num projeto com empacotador: import { montar } from "@inteiro/motion/elemento".
import "../hyperframes/assets/inteiro-elemento.js";

const modulos = {
${kitFiles.map((file) => `  "${file}": () => import("../hyperframes/assets/${file}"),`).join("\n")}
};
const { montar, arquivos, usarCarregador } = globalThis.InteiroObjeto;
usarCarregador(async (arquivo) => {
  const modulo = await modulos[arquivo]();
  // O Three.js é UMD: num módulo ele devolve o que, num <script>, deixaria em window.
  if (arquivo === "vendor/three.min.js") globalThis.THREE ??= modulo.default ?? modulo;
});
export { arquivos, montar };
`;
const elementoKit = lf(await readFile(join(assetsDir, "inteiro-elemento.js"), "utf8"));
const PADROES = objetosCatalogJson(), exemplosSource = `// Gerado por scripts/generate-motion.mjs. Não editar. Padrões reais dos itens que as páginas "Como usar" mostram.
export const padroes = ${JSON.stringify(Object.fromEntries(JSON.parse(PADROES).objetos.filter((o) => o.tema === "castor" || ["3d-tecnologia-pente-de-memoria", "2d-geral-barras-verticais"].includes(o.id)).map(({ id, texto, valor, giro, cores, imagens, pessoas }) => [id, { texto, valor, giro, cores, imagens, pessoas }])), null, 2)};
`;
const itensSource = lf(await readFile(join(root, "packages/motion/src/objetos-itens.js"), "utf8"));

// 8. Cena contínua no site: a prévia roda o roteiro das próprias composições de exemplo, sem GSAP.
const cenaArquivos = ["inteiro-motion.js", "inteiro-pecas.js", "inteiro-cenarios.js", "inteiro-cenarios-planos.js", "inteiro-cenarios-mundos.js", "inteiro-cenarios-historias.js", "inteiro-cenarios-3d.js", "inteiro-fala.js", "inteiro-cena.js", "inteiro-cena-partes.js", "inteiro-mecanismos.js", "inteiro-cena-graficos.js", "inteiro-modelos.js", "inteiro-cena-3d.js"];
const cenaFontes = await Promise.all(cenaArquivos.map(async (file) => [file, lf(await readFile(join(assetsDir, file), "utf8"))]));
const cenaPartes = await Promise.all(cenasContinuas.filter((c) => c.id.startsWith("cena-continua")).map(async (cena) => {
  const html = lf(await readFile(join(root, `packages/motion/hyperframes/compositions/${cena.id}.html`), "utf8"));
  const m = /\n( +const cues = \[[\s\S]*?)\n +const fala = [^\n]*\n[\s\S]*?function \(cena\) \{\n([\s\S]*?)\n {6}\}\);\n/.exec(html);
  if (!m) throw new Error(`${cena.id}.html mudou de forma: não achei a narração e o roteiro para a prévia do site.`);
  return { ...cena, narracao: m[1].replace(/^ {6}/gm, ""), roteiro: m[2].replace(/^ {8}/gm, "") };
}));
const cenaExemploJs = `// Gerado por scripts/generate-motion.mjs a partir de packages/motion/hyperframes/compositions/cena-continua*.html. Não editar.
window.InteiroExemplos = {
${cenaPartes.map((c) => `  "${c.dimensao}": { segundos: ${c.segundos}, arquivos: ${JSON.stringify(arquivosDaCena(c))}, narracao() {\n${c.narracao}\nreturn { cues, palavras };\n}, montar(cena) {\n${c.roteiro}\n} },`).join("\n")}
};
`;
const cenaConteudo = `// Gerado por scripts/generate-motion.mjs a partir de packages/motion/hyperframes/compositions/cena-continua.html. Não editar.\nexport const roteiro = ${JSON.stringify(cenaPartes[0].roteiro)};\n`;
const cenaPagina = lf(await readFile(join(root, "packages/motion/css/cena-previa.html"), "utf8"));

const outputs = [
  ["packages/motion/css/video-tokens.css", videoTokensCss()],
  ["apps/demo/content/motion-data.js", siteData],
  ["apps/demo/motion.css", siteCss],
  ["packages/motion/objetos.catalog.json", PADROES],
  ["apps/demo/content/objetos-padroes.js", exemplosSource],
  ["apps/demo/content/objetos-data.js", `// Gerado por scripts/generate-motion.mjs a partir de packages/motion/src/objetos.js. Não editar.\n${objetosSource}`],
  ["apps/demo/content/objetos-itens.js", `// Gerado por scripts/generate-motion.mjs a partir de packages/motion/src/objetos-itens.js. Não editar.\n${itensSource}`],
  ...[...kitSource].map(([file, source]) => [`apps/demo/kit/${file}`, source]),
  ["apps/demo/kit/inteiro-elemento.js", elementoKit],
  ...cenaFontes.map(([file, source]) => [`apps/demo/kit/${file}`, source]),
  ["apps/demo/kit/inteiro-motion.tokens.js", runtimeJs()],
  ["apps/demo/kit/cena-exemplo.js", cenaExemploJs],
  ["apps/demo/kit/cena.html", cenaPagina],
  ["apps/demo/content/cena-exemplo.js", cenaConteudo],
  ["apps/demo/content/cena-catalogo.js", `// Gerado por scripts/generate-motion.mjs a partir de packages/motion/src/mecanismos.js. Não editar.\n${lf(await readFile(join(root, "packages/motion/src/mecanismos.js"), "utf8"))}`],
  ["apps/demo/content/cenarios-data.js", `// Gerado por scripts/generate-motion.mjs a partir de packages/motion/src/cenarios.js. Não editar.\n${lf(await readFile(join(root, "packages/motion/src/cenarios.js"), "utf8"))}`],
  ["packages/motion/src/elemento.js", elementoSource],
  [`packages/motion/hyperframes/assets/${paletaPath}`, kitSource.get(paletaPath)],
  ["apps/demo/kit/inteiro-brand.css", brandCss().replaceAll('url("fonts/', 'url("/packages/composition/fonts/')], // o site já serve a fonte daqui,
  ["packages/motion/hyperframes/assets/inteiro-motion.tokens.js", runtimeJs()],
  ["packages/motion/hyperframes/assets/inteiro-brand.css", brandCss()],
  ["packages/motion/kit.catalog.json", await kitCatalogJson()],
  ...pecas.map((peca) => [`packages/motion/hyperframes/compositions/${peca.id}.html`, composicaoHtml(peca)]),
];

const stale = [];
for (const [path, content] of outputs) {
  const target = join(root, path);
  if (check) {
    const current = await readFile(target, "utf8").catch(() => "");
    if (current.replace(/\r\n/g, "\n") !== content) stale.push(path);
    continue;
  }
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content);
}
if (check) {
  if (stale.length) {
    console.error(`INTEIRO Motion desatualizado: ${stale.join(", ")}. Rode node scripts/generate-motion.mjs.`);
    process.exit(1);
  }
  console.log("INTEIRO Motion em dia com os tokens.");
  process.exit(0);
}

const fontsDir = join(root, "packages/motion/hyperframes/assets/fonts");
await mkdir(fontsDir, { recursive: true });
for (const font of FONTS) await copyFile(join(root, "packages/composition/fonts", font), join(fontsDir, font));
await copyFile(join(root, "packages/composition/fonts/LICENSE"), join(fontsDir, "LICENSE"));

console.log(`INTEIRO Motion: ${outputs.length} arquivos gerados e ${FONTS.length} fontes copiadas.`);

if (exportTo) {
  const destination = resolve(exportTo);
  const exists = await stat(destination).then(() => true, () => false);
  await cp(join(root, "packages/motion/hyperframes"), destination, {
    recursive: true,
    filter: (source) => !/[\\/]\.hyperframes([\\/]|$)/.test(source),
  });
  console.log(`Kit ${exists ? "atualizado" : "copiado"} em ${destination}`);
}
