import { expect, test } from "@playwright/test";
import axe from "axe-core";
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";

// Um servidor de porta fixa por arquivo: os testes daqui ficam num worker só.
test.describe.configure({ mode: "default" });
const URL_BASE = "http://127.0.0.1:4190";
let server: ChildProcess;
test.beforeAll(async () => {
  server = spawn(process.execPath, ["scripts/serve-demo.mjs"], {
    cwd: fileURLToPath(new URL("../../", import.meta.url)),
    env: { ...process.env, HOST: "127.0.0.1", PORT: "4190" },
    windowsHide: true,
    stdio: ["ignore", "pipe", "ignore"],
  });
  await new Promise<void>((resolve, reject) => {
    const limite = setTimeout(
      () => reject(new Error("O servidor da documentação não subiu.")),
      15000,
    );
    server.once("error", reject);
    server.stdout!.once("data", () => {
      clearTimeout(limite);
      resolve();
    });
  });
});
test.afterAll(() => {
  server?.kill();
});

test("o índice começa fechado no celular, abre no toque e volta a abrir em tela larga", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${URL_BASE}/#/introduction/overview`);
  const indice = page.locator(".toc-panel");
  await expect(indice).not.toHaveAttribute("open");
  await indice.locator("summary").click();
  await expect(indice).toHaveAttribute("open");
  await indice.locator("summary").click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(indice).toHaveAttribute("open");
});

for (const rota of ["introduction/overview", "introduction/principles"])
  test(`${rota}: a tabela só recebe foco quando rola, e o axe não acusa nada`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto(`${URL_BASE}/#/${rota}`);
    const tabela = page.locator(".table-wrap").first();
    await expect(tabela).toHaveAttribute("tabindex", "0");
    await page.addScriptTag({ content: axe.source });
    const violacoes = await page.evaluate(async () => {
      const { axe: motor } = window as unknown as { axe: typeof axe };
      return (await motor.run()).violations.map(({ id }) => id);
    });
    expect(violacoes).toEqual([]);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(tabela).not.toHaveAttribute("tabindex");
  });
