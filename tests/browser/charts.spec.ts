import axe from "axe-core";
import { expect, test, type Page } from "@playwright/test";
import { PAGE, serveCharts } from "../helpers/charts-server.ts";

/* A página é servida com a política de segurança do Reelpost: sem estilo nem script em linha. */
let server: Awaited<ReturnType<typeof serveCharts>>;
test.beforeAll(async () => {
  server = await serveCharts();
});
test.afterAll(() => server.close());

const open = async (
  page: Page,
  { theme = "light", density = "focus", dir = "ltr" } = {},
) => {
  await page.addInitScript((theme) => {
    /* A escolha salva, lida por theme.js antes da primeira pintura. */
    localStorage.setItem("inteiro.theme", theme);
    (window as any).violations = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      (window as any).violations.push(`${e.violatedDirective} ${e.blockedURI}`),
    );
  }, theme);
  await page.goto(server.url + PAGE);
  await page.evaluate(
    ([density, dir]) => {
      const root = document.documentElement;
      root.dataset.inDensity = density;
      root.dir = dir!;
    },
    [density, dir],
  );
};
const chart = (page: Page, name: string) =>
  page.locator(`section[data-case="${name}"] .in-chart`);
const overflow = (page: Page) =>
  page.evaluate(() => ({
    page:
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
    charts: Array.from(
      document.querySelectorAll<HTMLElement>("section[data-case]"),
    )
      .filter((s) => s.scrollWidth > s.clientWidth + 1)
      .map((s) => s.dataset.case),
  }));

for (const theme of ["light", "dark", "contrast-light", "contrast-dark"])
  test(`axe e política de segurança no tema ${theme}`, async ({ page }) => {
    /* Sem a entrada: o contraste é medido com o desenho pronto. */
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await open(page, { theme });
    await page.evaluate(() =>
      document.querySelectorAll("details").forEach((d) => (d.open = true)),
    );
    /* Pelo protocolo do navegador, não por <script>: a política da página continua valendo. */
    await page.evaluate(axe.source);
    const { violations } = await page.evaluate(
      () => (window as any).axe.run() as Promise<axe.AxeResults>,
    );
    expect(
      violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target)]),
    ).toEqual([]);
    expect(await page.evaluate(() => (window as any).violations)).toEqual([]);
    expect(errors).toEqual([]);
  });

for (const width of [320, 768, 1440])
  test(`nada transborda em ${width} px, nos dois sentidos e densidades`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const density of ["calm", "focus"])
      for (const dir of ["ltr", "rtl"]) {
        await open(page, { density, dir });
        expect(await overflow(page), `${density} ${dir}`).toEqual({
          page: 0,
          charts: [],
        });
      }
  });

/* scrollWidth não vê texto que sai de um SVG: mede cada um, na fonte real. */
for (const [width, dir] of [
  [320, "ltr"],
  [320, "rtl"],
  [768, "ltr"],
  [1440, "ltr"],
] as const)
  test(`nenhum texto do desenho sai da caixa nem cobre outro em ${width} px ${dir}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const density of ["calm", "focus"]) {
      await open(page, { density, dir });
      await page.evaluate(() => document.fonts.ready);
      const found = await page.evaluate(() => {
        const out: string[] = [];
        let loaded = 0;
        document.fonts.forEach((f) => {
          if (f.status === "loaded") loaded++;
        });
        if (!loaded) out.push("fonte real não carregou");
        document
          .querySelectorAll<HTMLElement>("section[data-case]")
          .forEach((section) => {
            const card = section.getBoundingClientRect();
            const texts = Array.from(section.querySelectorAll("svg text"))
              .map((node) => ({
                text: node.textContent,
                box: node.getBoundingClientRect(),
                scroll: node.closest(".in-chart__scroll"),
              }))
              .filter((t) => t.box.width);
            texts.forEach((a, i) => {
              /* Na caixa que rola, conta o que a rolagem alcança. */
              const area = a.scroll?.getBoundingClientRect() ?? card;
              const more = a.scroll
                ? a.scroll.scrollWidth - a.scroll.clientWidth
                : 0;
              if (
                a.box.left < area.left - more - 1 ||
                a.box.right > area.right + more + 1
              )
                out.push(`${section.dataset.case}: "${a.text}" sai da caixa`);
              for (const b of texts.slice(i + 1)) {
                if (a.scroll !== b.scroll) continue;
                const x =
                  Math.min(a.box.right, b.box.right) -
                  Math.max(a.box.left, b.box.left);
                const y =
                  Math.min(a.box.bottom, b.box.bottom) -
                  Math.max(a.box.top, b.box.top);
                if (x > 1 && y > 4)
                  out.push(
                    `${section.dataset.case}: "${a.text}" × "${b.text}"`,
                  );
              }
            });
          });
        return out;
      });
      expect(found, density).toEqual([]);
    }
  });

test("o gráfico é uma parada de Tab; setas, Home, End e Esc funcionam", async ({
  page,
}) => {
  await open(page);
  const figure = chart(page, "pontos/normal");
  const items = figure.locator(".in-chart__item");
  const last = (await items.count()) - 1;
  await expect(figure.locator('.in-chart__item[tabindex="0"]')).toHaveCount(1);
  await items.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(items.nth(1)).toBeFocused();
  await expect(figure.locator(".in-chart__tip")).toBeVisible();
  await page.keyboard.press("End");
  await expect(items.nth(last)).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(items.nth(last)).toBeFocused();
  await page.keyboard.press("Home");
  await expect(items.first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(figure.locator(".in-chart__tip")).toBeHidden();
  await expect(items.first()).toBeFocused();
  /* Tab sai das marcas de uma vez. */
  await page.keyboard.press("Tab");
  await expect(figure.locator("summary")).toBeFocused();
  await items.nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#v2$/);
});

test("em RTL a seta segue o desenho", async ({ page }) => {
  await open(page, { dir: "rtl" });
  const time = chart(page, "pontos/normal").locator(".in-chart__item");
  await time.first().focus();
  await page.keyboard.press("ArrowLeft");
  await expect(time.nth(1)).toBeFocused();
  /* O tempo inverte; o eixo de número não. */
  const x = async (name: string, i: number) =>
    (await chart(page, name).locator(".in-chart__hit").nth(i).boundingBox())!.x;
  expect(await x("linha-do-tempo/normal", 0)).toBeGreaterThan(
    await x("linha-do-tempo/normal", 14),
  );
  const numbers = await chart(page, "dispersao/normal")
    .locator(
      '.in-chart__text[text-anchor="end"], .in-chart__text[text-anchor="start"]',
    )
    .evaluateAll((nodes) =>
      nodes.map((n) => [n.textContent, n.getBoundingClientRect().x] as const),
    );
  const at = (label: string) => numbers.find(([t]) => t === label)![1];
  expect(at("10")).toBeLessThan(at("1.000"));
});

test("a legenda destaca o grupo e desfaz", async ({ page }) => {
  await open(page);
  const figure = chart(page, "pontos/normal");
  const key = figure.getByRole("button", { name: "Controle" });
  await key.click();
  await expect(key).toHaveAttribute("aria-pressed", "true");
  await expect(
    figure.getByRole("button", { name: "Melhores" }),
  ).toHaveAttribute("aria-pressed", "false");
  await key.press("Enter");
  await expect(key).toHaveAttribute("aria-pressed", "false");
});

test("mudança por filtro é anunciada uma vez", async ({ page }) => {
  await open(page);
  const live = page.locator("[data-in-chart-live]");
  await expect(live).toHaveCount(1);
  await expect(live).toBeEmpty();
  await page.evaluate(() => {
    const text: string[] = ((window as any).spoken = []);
    const region = document.querySelector("[data-in-chart-live]")!;
    new MutationObserver(() => text.push(region.textContent!)).observe(region, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    /* Como faz o htmx: troca a figura inteira, duas vezes seguidas. */
    for (const summary of ["Primeiro filtro.", "Segundo filtro."]) {
      const old = document.querySelector(
        '[data-case="pontos/normal"] .in-chart',
      )!;
      const next = old.cloneNode(true) as Element;
      next.querySelector(".in-chart__summary")!.textContent = summary;
      old.replaceWith(next);
    }
  });
  await expect(live).toHaveText("Como foi cada vídeo?: Segundo filtro.");
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => (window as any).spoken)).toHaveLength(1);
});

test("sem JavaScript o gráfico é completo", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(server.url + PAGE);
  const figure = chart(page, "pontos/normal");
  await expect(figure.locator("svg.in-chart__canvas")).toBeVisible();
  await expect(figure.locator("a.in-chart__item[href]").first()).toBeVisible();
  await figure.locator("summary").click();
  await expect(figure.getByRole("table")).toBeVisible();
  await context.close();
});

test("alvo de 24 px com mouse e 44 px no toque", async ({ browser, page }) => {
  await open(page);
  const size = async (p: Page) =>
    (await chart(p, "pontos/normal")
      .locator(".in-chart__hit")
      .first()
      .boundingBox())!.width;
  expect(await size(page)).toBeCloseTo(24, 1);
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 800 },
  });
  const phone = await context.newPage();
  await open(phone);
  expect(await size(phone)).toBeCloseTo(44, 1);
  await context.close();
});

test("cores forçadas e movimento reduzido", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await open(page);
  const figure = chart(page, "pontos/normal");
  const fill = (selector: string) =>
    figure
      .locator(selector)
      .first()
      .evaluate((n) => getComputedStyle(n).fill);
  const plain = await fill(
    ".in-chart__item:not([data-in-emphasis]) .in-chart__mark",
  );
  expect(
    await fill(".in-chart__item[data-in-emphasis] .in-chart__mark"),
  ).not.toBe(plain);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test("em preto e branco as seis formas continuam distintas", async ({
  page,
}) => {
  await open(page);
  /* Desenha cada forma em preto, no tamanho real, e compara os pixels duas a duas. */
  const shapes = await page.evaluate(async () => {
    const { shapes } = await new Promise<{ shapes: string[][] }>((done) => {
      const seen = new Map<string, string>();
      document.querySelectorAll("symbol[id]").forEach((s) => {
        const name = s.id.split("-").at(-1)!;
        const d = s.querySelector("path")?.getAttribute("d");
        if (d && name !== "strike") seen.set(name, d);
      });
      done({ shapes: [...seen] });
    });
    return shapes.map(([name, d]) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 16;
      const g = canvas.getContext("2d")!;
      g.translate(8, 8);
      g.fill(new Path2D(d), "evenodd");
      const alpha = g
        .getImageData(0, 0, 16, 16)
        .data.filter((_, i) => i % 4 === 3);
      return { name: name!, ink: [...alpha].map((v) => v / 255) };
    });
  });
  expect(shapes.length).toBeGreaterThanOrEqual(4);
  const area = shapes.map((s) => s.ink.reduce((a, b) => a + b, 0));
  /* Áreas equivalentes: nenhuma parece maior. */
  expect(Math.max(...area) / Math.min(...area)).toBeLessThan(1.12);
  for (const [i, a] of shapes.entries())
    for (const b of shapes.slice(i + 1)) {
      const differs = a.ink.reduce((n, v, k) => n + Math.abs(v - b.ink[k]!), 0);
      expect(differs, `${a.name} × ${b.name}`).toBeGreaterThan(12);
    }
});
