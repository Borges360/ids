import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { itensDaCena } from "../../packages/motion/src/mecanismos.js";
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
    for (const f of new Set(["inteiro-motion.tokens.js", ...arquivos, ...arquivosDaCena({ dimensao })])) await page.addScriptTag({ url: `http://cena.test/${f}` });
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
          copia.querySelectorAll<HTMLElement>("*").forEach((n) => { if (n.style.visibility === "hidden" || n.style.display === "none" || n.getAttribute("opacity") === "0") n.replaceWith("oculto"); });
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
  await expect(page.locator(".cena-cartao")).toHaveCount(itensDaCena.length);
  const quadros = page.locator("iframe.in-mo-cena"), cartao = page.locator('[data-cena-item="mecanismo-fila"]'), quadro = cartao.locator("iframe"), dentro = quadro.contentFrame();
  await expect.poll(() => quadros.count()).toBeGreaterThan(0);
  await expect(quadro).toHaveCount(0);
  await cartao.locator(".in-mo-stage").scrollIntoViewIfNeeded();
  await expect(dentro.locator('html[data-pronto="2d"]')).toBeAttached();
  const antes = await cartao.locator("details pre code").textContent();
  await cartao.locator("[data-cena-assunto]").selectOption("1");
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
