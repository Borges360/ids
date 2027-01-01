import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { arquivos, arquivosDaCena } from "../../packages/motion/src/pecas.js";

// O estilo de vídeo medido no desenho: cenário com luz, objeto que se destaca, quadro que nunca congela e render que se repete.
const ASSETS = new URL("../../packages/motion/hyperframes/assets/", import.meta.url);
const TIPOS: Record<string, string> = { js: "text/javascript", css: "text/css" }, OBJETO = "3d-tecnologia-placa-de-video";
/* eslint-disable @typescript-eslint/no-explicit-any */
async function abrir(page: Page) {
  await page.setViewportSize({ width: 540, height: 960 });
  await page.route("http://cena.test/**", (r) => {
    const nome = new URL(r.request().url()).pathname.slice(1);
    if (nome === "") return r.fulfill({ contentType: "text/html", body: '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="inteiro-brand.css"><style>body{margin:0}</style><div id="palco" style="width:540px;height:960px"></div>' });
    try { return r.fulfill({ contentType: TIPOS[nome.split(".").pop()!] ?? "application/octet-stream", body: readFileSync(new URL(nome, ASSETS)) }); } catch { return r.fulfill({ status: 404 }); }
  });
  await page.goto("http://cena.test/");
  for (const f of new Set(["inteiro-motion.tokens.js", ...arquivos, ...arquivosDaCena({ dimensao: "2d", objetos: [OBJETO] })])) await page.addScriptTag({ url: `http://cena.test/${f}` });
}
const montar = (page: Page, cenario: string, objeto: string | null) => page.evaluate(async ({ cenario, objeto }) => {
  const palco = document.querySelector("#palco")!; palco.replaceChildren(); const c = ((window as any).cena = (window as any).InteiroCena.criar(palco, { dimensao: "2d", segundos: 6, largura: 540, altura: 960 })); c.cenario(cenario);
  if (objeto) c.objeto("o", { x: 270, y: 380, w: 500, h: 360, objeto, visivel: true });
  c.pintar(0); await document.fonts.ready; await new Promise((ok) => setTimeout(ok, 150));
}, { cenario, objeto });
const foto = async (page: Page, t: number) => { await page.evaluate((t) => (window as any).cena.pintar(t), t); return page.locator("#palco").screenshot(); };
/** Cada ponto da foto: brilho e saturação, de 0 a 1. */
const pontos = (page: Page, png: Buffer) => page.evaluate(async (b64) => {
  const i = new Image(); i.src = `data:image/png;base64,${b64}`; await i.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const q = c.getContext("2d")!; q.drawImage(i, 0, 0, 108, 192); const d = q.getImageData(0, 0, 108, 192).data;
  return Array.from({ length: 108 * 192 }, (_, k) => { const [r, g, b] = [d[k * 4]! / 255, d[k * 4 + 1]! / 255, d[k * 4 + 2]! / 255], mx = Math.max(r, g, b), mn = Math.min(r, g, b); return [0.2126 * r + 0.7152 * g + 0.0722 * b, mx ? (mx - mn) / mx : 0, Math.round(r * 32) * 10000 + Math.round(g * 32) * 100 + Math.round(b * 32)]; });
}, png.toString("base64"));
const media = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

test("todo cenário tem luz, e o objeto se destaca dele", async ({ page }) => {
  await abrir(page);
  for (const cenario of ["estudio", "bancada", "sala-de-maquinas", "grade-tecnica", "papel", "palco"]) {
    await montar(page, cenario, null); const fundo = await pontos(page, await foto(page, 2)), faixas = new Map<number, number>();
    for (const [, , cor] of fundo) faixas.set(cor!, (faixas.get(cor!) ?? 0) + 1);
    expect(Math.max(...faixas.values()) / fundo.length, `${cenario}: faixa de uma cor só`).toBeLessThan(0.3);
    await montar(page, cenario, OBJETO); const com = await pontos(page, await foto(page, 2)), dentro = com.map((p, i) => [p, fundo[i]!] as const).filter(([a, b]) => Math.abs(a[0]! - b[0]!) + Math.abs(a[1]! - b[1]!) > 0.06);
    expect(dentro.length, cenario).toBeGreaterThan(900);
    // No claro o destaque é por escuro; nos demais, o objeto tem partes bem mais claras que o fundo em volta.
    const brilho = dentro.map(([a]) => a[0]!).sort((a, b) => a - b), alto = brilho[Math.floor(brilho.length * 0.85)]!, baixo = brilho[Math.floor(brilho.length * 0.15)]!, f = media(fundo.map((p) => p[0]!));
    if (cenario === "papel") expect(f - baixo, cenario).toBeGreaterThan(0.25); else expect(alto - f, cenario).toBeGreaterThan(0.12);
  }
});

test("seis segundos sem gesto não repetem quadro, e dois renders saem idênticos", async ({ page }) => {
  await abrir(page); const volta = async () => { await montar(page, "estudio", OBJETO); const fs: string[] = []; for (let t = 0.1; t < 6; t += 0.45) fs.push((await foto(page, t)).toString("base64")); return fs; };
  const a = await volta(), b = await volta(); expect(new Set(a).size).toBe(a.length); expect(b.map((x, i) => x === a[i])).toEqual(a.map(() => true));
});

test("tirar partes da frente mostra o que há atrás, e devolvê-las refaz o objeto", async ({ page }) => {
  await abrir(page); await montar(page, "estudio", OBJETO);
  const igual = await page.evaluate(() => { const c = (window as any).cena; c.esconder(["o.carcaca", "o.ventoinhas"], 1, { dur: 0.5 }); c.mostrar(["o.carcaca", "o.ventoinhas"], 3, { dur: 0.5 }); const x = c.achar ? c.achar("o").x3 : null; const ve = (t: number) => { c.pintar(t); return x.partes.carcaca.fora.visible; }; return [ve(0.5), ve(2.5), ve(4.5), ve(0.5)]; });
  expect(igual).toEqual([true, false, true, true]);
});
