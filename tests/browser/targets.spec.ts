import { readFileSync } from "node:fs";
import { test, expect, type Browser } from "@playwright/test";
import { inspectInteractionTargets } from "../../packages/visual/src/targets.ts";

const css = [
  "packages/tokens/dist/css/inteiro.css",
  "packages/design-system/src/components.css",
]
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");

async function button(
  browser: Browser,
  options: { density: string; touch?: boolean; width?: number; style?: string },
) {
  const context = await browser.newContext({
    viewport: { width: options.width ?? 1024, height: 768 },
    hasTouch: options.touch ?? false,
    isMobile: options.touch ?? false,
  });
  const page = await context.newPage();
  await page.setContent(
    `<!doctype html><html lang="pt-BR" data-in-theme="dark" data-in-density="${options.density}"><meta name="viewport" content="width=device-width"><style>${css}</style><body class="in-root"><button class="in-button" style="${options.style ?? ""}">Salvar</button></body></html>`,
  );
  const [target] = await inspectInteractionTargets(page);
  await context.close();
  return target!;
}

test("mouse em focus: 36 px", async ({ browser }) => {
  expect(await button(browser, { density: "focus" })).toMatchObject({
    targetHeight: 36,
    minimum: 36,
    undersized: false,
  });
});

for (const [name, options] of Object.entries({
  "toque em focus": { density: "focus", touch: true },
  "mouse em calm": { density: "calm" },
  "tela estreita em focus": { density: "focus", width: 375 },
}))
  test(`${name}: 44 px`, async ({ browser }) => {
    const target = await button(browser, options);
    expect(target).toMatchObject({ minimum: 44, undersized: false });
    expect(target.targetHeight).toBeGreaterThanOrEqual(44);
  });

test("abaixo de 36 px com mouse em focus continua reprovado", async ({
  browser,
}) => {
  const target = await button(browser, {
    density: "focus",
    style: "min-block-size:0;block-size:30px",
  });
  expect(target.undersized).toBe(true);
});
