import { expect, test, type Page } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";

// Um servidor de porta fixa por arquivo: os testes daqui ficam num worker só.
test.describe.configure({ mode: "default" });
const URL_BASE = "http://127.0.0.1:4193";
let server: ChildProcess;
test.beforeAll(async () => {
  server = spawn(process.execPath, ["scripts/serve-demo.mjs"], { cwd: fileURLToPath(new URL("../../", import.meta.url)), env: { ...process.env, HOST: "127.0.0.1", PORT: "4193" }, windowsHide: true, stdio: ["ignore", "pipe", "inherit"] });
  await new Promise<void>((resolve, reject) => {
    const limite = setTimeout(() => reject(new Error("O servidor da documentação não subiu.")), 15000);
    server.once("error", reject);
    server.stdout!.once("data", () => { clearTimeout(limite); resolve(); });
  });
});
test.afterAll(() => { server?.kill(); });

const erros = (page: Page) => { const lista: string[] = []; page.on("pageerror", (e) => lista.push(e.message)); return lista; };
const semRolagem = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

for (const largura of [1280, 390]) {
  test(`o estúdio de personagens muda o desenho e o código em ${largura}px`, async ({ page }) => {
    const falhas = erros(page); await page.setViewportSize({ width: largura, height: 844 });
    await page.goto(`${URL_BASE}/#/motion/characters`);
    const tela = page.locator("[data-per-tela]"), codigo = page.locator("[data-per-codigo=pagina]");
    await expect(tela.locator("svg").first()).toBeVisible();
    await page.locator("[data-per-aba=tracos]").click(); await page.locator("[data-per-chave=penteado][data-per-valor=coque]").click();
    await expect(codigo).toContainText("penteado:coque");
    await page.locator("[data-per-aba=dois]").click(); await page.locator("[data-per-lados=briga]").click();
    await expect(tela.locator("clipPath")).not.toHaveCount(0); await expect(page.locator("[data-per-codigo=video]")).toContainText("--outro");
    expect(await semRolagem(page)).toBe(true); expect(falhas).toEqual([]);
    await expect(page.locator("main img[src*='assets/motion/']")).toHaveCount(0);
  });

  test(`a galeria de cenários troca o lugar, o estado e o código em ${largura}px`, async ({ page }) => {
    const falhas = erros(page); await page.setViewportSize({ width: largura, height: 844 });
    await page.goto(`${URL_BASE}/#/motion/scene`);
    const galeria = page.locator("[data-cenarios]"); await galeria.scrollIntoViewIfNeeded();
    await page.locator("[data-cen-estado=ruptura]").click();
    await expect(galeria).toContainText('estado: "ruptura"');
    await page.locator("[data-cen-estado=inteiro]").click();
    await expect(galeria).not.toContainText('estado: "ruptura"');
    expect(await semRolagem(page)).toBe(true); expect(falhas).toEqual([]);
    await expect(page.locator("main img[src*='assets/motion/']")).toHaveCount(0);
  });
}

test("os gestos e os objetos principais tocam ao vivo", async ({ page }) => {
  const falhas = erros(page);
  const abre = (item: string, assunto = 0) => page.goto(`${URL_BASE}/apps/demo/kit/cena.html?palco=2d&item=${item}&assunto=${assunto}`), palco = page.locator("#palco");
  await abre("gesto-impacto"); await expect(palco).toContainText("das senhas se repetem"); await expect(palco).toContainText(/\d+\s*%/);
  await abre("gesto-mergulhar"); for (const nome of ["Site", "Estoque", "Pedidos", "Banco"]) await expect(palco).toContainText(nome);
  // O objeto em 3D só vale se algo foi pintado no palco.
  await abre("objeto-principal", 3);
  await expect.poll(() => palco.evaluate((no) => Array.from(no.querySelectorAll("canvas")).some((c) => { const q = document.createElement("canvas"); q.width = 80; q.height = 45; const x = q.getContext("2d")!; x.drawImage(c, 0, 0, 80, 45); return x.getImageData(0, 0, 80, 45).data.some((v, n) => n % 4 === 3 && v > 0); })), { timeout: 20000 }).toBe(true);
  expect(falhas).toEqual([]);
});
