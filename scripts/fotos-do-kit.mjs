#!/usr/bin/env node
// Fotos da documentação de Motion: os níveis de texto, em pé e deitado. Saem do próprio kit, em apps/demo/assets/motion/.
// Cenários, gestos, objetos e personagens são vivos no site (apps/demo/cenarios.js, cena.js e personagens.js) e não usam foto.
//
//   npm run motion:fotos            todas
//   npm run motion:fotos -- em-pe   só as que têm "em-pe" no nome
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { arquivos, arquivosDaCena } from "../packages/motion/src/pecas.js";

const root = fileURLToPath(new URL("../", import.meta.url)), assets = join(root, "packages/motion/hyperframes/assets"), saida = join(root, "apps/demo/assets/motion"), filtro = process.argv[2] ?? "";
const folhas = {
  "niveis-em-pe": { cols: 1, w: 540, itens: [niveis(1080, 1920)] },
  "niveis-deitado": { cols: 1, w: 960, itens: [niveis(1920, 1080)] },
};
function niveis(W, H) {
  const T = H > W ? [["impacto", "83 °C", 0.2], ["titulo", "Calor demais", 0.36], ["rotulo", "Ventoinha", 0.47], ["nota", "medido em laboratório", 0.55], ["legenda", "o chip esquenta", 0.72]] : [["impacto", "83 °C", 0.3], ["titulo", "Calor demais", 0.55], ["rotulo", "Ventoinha", 0.72], ["nota", "medido em laboratório", 0.85]];
  return { W, H, legenda: `${W} × ${H}`, codigo: `const P = InteiroPecas; InteiroCenarios.criar(no, { nome: "estudio", largura: W, altura: H }); ${JSON.stringify(T)}.forEach(([n, s, y]) => { const a = P.ajustar(s, n, InteiroMotion.tokens.type[H > W ? "portrait" : "landscape"], W * 0.78, 2, "níveis"), d = document.createElement("div"); d.style.cssText = \`position:absolute;left:0;right:0;top:\${y * H}px;transform:translateY(-50%);text-align:center;color:var(--in-color-text-primary);font:\${a.peso} \${a.f}px/\${a.entrelinha} var(--in-font-family-sans);letter-spacing:\${a.letra}em\`; d.textContent = a.linhas.join(" "); const e = document.createElement("div"); e.style.cssText = "font:600 26px var(--in-font-family-sans);letter-spacing:0;color:var(--in-color-identity-primary)"; e.textContent = n + " · " + a.f + " px"; d.append(e); no.append(d); });` };
}

const TIPO = { ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const srv = createServer(async (req, res) => {
  const c = req.url.split("?")[0];
  try { const d = c === "/" ? '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/inteiro-brand.css"><body style="margin:0;background:#16141a">' : await readFile(join(assets, c)); res.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html" }); res.end(d); } catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
await mkdir(saida, { recursive: true });
const navegador = await chromium.launch(), page = await navegador.newPage();
let falhou = false;
try {
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  for (const f of new Set(["inteiro-motion.tokens.js", ...arquivos, ...arquivosDaCena({ dimensao: "2d" })])) await page.addScriptTag({ url: `/${f}` });
  await page.evaluate(async () => { await document.fonts.load("900 40px Recursive"); await document.fonts.ready; });
  for (const [nome, { cols = 5, w = 288, itens }] of Object.entries(folhas)) {
    if (!nome.includes(filtro)) continue;
    const r = await page.evaluate(async ({ cols, w, itens }) => {
      document.body.replaceChildren(); let x = 0, y = 0, alto = 0; const erros = [];
      for (const [i, it] of itens.entries()) {
        const k = w / it.W; if (i && i % cols === 0) { y += alto + 34; x = 0; alto = 0; }
        const f = document.createElement("div"), no = document.createElement("div"), l = document.createElement("div");
        f.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${it.H * k}px;overflow:hidden`; no.style.cssText = `position:relative;width:${it.W}px;height:${it.H}px;transform:scale(${k});transform-origin:0 0`; no.setAttribute("data-in-quadro-inteiro", "");
        l.style.cssText = `position:absolute;left:${x}px;top:${y + it.H * k + 6}px;width:${w}px;text-align:center;color:var(--in-color-text-secondary);font:500 15px var(--in-font-family-sans)`; l.textContent = it.legenda; f.append(no); document.body.append(f, l);
        try { await new Function("no", "W", "H", `return (async () => { ${it.codigo} })()`)(no, it.W, it.H); } catch (e) { erros.push(e.message); }
        x += w + 4; alto = Math.max(alto, it.H * k);
      }
      return { erros, w: cols * (w + 4) - 4, h: Math.ceil(y + alto + 34) };
    }, { cols, w, itens });
    if (r.erros.length) { falhou = true; console.error(`${nome}: ${r.erros[0]}`); continue; }
    await page.setViewportSize({ width: r.w, height: r.h }); await page.screenshot({ path: join(saida, `${nome}.jpg`), type: "jpeg", quality: 80 }); console.log(`${nome}.jpg`);
  }
} finally { await navegador.close(); srv.close(); }
if (falhou) process.exitCode = 1;
