import { describe, expect, it } from "vitest";
import "../packages/motion/hyperframes/assets/objetos/paleta.js";
import "../packages/motion/hyperframes/assets/objetos/elenco.js";
import { pecas } from "../packages/motion/src/pecas.js";
import { sceneScripts } from "../packages/agent-core/src/scene.ts";

type Elenco = {
  nomes: string[]; expressoes: string[]; gestos: string[]; trajes: string[]; objetos: string[];
  pessoas: Record<string, { nome: string; penteado: string }>;
  desenhar: (quem: string, estado?: Record<string, unknown>) => string;
};
const E = (globalThis as unknown as { InteiroElenco: Elenco }).InteiroElenco;
const invalido = /NaN|undefined|Infinity|\[object/;

describe("elenco", () => {
  it("são vinte pessoas, cada uma com um cabelo só dela", () => {
    expect(E.nomes).toHaveLength(20);
    expect(new Set(E.nomes.map((q) => E.pessoas[q]!.penteado)).size).toBe(20);
  });
  it("toda pessoa se desenha em qualquer expressão, gesto, roupa e enquadramento", () => {
    for (const q of E.nomes) {
      const vistas = [...E.expressoes.map((expressao) => ({ expressao, fala: 0.5, vida: 0.05 })), ...[...E.gestos, "acenar", "comemorar"].map((gesto) => ({ gesto, lado: -1, kg: 0.5 })), ...E.trajes.map((traje) => ({ traje })), ...E.objetos.map((segura) => ({ gesto: "segurar", segura })), { corpo: "inteiro", anda: 1 }, { so: "cabeca" }, { so: "contorno" }];
      const desenhos = vistas.map((v) => E.desenhar(q, v));
      for (const [i, svg] of desenhos.entries()) expect(svg, `${q} ${JSON.stringify(vistas[i])}`).not.toMatch(invalido);
      expect(new Set(desenhos).size).toBe(desenhos.length);
    }
  });
  it("o mesmo estado dá sempre o mesmo desenho", () => {
    const estado = { vida: 1.3, expressao: "alegria", gesto: "acenar" };
    expect(E.desenhar("bia", estado)).toBe(E.desenhar("bia", { ...estado }));
  });
  it("pessoa, roupa e objeto que não existem viram erro com as opções", () => {
    expect(() => E.desenhar("fulano")).toThrow(/Opções: bia/);
    expect(() => E.desenhar("bia", { traje: "armadura" })).toThrow(/Opções: camiseta/);
    expect(() => E.desenhar("bia", { gesto: "segurar", segura: "piano" })).toThrow(/Opções: celular/);
  });
  it("a sombra nunca some no fundo escuro", () => {
    const claridade = (c: string) => [1, 3, 5].reduce((s, i, j) => s + parseInt(c.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][j]!, 0);
    for (const q of E.nomes) {
      // O tronco aparece duas vezes: primeiro na luz, depois na sombra, dentro do recorte.
      const sombra = E.desenhar(q, { id: "s" }).split('<clipPath id="s-c">')[1]!.split("</clipPath>")[1]!, cores = [...sombra.matchAll(/<path d="M[^"]*V760Z" fill="(#[0-9a-f]{6})"/gi)].map((m) => m[1]!);
      expect(cores.length, q).toBeGreaterThan(0);
      expect(claridade(cores[0]!), q).toBeGreaterThan(60);
    }
  });
  it("as peças de personagem oferecem todo o elenco e todas as roupas", () => {
    const opcoes = (peca: string, id: string) => (pecas.find((p) => p.id === peca)!.variaveis.find((v) => v.id === id) as unknown as { options: { value: string }[] }).options.map((o) => o.value);
    expect(opcoes("personagem", "variante")).toEqual(expect.arrayContaining(E.nomes));
    expect(opcoes("personagem", "expressao")).toEqual(expect.arrayContaining(E.expressoes));
    expect(opcoes("personagem", "traje")).toEqual(["proprio", ...E.trajes]);
    expect(opcoes("personagem", "objeto")).toEqual(E.objetos);
  });
  it("o MCP manda carregar os cenários com a cena, nos dois palcos", () => {
    const scripts = sceneScripts('cena.cenario("palco");');
    for (const lista of Object.values(scripts)) expect(lista.indexOf("inteiro-cenarios.js")).toBe(lista.indexOf("inteiro-pecas.js") + 1);
  });
});
