import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { captionBox, typeContrast, typeFloor, typeLevels } from "../packages/motion/src/video-motion.js";

const root = new URL("../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");
const cores = (JSON.parse(read("packages/tokens/dist/json/tokens.json")) as { dark: Record<string, string> }).dark;
/* eslint-disable @typescript-eslint/no-explicit-any */
const w: Record<string, any> = { console, document: { documentElement: {} } };
w.window = w;
w.getComputedStyle = () => ({ getPropertyValue: (n: string) => cores[n.replace("--in-", "").replace(/^color-(\w+)-/, "color.$1.")] ?? "#808080" });
for (const f of ["inteiro-motion.tokens.js", "inteiro-motion.js", "inteiro-pecas.js", "inteiro-cenarios.js", "inteiro-fala.js", "inteiro-cena.js", "inteiro-cena-partes.js", "inteiro-mecanismos.js"]) runInNewContext(read(`packages/motion/hyperframes/assets/${f}`), w);
const P = w.InteiroPecas, tipo = (f: string) => w.InteiroMotion.tokens.type[f];
const nova = (o = {}) => w.InteiroCena.roteiro({ largura: 1080, altura: 1920, segundos: 10, ...o });

describe("estilo de vídeo: texto", () => {
  it("há cinco níveis no vertical e quatro no horizontal, e nenhum passa do piso para baixo", () => {
    expect(Object.keys(typeLevels.portrait)).toEqual(expect.arrayContaining(["impacto", "titulo", "legenda", "rotulo", "nota"]));
    expect(Object.keys(typeLevels.landscape)).not.toContain("legenda");
    for (const f of ["portrait", "landscape"] as const) for (const [id, n] of Object.entries(typeLevels[f])) { expect(n!.min, `${f} ${id}`).toBeGreaterThanOrEqual(typeFloor[f]); expect(n!.max).toBeGreaterThanOrEqual(n!.min); }
  });
  it("título e nota se distinguem de longe", () => {
    for (const f of ["portrait", "landscape"] as const) expect(typeLevels[f].titulo!.min / typeLevels[f].nota!.min, f).toBeGreaterThanOrEqual(typeContrast);
  });
  it("o texto se ajusta dentro da faixa do nível, e o que não cabe é erro que diz o que fazer", () => {
    for (const f of ["portrait", "landscape"] as const) for (const [id, n] of Object.entries(typeLevels[f])) { const a = P.ajustar("calor", id, tipo(f), 900, 1, "teste"); expect(a.f).toBeGreaterThanOrEqual(n!.min); expect(a.f).toBeLessThanOrEqual(n!.max); }
    expect(() => P.ajustar("extraordinariamente", "impacto", tipo("portrait"), 300, 1, "teste")).toThrow(/teste/);
    expect(() => P.ajustar("uma frase comprida demais para um rótulo", "rotulo", tipo("portrait"), 900, 1, "teste")).toThrow(/palavras/);
  });
  it("a faixa da legenda fica entre 66% e 78% da altura", () => { expect(captionBox.portrait).toMatchObject({ top: 0.66, bottom: 0.78 }); });
});

describe("estilo de vídeo: cor", () => {
  const nomes = ["escolha", "real", "ok", "alerta", "perigo", "info"];
  it("o texto se lê no cenário escuro e no claro, e em cima de qualquer cor", () => {
    for (const claro of [false, true]) { const C = P.cores(claro); for (const n of ["texto", "texto2", ...nomes]) expect(P.contraste(C[n], C.fundo), `${n} claro=${claro}`).toBeGreaterThanOrEqual(4.5); }
    for (const n of [...nomes, "superficie"]) expect(P.contraste(P.cores(false)[n], P.sobre(P.cores(false)[n])), n).toBeGreaterThanOrEqual(4.5);
  });
  it("as composições e as peças não escrevem cor à mão", () => {
    for (const f of ["inteiro-cena.js", "inteiro-cena-partes.js", "inteiro-cenarios.js", "inteiro-diagramas.js", "inteiro-conteudo.js", "inteiro-texto.js", "inteiro-personagens.js"]) expect(read(`packages/motion/hyperframes/assets/${f}`), f).not.toMatch(/["'`]#[0-9a-f]{3,8}["'`]/i);
  });
});

describe("estilo de vídeo: gestos", () => {
  it("impacto chega de longe e para no tamanho certo, sem passar do ponto", () => {
    const c = nova(); c.contador("n", { x: 540, y: 800, valor: 3 }); c.impacto("n", 1);
    const e = Array.from({ length: 12 }, (_, i) => c.estado("n", 1 + i * 0.05).escala);
    expect(e[0]).toBeGreaterThan(2); expect(Math.min(...e)).toBeGreaterThanOrEqual(0.999); expect(c.estado("n", 2).escala).toBeCloseTo(1);
  });
  it("transformar faz o novo nascer no lugar do antigo", () => {
    const c = nova(); c.caixa("a", { x: 300, y: 500, titulo: "A", visivel: true }); c.caixa("b", { x: 800, y: 1100, titulo: "B" }); c.transformar("a", "b", 2);
    expect(c.estado("b", 2.01).x).toBeLessThan(330); expect(c.estado("b", 4)).toMatchObject({ x: 800, y: 1100, opacidade: 1 }); expect(c.estado("a", 4).opacidade).toBe(0);
  });
  it("empurrar tira o antigo do quadro e põe o novo no lugar dele", () => {
    const c = nova(); c.caixa("a", { x: 540, y: 800, titulo: "A", visivel: true }); c.caixa("b", { x: 540, y: 800, titulo: "B" }); c.empurrar("b", "a", 2);
    expect(c.estado("b", 4)).toMatchObject({ x: 540, opacidade: 1 }); expect(Math.abs(c.estado("a", 2.49).x - 540)).toBeGreaterThan(400);
  });
  it("a câmera comum vai até 4 vezes; mais perto que isso só mergulhando", () => {
    const c = nova(); c.caixa("a", { x: 540, y: 800, titulo: "A", visivel: true });
    expect(() => c.camera("a", 1, { zoom: 6 })).toThrow(); expect(() => c.mergulhar("a", 1, { zoom: 9 })).not.toThrow(); expect(() => c.mergulhar("a", 3, { zoom: 20 })).toThrow();
  });
  it("sem gesto nenhum, a câmera ainda respira: dois quadros nunca são iguais", () => {
    const c = nova({ segundos: 6 }); c.caixa("a", { x: 540, y: 800, titulo: "A", visivel: true });
    expect(new Set(Array.from({ length: 60 }, (_, i) => JSON.stringify(c.olhar(i / 10)))).size).toBe(60);
  });
});

describe("estilo de vídeo: o que a peça recusa", () => {
  it("no vertical, terminal e ficha com mais de 3 linhas pedem para dividir", () => {
    expect(() => { const c = nova(); c.terminal("t", { x: 540, y: 800, linhas: ["$ a", "+ b", "+ c", "! d"] }); c.medida(c.achar("t")); }).toThrow(/[Dd]ivida/);
    expect(() => nova().registro("r", { x: 540, y: 800, campos: { a: 1, b: 2, c: 3, d: 4 } })).toThrow(/[Dd]ivida/);
  });
  it("o medidor não inventa número", () => { const c = nova(); c.caixa("a", { x: 540, y: 800, titulo: "A" }); expect(() => c.medir("a", { unidade: "°C" }, 1)).toThrow(/valor/); });
});
