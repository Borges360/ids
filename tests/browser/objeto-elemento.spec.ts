import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";

// Um servidor de porta fixa por arquivo: os testes daqui ficam num worker só.
test.describe.configure({ mode: "default" });
const URL_BASE = "http://127.0.0.1:4187";
let server: ChildProcess;
test.beforeAll(async () => {
  server = spawn(process.execPath, ["scripts/serve-demo.mjs"], { cwd: fileURLToPath(new URL("../../", import.meta.url)), env: { ...process.env, HOST: "127.0.0.1", PORT: "4187" }, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
  await new Promise<void>((resolve, reject) => {
    const limite = setTimeout(() => reject(new Error("O servidor da documentação não subiu.")), 15000);
    server.once("error", reject);
    server.stdout!.once("data", () => { clearTimeout(limite); resolve(); });
  });
});
test.afterAll(() => { server?.kill(); });

const KIT = "/apps/demo/kit/inteiro-elemento.js";
/** Pixels do desenho que não são o fundo: prova que algo apareceu. */
const pintado = (no: Element) => { const c = no.querySelector("canvas"); if (!c) return no.querySelectorAll("svg path").length; const q = document.createElement("canvas"); q.width = 80; q.height = 60; const x = q.getContext("2d")!; x.drawImage(c, 0, 0, 80, 60); const d = x.getImageData(0, 0, 80, 60).data; let n = 0; for (let i = 4; i < d.length; i += 4) if (Math.abs(d[i]! - d[0]!) > 24) n++; return n; };

test.beforeEach(async ({ page }) => {
  await page.route("**/teste-elemento", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><meta charset="utf-8"><script src="${KIT}"></script><div id="cena" style="width:320px"></div>` }));
  await page.goto(`${URL_BASE}/teste-elemento`);
});

test("a tag carrega o que precisa, desenha 3D e 2D e troca de item", async ({ page }) => {
  await page.evaluate(() => document.body.insertAdjacentHTML("beforeend", '<inteiro-objeto id="a" objeto="3d-castor-acenar" rotulo="Castor" style="width:320px"></inteiro-objeto><inteiro-objeto id="b" objeto="2d-geral-coracao" cores="principal:teal" style="width:320px"></inteiro-objeto>'));
  await expect(page.locator("#a canvas")).toHaveAttribute("aria-label", "Castor");
  await expect(page.locator("#b > div")).toHaveAttribute("aria-hidden", "true");
  await expect.poll(() => page.locator("#a").evaluate(pintado)).toBeGreaterThan(300);
  await expect.poll(() => page.locator("#b").evaluate(pintado)).toBeGreaterThanOrEqual(2);
  await page.locator("#a").evaluate((no) => no.setAttribute("objeto", "2d-castor-parado"));
  await expect(page.locator("#a svg")).toHaveCount(1);
  await expect(page.locator("#a canvas")).toHaveCount(0);
});

test("montar aceita a lista de parâmetros, atualiza, para num instante e desmonta", async ({ page }) => {
  const r = await page.evaluate(async () => {
    const api = (window as any).InteiroObjeto, alvo = document.querySelector("#cena")!;
    const cena = api.montar("#cena", { objeto: "2d-geral-coracao", tema: "papel", parado: true });
    await cena.pronto;
    cena.ir(1); const um = alvo.innerHTML.replace(/in2d-[\w-]+/g, ""); cena.ir(2); cena.ir(1); const igual = um === alvo.innerHTML.replace(/in2d-[\w-]+/g, "");
    await cena.atualizar({ tema: "noite" }); const mudou = um !== alvo.innerHTML.replace(/in2d-[\w-]+/g, "");
    const erros: string[] = [];
    for (const p of [{ objeto: "2d-geral-coracao", cor: "x" }, {}, { objeto: "2d-geral-coracao", velocidade: "abc" }]) try { api.montar("#cena", p); } catch (e) { erros.push((e as Error).message); }
    const falha = await api.montar("#cena", { objeto: "2d-geral-nao-existe" }).pronto.catch((e: Error) => e.message);
    cena.destruir();
    return { igual, mudou, erros, falha, resto: alvo.children.length };
  });
  expect(r).toMatchObject({ igual: true, mudou: true, resto: 0 });
  expect(r.erros).toHaveLength(3);
  expect(r.falha).toContain("não existe");
});

test("quem pediu menos movimento vê um quadro parado", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const [a, b] = await page.evaluate(async () => {
    const cena = (window as any).InteiroObjeto.montar("#cena", { objeto: "2d-castor-pular" }); await cena.pronto;
    const no = document.querySelector("#cena")!, foto = () => no.innerHTML.replace(/in2d-[\w-]+/g, ""), a = foto();
    await new Promise((s) => setTimeout(s, 400)); return [a, foto()];
  });
  expect(a).toBe(b);
});

test("a seção do castor abre com 3D e 2D vivos, os traços e o painel de uma animação", async ({ page }) => {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(`${URL_BASE}/#/castor/overview`);
  await expect(page.locator("[data-castor] canvas")).toBeVisible();
  await expect(page.locator("[data-castor] svg").first()).toBeVisible();
  await page.locator("[data-castor-pausa]").click();
  await expect(page.locator("[data-castor-pausa]")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".castor-tracos inteiro-objeto")).toHaveCount(13);
  await page.goto(`${URL_BASE}/#/3d/castor/acenar`);
  await expect(page.locator("dialog.obj-painel")).toBeVisible();
  await page.locator('dialog [data-op="traco"]').selectOption("aquarela");
  await expect(page.locator('dialog [data-obj-codigo="componente"]')).toContainText('traco="aquarela"');
  await expect(page.locator('dialog [data-obj-codigo="pagina"]')).toContainText('traco: "aquarela"');
  expect(erros).toEqual([]);
});

test("o catálogo mostra os itens em grade, lado a lado", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const rota of ["3d/castor", "2d/geral"]) {
    await page.goto(`${URL_BASE}/#/${rota}`);
    const grade = page.locator(".obj-categoria .obj-grade").first();
    await expect(grade).toBeVisible();
    // Regra geral de listas do site não pode vencer a grade do catálogo.
    expect(await grade.evaluate((el) => { const topos = Array.from(el.children, (item) => item.getBoundingClientRect().top); return [getComputedStyle(el).display, topos[0] === topos[1]]; }), rota).toEqual(["grid", true]);
  }
});
