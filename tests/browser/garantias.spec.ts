import { test, expect, type Page } from "@playwright/test";
import axe from "axe-core";

const open = async (
  page: Page,
  story: string,
  { theme = "dark", density = "calm", direction = "ltr", width = 960 } = {},
) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(
    `/iframe.html?id=biblioteca-garantias--${story}&viewMode=story&globals=theme:${theme};density:${density};direction:${direction}`,
  );
  await page.locator("#storybook-root :is(form, .in-data-panel, .in-kpi)").first().waitFor();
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
          { rules: { region: { enabled: false } } },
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

for (const theme of ["dark", "light", "contrast-dark", "contrast-light"])
  for (const density of ["calm", "focus"])
    test(`acessível e sem rolagem da página: ${theme}, ${density}`, async ({
      page,
    }) => {
      const width = density === "calm" ? 320 : 1440;
      for (const story of [
        "hard", "screen", "form-grouped", "table-ready", "table-selected",
        "table-loading", "table-empty", "table-no-match", "table-failed",
      ]) {
        await open(page, story, { theme, density, width });
        expect(await violations(page), story).toEqual([]);
        expect(await overflow(page), story).toBeLessThanOrEqual(0);
      }
    });

test("320 px da direita para a esquerda também não rola a página", async ({
  page,
}) => {
  for (const story of ["hard", "screen", "form-grouped", "table-selected"]) {
    await open(page, story, { direction: "rtl", width: 320 });
    expect(await overflow(page), story).toBeLessThanOrEqual(0);
  }
});

test("formulário simples sai alinhado e espaçado, sem classe extra", async ({
  page,
}) => {
  await open(page, "form-plain");
  const m = await page.evaluate(() => {
    const box = (e: Element) => e.getBoundingClientRect();
    const inputs = Array.from(document.querySelectorAll("form .in-input")).map(box);
    const button = box(document.querySelector("form button")!);
    const form = box(document.querySelector("form")!);
    return {
      topGap: Math.abs(inputs[0]!.top - inputs[1]!.top),
      below: button.top - inputs[2]!.bottom,
      button: button.width / form.width,
      end: Math.abs(form.right - button.right),
    };
  });
  expect(m.topGap).toBeLessThanOrEqual(1);
  expect(m.below).toBeGreaterThanOrEqual(16);
  expect(m.button).toBeLessThan(0.3);
  expect(m.end).toBeLessThanOrEqual(1);
});

test("campos da mesma linha têm o mesmo topo com erro e rótulo de duas linhas", async ({
  page,
}) => {
  for (const width of [768, 960, 1440]) {
    await open(page, "hard", { width });
    const m = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll("form .in-input")).map((e) =>
        e.getBoundingClientRect(),
      );
      const error = Array.from(document.querySelectorAll("form .in-field__message")).find(
        (e) => e.textContent!.includes("maior que zero"),
      )!;
      return {
        rows: [
          Math.abs(inputs[0]!.top - inputs[1]!.top),
          Math.abs(inputs[2]!.top - inputs[3]!.top),
        ],
        columns: new Set(inputs.map((b) => Math.round(b.left))).size,
        message: error.getBoundingClientRect().top - inputs[1]!.bottom,
      };
    });
    expect(Math.max(...m.rows)).toBeLessThanOrEqual(1);
    expect(m.columns).toBe(2);
    expect(m.message).toBeLessThanOrEqual(12);
  }
});

test("número fica à direita, com o cabeçalho do mesmo lado", async ({
  page,
}) => {
  await open(page, "table-ready", { width: 1100 });
  const sides = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".in-data-panel thead th")).map((head, i) => {
      const cells = Array.from(document.querySelectorAll(`.in-data-panel tbody tr > :nth-child(${i + 1})`));
      return [head, ...cells].map((c) => getComputedStyle(c).textAlign);
    }),
  );
  expect(new Set(sides.at(-1))).toEqual(new Set(["end"]));
  for (const column of sides.slice(1, -1)) expect(column).not.toContain("end");
});

test("altura da linha não depende do reset do projeto", async ({ page }) => {
  await open(page, "table-ready", { width: 1100 });
  const height = () =>
    page
      .locator(".in-data-panel tbody tr")
      .first()
      .evaluate((e) => e.getBoundingClientRect().height);
  const before = await height();
  await page.addStyleTag({
    content: "*, *::before, *::after { box-sizing: border-box }",
  });
  expect(await height()).toBe(before);
});

test("controles têm área de toque de pelo menos 24 px, e botões, 44 px", async ({
  page,
}) => {
  for (const story of ["form-grouped", "table-selected"]) {
    await open(page, story, { width: 320 });
    const small = await page.evaluate(() =>
      Array.from(document.querySelectorAll("#storybook-root :is(.in-button, .in-input)"))
        .map((e) => e.getBoundingClientRect().height)
        .filter((height) => height < 44),
    );
    expect(small, story).toEqual([]);
  }
});

test("valor em destaque não se divide no cartão estreito", async ({ page }) => {
  for (const density of ["calm", "focus"]) {
    await open(page, "hard", { width: 320, density });
    const lines = await page.evaluate(() => {
      const number = document.querySelector(".in-kpi__number")!;
      number.textContent = "R$\u00a0999.999,99";
      return number.getClientRects().length;
    });
    expect(lines, density).toBe(1);
  }
});

test("cartão tem a mesma margem acima do título e abaixo do conteúdo", async ({
  page,
}) => {
  await open(page, "hard");
  const m = await page.evaluate(() => {
    const card = document.querySelector(".in-card")!;
    const box = card.getBoundingClientRect();
    const first = card.firstElementChild!.getBoundingClientRect();
    const last = card.lastElementChild!.getBoundingClientRect();
    return [first.top - box.top, box.bottom - last.bottom];
  });
  expect(Math.abs(m[0]! - m[1]!)).toBeLessThanOrEqual(1);
});

test("limpar a seleção devolve o foco para a tabela", async ({ page }) => {
  await open(page, "table-selected", { width: 1100 });
  await expect(page.getByText("2 selecionadas")).toBeVisible();
  await page.getByRole("button", { name: "Limpar" }).click();
  await expect(page.getByText("2 selecionadas")).toHaveCount(0);
  await expect(
    page.getByRole("checkbox", { name: "Selecionar todos desta página" }),
  ).toBeFocused();
});
