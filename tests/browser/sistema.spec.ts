import { test, expect, type Page } from "@playwright/test";
import axe from "axe-core";

const open = async (
  page: Page,
  story: string,
  {
    theme = "dark",
    density = "focus",
    direction = "ltr",
    width = 1440,
    height = 860,
  } = {},
) => {
  await page.setViewportSize({ width, height });
  await page.goto(
    `/iframe.html?id=biblioteca-sistema--${story}&viewMode=story&globals=theme:${theme};density:${density};direction:${direction}`,
  );
  await page
    .locator("#storybook-root :is(h1, h2, input, select, [role=tab], nav a)")
    .first()
    .waitFor({ state: "attached" });
  await page.evaluate(() => document.fonts.ready);
};
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const violations = async (page: Page) => {
  await page.addScriptTag({ content: axe.source });
  return page.evaluate(async () => {
    /* O Storybook também roda o axe ao abrir; espera a vez. */
    for (let attempt = 0; ; attempt++)
      try {
        const { violations } = await (window as any).axe.run(
          document.getElementById("storybook-root"),
        );
        return violations.map((v: any) => [
          v.id,
          v.nodes.map((n: any) => n.target),
        ]);
      } catch (error) {
        if (attempt > 50 || !String(error).includes("already running"))
          throw error;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
  });
};
const SCREENS = [
  "shell",
  "shell-rail",
  "shell-minimal",
  "sections",
  "sections-links",
  "sections-last",
  "file",
  "calendar-month",
  "calendar-empty",
  "calendar-loading",
  "calendar-failed",
  "calendar-english",
  "theme",
];
for (const theme of ["dark", "light", "contrast-dark", "contrast-light"])
  for (const [width, density] of [
    [320, "calm"],
    [1000, "calm"],
    [1440, "focus"],
  ] as const)
    test(`peças de sistema acessíveis e sem rolagem lateral: ${theme}, ${width} px`, async ({
      page,
    }) => {
      test.slow();
      for (const screen of SCREENS) {
        await open(page, screen, { theme, density, width });
        expect(await overflow(page), screen).toBeLessThanOrEqual(0);
        expect(await violations(page), screen).toEqual([]);
      }
    });

test("menu do celular: foco entra, Escape devolve e o fundo fecha", async ({
  page,
}) => {
  await open(page, "shell", { width: 390, height: 760 });
  const toggle = page.getByRole("button", { name: "Abrir menu" });
  const link = page.getByRole("link", { name: "Vídeos" });
  await expect(link).toBeHidden();
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Fechar menu" })).toBeFocused();
  await expect(link).toBeVisible();
  expect(
    await page.locator(".in-system__work").evaluate((e: HTMLElement) => e.inert),
  ).toBe(true);
  expect(await violations(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(link).toBeHidden();

  await toggle.click();
  await page.mouse.click(370, 500);
  await expect(link).toBeHidden();

  await toggle.click();
  await link.click();
  await expect(link).toBeHidden();
  expect(page.url()).toContain("#videos");
});
test("menu aberto em tela que alarga não deixa a página travada", async ({
  page,
}) => {
  await open(page, "shell", { width: 390 });
  await page.getByRole("button", { name: "Abrir menu" }).click();
  await page.setViewportSize({ width: 1440, height: 860 });
  await expect(page.getByRole("button", { name: "Exportar" })).toBeEnabled();
  await expect
    .poll(() =>
      page
        .locator(".in-system__work")
        .evaluate((e: HTMLElement) => e.inert),
    )
    .toBe(false);
});
test("casca: uma área principal, item atual e página na largura toda", async ({
  page,
}) => {
  await open(page, "shell");
  await expect(page.locator("main")).toHaveCount(1);
  await expect(page.locator("nav [aria-current=page]")).toHaveText("Calendário");
  const [main, content] = await Promise.all(
    [".in-system__page", ".in-system__page > section"].map((s) =>
      page.locator(s).evaluate((e) => e.getBoundingClientRect().width),
    ),
  );
  expect(main! - content!).toBeLessThanOrEqual(64);
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Pular para o conteúdo" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});
test("barra só de ícones mantém os nomes e some fora da faixa média", async ({
  page,
}) => {
  const sidebar = page.locator(".in-system__sidebar");
  const width = () => sidebar.evaluate((e) => e.getBoundingClientRect().width);
  await open(page, "shell-rail", { width: 1000 });
  expect(await width()).toBeLessThanOrEqual(80);
  await expect(page.getByRole("link", { name: /^Vídeos/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Novo vídeo" })).toBeVisible();
  for (const item of await page.locator(".in-nav-item").all()) {
    const box = (await item.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
  }
  await page.setViewportSize({ width: 1440, height: 860 });
  expect(await width()).toBeGreaterThan(200);
});
test("cabeçalho do celular cabe em 64 px e o título longo não empurra a página", async ({
  page,
}) => {
  for (const story of ["shell", "shell-minimal"]) {
    await open(page, story, { width: 320, density: "calm" });
    const box = (await page.locator(".in-system__topbar").boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(64);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  }
});
test("título da página não se sobrepõe em duas linhas", async ({ page }) => {
  await open(page, "shell", { width: 320 });
  const [line, size] = await page.locator("main h1").evaluate((e) => {
    const style = getComputedStyle(e);
    return [parseFloat(style.lineHeight), parseFloat(style.fontSize)];
  });
  expect(line!).toBeGreaterThanOrEqual(size!);
});

test("abas: o que não cabe vai para Mais, e a atual fica à vista", async ({
  page,
}) => {
  await open(page, "sections", { width: 1440 });
  const list = page.getByRole("tablist", { name: "Seções de Dados" });
  const more = page.getByRole("button", { name: "Mais" });
  await expect(list.getByRole("tab")).toHaveCount(8);
  await expect(more).toHaveCount(0);

  await page.setViewportSize({ width: 320, height: 700 });
  await expect(more).toBeVisible();
  await expect(list.getByRole("tab", { selected: true })).toHaveText(
    "Fontes e rotinas",
  );
  await more.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Permissões" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  await expect(page.getByRole("button", { name: "Permissões" })).toBeHidden();

  await more.click();
  await page.getByRole("button", { name: "Permissões" }).click();
  const current = list.getByRole("tab", { selected: true });
  await expect(current).toHaveText("Permissões");
  await expect(current).toBeFocused();
  await expect(current).toBeInViewport();
  await expect(page.getByRole("heading", { name: "Permissões" })).toBeVisible();
});
test("abas: setas, Home e End, também da direita para a esquerda", async ({
  page,
}) => {
  for (const [direction, forward] of [
    ["ltr", "ArrowRight"],
    ["rtl", "ArrowLeft"],
  ] as const) {
    await open(page, "sections", { direction });
    const tab = (name: string) => page.getByRole("tab", { name });
    await tab("Fontes e rotinas").focus();
    await page.keyboard.press(forward);
    await expect(tab("Importações")).toBeFocused();
    await expect(tab("Importações")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("End");
    await expect(tab("Integrações")).toBeFocused();
    await page.keyboard.press("Home");
    await expect(tab("Visão geral")).toBeFocused();
  }
});
test("seções com endereço são links, e os dois níveis têm aparências diferentes", async ({
  page,
}) => {
  await open(page, "sections-links");
  await expect(
    page
      .getByRole("navigation", { name: "Seções de Dados" })
      .locator("[aria-current=page]"),
  ).toHaveText("Fontes e rotinas");
  const look = (selector: string) =>
    page.locator(selector).evaluate((e) => {
      const style = getComputedStyle(e);
      return [style.backgroundColor, style.borderBottomWidth];
    });
  const one = await look(".in-section-nav--1 [aria-current]");
  const two = await look(".in-section-nav--2 [aria-selected=true]");
  expect(one[0]).toBe("rgba(0, 0, 0, 0)");
  expect(two[0]).not.toBe("rgba(0, 0, 0, 0)");
  expect(parseFloat(one[1]!)).toBeGreaterThan(0);
  expect(parseFloat(two[1]!)).toBe(0);
});

test("arquivo: nome escolhido aparece, e limpar o formulário volta ao início", async ({
  page,
}) => {
  await open(page, "file", { width: 320 });
  const file = (name: string) => ({
    name,
    mimeType: "text/csv",
    buffer: Buffer.from("a"),
  });
  const many = page.getByLabel("Comprovantes");
  await many.setInputFiles([file("um.csv"), file("dois.csv")]);
  await expect(page.getByText("um.csv, dois.csv")).toBeVisible();
  await page
    .getByLabel("Planilha de vendas")
    .setInputFiles(file(`${"planilha-de-vendas".repeat(8)}.csv`));
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  await expect(page.getByLabel("Contrato")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.getByLabel("Contrato")).toHaveAccessibleDescription(
    "Escolha um arquivo PDF.",
  );
  await expect(page.getByLabel("Assinatura")).toBeDisabled();
  const target = (await many.boundingBox())!;
  expect(target.height).toBeGreaterThanOrEqual(44);
  await page.getByRole("button", { name: "Limpar" }).click();
  await expect(page.getByText("um.csv, dois.csv")).toHaveCount(0);
});
test("arquivo: o clique no botão abre a janela do sistema", async ({ page }) => {
  await open(page, "file");
  const chooser = page.waitForEvent("filechooser");
  await page.getByText("Escolher arquivos").click({ force: true });
  expect((await chooser).isMultiple()).toBe(true);
});

test("calendário: dias, hoje, mais itens e troca de mês", async ({ page }) => {
  await open(page, "calendar-month");
  const table = page.locator("#storybook-root").getByRole("table");
  await expect(table).toHaveAccessibleName(/janeiro de 2027/i);
  await expect(table.getByRole("columnheader").first()).toHaveText(
    /segunda-feira/,
  );
  await expect(table.locator("tbody tr")).toHaveCount(5);
  await expect(table.locator("[aria-current=date] time")).toHaveText("8");
  await expect(
    table.getByRole("link", {
      name: "12 de janeiro, 09:30 Gravação no laboratório Confirmada",
    }),
  ).toHaveAttribute("href", "#3");
  await expect(table.getByRole("link", { name: /^12 de janeiro/ })).toHaveCount(
    3,
  );
  await table.getByRole("button", { name: /^mais 2/ }).click();
  await expect(table.getByRole("link", { name: /^12 de janeiro/ })).toHaveCount(
    5,
  );
  await expect(table.getByRole("button", { name: /mostrar menos/ })).toBeFocused();

  await page.getByRole("button", { name: "Próximo mês" }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    /fevereiro de 2027/i,
  );
  await expect(page.getByText("Nada neste mês")).toBeVisible();
  // Fevereiro de 2027 começa numa segunda e ocupa quatro semanas certas.
  await expect(table.locator("tbody tr")).toHaveCount(4);
  await page.getByRole("button", { name: "Hoje" }).click();
  await page.getByRole("button", { name: "Mês anterior" }).click();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    /dezembro de 2026/i,
  );
});
test("calendário: lista por escolha e em espaço estreito", async ({ page }) => {
  await open(page, "calendar-month");
  await page.getByRole("button", { name: "Ver em lista" }).click();
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 3 })).toHaveCount(5);
  await expect(page.getByRole("link")).toHaveCount(9);
  await page.getByRole("button", { name: "Ver em grade" }).click();
  await expect(page.getByRole("table")).toHaveCount(1);

  await open(page, "calendar-month", { width: 320, density: "calm" });
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Ver em lista" })).toHaveCount(0);
  for (const item of await page.getByRole("link").all())
    expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});
test("calendário em outro idioma, com a semana no domingo", async ({ page }) => {
  await open(page, "calendar-english");
  await expect(page.getByRole("columnheader").first()).toHaveText(/Sunday/);
  await expect(
    page.getByRole("button", { name: /January 12, 9:30 AM Lab recording/ }),
  ).toBeVisible();
});

test("tema: segue o aparelho até a pessoa escolher, e a escolha fica", async ({
  page,
}) => {
  const canvas = () =>
    page.evaluate(
      () => getComputedStyle(document.documentElement).colorScheme,
    );
  await page.route("**/tema-prova", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><html lang="pt-BR" data-in-theme="auto"><head><link rel="stylesheet" href="/tema.css"><script src="/tema.js"></script></head><body><label>Tema <select data-in-theme-choice><option value="auto">Igual ao aparelho</option><option value="light">Claro</option><option value="dark">Escuro</option></select></label></body></html>',
    }),
  );
  await page.route("**/tema.css", (route) =>
    route.fulfill({ path: "packages/tokens/dist/css/inteiro.css" }),
  );
  await page.route("**/tema.js", (route) =>
    route.fulfill({ path: "packages/design-system/src/theme.js" }),
  );
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/tema-prova");
  expect(await canvas()).toBe("light");
  await page.emulateMedia({ colorScheme: "dark" });
  expect(await canvas()).toBe("dark");
  await page.getByLabel("Tema").selectOption("light");
  expect(await canvas()).toBe("light");
  await page.reload();
  expect(await canvas()).toBe("light");
  await expect(page.getByLabel("Tema")).toHaveValue("light");
  await page.getByLabel("Tema").selectOption("auto");
  expect(await canvas()).toBe("dark");
});
