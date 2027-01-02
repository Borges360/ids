import { readFileSync } from "node:fs";
import vm from "node:vm";
import { beforeAll, describe, expect, it } from "vitest";
import { arquivosDeObjeto, arquivosDoObjeto, codigoDeObjeto, gruposDeTemas, objetos, opcoesDeObjeto, temas, tracosDoObjeto } from "../packages/motion/src/objetos.js";
import { indiceHtml, pecas } from "../packages/motion/src/pecas.js";
import { getObjects } from "../packages/agent-core/src/objects.ts";
// @ts-expect-error módulo .js sem tipos
import { buscaObjetos, cartoesDeObjeto, enderecoDeObjeto, objetoEnglishSections, objetoPages } from "../apps/demo/content/objetos.js";

const root = new URL("../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");
const assets = "packages/motion/hyperframes/assets/";
const arquivos = [...new Set([...arquivosDeObjeto["3d"], ...arquivosDeObjeto["2d"]])];
const INSTANTES = [0, 0.4, 0.8, 1.2, 1.7, 2.3, 3, 3.8];
/* eslint-disable @typescript-eslint/no-explicit-any */
let motor3d: any, motor2d: any;

/** Retrato numérico de uma cena 3D: posições, vértices, cores e textos. Falha com número inválido. */
function retrato(o: any) {
  o.raiz.updateMatrixWorld(true);
  const partes: unknown[] = [];
  o.raiz.traverse((m: any) => {
    for (const v of m.matrixWorld.elements) if (!Number.isFinite(v)) throw new Error("posição inválida");
    partes.push(m.visible, m.matrixWorld.elements.map((v: number) => v.toFixed(4)).join());
    const p = m.geometry?.attributes.position;
    if (p) partes.push(p.count, m.geometry.drawRange.count, Array.from({ length: Math.min(24, p.count) }, (_, i) => p.array[Math.floor((i * p.array.length) / 24)].toFixed(3)).join());
    if (m.material?.color) partes.push(m.material.color.getHexString(), m.material.opacity);
    if (m.userData.dado) partes.push(m.userData.dado);
  });
  return partes.join("|");
}

describe("catálogo de objetos 3D e 2D", () => {
  beforeAll(() => {
    (globalThis as any).self = globalThis;
    for (const file of arquivos) vm.runInThisContext(read(assets + file), { filename: file });
    motor3d = (globalThis as any).InteiroObjetos3D;
    motor2d = (globalThis as any).InteiroObjetos2D;
  });

  it("tem 604 itens por dimensão, com id único e desenho próprio", () => {
    for (const [d, motor] of [["3d", motor3d], ["2d", motor2d]] as const) {
      const ids = objetos.filter((o) => o.dimensao === d).map((o) => o.id);
      expect(ids).toHaveLength(604);
      expect([...motor.ids()].sort()).toEqual([...ids].sort());
    }
    expect(new Set(objetos.map((o) => o.id)).size).toBe(1208);
  });

  it("todo tema tem grupo, nomes, itens nas duas dimensões e uma capa que existe", () => {
    for (const [id, tema] of Object.entries(temas)) {
      expect(Object.keys(gruposDeTemas), id).toContain(tema.grupo);
      expect(tema.nome && tema.en, id).toBeTruthy();
      for (const d of ["3d", "2d"] as const) expect(objetos.map((o) => o.id), id).toContain(`${d}-${id}-${tema.capa[d]}`);
    }
  });

  it("todo objeto 3D se move e repete o mesmo quadro no mesmo instante", { timeout: 120_000 }, () => {
    const ruins: string[] = [];
    for (const { id } of objetos.filter((o) => o.dimensao === "3d")) {
      const o = motor3d.criar(id);
      const quadros = INSTANTES.map((t) => retrato(o.pose(t)));
      if (new Set(quadros).size < 3) ruins.push(`${id}: parado`);
      o.pose(3.8);
      if (retrato(o.pose(1.2)) !== quadros[3]) ruins.push(`${id}: quadro muda conforme a ordem`);
      o.destruir();
    }
    expect(ruins).toEqual([]);
  });

  it.each([4 / 3, 16 / 9, 9 / 16])("todo elemento 2D se move, repete o quadro e desenha números válidos (proporção %f)", (proporcao) => {
    const ruins: string[] = [];
    for (const { id } of objetos.filter((o) => o.dimensao === "2d")) {
      const o = motor2d.criar(id, { proporcao, tema: "noite" });
      const quadros = INSTANTES.map((t) => o.svg(t).replace(/in2d-[\d-]+/g, "id"));
      if (quadros.some((q) => /NaN|undefined|Infinity|\[object/.test(q))) ruins.push(`${id}: valor inválido`);
      if (new Set(quadros).size < 3) ruins.push(`${id}: parado`);
      if (o.svg(1.2).replace(/in2d-[\d-]+/g, "id") !== quadros[3]) ruins.push(`${id}: quadro muda conforme a ordem`);
    }
    expect(ruins).toEqual([]);
  });

  it("texto e número extremos não quebram nem injetam marcação", { timeout: 120_000 }, async () => {
    const ruins: string[] = [];
    const casos = [{ texto: "A" }, { texto: '<img src=x onerror="1">&' }, { texto: "Um texto muito comprido que ninguém deveria pôr aqui mas alguém vai pôr".repeat(2) }, { valor: 0 }, { valor: -999 }, { valor: 1e9 }];
    for (const { id, dimensao } of objetos) {
      for (const caso of casos)
        try {
          const o = (dimensao === "3d" ? motor3d : motor2d).criar(id, caso);
          for (const t of [0.5, 1.5, 3.5]) {
            if (dimensao === "3d") retrato(o.pose(t));
            else if (/NaN|undefined|Infinity|<img/.test(o.svg(t))) throw new Error("saída inválida");
          }
          o.destruir();
        } catch (erro) {
          ruins.push(`${id} ${JSON.stringify(caso).slice(0, 30)}: ${(erro as Error).message}`);
        }
      await new Promise(setImmediate); // sem esta pausa, nada do que foi criado sai da memória até o fim do teste
    }
    expect(ruins).toEqual([]);
  });

  it("cor literal só existe na paleta", () => {
    for (const file of arquivos.filter((f) => f.startsWith("objetos/") && !f.endsWith("paleta.js"))) expect(read(assets + file), file).not.toMatch(/["'`]#[0-9a-f]{3,8}["'`]|rgba?\(/i);
  });

  it("o código devolvido carrega o arquivo do tema e escapa os valores", () => {
    const c = codigoDeObjeto("2d-mercado-candle", { texto: "D'água & <b>", cores: { principal: "teal" } });
    expect(c.manual).toContain("objetos/2d-mercado.js");
    expect(c.manual).not.toContain("three");
    expect(c.video).toContain("D&#39;água &amp; <b>");
    expect(c.pagina).not.toContain("</b>");
    expect(codigoDeObjeto("3d-geral-lampada").manual).toContain("three.min.js");
    // Dois itens no mesmo vídeo não podem dividir id, e a composição é a que a CLI cria.
    const outro = codigoDeObjeto("3d-geral-lampada", { tema: "noite", giro: -10, cores: { principal: "teal" } });
    expect(outro.video).toContain('data-composition-id="geral-lampada" data-composition-src="compositions/geral-lampada.html"');
    expect(outro.cli).toContain('--id geral-lampada --out meu-video --inserir --inicio 0 --tema noite "--giro=-10" --cores principal:teal'.replace("principal:teal", '"principal:teal"'));
    expect(() => codigoDeObjeto("3d-nada")).toThrow();
    const html = indiceHtml([{ peca: pecas.find((p) => p.id === "elemento-2d")!, valores: { objeto: "2d-mercado-candle" } }]);
    expect(html).toContain("objetos/2d-mercado.js");
    expect(html).not.toContain("three.min.js");
  });

  it("a lista de arquivos do elemento simples é a mesma do pacote, e o código usa um arquivo só", () => {
    vm.runInThisContext(read(`${assets}inteiro-elemento.js`));
    const elemento = (globalThis as any).InteiroObjeto;
    for (const o of objetos) expect(elemento.arquivos(o.id), o.id).toEqual(arquivosDoObjeto(o));
    const nomes = new Set<string>(elemento.parametros);
    for (const o of opcoesDeObjeto) expect([...nomes]).toContain(o.id);
    for (const o of objetos) {
      const c = codigoDeObjeto(o.id);
      expect(c.pagina.match(/<script src/g), o.id).toHaveLength(1);
      for (const nome of Object.keys(c.parametros)) expect([...nomes], o.id).toContain(nome);
    }
  });

  it("todo traço oferecido funciona, e um desconhecido é recusado", () => {
    for (const o of objetos.filter((x) => x.dimensao === "2d" || x.tema === "castor" || x.tema === "geral")) {
      const motor = o.dimensao === "3d" ? motor3d : motor2d;
      for (const traco of tracosDoObjeto(o)) {
        const x = motor.criar(o.id, { traco });
        if (o.dimensao === "2d") expect(x.svg(1.2), `${o.id} ${traco}`).not.toMatch(/NaN|undefined|\u0001/);
        x.destruir();
      }
      expect(() => { const x = motor.criar(o.id, { traco: "neon" }); if (o.dimensao === "2d") x.svg(0); }, o.id).toThrow(/neon/);
    }
  });

  it("o padrão é o traço estúdio, e liso continua valendo como contorno; só o castor nasce no traço castor", () => {
    const limpo = (s: string) => s.replace(/in2d-[\w-]+/g, "");
    for (const o of objetos) {
      const castor = o.tema === "castor" || o.id === "3d-geral-mascote";
      expect(tracosDoObjeto(o)[0], o.id).toBe(castor ? "castor" : "estudio");
      if (castor) continue;
      if (o.dimensao === "2d") { expect(motor2d.criar(o.id).traco, o.id).toBe("estudio"); expect(limpo(motor2d.criar(o.id, { traco: "contorno" }).svg(2)), o.id).toBe(limpo(motor2d.criar(o.id, { traco: "liso" }).svg(2))); }
      else { const x = motor3d.criar(o.id); expect(x.traco, o.id).toBe("estudio"); x.destruir(); }
    }
  });

  it("todo elemento geral 2D muda com o traço castor", () => {
    const limpo = (s: string) => s.replace(/in2d-[\w-]+/g, "");
    const iguais = objetos.filter((o) => o.dimensao === "2d" && o.tema === "geral").filter((o) => {
      const a = motor2d.criar(o.id, { traco: "castor" }), b = motor2d.criar(o.id);
      return [0.6, 1.4, 2.2, 3, 3.7].every((t) => limpo(a.svg(t)) === limpo(b.svg(t)));
    });
    expect(iguais.map((o) => o.id)).toEqual([]);
  });

  it("o nome antigo do traço, inteiro, continua valendo e não aparece nas listas", () => {
    const limpo = (s: string) => s.replace(/in2d-[\w-]+/g, "");
    for (const o of objetos) {
      expect(tracosDoObjeto(o), o.id).not.toContain("inteiro");
      if (o.dimensao === "2d") expect(limpo(motor2d.criar(o.id, { traco: "inteiro" }).svg(1.2)), o.id).toBe(limpo(motor2d.criar(o.id, { traco: "castor" }).svg(1.2)));
    }
    for (const id of ["3d-geral-cadeado", "3d-castor-acenar", "3d-geral-mascote"]) { const x = motor3d.criar(id, { traco: "inteiro" }); if (id === "3d-geral-cadeado") expect(x.traco).toBe("castor"); x.destruir(); }
    const antigo = getObjects({ id: "3d-castor-acenar", options: { traco: "inteiro" } }) as any;
    expect(antigo.error).toBeUndefined();
    expect(antigo.codigo.pagina).toBe((getObjects({ id: "3d-castor-acenar", options: { traco: "castor" } }) as any).codigo.pagina);
  });

  it("as animações do castor voltam ao começo sem salto e só usam acessórios que existem", () => {
    const { ANIMACOES, ADERECOS, pose } = (globalThis as any).InteiroCastorPoses;
    expect(Object.keys(ANIMACOES)).toHaveLength(54);
    for (const d of ["3d", "2d"]) expect(objetos.filter((o) => o.id.startsWith(`${d}-castor-`)).map((o) => o.id.slice(10)).sort()).toEqual(Object.keys(ANIMACOES).sort());
    for (const [nome, a] of Object.entries(ANIMACOES) as any[]) {
      const ini = pose(nome, 0), fim = pose(nome, a.dur - 1e-4);
      for (const canal of Object.keys(ini).filter((c) => c !== "itens")) ini[canal].forEach((v: number, i: number) => expect(Math.abs(v - fim[canal][i]), `${nome} ${canal}`).toBeLessThan(0.04));
      for (let t = 0; t < a.dur; t += 0.2) for (const q of pose(nome, t).itens) { expect(ADERECOS[q.n], `${nome} ${q.n}`).toBeTruthy(); expect([...q.p, ...q.g, q.e].every(Number.isFinite), `${nome} ${q.n}`).toBe(true); }
    }
  });

  it("sem fundo, o acabamento de tela cheia fica recortado ao que o item pinta", () => {
    const cheios = objetos.filter((o) => o.dimensao === "2d" && o.tema === "geral" && motor2d.criar(o.id, { traco: "castor" }).k.cheio);
    expect(cheios.length).toBeGreaterThan(15);
    for (const o of cheios) {
      expect(motor2d.criar(o.id, { traco: "castor", fundo: false }).svg(2), o.id).toMatch(/<g mask="url\(#in2d-t[^"]*\)">/);
      expect(motor2d.criar(o.id, { traco: "castor" }).svg(2), o.id).not.toContain("mask-type");
    }
  });

  it("a lista de parâmetros mostra os padrões reais e não prende cores que variam com o tema", () => {
    const { objetos: catalogo } = JSON.parse(read("packages/motion/objetos.catalog.json"));
    const { temas: paletas } = (globalThis as any).InteiroPaleta;
    for (const o of catalogo) {
      const p = codigoDeObjeto(o.id, {}, o).parametros as any;
      expect(p.texto, o.id).toBe(o.texto);
      if (o.giro !== undefined) expect(p.giro, o.id).toBe(o.giro);
      for (const [c, v] of Object.entries(p.cores ?? {})) for (const t of Object.values(paletas) as any[]) expect(t[c], `${o.id} ${c}`).toBe(v);
    }
    const uso = objetoPages.find((p: any) => p.id === "castor/usage")!.sections.map((s: any) => s.html).join("");
    expect(uso).toContain(`giro: ${catalogo.find((o: any) => o.id === "3d-castor-acenar").giro},`);
    expect(objetoPages.find((p: any) => p.id === "2d/usage")!.sections.map((s: any) => s.html).join("")).toContain("texto: ");
  });

  it("o MCP responde curto na busca e completo no id", () => {
    const mapa = getObjects() as any;
    expect(mapa.total).toBe(1208);
    expect(JSON.stringify(mapa).length).toBeLessThan(6000);
    const busca = getObjects({ query: "memória", dimension: "3d" }) as any;
    expect(busca.objetos.map((o: any) => o.id)).toContain("3d-tecnologia-pente-de-memoria");
    const pagina = getObjects({ dimension: "2d", theme: "geral", limit: 40, offset: 80 }) as any;
    expect(pagina).toMatchObject({ total: 100, offset: 80 });
    expect(pagina.objetos).toHaveLength(20);
    const item = getObjects({ id: "3d-tecnologia-pente-de-memoria", options: { texto: "16 GB" } }) as any;
    expect(item.codigo.pagina).toContain("16 GB");
    expect(item.opcoes.map((o: any) => o.id)).not.toContain("proporcao");
    expect((getObjects({ id: "3d-memoria" }) as any).near.length).toBeGreaterThan(0);
    for (const { id } of objetos) expect((getObjects({ id }) as any).codigo.video).toContain(id);
  });

  it("o site tem uma página por tema, com lugar para todos os itens, e o índice leva a todas", () => {
    const pagina = (id: string) => objetoPages.find((p: any) => p.id === id)?.sections[0].html as string;
    for (const d of ["3d", "2d"]) {
      const cartoes = cartoesDeObjeto(objetos.filter((o) => o.dimensao === d));
      for (const tema of Object.keys(temas)) expect(pagina(`${d}/catalog`)).toContain(`href="#/${d}/${tema}"`);
      for (const o of objetos.filter((x) => x.dimensao === d)) {
        expect(cartoes).toContain(`data-obj="${o.id}"`);
        expect(pagina(`${d}/${o.tema}`), o.id).toContain(`data-obj-categoria="${o.categoria}"`);
      }
    }
    expect(new Set(objetos.map((o) => enderecoDeObjeto(o))).size).toBe(objetos.length);
    // O nome do item divide o endereço com as âncoras da página.
    for (const page of objetoPages.filter((p: any) => temas[p.id.slice(3) as keyof typeof temas])) {
      const ancoras = [...page.sections[0].html.matchAll(/\sid="([^"]+)"/g)].map((m: any) => m[1]).concat("itens", "titulo");
      for (const o of objetos.filter((x) => `${x.dimensao}/${x.tema}` === page.id)) expect(ancoras, o.id).not.toContain(enderecoDeObjeto(o).split("/")[3]);
    }
    for (const page of objetoPages) expect(objetoEnglishSections[page.id].map((s: any) => s.id)).toEqual(page.sections.map((s: any) => s.id));
  });

  it("a busca do site ignora acento e põe o nome na frente", () => {
    expect(buscaObjetos("pendulo")[0].nome).toMatch(/^Pêndulo/);
    expect(buscaObjetos("DNA hélice").map((o: any) => o.id)).toContain("3d-biologia-dupla-helice-de-dna");
    expect(buscaObjetos("zzzz")).toEqual([]);
  });

  it("não cita os projetos de origem", () => {
    const nomes = new RegExp(["micro" + "arq", "lex" + "oma", "\\bquan" + "tiza(?!\\p{L})"].join("|"), "iu");
    for (const path of ["packages/motion/objetos.catalog.json", "packages/motion/src/objetos.js", "packages/motion/src/objetos-itens.js", "packages/motion/src/pecas.js", "apps/demo/content/objetos.js", ...arquivos.filter((f) => f.startsWith("objetos/")).map((f) => assets + f)]) expect(read(path), path).not.toMatch(nomes);
  });
});
