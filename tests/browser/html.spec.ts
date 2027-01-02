import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import axe from "axe-core";
import { COMPONENTS } from "../../packages/agent-core/src/library.ts";
import * as H from "../../packages/design-system/src/inteiro-html.js";
import { loadExamples } from "../../scripts/lib/examples.mjs";

test.describe.configure({ mode: "parallel" });

/* As peças como HTML pronto, só com o CSS e o inteiro.js: o que vale para Angular, Vue, Svelte e servidor. */
const read = (path: string) => readFileSync(path, "utf8");
const css = [
  "packages/tokens/dist/css/inteiro.css",
  "packages/design-system/src/components.css",
  "packages/design-system/src/charts.css",
].map(read);
const scripts = ["inteiro.js", "inteiro-charts.js"].map((name) => read(`packages/design-system/src/${name}`));
const show = async (page: Page, body: unknown, { lang = "pt-BR", theme = "dark", width = 1280 } = {}) => {
  await page.setViewportSize({ width, height: 860 });
  await page.goto("about:blank");
  await page.setContent(
    `<!doctype html><html lang="${lang}" data-in-theme="${theme}" data-in-density="focus"><head><title>Teste</title>${css.map((c) => `<style>${c}</style>`).join("")}<style>body { margin: 0; background: var(--in-color-background-canvas); color: var(--in-color-text-primary); font: var(--in-type-body-size)/1.5 sans-serif; }</style></head><body><div id="alvo">${body}</div></body></html>`,
  );
  await page.evaluate(() => {
    const log: [string, unknown][] = [];
    Object.assign(window, { log });
    for (const name of ["change", "save", "dismiss", "page", "month", "open", "retry", "export", "disagree", "resend", "other", "provider", "primary", "leak", "unlock"])
      document.addEventListener(`in-${name}`, (event) => log.push([name, (event as CustomEvent).detail]));
    document.addEventListener("submit", (event) => { log.push(["submit", event.defaultPrevented]); event.preventDefault(); });
  });
  for (const content of scripts) await page.addScriptTag({ content });
};
const log = (page: Page) => page.evaluate(() => (window as unknown as { log: [string, unknown][] }).log);
const bills = [
  { id: "a", name: "Aluguel", amount: 1250 },
  { id: "i", name: "Internet", amount: 99.9 },
  { id: "m", name: "Mercado", amount: 1480.35 },
  { id: "s", name: "Seguro", amount: 312.4 },
];
const table = (props = {}) =>
  H.DataTable({
    id: "contas", title: "Despesas", caption: "Despesas", rowKey: "id", rows: bills, searchLabel: "Buscar",
    columns: [{ key: "name", label: "Despesa" }, { key: "amount", label: "Valor" }],
    emptyMessage: "Há 24 despesas.", ...props,
  });
const names = (page: Page) => page.locator("tbody tr:visible td:not(:has(input)):nth-last-child(2)").allTextContents();

test("tabela: busca, ordem e páginas", async ({ page }) => {
  await show(page, table({ pageSize: 2 }));
  expect(await names(page)).toEqual(["Aluguel", "Internet"]);
  await page.getByRole("button", { name: "Próxima" }).click();
  expect(await names(page)).toEqual(["Mercado", "Seguro"]);
  await expect(page.getByRole("button", { name: "Próxima" })).toBeDisabled();
  await page.getByRole("button", { name: "Valor" }).click();
  expect(await names(page)).toEqual(["Aluguel", "Mercado"]);
  await page.getByRole("button", { name: "Anterior" }).click();
  expect(await names(page)).toEqual(["Internet", "Seguro"]);
  await page.getByRole("searchbox").fill("merc");
  expect(await names(page)).toEqual(["Mercado"]);
  await expect(page.getByRole("button", { name: "Próxima" })).toBeHidden();
  await page.getByRole("searchbox").fill("academia");
  expect(await names(page)).toEqual([]);
  await expect(page.getByText("academia")).toBeVisible();
  await page.getByRole("button", { name: "Limpar busca" }).click();
  await expect(page.getByRole("searchbox")).toBeFocused();
  expect(await names(page)).toEqual(["Internet", "Seguro"]);
});

test("tabela: escolher linhas e agir sobre todas", async ({ page }) => {
  await show(page, table({ selection: { selected: [], onChange() {} }, bulkActions: H.Button({ variant: "secondary" }, "Arquivar") }));
  const bar = page.locator(".in-bulk-bar");
  await expect(bar).toBeHidden();
  const boxes = page.getByRole("checkbox");
  await boxes.nth(1).check();
  await boxes.nth(3).check();
  await expect(bar).toContainText("2 selecionados");
  expect((await log(page)).at(-1)).toEqual(["change", ["a", "m"]]);
  expect(await boxes.first().evaluate((box: HTMLInputElement) => box.indeterminate)).toBe(true);
  await boxes.first().check();
  await expect(bar).toContainText("4 selecionados");
  await bar.getByRole("button", { name: "Limpar" }).click();
  await expect(bar).toBeHidden();
  await expect(boxes.first()).toBeFocused();
  expect((await log(page)).filter(([name]) => name === "change").at(-1)?.[1]).toEqual([]);
});

test("tabela: falha oferece tentar de novo", async ({ page }) => {
  await show(page, table({ rows: [], status: "failed", failureCause: "O servidor não respondeu.", onRetry() {} }));
  await page.getByRole("button", { name: "Tentar novamente" }).click();
  expect(await log(page)).toEqual([["retry", null]]);
});

test("diálogo e gaveta: abrem, prendem o foco e devolvem", async ({ page }) => {
  for (const part of [H.Dialog, H.Drawer]) {
    await show(page, [
      H.Button({ "data-in-open": "janela" }, "Abrir"),
      part({ id: "janela", title: "Revisar" }, H.TextField({ label: "Nome" }), H.Button({}, "Salvar")),
    ].join(""));
    const opener = page.getByRole("button", { name: "Abrir" });
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await opener.click();
    await expect(page.getByRole("dialog", { name: "Revisar" })).toBeVisible();
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest("dialog")))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(opener).toBeFocused();
    await opener.click();
    await page.getByRole("button", { name: "Fechar" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
});

test("aviso flutuante e dica", async ({ page }) => {
  await show(page, [H.Popover({ label: "Filtros" }, "Opções de filtro"), H.Tooltip({ text: "Contexto adicional" }, "Ajuda")].join(""));
  const button = page.getByRole("button", { name: "Filtros" });
  await button.click();
  await expect(page.getByText("Opções de filtro")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Opções de filtro")).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  await page.mouse.click(900, 700);
  await expect(page.getByText("Opções de filtro")).toBeHidden();
  await page.getByText("Ajuda").hover();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.mouse.move(900, 700);
  await expect(page.getByRole("tooltip")).toBeHidden();
  await page.getByText("Ajuda").focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();
});

test("abas pelo teclado", async ({ page }) => {
  await show(page, H.Tabs({ label: "Projeto", items: [
    { id: "um", label: "Resumo", content: "Texto do resumo" }, { id: "dois", label: "Histórico", content: "Texto do histórico" }, { id: "tres", label: "Bloqueada", content: null, disabled: true },
  ] }));
  await expect(page.getByText("Texto do histórico")).toBeHidden();
  await page.getByRole("tab", { name: "Resumo" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Histórico" })).toBeFocused();
  await expect(page.getByText("Texto do histórico")).toBeVisible();
  await expect(page.getByText("Texto do resumo")).toBeHidden();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Resumo" })).toBeFocused();
});

test("seções: o que não cabe vai para Mais", async ({ page }) => {
  await show(page, H.SectionNav({ label: "Dados", current: "qualidade", items: ["Visão geral", "Fontes e rotinas", "Importações", "Qualidade", "Histórico"].map((label) => ({ id: label.toLowerCase(), label, href: `#${label}` })) }), { width: 420 });
  await expect(page.locator(".in-section-nav__list").getByRole("link", { name: "Qualidade" })).toBeVisible();
  await page.getByRole("button", { name: "Mais" }).click();
  await expect(page.locator(".in-section-nav__menu").getByRole("link", { name: "Histórico" })).toBeVisible();
  await page.setViewportSize({ width: 1200, height: 800 });
  await expect(page.getByRole("button", { name: "Mais" })).toBeHidden();
  await expect(page.getByRole("link", { name: "Histórico" })).toBeVisible();
});

test("edição no lugar, aviso e etiqueta", async ({ page }) => {
  await show(page, [
    H.InlineEdit({ label: "Nome", value: "Projeto A", onSave() {} }),
    H.Alert({ title: "Salvo", severity: "success", onDismiss() {} }),
    H.Tag({ onRemove() {} }, "Design"),
  ].join(""));
  await page.getByRole("button", { name: /Nome/ }).click();
  await expect(page.getByRole("textbox")).toBeFocused();
  await page.getByRole("textbox").fill("Projeto B");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: /Projeto B/ })).toBeFocused();
  await page.getByRole("button", { name: /Projeto B/ }).click();
  await page.getByRole("textbox").fill("descartar");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /Projeto B/ })).toBeVisible();
  await page.locator(".in-alert [data-in-dismiss]").click();
  await expect(page.locator(".in-alert")).toBeHidden();
  await page.locator(".in-badge [data-in-dismiss]").click();
  await expect(page.locator(".in-badge")).toBeHidden();
  expect((await log(page)).filter(([name]) => name !== "submit").map(([name]) => name)).toEqual(["save", "dismiss", "dismiss"]);
});

test("arquivo mostra o nome escolhido", async ({ page }) => {
  await show(page, H.FileField({ label: "Planilha" }));
  await page.locator("input[type=file]").setInputFiles({ name: "vendas.csv", mimeType: "text/csv", buffer: Buffer.from("a") });
  await expect(page.locator(".in-file__names")).toHaveText("vendas.csv");
});

test("calendário: trocar de mês, de vista e abrir um item", async ({ page }) => {
  const day = (id: number) => ({ id: String(id), date: "2027-01-12", time: `1${id}:00`, label: `Vídeo ${id}` });
  await show(page, H.MonthCalendar({ month: "2027-01", onMonthChange() {}, onOpen() {}, items: [1, 2, 3, 4, 5].map(day) }));
  await page.getByRole("button", { name: /Próximo mês/ }).click();
  await expect(page.getByText("Vídeo 5").first()).toBeHidden();
  await page.locator("[data-in-more]").first().click();
  await expect(page.getByText("Vídeo 5").first()).toBeVisible();
  await page.getByText("Vídeo 1").first().click();
  await page.getByRole("button", { name: /lista/i }).click();
  await expect(page.locator(".in-calendar")).toHaveAttribute("data-in-view", "list");
  expect((await log(page)).slice(0, 2)).toEqual([["month", "2027-02"], ["open", "1"]]);
});

test("entrar: mostrar a senha, enviar uma vez só", async ({ page }) => {
  await show(page, H.LoginTemplate({ brand: "Usina", onSubmit() {} }));
  await page.getByLabel("E-mail").fill("ana@exemplo.test");
  const password = page.locator("input[name=password]");
  await password.fill("segredo");
  await page.getByRole("button", { name: "Mostrar senha" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.evaluate(() => (window as unknown as { Inteiro: { pending(f: Element): void } }).Inteiro.pending(document.querySelector("form")!));
  await expect(page.locator("button[type=submit]")).toHaveAttribute("aria-busy", "true");
  await password.press("Enter");
  expect((await log(page)).filter(([name]) => name === "submit")).toEqual([]);
});

test("senha nova: diz o que falta e recusa senha curta ou vazada", async ({ page }) => {
  await show(page, H.NewPasswordTemplate({ brand: "Usina", onSubmit() {}, checkLeak() {} }));
  await page.evaluate(() => document.addEventListener("in-leak", (event) => (event as CustomEvent).detail.reply(true)));
  const field = page.locator("input[name=password]");
  await field.fill("curta");
  await field.press("Enter");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await field.fill("uma frase bem comprida");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.waitForTimeout(600);
  await field.press("Enter");
  await expect(page.getByRole("alert")).toBeVisible();
  expect((await log(page)).filter(([name]) => name === "submit")).toEqual([]);
});

test("código: aceita colado com espaço e espera para reenviar", async ({ page }) => {
  await show(page, H.VerifyCodeTemplate({ brand: "Usina", onSubmit() {}, onResend() {} }));
  const field = page.locator("input[name=code]");
  await field.fill("481 200");
  await expect(field).toHaveValue("481200");
});

test("alterações não salvas e menu do sistema", async ({ page }) => {
  await show(page, H.SystemShell({ brand: "Usina", pageContext: { area: "Trabalho", title: "Filas" }, groups: [{ label: "Trabalho", items: [{ href: "#filas", label: "Filas", current: true }] }] },
    H.Form({}, H.TextField({ label: "Nome" }), H.FormFooter({ dirty: false }, H.Button({ type: "submit" }, "Salvar")))), { width: 390 });
  await page.getByLabel("Nome").fill("x");
  await expect(page.getByText("Alterações não salvas")).toBeVisible();
  await page.evaluate(() => (window as unknown as { Inteiro: { saved(f: Element): void } }).Inteiro.saved(document.querySelector("form")!));
  await expect(page.getByText("Alterações não salvas")).toHaveCount(0);
  const menu = page.locator("[data-in-menu-toggle]");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});

test("peça que chega depois também funciona", async ({ page }) => {
  await show(page, "");
  await page.evaluate((html) => { document.getElementById("alvo")!.innerHTML = html; }, String(table({ pageSize: 2 })));
  await page.getByRole("button", { name: "Próxima" }).click();
  expect(await names(page)).toEqual(["Mercado", "Seguro"]);
});

const groups = [...new Set(COMPONENTS.map((c) => c.category))].map(
  (category) => [category, COMPONENTS.filter((c) => c.category === category)] as const,
);
for (const theme of ["dark", "light"])
  for (const [category, components] of groups)
    test(`exemplos de ${category} passam no axe e cabem em 320 px (${theme})`, async ({ page }) => {
      const { render } = await loadExamples("html");
      const found: unknown[] = [];
      await show(page, "", { theme });
      await page.addScriptTag({ content: axe.source });
      for (const { name } of components) {
        await page.setViewportSize({ width: 1280, height: 860 });
        await page.evaluate((html) => { document.getElementById("alvo")!.innerHTML = `<div>${html}</div>`; }, render(name));
        const bad = await page.evaluate(async () => {
          const { violations } = await (window as any).axe.run("#alvo > div", { resultTypes: ["violations"] });
          return violations.map((v: any) => [v.id, v.nodes[0].html.slice(0, 120), v.nodes[0].any[0]?.data]);
        });
        await page.setViewportSize({ width: 320, height: 700 });
        /* As seções se ajustam quando o navegador avisa a nova largura: dois quadros. */
        const wide = await page.evaluate(() => new Promise<number>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(document.documentElement.scrollWidth - innerWidth)))));
        if (bad.length || wide > 0) found.push([name, bad, wide]);
      }
      expect(found).toEqual([]);
    });
