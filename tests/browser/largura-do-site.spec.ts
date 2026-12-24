import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";

test.describe.configure({ mode: "default" });
const URL_BASE = "http://127.0.0.1:4188";
let server: ChildProcess;
test.beforeAll(async () => {
  server = spawn(process.execPath, ["scripts/serve-demo.mjs"], { cwd: fileURLToPath(new URL("../../", import.meta.url)), env: { ...process.env, HOST: "127.0.0.1", PORT: "4188" }, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
  await new Promise<void>((resolve, reject) => {
    const limite = setTimeout(() => reject(new Error("O servidor da documentação não subiu.")), 15000);
    server.once("error", reject);
    server.stdout!.once("data", () => { clearTimeout(limite); resolve(); });
  });
});
test.afterAll(() => { server?.kill(); });

const largura = (no: Element) => no.getBoundingClientRect().width;

test("a página usa a largura padrão e o texto corrido continua curto", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.goto(`${URL_BASE}/#/motion/overview`);
  await expect.poll(() => page.locator(".doc").evaluate(largura)).toBe(1120);
  const textos = await page.locator(".doc p").evaluateAll((nos) => nos.map((n) => n.getBoundingClientRect().width));
  expect(Math.max(...textos)).toBeLessThanOrEqual(672);
});

test("as amostras de cor aparecem em grade", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.goto(`${URL_BASE}/#/foundations/color`);
  await expect.poll(() => page.locator(".swatch-grid").evaluate((no) => getComputedStyle(no).gridTemplateColumns.split(" ").length)).toBe(4);
});

for (const [tela, colunas] of [[1366, 4], [1920, 7], [2560, 8]] as const) {
  test(`o catálogo mostra ${colunas} colunas em ${tela}px, sem rolagem lateral`, async ({ page }) => {
    await page.setViewportSize({ width: tela, height: 1000 });
    for (const rota of ["3d/catalog", "3d/geral"]) {
      await page.goto(`${URL_BASE}/#/${rota}`);
      const grade = page.locator(".obj-grade:visible").first();
      await expect.poll(() => grade.evaluate((no) => getComputedStyle(no).gridTemplateColumns.split(" ").length)).toBe(colunas);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  });
}

test("o painel do item 3D deixa escolher o instante, pausar e girar", async ({ page }) => {
  await page.goto(`${URL_BASE}/#/3d/geral`);
  await page.locator("button[data-obj]").first().click();
  const painel = page.locator("dialog.obj-painel"), quadro = () => painel.locator("canvas").evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  await expect(painel.locator("canvas")).toBeVisible();
  await painel.locator("[data-obj-instante]").fill("0.2");
  await expect(painel.locator("[data-obj-toca]")).toHaveText(/Reproduzir|Play/);
  const inicio = await quadro();
  await painel.locator("[data-obj-instante]").fill("2");
  const meio = await quadro();
  expect(meio).not.toBe(inicio);
  await painel.locator('[data-op="giro"]').fill("90");
  expect(await quadro()).not.toBe(meio);
});
