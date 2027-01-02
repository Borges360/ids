#!/usr/bin/env node
// Fotos da documentação de Motion: níveis de texto, cenários, sequência de cinco quadros de cada gesto,
// objetos principais (frente, lado e perto) e personagens. Saem do próprio kit, em apps/demo/assets/motion/.
//
//   npm run motion:fotos            todas
//   npm run motion:fotos -- gestos  só as que têm "gestos" no nome
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { arquivos, arquivosDaCena } from "../packages/motion/src/pecas.js";

const root = fileURLToPath(new URL("../", import.meta.url)), assets = join(root, "packages/motion/hyperframes/assets"), saida = join(root, "apps/demo/assets/motion"), filtro = process.argv[2] ?? "";
const PLACA = "3d-tecnologia-placa-de-video";
/** Os quinze modelos principais, cada um no item que o mostra melhor. */
export const modelos = ["tecnologia-placa-de-video", "tecnologia-processador", "tecnologia-cooler", "tecnologia-rack-de-servidor", "tecnologia-mini-pc", "tecnologia-banco-de-dados", "geral-notebook", "geral-celular", "geral-janela-de-app", "geral-cadeado", "seguranca-chave-publica", "seguranca-cofre-de-banco", "seguranca-envelope-lacrado", "escrita-livro-fechado", "escrita-lupa"].map((id) => `3d-${id}`);

const cena = (montar, t, { W = 1080, H = 1920, segundos = 8, legenda = "" } = {}) => ({ W, H, legenda, codigo: `const c = InteiroCena.criar(no, { segundos: ${segundos}, largura: W, altura: H, dimensao: "2d" }); ${montar}; c.pintar(${t});` });
/** Cinco quadros do mesmo gesto, do começo ao fim. */
const tira = (montar, t0, dur) => [0.02, 0.25, 0.5, 0.75, 1].map((u) => cena(montar, (t0 + dur * u).toFixed(3), { W: 1080, H: 1080, legenda: `${(dur * u).toFixed(2).replace(".", ",")} s` }));
const placa = (w = 860) => `c.objeto("o", { x: 540, y: 520, w: ${w}, h: ${Math.round(w * 0.72)}, objeto: "${PLACA}", visivel: true })`;
const PESSOAS = ["bia", "amina", "caio", "cida", "davi", "igor", "jonas", "lia", "malu", "nara", "otto", "rafa", "raul", "sofia", "teca", "yuki", "luiz", "iara", "zeca", "nico"];
const EXPRESSOES = [["neutro", "neutro"], ["alegria", "alegria"], ["orgulho", "orgulho"], ["alivio", "alívio"], ["duvida", "dúvida"], ["surpresa", "surpresa"], ["medo", "medo"], ["raiva", "raiva"], ["tristeza", "tristeza"]];
const GESTOS = [["acenar", "acenar", "alegria"], ["apontar", "apontar", "orgulho"], ["mostrar", "mostrar", "orgulho"], ["segurar", "segurar", "alegria"], ["pensar", "pensar", "duvida"], ["recusar", "recusar", "raiva"], ["cobrir", "cobrir", "medo"], ["comemorar", "comemorar", "alegria"]];
const ROUPAS = [["proprio", "a dela"], ["camiseta", "camiseta"], ["listrada", "listrada"], ["camisa", "camisa"], ["cardigan", "cardigã"], ["sueter", "suéter"], ["moletom", "moletom"], ["blazer", "blazer"], ["jaqueta", "jaqueta"], ["jaleco", "jaleco"], ["suspensorio", "suspensório"], ["jardineira", "jardineira"]];
const pessoa = (q, estado = {}, legenda = q[0].toUpperCase() + q.slice(1), H = estado.corpo === "inteiro" ? 1500 : 760) => { return { W: 600, H, legenda, codigo: `InteiroCenarios.criar(no, { nome: "estudio", largura: W, altura: H }); const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 600 ${H}"); s.style.cssText = "position:absolute;inset:0"; no.append(s); s.innerHTML = InteiroElenco.desenhar("${q}", ${JSON.stringify({ vida: 1, ...estado })});` }; };
/** A mesma pessoa com volume. recorte: o pedaço do quadro que aparece; o padrão é o rosto. */
const pessoa3d = (quem, op = {}, { legenda = quem[0].toUpperCase() + quem.slice(1), H = 600, t = 0.25, recorte = [0.33, 0.08, 0.34, 0.34], inclinacao = 7 } = {}) => ({ W: 600, H, legenda, codigo: `InteiroCenarios.criar(no, { nome: "estudio", largura: W, altura: H }); const s = document.createElement("canvas"); s.width = W; s.height = H; s.style.cssText = "position:absolute;inset:0"; no.append(s); const o = InteiroObjetos3D.criar("3d-geral-pessoa-generica", ${JSON.stringify({ quem, tema: "noite", fundo: false, giro: -18, ...op })}); InteiroObjetos3D.pintar(s, o, ${t}, { inclinacao: ${inclinacao}${recorte ? `, recorte: ${JSON.stringify(recorte)}, proporcao: 1` : ""} }); o.destruir();` });
const folhas = {
  "niveis-em-pe": { cols: 1, w: 540, itens: [niveis(1080, 1920)] },
  "niveis-deitado": { cols: 1, w: 960, itens: [niveis(1920, 1080)] },
  cenarios: { cols: 6, w: 240, itens: ["estudio", "bancada", "sala-de-maquinas", "grade-tecnica", "papel", "palco"].map((n) => cena(`c.cenario("${n}"); c.objeto("o", { x: 540, y: 820, w: 900, h: 650, objeto: "${PLACA}", visivel: true })`, 2, { legenda: n })) },
  "gesto-impacto": { itens: tira(`c.contador("n", { x: 540, y: 520, valor: 83, sufixo: "°C", f: 260 }); c.impacto("n", 1)`, 1, 0.3) },
  "gesto-transformar": { itens: tira(`c.caixa("a", { x: 300, y: 380, titulo: "Senha", visivel: true }); c.caixa("b", { x: 720, y: 640, w: 520, h: 420, titulo: "Chave", cor: "ok", objeto: "3d-geral-chave" }); c.transformar("a", "b", 1)`, 1, 0.8) },
  "gesto-montar": { itens: tira(`${placa()}; c.montar("o", 1)`, 1, 1.2) },
  "gesto-desmontar": { itens: tira(`${placa(720)}; c.desmontar("o", 1, { fica: true })`, 1, 1.2) },
  "gesto-empurrar": { itens: tira(`c.caixa("a", { x: 540, y: 520, w: 620, h: 480, titulo: "Antes", visivel: true }); c.caixa("b", { x: 540, y: 520, w: 620, h: 480, titulo: "Depois", cor: "ok" }); c.empurrar("b", "a", 1)`, 1, 0.5) },
  "gesto-mergulhar": { itens: tira(`${placa()}; c.esconder(["o.carcaca", "o.ventoinhas", "o.aletas", "o.dissipador"], 0, { dur: 0.1 }); c.mergulhar("o.chip", 1)`, 1, 1.5) },
  "peca-rotular": { itens: tira(`${placa(760)}; c.rotular("o.ventoinhas", { texto: "Ventoinha", apoio: "empurra o ar" }, 1)`, 1, 0.8) },
  "peca-medir": { itens: tira(`${placa(760)}; c.medir("o.ventoinhas", { valor: 83, unidade: "°C", de: 35, max: 110, apoio: "no chip" }, 1)`, 1.1, 1.3) },
  "peca-fluir": { itens: tira(`${placa(700)}; c.fluir("ar", { por: [[140, 980], "o.ventoinhas", "o.aletas", [940, 90]], tipo: "ar" }, 1)`, 1.1, 1.6) },
  "peca-multidao": { itens: tira(`c.multidao("g", { x: 540, y: 520, w: 900, h: 760, objeto: "geral-pessoa-generica", quantidade: 200, destaque: 1 }, 1)`, 1, 1.2) },
  ...Object.fromEntries(modelos.map((id) => [`modelo-${id.slice(3)}`, { cols: 3, w: 320, itens: [["frente", -24, 10, 1], ["lado", -68, 14, 1], ["perto", -20, 14, 2]].map(([legenda, giro, inclinacao, aproximar]) => cena(`c.objeto("o", { x: 540, y: 400, w: 1000, h: 740, objeto: "${id}", giro: ${giro}, inclinacao: ${inclinacao}, aproximar: ${aproximar}, t0: 2.4, parado: true, visivel: true })`, 2, { H: 800, legenda })) }])),
  elenco: { cols: 5, w: 240, itens: PESSOAS.map((q) => pessoa(q, q === "raul" ? {} : { expressao: "orgulho" })) },
  "personagem-expressoes": { cols: 3, w: 400, itens: EXPRESSOES.map(([x, legenda], i) => pessoa(["iara", "luiz", "rafa", "cida", "igor", "nico", "lia", "nara", "zeca"][i], { expressao: x }, legenda, 560)) },
  "personagem-gestos": { cols: 4, w: 300, itens: GESTOS.map(([gesto, legenda, expressao]) => pessoa("malu", { gesto, expressao, lado: 1, segura: gesto === "segurar" ? "lampada" : undefined }, legenda)) },
  "personagem-objetos": { cols: 4, w: 300, itens: [["celular", "celular"], ["livro", "livro"], ["lampada", "lâmpada"], ["cafe", "café"], ["chave", "chave"], ["moeda", "moeda"], ["lupa", "lupa"], ["caixa", "caixa"]].map(([segura, legenda], i) => pessoa(["yuki", "jonas", "bia", "cida", "davi", "otto", "sofia", "igor"][i], { gesto: "segurar", segura, lado: 1, olhar: [0.5, 0.5], expressao: "orgulho" }, legenda)) },
  "personagem-roupas": { cols: 6, w: 200, itens: ROUPAS.map(([traje, legenda]) => pessoa("lia", { traje, expressao: "orgulho", roupa: ["proprio", "moletom"].includes(traje) ? undefined : "principal" }, legenda)) },
  "personagem-corpo": { cols: 8, w: 150, itens: ["luiz", "amina", "igor", "nara", "jonas", "iara", "teca", "rafa"].map((q, i) => pessoa(q, { corpo: "inteiro", expressao: "orgulho", anda: i % 2 ? 1.1 : undefined })) },
  "personagem-3d": { cols: 5, w: 240, itens: PESSOAS.map((q) => pessoa3d(q, { expressao: q === "raul" ? "neutro" : "orgulho" })) },
  "personagem-3d-giro": { cols: 5, w: 240, itens: [["de frente", 0], ["virado", -45], ["de perfil", -90], ["por trás", -135], ["de costas", 180]].map(([legenda, giro]) => pessoa3d("luiz", { giro, expressao: "neutro" }, { legenda, H: 750, recorte: [0.3, 0.08, 0.4, 0.5] })) },
  "personagem-3d-corpo": { cols: 5, w: 240, itens: ["bia", "luiz", "amina", "teca", "zeca"].map((q, i) => pessoa3d(q, { expressao: "orgulho", ...(i === 1 ? { traje: "blazer" } : {}) }, { H: 900, recorte: null, inclinacao: 9 })) },
};
function niveis(W, H) {
  const T = H > W ? [["impacto", "83 °C", 0.2], ["titulo", "Calor demais", 0.36], ["rotulo", "Ventoinha", 0.47], ["nota", "medido em laboratório", 0.55], ["legenda", "o chip esquenta", 0.72]] : [["impacto", "83 °C", 0.3], ["titulo", "Calor demais", 0.55], ["rotulo", "Ventoinha", 0.72], ["nota", "medido em laboratório", 0.85]];
  return { W, H, legenda: `${W} × ${H}`, codigo: `const P = InteiroPecas; InteiroCenarios.criar(no, { nome: "estudio", largura: W, altura: H }); ${JSON.stringify(T)}.forEach(([n, s, y]) => { const a = P.ajustar(s, n, InteiroMotion.tokens.type[H > W ? "portrait" : "landscape"], W * 0.78, 2, "níveis"), d = document.createElement("div"); d.style.cssText = \`position:absolute;left:0;right:0;top:\${y * H}px;transform:translateY(-50%);text-align:center;color:var(--in-color-text-primary);font:\${a.peso} \${a.f}px/\${a.entrelinha} var(--in-font-family-sans);letter-spacing:\${a.letra}em\`; d.textContent = a.linhas.join(" "); const e = document.createElement("div"); e.style.cssText = "font:600 26px var(--in-font-family-sans);letter-spacing:0;color:var(--in-color-identity-primary)"; e.textContent = n + " · " + a.f + " px"; d.append(e); no.append(d); });` };
}

const TIPO = { ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const srv = createServer(async (req, res) => {
  const c = req.url.split("?")[0];
  try { const d = c === "/" ? '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/inteiro-brand.css"><body style="margin:0;background:#16141a">' : await readFile(join(assets, c)); res.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html" }); res.end(d); } catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
await mkdir(saida, { recursive: true });
const navegador = await chromium.launch(), page = await navegador.newPage();
let falhou = false;
try {
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  for (const f of new Set(["inteiro-motion.tokens.js", ...arquivos, ...arquivosDaCena({ dimensao: "2d", objetos: [...modelos, "3d-geral-chave", "3d-geral-pessoa-generica"] })])) await page.addScriptTag({ url: `/${f}` });
  await page.evaluate(async () => { await document.fonts.load("900 40px Recursive"); await document.fonts.ready; });
  for (const [nome, { cols = 5, w = 288, itens }] of Object.entries(folhas)) {
    if (!nome.includes(filtro)) continue;
    const r = await page.evaluate(async ({ cols, w, itens }) => {
      document.body.replaceChildren(); let x = 0, y = 0, alto = 0; const erros = [];
      for (const [i, it] of itens.entries()) {
        const k = w / it.W; if (i && i % cols === 0) { y += alto + 34; x = 0; alto = 0; }
        const f = document.createElement("div"), no = document.createElement("div"), l = document.createElement("div");
        f.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${it.H * k}px;overflow:hidden`; no.style.cssText = `position:relative;width:${it.W}px;height:${it.H}px;transform:scale(${k});transform-origin:0 0`; no.setAttribute("data-in-quadro-inteiro", "");
        l.style.cssText = `position:absolute;left:${x}px;top:${y + it.H * k + 6}px;width:${w}px;text-align:center;color:var(--in-color-text-secondary);font:500 15px var(--in-font-family-sans)`; l.textContent = it.legenda; f.append(no); document.body.append(f, l);
        try { await new Function("no", "W", "H", `return (async () => { ${it.codigo} })()`)(no, it.W, it.H); } catch (e) { erros.push(e.message); }
        x += w + 4; alto = Math.max(alto, it.H * k);
      }
      return { erros, w: cols * (w + 4) - 4, h: Math.ceil(y + alto + 34) };
    }, { cols, w, itens });
    if (r.erros.length) { falhou = true; console.error(`${nome}: ${r.erros[0]}`); continue; }
    await page.setViewportSize({ width: r.w, height: r.h }); await page.screenshot({ path: join(saida, `${nome}.jpg`), type: "jpeg", quality: 80 }); console.log(`${nome}.jpg`);
  }
} finally { await navegador.close(); srv.close(); }
if (falhou) process.exitCode = 1;
