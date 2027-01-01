import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { MOTION_SCENE } from "../packages/agent-core/src/motion.ts";
import { arquivos, arquivosDaCena, cenasContinuas, indiceHtml, pecas } from "../packages/motion/src/pecas.js";

const root = new URL("../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");
const cores = (JSON.parse(read("packages/tokens/dist/json/tokens.json")) as { dark: Record<string, string> }).dark;

/** Carrega o núcleo sem navegador: só a leitura de cor por token é simulada. */
function carregar() {
  const w: Record<string, any> = { console };
  w.window = w;
  w.document = { documentElement: {} };
  w.getComputedStyle = () => ({ getPropertyValue: (n: string) => cores[n.replace("--in-", "").replace(/^color-(\w+)-/, "color.$1.")] ?? "#808080" });
  for (const f of ["inteiro-motion.tokens.js", "inteiro-motion.js", "inteiro-pecas.js", "inteiro-cenarios.js", "inteiro-fala.js", "inteiro-cena.js", "inteiro-cena-partes.js", "inteiro-mecanismos.js", "inteiro-cena-graficos.js", "inteiro-modelos.js"]) runInNewContext(read(`packages/motion/hyperframes/assets/${f}`), w);
  return w as { InteiroCena: any; InteiroFala: any };
}
const { InteiroCena, InteiroFala } = carregar();
const cues = [{ id: "f1", texto: "O app pede o dado.", inicio: 1, fim: 3 }, { id: "f2", texto: "E os contêineres respondem.", inicio: 4, fim: 6 }];
const palavras = [["O", 1, 1.1], ["app", 1.2, 1.5], ["pede", 1.6, 2], ["o", 2.1, 2.2], ["dado", 2.3, 2.9], ["e", 4, 4.1], ["os", 4.2, 4.3], ["containers", 4.4, 5], ["respondem", 5.1, 5.9]];
const fala = InteiroFala.criar({ cues, palavras });
const nova = (o = {}) => InteiroCena.roteiro({ largura: 1920, altura: 1080, segundos: 12, fala, ...o });
const duas = (o = {}) => { const c = nova(o); c.caixa("a", { x: 400, y: 500, titulo: "A" }); c.caixa("b", { x: 1500, y: 500, titulo: "B" }); return c; };

describe("fala", () => {
  it("acha o instante da palavra, inclusive quando a transcrição escreve diferente", () => {
    expect(fala.quando("f1:pede")).toBe(1.6);
    expect(fala.quando("f1:pede+0,3")).toBeCloseTo(1.9);
    expect(fala.quando("f2")).toBe(4);
    expect(fala.quando("f2:contêineres")).toBe(4.4);
  });
  it("palavra que não foi dita é erro, com o que foi ouvido", () => {
    expect(() => fala.quando("f1:servidor")).toThrow(/servidor/);
    expect(() => nova().quando("f9:x")).toThrow();
  });
});

describe("legenda", () => {
  it("dois blocos nunca aparecem juntos, nem quando a transcrição emenda as frases", () => {
    const f = InteiroFala.criar({ cues: [{ id: "a", texto: "Um dois", inicio: 0, fim: 1 }, { id: "b", texto: "Três quatro", inicio: 1, fim: 2 }], palavras: [["Um", 0, 0.4], ["dois", 0.4, 1.2], ["Três", 1.05, 1.5], ["quatro", 1.4, 2]] });
    const b = f.blocos({ cabe: (s: string) => s.length <= 42 });
    expect(b).toHaveLength(2); expect(b[0].fim).toBeLessThanOrEqual(b[1].ini);
  });
});

describe("cena contínua: estado", () => {
  it("cada movimento parte de onde o elemento está, sem salto quando um interrompe o outro", () => {
    const c = duas();
    c.mover("a", { x: 1000 }, 1, { dur: 2 }); c.mover("a", { y: 200 }, 1.5); c.mover("a", { x: 600 }, 2, { dur: 1 });
    const antes = c.estado("a", 1.999).x, depois = c.estado("a", 2.001).x;
    expect(antes).toBeGreaterThan(400); expect(Math.abs(antes - depois)).toBeLessThan(3);
    expect(c.estado("a", 5)).toMatchObject({ x: 600, y: 200 });
  });
  it("não depende da ordem das linhas nem da ordem dos quadros", () => {
    const monta = (inverte: boolean) => { const c = duas(), g = [() => c.mostrar("a", 1), () => c.mover("a", { dx: 100 }, 2), () => c.mover("a", { dx: 50, cor: "ok" }, 4), () => c.esconder("a", 6), () => c.mostrar("a", 8)]; (inverte ? g.reverse() : g).forEach((f) => f()); return c; };
    const ida = monta(false), volta = monta(true), ts = Array.from({ length: 60 }, (_, i) => i / 5), foto = (c: any, t: number) => JSON.stringify(c.estado("a", t));
    const frio = ts.map((t) => foto(ida, t));
    expect([...ts].reverse().map((t) => foto(ida, t)).reverse()).toEqual(frio);
    expect(ts.map((t) => foto(volta, t))).toEqual(frio);
    expect(ida.estado("a", 11)).toMatchObject({ x: 550, opacidade: 1 });
  });
  it("mostrar e esconder guardam a posição; o texto troca no lugar", () => {
    const c = duas(); c.mostrar("a", 1); c.mover("a", { x: 700 }, 2); c.esconder("a", 3); c.mostrar("a", 5); c.escrever("a", "Novo", 6);
    expect(c.estado("a", 0.5).opacidade).toBe(0); expect(c.estado("a", 4).opacidade).toBe(0); expect(c.estado("a", 7)).toMatchObject({ opacidade: 1, x: 700 });
    expect(c.estado("a", 5.9).campos.titulo).toEqual({ i: 0, a: 1 }); expect(c.estado("a", 6.1).campos.titulo.i).toBe(0); expect(c.estado("a", 7).campos.titulo).toEqual({ i: 1, a: 1 });
  });
  it("a seta acompanha quem ela liga, e a recusa para antes do destino", () => {
    const c = duas(); c.seta("s", { de: "a", ate: "b" }); c.seta("n", { de: "a", ate: "b", tipo: "recusa" }); c.mover("b", { y: 900 }, 2);
    const fim = (id: string, t: number) => { const p = c.estado(id, t).percurso; return p.em(p.total).p; };
    expect(fim("s", 1)[1]).toBe(500); expect(fim("s", 4)[1]).toBeGreaterThan(700); expect(fim("n", 1)[0]).toBeLessThan(fim("s", 1)[0] - 100);
  });
  it("o viajante anda pela seta e some só quando pedido", () => {
    const c = duas(); c.seta("s", { de: "a", ate: "b" }); c.ponto("p", {}); c.ponto("q", {}); expect(c.viajar("p", "s", 1, { dur: 2, some: true })).toBeCloseTo(3.2); c.viajar("q", "s", 1, { dur: 2 });
    const [x1, x2, x3] = [1.2, 2, 2.9].map((t) => c.estado("p", t).x); expect(x1).toBeLessThan(x2); expect(x2).toBeLessThan(x3);
    expect(c.estado("p", 4).opacidade).toBe(0); expect(c.estado("q", 4).opacidade).toBe(1);
  });
  it("número conta do valor atual; terminal mostra linhas inteiras", () => {
    const c = nova(); c.contador("n", { x: 1, y: 1, valor: 10 }); c.contar("n", 20, 1); c.contar("n", 5, 4); c.terminal("t", { x: 500, y: 500, linhas: "$ oi\n+ ok" }); c.linha("t", "todas", 2, { intervalo: 1 });
    expect([0, 3, 7].map((t) => c.estado("n", t).valor)).toEqual([10, 20, 5]); expect(c.estado("t", 2.6).linhas).toEqual([1, 0]); expect(c.estado("t", 5).linhas).toEqual([1, 1]);
  });
  it("a câmera enquadra um elemento, percorre uma lista e volta", () => {
    const c = duas(); c.camera("b", 1, { zoom: 2 }); c.camera({ por: ["b", "a"] }, 4, { dur: 2 }); c.camera("tudo", 8);
    expect(c.estadoDaCamera(0)).toMatchObject({ x: 960, y: 540, zoom: 1 }); expect(c.estadoDaCamera(3)).toMatchObject({ x: 1500, y: 500, zoom: 2 });
    expect(c.estadoDaCamera(7).x).toBeCloseTo(400); expect(c.estadoDaCamera(11)).toMatchObject({ x: 960, y: 540, zoom: 1 });
  });
  it("no vertical, o alvo da câmera fica acima da legenda", () => {
    const c = nova({ largura: 1080, altura: 1920 }); c.caixa("a", { x: 500, y: 1500, titulo: "A" }); c.camera("a", 1); c.legenda(); const k = c.estadoDaCamera(5), y = 960 + (1500 - k.y) * k.zoom;
    expect(y).toBeCloseTo(1920 * 0.4, 0);
  });
  it("legenda respeita o limite por linha e segue a fala", () => {
    const c = nova(); expect(c.legenda()).toBeGreaterThan(0); const { blocos } = c.legendas;
    for (const b of blocos) { expect(b.linhas.length).toBeLessThanOrEqual(2); for (const l of b.linhas) expect(l.map((p: any) => p.texto).join(" ").length).toBeLessThanOrEqual(42); }
    expect(blocos[0].linhas[0][1].ini).toBe(1.2);
  });
  it("erros dizem o que corrigir", () => {
    const c = duas(), pega = (f: () => unknown) => { try { f(); } catch (e) { return (e as Error).message; } return "sem erro"; };
    expect(pega(() => c.mostrar("zz", 1))).toMatch(/"zz" não existe.*a, b/); expect(pega(() => c.caixa("a", { x: 1, y: 1 }))).toMatch(/já existe/); expect(pega(() => c.mostrar("a", 50))).toMatch(/12 s/);
    expect(pega(() => c.mover("a", { cor: "rosa" }, 1))).toMatch(/cor "rosa"/); expect(pega(() => c.camera({ giro: 20 }, 1))).toMatch(/3D/); expect(pega(() => duas({ dimensao: "3d" }).camera({ giro: 90 }, 1))).toMatch(/-40 a 40/);
    expect(pega(() => c.barra("z", { x: 1, y: 1, valor: 120 }))).toMatch(/0 a 100/); expect(pega(() => c.seta("k", { de: "a", ate: "b", tipo: "x" }))).toMatch(/poder, pedido, recusa/);
  });
});

describe("cena contínua: distribuição", () => {
  it("o MCP descreve os gestos e as peças que existem", () => {
    const c = nova(), publicos = Object.keys(c).filter((n) => typeof c[n] === "function"), internos = ["quando", "estado", "limites", "medida", "formato", "achar", "estadoDaCamera", "zoomMaximo", "olhar", "luzEm", ...Object.keys(InteiroCena.mecanismos).filter((n) => n !== "grafico")];
    expect(MOTION_SCENE.functions.map(({ name }) => name).sort()).toEqual(publicos.filter((n) => !internos.includes(n)).sort());
  });
  it("cada exemplo declara os arquivos na ordem e o index só os carrega quando há cena", () => {
    for (const cena of cenasContinuas) {
      const fs = arquivosDaCena(cena), html = indiceHtml([{ peca: cena }]); let anterior = -1;
      for (const f of [...arquivos, ...fs]) { read(`packages/motion/hyperframes/assets/${f}`); const i = html.indexOf(`assets/${f}"`); expect(i, f).toBeGreaterThan(anterior); anterior = i; }
      expect(read(`packages/motion/hyperframes/compositions/${cena.id}.html`)).toContain(`dimensao: "${cena.dimensao}"`);
    }
    expect(indiceHtml([{ peca: pecas[0]! }])).not.toContain("inteiro-cena.js");
  });
});
