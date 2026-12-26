import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { getMotion, MOTION_SCENE } from "../packages/agent-core/src/motion.ts";
import { codigoDoExemplo, composicaoDoItem, itensDaCena, graficosDaCena, mecanismos, modelosDeCena, verbosDosGraficos } from "../packages/motion/src/mecanismos.js";

const root = new URL("../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");
const cores = (JSON.parse(read("packages/tokens/dist/json/tokens.json")) as { dark: Record<string, string> }).dark;
const w: Record<string, any> = { console, document: { documentElement: {} }, getComputedStyle: () => ({ getPropertyValue: (n: string) => cores[n.replace("--in-", "").replace(/^color-(\w+)-/, "color.$1.")] ?? "#808080" }) };
w.window = w;
for (const f of ["motion.tokens", "motion", "pecas", "graficos", "fala", "cena", "mecanismos", "cena-graficos", "modelos"]) runInNewContext(read(`packages/motion/hyperframes/assets/inteiro-${f}.js`), w);
const { InteiroCena } = w;
const elementos = (c: any): any[] => [...InteiroCena.util.ordenados(c, false), ...InteiroCena.util.ordenados(c, true)];
const nova = (largura: number, altura: number, segundos = 12, dimensao = "2d") => InteiroCena.roteiro({ largura, altura, segundos, dimensao });
const erro = (f: () => unknown) => { try { f(); } catch (e) { return (e as Error).message; } return "sem erro"; };
/** Mede tudo, inclusive as partes: é na medida que um texto que não cabe vira erro. */
const mede = (c: any) => { for (const q of elementos(c)) if (q.tipo !== "seta") c.medida(c.achar(q.id)); };
/** Retângulo de um elemento solto no fim da cena. */
const caixa = (c: any, id: string, t: number) => { const e = c.estado(id, t), m = c.medida(c.achar(id)), k = e.escala ?? 1; return [e.x - (m.w * k) / 2, e.y - (m.h * k) / 2, e.x + (m.w * k) / 2, e.y + (m.h * k) / 2]; };

describe("catálogo de cena: fonte única", () => {
  it("lista exatamente o que o motor registra, com os mesmos verbos e momentos", () => {
    const { grafico, ...registrados } = InteiroCena.mecanismos;
    expect(mecanismos.map((x) => x.id).sort()).toEqual(Object.keys(registrados).sort());
    for (const x of mecanismos) expect(Object.keys(x.verbos).sort(), x.id).toEqual(Object.keys(registrados[x.id].verbos ?? {}).sort());
    expect(Object.keys(verbosDosGraficos).sort()).toEqual(Object.keys(grafico.verbos).sort());
    expect(graficosDaCena.map((x) => x.id).sort()).toEqual([...InteiroCena.ajudantes.graficos].sort());
    expect(modelosDeCena.map((x) => x.id).sort()).toEqual(Object.keys(InteiroCena.modelos).sort());
    for (const x of modelosDeCena) { const { marcos } = InteiroCena.modelos[x.id]; if (Array.isArray(marcos)) expect(Object.keys(x.verbos), x.id).toEqual([...marcos]); }
  });
  it("cada mecanismo serve a três assuntos, e os nomes não se repetem", () => {
    for (const x of mecanismos) expect(new Set(x.exemplos.map((e) => e.assunto.pt)).size, x.id).toBe(3);
    expect(new Set(itensDaCena.map((x) => x.item)).size).toBe(43);
    for (const x of itensDaCena) for (const s of [x.nome.pt, x.nome.en, x.descricao.pt, x.descricao.en, x.quando, x.opcoes]) expect(s, x.item).toBeTruthy();
  });
  it("o MCP lista tudo e entrega opções, verbos e código por nome", () => {
    expect(MOTION_SCENE.catalog.map((x) => x.id)).toEqual(itensDaCena.map((x) => x.item));
    const porta = (getMotion({ query: "mecanismo-porta" }) as any).sceneItems;
    expect(porta).toHaveLength(1); expect(porta[0].examples).toHaveLength(3); expect(porta[0].verbs).toHaveProperty("abrir"); expect(porta[0].examples[0].code).toContain("cena.porta(");
    expect((getMotion({ query: "ataque e defesa" }) as any).sceneItems[0]).toMatchObject({ id: "modelo-ataque-e-defesa", moments: { defesa: "" } });
  });
});

describe.each(itensDaCena.map((x) => [x.item, x] as const))("%s", (_, x) => {
  it("monta nos dois palcos, e o estado só depende do instante", () => {
    for (const e of x.exemplos) for (const dimensao of ["2d", "3d"]) {
      const c = nova(x.quadro.largura, x.quadro.altura, e.segundos, dimensao); e.montar(c); mede(c);
      const ids = elementos(c).map((q) => q.id), ts = Array.from({ length: 9 }, (_, i) => (i * e.segundos) / 8), foto = (t: number) => JSON.stringify(ids.map((id) => c.estado(id, t)));
      const frio = ts.map(foto), ordem = [6, 2, 8, 0, 5, 1, 7, 3, 4], quente: string[] = []; for (const i of ordem) quente[i] = foto(ts[i]!);
      expect(ids.length).toBeGreaterThan(0); expect(quente, e.assunto.pt).toEqual(frio); expect(new Set(frio).size).toBeGreaterThan(2);
      expect(frio.join("")).not.toMatch(/NaN|undefined/);
    }
  });
  it("o código mostrado é o que roda, e vira composição", () => {
    for (const [i, e] of x.exemplos.entries()) {
      const codigo = codigoDoExemplo(e), a = nova(x.quadro.largura, x.quadro.altura, e.segundos), b = nova(x.quadro.largura, x.quadro.altura, e.segundos); e.montar(a); new Function("cena", codigo)(b);
      expect(elementos(b).map((q) => q.id)).toEqual(elementos(a).map((q) => q.id)); expect(codigo).not.toMatch(/^\s/);
      const html = composicaoDoItem(x, { id: "teste", dimensao: "3d", assunto: i }); expect(html).toContain('data-composition-id="teste"'); expect(html).toContain('dimensao: "3d"');
    }
  });
});

describe("modelos", () => {
  it.each(modelosDeCena.flatMap((x) => [[1920, 1080], [1080, 1920]].map(([l, a]) => [x.id, l!, a!, x] as const)))("%s cabe em %i × %i", (_, l, a, x) => {
    const [e] = x.exemplos, c = nova(l, a, e!.segundos); e!.montar(c); mede(c); const s = c.areaSegura, folga = 48; // sinais de canto passam um pouco da borda da peça
    for (const q of elementos(c)) {
      if (q.pai || q.tipo === "seta") continue;
      const [x0, y0, x1, y1] = caixa(c, q.id, e!.segundos) as [number, number, number, number];
      expect(x0, `${q.id} à esquerda`).toBeGreaterThanOrEqual(s.x - s.w / 2 - folga); expect(x1, `${q.id} à direita`).toBeLessThanOrEqual(s.x + s.w / 2 + folga);
      expect(y0, `${q.id} em cima`).toBeGreaterThanOrEqual(s.y - s.h / 2 - folga); expect(y1, `${q.id} embaixo`).toBeLessThanOrEqual(s.y + s.h / 2 + folga);
    }
  });
  // Os limites que a documentação promete, com título e conclusão, nos dois formatos.
  const passos = (n: number, com = true) => Array.from({ length: n }, (_, i) => (com ? { titulo: `Etapa ${i + 1}`, texto: "um detalhe curto" } : `Etapa ${i + 1}`));
  const extremos: [string, object][] = [
    ["causa-e-efeito", { elos: ["Chove", "Entope", "Alaga"] }], ["causa-e-efeito", { elos: ["Chove", "Bueiro entope", "Rua alaga", "Trânsito para", "Aula atrasa", "Prova adia"] }], ["causa-e-efeito", { elos: passos(4) }],
    ["passo-a-passo", { passos: passos(2) }], ["passo-a-passo", { passos: passos(4) }], ["passo-a-passo", { passos: passos(5) }], ["passo-a-passo", { passos: passos(6) }],
    ["pergunta-e-resposta", { pergunta: "Qual?", opcoes: ["a", "b"], certa: 1 }], ["pergunta-e-resposta", { pergunta: "Qual?", opcoes: ["a", "b", "c", "d"], certa: "c" }],
    ["ciclo", { etapas: ["planeja", "faz", "mede"] }], ["ciclo", { etapas: ["planeja", "faz", "mede", "corrige", "testa", "grava", "revê", "volta"] }],
    ["antes-e-depois", { antes: { titulo: "Antes", itens: ["um"] }, depois: { titulo: "Depois", itens: ["dois"] } }], ["antes-e-depois", { antes: { titulo: "Antes", itens: ["1", "2", "3", "4", "5", "6"] }, depois: { titulo: "Depois", itens: ["1", "2", "3", "4", "5", "6"] } }],
    ["falha-e-recuperacao", { nos: { A: [], B: ["A"] }, falha: "A", conserto: "troca" }], ["falha-e-recuperacao", { nos: { A: [], B: ["A"], C: ["A"], D: ["A"], E: ["B", "C"] }, falha: "C", conserto: "troca" }],
  ];
  it.each(extremos.flatMap(([nome, d]) => [[1920, 1080], [1080, 1920]].map(([l, a]) => [nome, l!, a!, d] as const)))("%s aguenta o limite em %i × %i", (nome, l, a, d) => {
    const c = nova(l, a, 14); c.modelo(nome, { titulo: "Um título de cena", conclusao: "Uma conclusão curta", ...d }); mede(c); const s = c.areaSegura;
    for (const q of elementos(c)) { if (q.pai || q.tipo === "seta") continue; const [x0, y0, x1, y1] = caixa(c, q.id, 13) as [number, number, number, number]; expect(Math.min(x0 - s.x + s.w / 2, y0 - s.y + s.h / 2, s.x + s.w / 2 - x1, s.y + s.h / 2 - y1), q.id).toBeGreaterThanOrEqual(-48); }
  });
  it.each([[1920, 1080], [1080, 1920]])("a seta do conserto não passa por cima de outro nó em %i × %i", (l, a) => {
    const nos = { Banco: [], Pedidos: ["Banco"], Estoque: ["Banco"], Frete: ["Banco"], Site: ["Pedidos", "Estoque"] };
    for (const falha of Object.keys(nos)) {
      const c = nova(l, a, 14); c.modelo("falha-e-recuperacao", { titulo: "t", conclusao: "c", nos, falha, conserto: "reserva" }); const g = c.estado("sistema", 9), { percurso } = c.estado("aplica", 9);
      for (const outro of Object.keys(nos)) {
        if (outro === falha) continue;
        const o = c.achar(`sistema.${outro.toLowerCase()}`).o, x = g.x + o.x * g.escala, y = g.y + o.y * g.escala, w = (o.w * g.escala) / 2, h = (o.h * g.escala) / 2;
        for (let i = 0; i <= 60; i++) { const [px, py] = percurso.em((percurso.total * i) / 60).p; expect(Math.abs(px - x) < w && Math.abs(py - y) < h, `${falha}: seta sobre ${outro}`).toBe(false); }
      }
    }
  });
  it("marco no fim da cena não derruba o que vem depois, com segundos ou com a fala", () => {
    const d = { alvo: "Conta", ataque: "senha", defesa: "código" };
    for (const conclusao of [undefined, "fim"]) { const c = nova(1920, 1080, 12); c.modelo("ataque-e-defesa", { ...d, conclusao }, { barra: 10.5 }); if (conclusao) { expect(c.estado("conclusao", 10.4).opacidade).toBe(0); expect(c.estado("conclusao", 12).opacidade).toBeGreaterThan(0.9); } }
    const fala = w.InteiroFala.criar({ cues: [{ id: "f1", texto: "Pedem o código no fim.", inicio: 8, fim: 11 }], palavras: [["Pedem", 8, 8.4], ["o", 8.5, 8.6], ["código", 9.5, 10], ["no", 10.1, 10.2], ["fim", 10.3, 10.9]] });
    const c = InteiroCena.roteiro({ largura: 1080, altura: 1920, segundos: 12, fala }); c.modelo("ataque-e-defesa", { ...d, conclusao: "fim" }, { chega: 1, defesa: "f1:código" });
    expect(c.estado("porta.vaga-1", 9.4).opacidade).toBe(0); expect(c.estado("porta.vaga-1", 11).opacidade).toBeGreaterThan(0.9); expect(c.estado("conclusao", 12).opacidade).toBeGreaterThan(0.9);
  });
  it("os momentos seguem os marcos dados e distribuem o resto", () => {
    const c = nova(1920, 1080, 12); c.modelo("mito-e-fato", { mito: "a", fato: "b", conclusao: "c" }, { fato: 7 });
    expect(c.estado("fato", 6.9).opacidade).toBe(0); expect(c.estado("fato", 8).opacidade).toBe(1); expect(c.estado("mito", 2).opacidade).toBe(1); expect(c.estado("conclusao", 7.1).opacidade).toBe(0); expect(c.estado("conclusao", 11.5).opacidade).toBe(1);
  });
  it("erros dizem o que corrigir", () => {
    const m = (nome: string, d: object, k?: object, seg?: number) => erro(() => nova(1920, 1080, seg).modelo(nome, d, k));
    expect(m("nada", {})).toMatch(/não existe.*ciclo/); expect(m("mito-e-fato", { mito: "a" })).toMatch(/precisa de fato/); expect(m("mito-e-fato", { mito: "a", fato: "b" }, { inicio: 1 })).toMatch(/Momentos: mito, nega, fato/);
    expect(m("mito-e-fato", { mito: "a", fato: "b" }, { mito: 5, nega: 2 })).toMatch(/vem antes/); expect(m("ciclo", { etapas: ["a", "b", "c", "d"] }, {}, 1)).toMatch(/mais tempo/);
    expect(m("antes-e-depois", { antes: { titulo: "a", itens: Array.from({ length: 16 }, (_, i) => `item ${i}`) }, depois: { titulo: "b", itens: Array.from({ length: 16 }, (_, i) => `outro ${i}`) } })).toMatch(/não cabe/);
  });
});
