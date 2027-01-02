// @ts-expect-error módulo do site, sem tipos
import { itensAoVivo } from "../../apps/demo/content/cena-gestos.js";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { codigoDoExemplo, itensDaCena, objetosDoCodigo } from "../../packages/motion/src/mecanismos.js";
import { getMotion } from "../../packages/agent-core/src/motion.ts";
import { arquivos, arquivosDaCena } from "../../packages/motion/src/pecas.js";

const RAIZ = new URL("../../", import.meta.url), ASSETS = new URL("packages/motion/hyperframes/assets/", RAIZ);
const TIPOS: Record<string, string> = { js: "text/javascript", css: "text/css", html: "text/html", svg: "image/svg+xml" };
const tipo = (nome: string) => TIPOS[nome.split(".").pop()!] ?? "application/octet-stream";
test.describe.configure({ mode: "parallel" });

const PARTES = 4;
for (const dimensao of ["2d", "3d"] as const) for (let parte = 0; parte < PARTES; parte++) {
  test(`o catálogo pinta no palco ${dimensao}, e o quadro não depende do anterior (${parte + 1} de ${PARTES})`, async ({ page }) => {
    test.setTimeout(90_000);
    const erros: string[] = [], itens = itensDaCena.filter((_, i) => i % PARTES === parte);
    page.on("pageerror", (e) => erros.push(e.message));
    await page.route("http://cena.test/**", (r) => {
      const nome = new URL(r.request().url()).pathname.slice(1);
      if (nome === "") return r.fulfill({ contentType: "text/html", body: '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="inteiro-brand.css"><div id="palco" style="transform-origin:0 0"></div>' });
      try { return r.fulfill({ contentType: tipo(nome), body: readFileSync(nome === "catalogo.js" ? new URL("packages/motion/src/mecanismos.js", RAIZ) : new URL(nome, ASSETS)) }); } catch { return r.fulfill({ status: 404 }); }
    });
    await page.goto("http://cena.test/");
    for (const f of new Set(["inteiro-motion.tokens.js", ...arquivos, ...arquivosDaCena({ dimensao, objetos: itens.flatMap((x) => x.exemplos.flatMap((e) => [...objetosDoCodigo(codigoDoExemplo(e), "2d"), ...objetosDoCodigo(codigoDoExemplo(e), dimensao)])) })])) await page.addScriptTag({ url: `http://cena.test/${f}` });
    for (const x of itens) {
      const montado = await page.evaluate(async ({ item, dimensao }) => {
        const { itensDaCena } = await import("http://cena.test/catalogo.js" as string), x = itensDaCena.find((q: any) => q.item === item), palco = document.querySelector<HTMLElement>("#palco")!;
        const velho = palco.querySelector("canvas"); (velho?.getContext("webgl2") as any)?.getExtension("WEBGL_lose_context")?.loseContext(); palco.replaceChildren();
        Object.assign(palco.style, { width: `${x.quadro.largura}px`, height: `${x.quadro.altura}px`, transform: `scale(${640 / x.quadro.largura})` });
        // Todos os assuntos precisam chegar ao primeiro quadro: é ali que o motor avisa de peça que nunca aparece.
        const falhas: string[] = [];
        for (const e of x.exemplos.slice(1)) { const no = document.createElement("div"); Object.assign(no.style, { width: palco.style.width, height: palco.style.height, position: "absolute", visibility: "hidden" }); document.body.append(no); try { const c = (window as any).InteiroCena.criar(no, { dimensao: "2d", segundos: e.segundos }); e.montar(c); c.pintar(0); c.pintar(e.segundos); } catch (erro) { falhas.push(`${e.assunto.pt}: ${erro}`); } no.remove(); }
        const c = ((window as any).cena = (window as any).InteiroCena.criar(palco, { dimensao, segundos: x.exemplos[0].segundos })); x.exemplos[0].montar(c); c.pintar(0);
        await document.fonts.load("500 40px Recursive"); await document.fonts.ready; await new Promise((ok) => setTimeout(ok, 150));
        return falhas;
      }, { item: x.item, dimensao });
      expect(montado, x.item).toEqual([]);
      const s = x.exemplos[0]!.segundos, foto = async (t: number) => {
        const desenho = await page.evaluate((t) => {
          (window as any).cena.pintar(t);
          const copia = document.querySelector("#palco")!.cloneNode(true) as HTMLElement;
          copia.querySelectorAll<HTMLElement>("*").forEach((n) => { if (n.style.visibility === "hidden" || n.getAttribute("visibility") === "hidden" || n.style.display === "none" || n.getAttribute("opacity") === "0") n.replaceWith("oculto"); });
          return copia.innerHTML;
        }, t);
        // No 2D compara o desenho visível: a foto varia em pixels de suavização conforme o navegador reaproveita a pintura. No 3D, a foto.
        return dimensao === "2d" ? desenho : (await page.screenshot({ clip: { x: 0, y: 0, width: 640, height: 360 } })).toString("base64");
      };
      const ts = [s * 0.35, s * 0.62, s - 0.3], frio: string[] = [];
      for (const t of ts) frio.push(await foto(t));
      expect(new Set(frio).size, x.item).toBeGreaterThan(1);
      for (const i of [2, 0, 1]) { await page.evaluate((s) => { const c = (window as any).cena; c.pintar(s); c.pintar(0); }, s); expect((await foto(ts[i]!)) === frio[i], `${x.item} em ${ts[i]} s`).toBe(true); }
    }
    expect(erros).toEqual([]);
  });
}

test("a página do catálogo monta só o que aparece, e troca de assunto e de palco", async ({ page }) => {
  test.setTimeout(60_000);
  const falhas: string[] = [];
  page.on("pageerror", (e) => falhas.push(e.message));
  await page.route("http://site.test/**", (r) => {
    const nome = new URL(r.request().url()).pathname.slice(1) || "apps/demo/index.html";
    try { return r.fulfill({ contentType: tipo(nome), body: readFileSync(new URL(nome, RAIZ)) }); } catch { if (/\/(kit|content)\//.test(nome)) falhas.push(`404 ${nome}`); return r.fulfill({ status: 404 }); }
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://site.test/#/motion/scene");
  await expect(page.locator(".cena-cartao")).toHaveCount(itensDaCena.length + itensAoVivo.length);
  const quadros = page.locator("iframe.in-mo-cena"), cartao = page.locator('[data-cena-item="mecanismo-fila"]'), quadro = cartao.locator("iframe"), dentro = quadro.contentFrame();
  await expect.poll(() => quadros.count()).toBeGreaterThan(0);
  await expect(quadro).toHaveCount(0);
  await cartao.locator(".in-mo-stage").scrollIntoViewIfNeeded();
  await expect(dentro.locator('html[data-pronto="2d"]')).toBeAttached();
  const antes = await cartao.locator("details pre code").textContent();
  await cartao.locator("[data-cena-assunto]").selectOption("1");
  await expect(dentro.locator('html[data-pronto="2d"]')).toBeAttached();
  expect(await cartao.locator("details pre code").textContent()).not.toBe(antes);
  await cartao.locator("[data-cena-dimensao]").selectOption("3d");
  await expect(dentro.locator('html[data-pronto="3d"]')).toBeAttached();
  await expect(dentro.locator("canvas")).toHaveCount(1);
  await page.locator('[data-cena-item="cena-grafico-funcao"] .in-mo-stage').scrollIntoViewIfNeeded();
  await expect(quadro).toHaveCount(0);
  expect(await quadros.count()).toBeLessThanOrEqual(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  // Trocar de idioma redesenha a página por outro caminho: as prévias precisam voltar.
  const idioma = page.locator("select").filter({ has: page.locator('option[value="pt-BR"]') }).first();
  await idioma.selectOption((await idioma.inputValue()) === "en" ? "pt-BR" : "en");
  await expect.poll(() => quadros.count()).toBeGreaterThan(0);
  expect(falhas).toEqual([]);
});

/** Os exemplos com objetos, desenhados de verdade: horizontal nos dois palcos e vertical nos modelos. */
for (const dimensao of ["2d", "3d"] as const) for (let parte = 0; parte < PARTES; parte++) {
  test(`os objetos agem dentro das cenas no palco ${dimensao} (${parte + 1} de ${PARTES})`, async ({ page }) => {
    test.setTimeout(90_000);
    const erros: string[] = [], itens = itensDaCena.filter((x) => x.recebeObjetos).filter((_, i) => i % PARTES === parte), codigos = itens.map((x) => codigoDoExemplo(x.exemplos.at(-1)!));
    page.on("pageerror", (e) => erros.push(e.message));
    await page.route("http://cena.test/**", (r) => {
      const nome = new URL(r.request().url()).pathname.slice(1);
      if (nome === "") return r.fulfill({ contentType: "text/html", body: '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="inteiro-brand.css"><div id="palco" style="transform-origin:0 0"></div>' });
      try { return r.fulfill({ contentType: tipo(nome), body: readFileSync(new URL(nome, ASSETS)) }); } catch { return r.fulfill({ status: 404 }); }
    });
    await page.goto("http://cena.test/");
    for (const f of new Set([...arquivos, ...arquivosDaCena({ dimensao, objetos: codigos.flatMap((c) => objetosDoCodigo(c, dimensao)) })])) await page.addScriptTag({ url: `http://cena.test/${f}` });
    for (const [i, x] of itens.entries()) for (const [largura, altura] of x.grupo === "modelo" ? [[1920, 1080], [1080, 1920]] as const : [[x.quadro.largura, x.quadro.altura]] as const) {
      const s = x.exemplos.at(-1)!.segundos, nome = `${x.item} ${largura} × ${altura}`;
      const partes = await page.evaluate(async ({ codigo, dimensao, s, largura, altura }) => {
        const palco = document.querySelector<HTMLElement>("#palco")!; palco.querySelectorAll("canvas").forEach((c) => (c.getContext("webgl2") as any)?.getExtension("WEBGL_lose_context")?.loseContext()); palco.replaceChildren();
        Object.assign(palco.style, { width: `${largura}px`, height: `${altura}px`, transform: `scale(${360 / altura})` });
        const c = ((window as any).cena = (window as any).InteiroCena.criar(palco, { dimensao, segundos: s, largura, altura })); new Function("cena", codigo)(c); c.pintar(0); await document.fonts.ready; await new Promise((ok) => setTimeout(ok, 120)); c.pintar(s - 0.3);
        return (window as any).InteiroCena.util.ordenados(c, false).concat((window as any).InteiroCena.util.ordenados(c, true)).filter((q: any) => q.tipo === "objeto").map((q: any) => ({ id: q.id, antes: c.estado(q.id, s * 0.5).tempo, fim: c.estado(q.id, s - 0.3).tempo }));
      }, { codigo: codigos[i]!, dimensao, s, largura: largura!, altura: altura! });
      expect(partes.length, nome).toBeGreaterThan(0);
      expect(partes.some((q: any) => q.fim > 0 && Number.isFinite(q.antes)), nome).toBe(true);
    }
    expect(erros).toEqual([]);
  });
}

for (const id of ["3d-geral-cadeado", "2d-geral-cadeado"]) test(`o painel de ${id} mostra o objeto numa cena e o roteiro dela`, async ({ page }) => {
  const falhas: string[] = [];
  page.on("pageerror", (e) => falhas.push(e.message));
  await page.route("http://site.test/**", (r) => {
    const nome = new URL(r.request().url()).pathname.slice(1) || "apps/demo/index.html";
    try { return r.fulfill({ contentType: tipo(nome), body: readFileSync(new URL(nome, RAIZ)) }); } catch { return r.fulfill({ status: 404 }); }
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`http://site.test/#/${id.slice(0, 2)}/geral/cadeado`);
  const painel = page.locator("dialog.obj-painel"), quadro = painel.locator(".obj-na-cena iframe");
  await expect(painel).toBeVisible();
  await expect(painel.locator('[data-obj-codigo="cena"]')).toContainText(`objeto: "${id}"`);
  await quadro.scrollIntoViewIfNeeded();
  await expect(quadro.contentFrame().locator(`html[data-pronto="${id.slice(0, 2)}"]`)).toBeAttached();
  const pausa = painel.locator(".obj-na-cena [data-mo-toggle]"); await pausa.click(); await expect(pausa).toHaveAttribute("aria-pressed", "true");
  expect(falhas).toEqual([]);
});

/** Quem segue o MCP carrega só os scripts que ele devolveu: página limpa, essa lista e nada mais. */
const PEDIDOS = [...itensDaCena.map((x) => x.item), "coração", "roubam a senha mas o código no celular barra", "a encomenda para na fila"];
for (const dimensao of ["2d", "3d"] as const) for (let parte = 0; parte < PARTES; parte++) {
  test(`o ponto de partida do MCP roda só com os scripts que ele lista, no palco ${dimensao} (${parte + 1} de ${PARTES})`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.route("http://cena.test/**", (r) => {
      const nome = new URL(r.request().url()).pathname.slice(1);
      if (nome === "") return r.fulfill({ contentType: "text/html", body: '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="inteiro-brand.css"><div id="palco" style="width:1920px;height:1080px"></div>' });
      try { return r.fulfill({ contentType: tipo(nome), body: readFileSync(new URL(nome, ASSETS)) }); } catch { return r.fulfill({ status: 404 }); }
    });
    const falhas: string[] = []; let pedido = "";
    page.on("pageerror", (e) => falhas.push(`${pedido}: ${e.message}`));
    for (pedido of PEDIDOS.filter((_, i) => i % PARTES === parte)) {
      const { code, scripts, seconds = 6 } = (getMotion({ query: pedido }) as any).sceneStart;
      await page.goto("http://cena.test/");
      for (const f of scripts[dimensao]) await page.addScriptTag({ url: `http://cena.test/${f}` });
      const erro = await page.evaluate(async ({ code, dimensao, seconds }) => {
        try { const c = (window as any).InteiroCena.criar(document.querySelector("#palco"), { dimensao, segundos: seconds, largura: 1920, altura: 1080 }); new Function("cena", code)(c); for (const t of [0, seconds / 2, seconds]) c.pintar(t); return ""; } catch (e) { return (e as Error).message; }
      }, { code, dimensao, seconds });
      if (erro) falhas.push(`${pedido}: ${erro}`);
    }
    expect(falhas).toEqual([]);
  });
}
