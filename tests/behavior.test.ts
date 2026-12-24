import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

const read = (name: string) =>
  readFileSync(
    new URL(`../packages/design-system/src/${name}`, import.meta.url),
    "utf8",
  );
const behavior = read("inteiro.js");
const theme = read("theme.js");

function page(body: string, options: { html?: string; stored?: string; dark?: boolean } = {}) {
  const dom = new JSDOM(
    `<!doctype html><html lang="pt-BR" ${options.html ?? ""}><head></head><body></body></html>`,
    { runScripts: "outside-only", url: "https://example.test/" },
  );
  const window = dom.window as any;
  window.matchMedia = () => ({ matches: !!options.dark, addEventListener() {} });
  if (options.stored) window.localStorage.setItem("inteiro.theme", options.stored);
  window.document.body.innerHTML = body;
  window.eval(theme);
  window.eval(behavior);
  window.document.dispatchEvent(new window.Event("DOMContentLoaded"));
  return window;
}
const table = (cells: string[], attrs = "", head = "<th>Coluna</th>") =>
  `<table class="in-table" ${attrs}><thead><tr>${head}</tr></thead><tbody>${cells
    .map((cell) => `<tr>${cell.startsWith("<td") ? cell : `<td>${cell}</td>`}</tr>`)
    .join("")}</tbody></table>`;
const column = (window: any) =>
  [...window.document.querySelectorAll("tbody tr")].map((row: any) =>
    row.cells[0].textContent.trim(),
  );
const click = (window: any, selector = ".in-sort") =>
  window.document.querySelector(selector).click();
const tick = () => new Promise((done) => setTimeout(done, 5));

describe("ordenação padrão de tabelas", () => {
  it.each([
    ["dinheiro", ["R$ 1.200,50", "R$ 90,00", "-R$ 5,00", "R$ 1.000,00"], ["-R$ 5,00", "R$ 90,00", "R$ 1.000,00", "R$ 1.200,50"]],
    ["datas", ["02/01/2026", "15/12/2025 10:30", "15/12/2025 09:00"], ["15/12/2025 09:00", "15/12/2025 10:30", "02/01/2026"]],
    ["abreviação", ["1,2 mil", "900", "3 mi"], ["900", "1,2 mil", "3 mi"]],
    ["percentual", ["10%", "9,5%", "100%"], ["9,5%", "10%", "100%"]],
    ["duração", ["1:02:00", "59:10", "2:05"], ["2:05", "59:10", "1:02:00"]],
    ["texto com acento", ["Zebra", "Água", "abelha"], ["abelha", "Água", "Zebra"]],
    ["dia com mês por extenso", ["01 de out.", "30 de set.", "2 de set."], ["2 de set.", "30 de set.", "01 de out."]],
    ["data com dia da semana", ["sex., 25/12/2026, 13:25", "qui., 24/12/2026, 09:00", "seg., 04/01/2027, 08:00"], ["qui., 24/12/2026, 09:00", "sex., 25/12/2026, 13:25", "seg., 04/01/2027, 08:00"]],
    ["valor com detalhe embaixo", ["1.200<small>Entrada 900</small>", "900<small>Entrada 1</small>", "50.000<small>x</small>"], ["900Entrada 1", "1.200Entrada 900", "50.000x"]],
    ["versão", ["1.10.0", "1.9.0", "1.2.3"], ["1.2.3", "1.9.0", "1.10.0"]],
  ])("ordena %s", (_, input, expected) => {
    const window = page(table(input));
    click(window);
    expect(column(window)).toEqual(expected);
    click(window);
    expect(column(window)).toEqual([...expected].reverse());
  });

  it("deixa vazio no fim nos dois sentidos", () => {
    const window = page(table(["—", "2", "", "1"]));
    click(window);
    expect(column(window)).toEqual(["1", "2", "—", ""]);
    click(window);
    expect(column(window)).toEqual(["2", "1", "—", ""]);
  });

  it("texto solto numa coluna de datas fica depois das datas", () => {
    const window = page(table(["nada marcado", "25/12/2026", "03/01/2026"]));
    click(window);
    expect(column(window)).toEqual(["03/01/2026", "25/12/2026", "nada marcado"]);
  });

  it("prefere o valor de máquina ao texto", () => {
    const window = page(
      table(['<td data-in-value="20.5">ontem</td>', '<td data-in-value="3.25">hoje</td>']),
    );
    click(window);
    expect(column(window)).toEqual(["hoje", "ontem"]);
  });

  it("anuncia a coluna ativa e respeita coluna excluída ou com controle próprio", () => {
    const window = page(
      table(
        ["<td>2</td><td>x</td><td>y</td>", "<td>1</td><td>x</td><td>y</td>"],
        "",
        '<th>Um</th><th data-in-sort="off">Dois</th><th><a href="?s=1">Três</a></th>',
      ),
    );
    expect(window.document.querySelectorAll(".in-sort")).toHaveLength(1);
    click(window);
    expect(window.document.querySelector("th").getAttribute("aria-sort")).toBe("ascending");
  });

  it.each([
    ["desligada", table(["1", "2"], 'data-in-sort="off"')],
    ["ordenada no servidor", table(["1", "2"], 'data-in-sort="server"')],
    ["com célula mesclada", table(['<td colspan="2">Nada</td>', "<td>1</td>"])],
    ["paginada no servidor", `<main>${table(["1", "2"])}<nav data-in-pagination></nav></main>`],
  ])("não toca em tabela %s", (_, html) => {
    expect(page(html).document.querySelector(".in-sort")).toBeNull();
  });

  it("não ordena calendário nem coluna de ações", () => {
    const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    const week = `<tr>${"<td>1</td>".repeat(7)}</tr>`;
    const calendar = `<table class="in-table"><thead><tr>${days.map((d) => `<th>${d}</th>`).join("")}</tr></thead><tbody>${week}${week}</tbody></table>`;
    expect(page(calendar).document.querySelector(".in-sort")).toBeNull();
    const row = (name: string) => `<td>${name}</td><td><button>Editar</button></td>`;
    const window = page(table([row("b"), row("a")], "", "<th>Nome</th><th>Ações</th>"));
    expect([...window.document.querySelectorAll(".in-sort")].map((b: any) => b.textContent)).toEqual(["Nome"]);
  });

  it("coluna de ações não ganha botão, mesmo com ações diferentes e título só para leitor de tela", () => {
    const rows = `<tr><td>b</td><td><button>Ver</button><button>Mais</button></td></tr><tr><td>a</td><td>—</td></tr>`;
    for (const title of [
      `<span class="in-sr-only">Ações</span>`,
      `<span class="in-visually-hidden">Comandos da linha</span>`,
      `<span class="in-sr-only">Comandos da linha</span>`,
      "Ações",
    ]) {
      const window = page(`<table class="in-table"><thead><tr><th>Nome</th><th>${title}</th></tr></thead><tbody>${rows}</tbody></table>`);
      expect([...window.document.querySelectorAll(".in-sort")].map((b: any) => b.textContent), title).toEqual(["Nome"]);
    }
  });

  it("não reordena linhas do React", () => {
    const window = page("");
    const holder = window.document.createElement("div");
    holder.innerHTML = table(["2", "1"]);
    holder.firstChild.__reactFiber$x = {};
    window.document.body.append(holder);
    window.Inteiro.enhanceTable(holder.firstChild);
    expect(window.document.querySelector(".in-sort")).toBeNull();
  });

  it("mantém a ordem escolhida quando o htmx troca as linhas e melhora tabela nova", async () => {
    const window = page(table(["2", "1"]));
    click(window);
    window.document.querySelector("tbody").innerHTML =
      "<tr><td>9</td></tr><tr><td>7</td></tr><tr><td>8</td></tr>";
    await tick();
    expect(column(window)).toEqual(["7", "8", "9"]);
    window.document.body.innerHTML = `<div>${table(["2", "1"])}</div>`;
    await tick();
    expect(window.document.querySelectorAll(".in-sort")).toHaveLength(1);
    expect(column(window)).toEqual(["1", "2"]);
  });
});

describe("tema", () => {
  const toggle = "<button data-in-theme-toggle>Tema escuro</button>";
  it("aplica a escolha salva e alterna", () => {
    const window = page(toggle, { stored: "dark" });
    const root = window.document.documentElement;
    expect(root.dataset.inTheme).toBe("dark");
    expect(window.document.querySelector("button").getAttribute("aria-pressed")).toBe("true");
    click(window, "button");
    expect(root.dataset.inTheme).toBe("light");
    expect(window.localStorage.getItem("inteiro.theme")).toBe("light");
  });
  it("sem escolha segue o que a página declarou e o sistema", () => {
    const window = page(toggle, { html: 'data-in-theme="auto"', dark: true });
    expect(window.document.documentElement.dataset.inTheme).toBe("auto");
    expect(window.InteiroTheme.isDark()).toBe(true);
  });
  it("ignora valor inválido e aceita chave própria do sistema", () => {
    expect(page("", { stored: "roxo" }).document.documentElement.dataset.inTheme).toBeUndefined();
    const window = page(toggle, { html: 'data-in-theme-key="lume.theme"' });
    click(window, "button");
    expect(window.localStorage.getItem("lume.theme")).toBe("dark");
  });
  it("alternar preserva o contraste reforçado", () => {
    const window = page(toggle, { stored: "contrast-dark" });
    click(window, "button");
    expect(window.document.documentElement.dataset.inTheme).toBe("contrast-light");
  });
});

describe("casca e formulário", () => {
  it("abre o menu, isola o conteúdo e fecha com Escape devolvendo o foco", () => {
    const window = page(
      '<div class="in-system"><nav class="in-system__sidebar"><a href="#a">A</a></nav><div class="in-system__work"><button data-in-menu-toggle>Menu</button></div></div>',
    );
    const system = window.document.querySelector(".in-system");
    click(window, "[data-in-menu-toggle]");
    expect(system.dataset.inMenu).toBe("open");
    expect(window.document.activeElement.textContent).toBe("A");
    window.document.activeElement.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(system.dataset.inMenu).toBeUndefined();
    expect(window.document.activeElement.textContent).toBe("Menu");
  });
  it("seleciona em lote e mostra a contagem", () => {
    const window = page(
      '<div id="lote" hidden><span data-in-select-count></span></div><table class="in-table"><thead><tr><th><input type="checkbox" data-in-select-all="lote"></th></tr></thead><tbody><tr><td><input type="checkbox"></td></tr><tr><td><input type="checkbox"></td></tr></tbody></table>',
    );
    click(window, "[data-in-select-all]");
    const bar = window.document.getElementById("lote");
    expect(bar.hidden).toBe(false);
    expect(bar.textContent).toBe("2");
    click(window, "tbody input");
    expect(window.document.querySelector("[data-in-select-all]").indeterminate).toBe(true);
  });
  it("revela a senha", () => {
    const window = page('<input id="s" type="password"><button data-in-reveal="s">Mostrar</button>');
    click(window, "button");
    expect(window.document.getElementById("s").type).toBe("text");
  });
});
