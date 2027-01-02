import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { sceneScripts } from "../packages/agent-core/src/scene.ts";
import { cenarios, estadosDaCena, gruposDeCenario, usaCenario3d } from "../packages/motion/src/cenarios.js";
import { arquivos } from "../packages/motion/src/pecas.js";
import { itensDaCena } from "../packages/motion/src/mecanismos.js";
// @ts-expect-error módulo do site, sem tipos
import { codigoDoCenario, combinacao, opcoesDoCenario, PADRAO } from "../apps/demo/cenarios.js";
// @ts-expect-error módulo do site, sem tipos
import { codigoDoPersonagem, PADRAO as PESSOA, pessoaCom } from "../apps/demo/personagens.js";

const ler = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8"), KIT = "packages/motion/hyperframes/assets/";
const fontes = ["inteiro-cenarios", "inteiro-cenarios-planos", "inteiro-cenarios-mundos", "inteiro-cenarios-historias", "inteiro-cenarios-3d"].map((f) => ler(`${KIT}${f}.js`));
const janela: any = { Math, JSON, Object, Number, String, Map, Set, Error }; janela.window = janela; janela.globalThis = janela;
for (const f of ["objetos/paleta", "objetos/elenco"]) runInNewContext(ler(`${KIT}${f}.js`), janela);
const E = janela.InteiroElenco;

describe("cenários", () => {
  it("a lista do pacote e os desenhos do kit dizem os mesmos lugares", () => {
    const ids = cenarios.map((c) => c.id), tudo = fontes.join("\n");
    expect(new Set(ids).size).toBe(65);
    for (const id of ids) expect(tudo, id).toMatch(new RegExp(`["'\`{ ,]${id}["'\`]?[,:]`));
    for (const c of cenarios) { expect(gruposDeCenario[c.grupo], c.id).toBeDefined(); expect(c.grupo === "3d", c.id).toBe(c.id.startsWith("3d-")); for (const v of [c.nome.pt, c.nome.en, c.serve.pt, c.serve.en]) expect(v.length, c.id).toBeGreaterThan(1); }
    expect(new Set(cenarios.map((c) => c.nome.pt)).size).toBe(65);
    for (const e of estadosDaCena) expect(fontes[0]).toContain(`${e.id}: {`);
  });

  it("o agente recebe os arquivos dos cenários e só carrega o Three.js quando o lugar é em 3D", () => {
    const plano = sceneScripts('cena.cenario("farol");')["2d"]!, volume = sceneScripts('cena.cenario("3d-ilhas", { estado: "tensao" });')["2d"]!;
    for (const f of arquivos.filter((a) => a.includes("cenarios"))) expect(plano).toContain(f);
    expect(plano).not.toContain("inteiro-cenarios-3d.js"); expect(volume.indexOf("vendor/three.min.js")).toBeGreaterThan(-1);
    expect(volume.indexOf("inteiro-cenarios-3d.js")).toBeGreaterThan(volume.indexOf("vendor/three.min.js"));
    expect(usaCenario3d("cena.cenario('papel')")).toBe(false);
  });

  it("o código da galeria só diz o que foge do padrão", () => {
    const base = { ...PADRAO, nome: "farol", estado: "inteiro", lados: "luz", costura: "inclinada" };
    expect(codigoDoCenario(base).video).toBe('cena.cenario("farol");');
    expect(opcoesDoCenario({ ...base, lados: "dia-e-noite" })).toEqual({});
    expect(opcoesDoCenario({ ...base, estado: "tensao" })).toEqual({ estado: "tensao" });
    expect(opcoesDoCenario({ ...base, estado: "ruptura", lados: "cor-e-traco", giro: 20 })).toEqual({ estado: "ruptura", lados: "cor-e-traco" });
    expect(codigoDoCenario({ ...base, nome: "3d-dna", giro: 20 }).pagina).toContain("inteiro-cenarios-3d.js");
    for (let i = 1; i < 65; i++) expect(combinacao(i)).not.toEqual(combinacao(i - 1));
  });

  it("o castor não aparece nos exemplos do catálogo de cena", () => {
    for (const x of itensDaCena) for (const e of x.exemplos) expect(`${e.assunto.pt} ${String(e.montar)}`, x.item).not.toMatch(/castor/i);
  });
});

describe("pessoas", () => {
  it("traços trocados criam outra pessoa, e o texto e as opções dão o mesmo desenho", () => {
    const igual = { id: "x", expressao: "alegria" }, nova = E.desenhar("bia", { ...igual, penteado: "coque", pele: "escura" });
    expect(nova).not.toBe(E.desenhar("bia", igual)); expect(E.desenhar("bia; penteado:coque; pele:escura", igual)).toBe(nova);
    for (const p of E.tracos.penteado) for (const quem of ["bia", "luiz", "teca"]) expect(E.desenhar(quem, { id: "x", penteado: p }), `${quem} ${p}`).not.toMatch(/NaN|undefined/);
    expect(() => E.desenhar("bia", { pele: "azul" })).toThrow(/pele "azul" não existe/); expect(() => E.desenhar("bia; nariz:longo", {})).toThrow(/traço "nariz"/);
  });

  it("uma pessoa com dois lados junta dois desenhos pela linha do rosto", () => {
    const x = E.desenhar("malu", { id: "m", expressao: "tristeza", outro: { expressao: "alegria" } });
    expect(x).toBe(E.desenhar("malu", { id: "m", expressao: "tristeza", outro: "expressao:alegria" }));
    expect(x.match(/<clipPath id="m-[AB]"/g)).toHaveLength(2); expect(x).not.toMatch(/NaN|undefined/);
    const ids = [...x.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); expect(new Set(ids).size).toBe(ids.length);
    for (const quem of E.nomes) for (const corpo of ["meio", "inteiro"]) expect(E.desenhar(quem, { id: "q", corpo, costura: "perigo", solta: 1, outro: { quem: "cida" } }), quem).not.toMatch(/NaN|undefined/);
    expect(() => E.desenhar("malu", { outro: {}, costura: "rosa" })).toThrow(/costura "rosa"/); expect(() => E.desenhar("malu", { outro: {}, solta: 3 })).toThrow(/solta vai de 0 a 1/);
  });

  it("o estúdio escreve traços e dois lados na página e no comando de vídeo", () => {
    const e = { ...PESSOA, penteado: "coque", dois: true, oExpressao: "raiva", costura: "perigo" }, c = codigoDoPersonagem(e, "Bia", "");
    expect(pessoaCom(e)).toBe("bia; penteado:coque"); expect(c.pagina).toContain('desenhar("bia; penteado:coque"');
    expect(c.video).toContain('--tracos "penteado:coque"'); expect(c.video).toContain('--outro "expressao:raiva"'); expect(c.video).toContain("--costura perigo");
  });
});
