import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { arquivos, arquivosDaCena } from "../../packages/motion/src/pecas.js";

// Os arquivos do kit chegam por rota: não precisa de servidor nem de GSAP, porque a cena pinta qualquer instante.
const ASSETS = new URL("../../packages/motion/hyperframes/assets/", import.meta.url);
const TIPOS: Record<string, string> = { js: "text/javascript", css: "text/css" };
test.beforeEach(async ({ page }) => {
  await page.route("http://cena.test/**", (r) => {
    const nome = new URL(r.request().url()).pathname.slice(1);
    if (nome === "") return r.fulfill({ contentType: "text/html", body: '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="inteiro-brand.css"><div id="palco" style="width:960px;height:540px"></div>' });
    try { return r.fulfill({ contentType: TIPOS[nome.split(".").pop()!] ?? "application/octet-stream", body: readFileSync(new URL(nome, ASSETS)) }); } catch { return r.fulfill({ status: 404 }); }
  });
  await page.goto("http://cena.test/");
});

for (const dimensao of ["2d", "3d"] as const) {
  test(`o palco ${dimensao} pinta todas as peças, e o quadro não depende do anterior`, async ({ page }) => {
    const erros: string[] = [];
    page.on("pageerror", (e) => erros.push(e.message));
    for (const f of new Set(["inteiro-motion.tokens.js", ...arquivos, ...arquivosDaCena({ dimensao, objetos: [`${dimensao}-geral-cadeado`] })])) await page.addScriptTag({ url: `http://cena.test/${f}` });
    const r = await page.evaluate(async (dimensao) => {
      const { InteiroCena, InteiroFala } = window as any, fala = InteiroFala.criar({ cues: [{ id: "f", texto: "Pede e responde", inicio: 0.5, fim: 3 }], palavras: [["Pede", 0.5, 1], ["e", 1.1, 1.2], ["responde", 1.3, 2.8]] });
      const c = InteiroCena.criar("#palco", { dimensao, fala, segundos: 6, largura: 960, altura: 540 });
      c.caixa("a", { x: 200, y: 150, titulo: "A" }); c.caixa("b", { x: 760, y: 150, titulo: "B" }); c.seta("s", { de: "a", ate: "b", tipo: "pedido", texto: "oi" }); c.seta("n", { de: "b", ate: "a", tipo: "recusa", curva: 90 });
      c.ponto("p", {}); c.ficha("f", { x: 200, y: 300, texto: "ficha" }); c.sinal("v", { x: 480, y: 330 }); c.contador("k", { x: 760, y: 330, valor: 0 }); c.barra("q", { x: 480, y: 420, w: 300, valor: 5 }); c.terminal("t", { x: 200, y: 420, linhas: "$ ls\n+ ok" }); c.rotulo("r", { x: 480, y: 60, texto: "rótulo" });
      c.objeto("o", { x: 760, y: 430, w: 120, h: 120, objeto: `${dimensao}-geral-cadeado` });
      c.mostrar(["a", "b", "f", "k", "q", "t", "r", "o"], 0.2); c.mostrar(["s", "v", "n"], "f:responde"); c.viajar("p", "s", 2); c.contar("k", 90, 1); c.contar("q", 60, 1); c.linha("t", "todas", 1); c.realcar("a", 2); c.mover("b", { dy: 60 }, 3); c.camera("a", 4); c.legenda();
      (window as any).cena = c; const palco = document.querySelector("#palco")!;
      c.pintar(0); await document.fonts.load("500 40px Recursive"); await document.fonts.ready; await new Promise((ok) => setTimeout(ok, 400)); c.pintar(1);
      return { canvas: palco.querySelectorAll("canvas").length - Number((window as any).InteiroCenarios ? palco.querySelectorAll("[data-in-cenario] canvas").length : 0), nos: palco.querySelectorAll("[data-in-elemento]").length, legenda: palco.textContent!.includes("Pede e responde") };
    }, dimensao);
    expect(erros).toEqual([]);
    expect(r).toEqual({ canvas: dimensao === "3d" ? 1 : 0, nos: dimensao === "3d" ? 0 : 12, legenda: true });
    // No 2D compara o desenho visível: com a câmera em movimento contínuo, a foto varia em pixels de suavização ao saltar no tempo.
    const foto = async (t: number) => {
      const desenho = await page.evaluate((t) => { (window as any).cena.pintar(t); const k = document.querySelector("#palco")!.cloneNode(true) as HTMLElement; k.querySelectorAll<HTMLElement>("*").forEach((n) => { if (n.style.visibility === "hidden" || n.style.display === "none" || n.getAttribute("opacity") === "0") n.replaceWith("oculto"); }); return k.innerHTML; }, t);
      return dimensao === "2d" ? desenho : (await page.locator("#palco").screenshot()).toString("base64");
    };
    const ts = [0.3, 1.6, 2.4, 3.3, 4.5], frio: string[] = [];
    for (const t of ts) frio.push(await foto(t));
    expect(new Set(frio).size).toBe(ts.length);
    for (const [i, t] of [...ts.entries()].reverse()) { await foto(5.9); await foto(0); expect((await foto(t)) === frio[i], `quadro ${t} s`).toBe(true); }
  });
}

// Nestes a pose muda a opacidade ou troca o material; o castor e a gravura entram em cartão.
test("objetos que animam a própria opacidade não herdam a do quadro anterior", async ({ page }) => {
  const itens: [string, string?][] = [["3d-castor-acenar"], ["3d-geral-cadeado", "inteiro"], ["3d-historia-radio-antigo"], ["3d-astronomia-supernova"], ["3d-seguranca-escudo-digital"]];
  for (const f of new Set(["inteiro-motion.tokens.js", ...arquivos, ...arquivosDaCena({ dimensao: "3d", objetos: itens.map(([id]) => id) })])) await page.addScriptTag({ url: `http://cena.test/${f}` });
  await page.evaluate(async (itens) => {
    const c = ((window as any).cena = (window as any).InteiroCena.criar("#palco", { dimensao: "3d", segundos: 8, largura: 960, altura: 540 }));
    itens.forEach(([objeto, traco], i) => { c.objeto(`o${i}`, { x: 110 + i * 185, y: 270, w: 170, h: 220, objeto, traco }); c.mostrar(`o${i}`, 0.2); c.esconder(`o${i}`, 5); });
    c.pintar(0); await document.fonts.ready; await Promise.all(itens.map((_, i) => c.achar(`o${i}`).x3.pronto)); await new Promise((ok) => setTimeout(ok, 400));
  }, itens);
  const foto = async (t: number) => { await page.evaluate((t) => (window as any).cena.pintar(t), t); return (await page.locator("#palco").screenshot()).toString("base64"); };
  const ts = [0.4, 2.4, 5.1], frio: string[] = [];
  for (const t of ts) frio.push(await foto(t));
  for (const [i, t] of ts.entries()) { await foto(7); await foto(0); expect((await foto(t)) === frio[i], `quadro ${t} s`).toBe(true); }
});

test("a documentação toca o exemplo nos dois palcos, com a fonte do site, e o botão pausa", async ({ page }) => {
  const falhas: string[] = [], RAIZ = new URL("../../", import.meta.url);
  page.on("pageerror", (e) => falhas.push(e.message));
  await page.route("http://site.test/**", (r) => {
    const nome = new URL(r.request().url()).pathname.slice(1) || "apps/demo/index.html", ext = nome.split(".").pop()!;
    try { return r.fulfill({ contentType: { html: "text/html", svg: "image/svg+xml", ...TIPOS }[ext] ?? "application/octet-stream", body: readFileSync(new URL(nome, RAIZ)) }); } catch { if (nome.includes("/kit/") || ext === "woff2") falhas.push(`404 ${nome}`); return r.fulfill({ status: 404 }); }
  });
  await page.goto("http://site.test/#/motion/graphics");
  const quadros = page.locator("iframe.in-mo-cena");
  await expect(quadros).toHaveCount(2);
  for (const i of [0, 1]) {
    const quadro = quadros.nth(i), dentro = quadro.contentFrame();
    await quadro.scrollIntoViewIfNeeded();
    await expect(dentro.locator("html[data-pronto]")).toBeAttached();
    await expect(dentro.locator("#palco")).not.toContainText("Error");
    const foto = () => quadro.screenshot().then((b) => b.toString("base64"));
    const antes = await foto();
    await expect.poll(async () => (await foto()) !== antes).toBe(true);
    await quadro.locator("xpath=ancestor::figure[1]").locator("[data-mo-toggle]").click();
    await page.waitForTimeout(200);
    const parado = await foto();
    await page.waitForTimeout(400);
    expect(await foto()).toBe(parado);
  }
  expect(falhas).toEqual([]);
});

// Contorno e preenchimento em dois textos sobrepostos reprovam na conferência do vídeo (content_overlap), e texto sem preenchimento reprova no contraste.
test("a peça texto-contorno desenha a palavra uma vez só, com contorno e preenchimento no mesmo texto", async ({ page }) => {
  for (const f of ["inteiro-motion.tokens.js", "inteiro-motion.js", "inteiro-pecas.js", "inteiro-texto.js"]) await page.addScriptTag({ url: `http://cena.test/${f}` });
  const r = await page.evaluate(() => {
    const tl: any = { to: () => tl, fromTo: () => tl, set: () => tl };
    for (const texto of ["Padrão", "Virada"]) (window as any).InteiroPecas.criar("texto-contorno", tl, "#palco", 0, { texto, apoio: "" });
    return Array.from(document.querySelectorAll("#palco text")).map((n) => {
      const id = /^url\(#(.+)\)$/.exec(n.getAttribute("fill")!)?.[1] ?? "", paradas = Array.from(document.querySelectorAll(`[id="${id}"] stop`));
      return { texto: n.textContent, contorno: Number(n.getAttribute("stroke-width")) > 0 && !!n.getAttribute("stroke"), paradas: paradas.map((p) => p.getAttribute("stop-opacity")) };
    });
  });
  expect(r).toEqual(["Padrão", "Virada"].map((texto) => ({ texto, contorno: true, paradas: ["1", "0"] })));
});
