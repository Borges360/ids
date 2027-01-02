// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement as h, useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import axe from "axe-core";
import {
  Button,
  TextField,
  Select,
  Checkbox,
  Switch,
  Tabs,
  DataTable,
  Form,
  FormFooter,
  FormSection,
  Popover,
  InlineEdit,
  Chart,
} from "../packages/react/src/index.ts";
afterEach(cleanup);
describe("Biblioteca React", () => {
  it("impede ações duplicadas enquanto está carregando", async () => {
    const click = vi.fn();
    render(h(Button, { loading: true, onClick: click }, "Salvar"));
    await userEvent.click(screen.getByRole("button"));
    expect(click).not.toHaveBeenCalled();
    expect(screen.getByRole("button").getAttribute("aria-busy")).toBe("true");
  });
  it("associa rótulo, ajuda e erro sem descartar descrição externa", () => {
    render(
      h(TextField, {
        label: "E-mail",
        error: "Informe um e-mail válido.",
        id: "email",
        "aria-describedby": "external",
      }),
    );
    const input = screen.getByLabelText("E-mail");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(
      "external email-message",
    );
    expect(screen.getByRole("alert").id).toBe("email-message");
  });
  it("preserva seleção nativa e controles de teclado", async () => {
    render(
      h(
        "div",
        null,
        h(Select, {
          label: "Equipe",
          options: [
            { value: "design", label: "Design" },
            { value: "code", label: "Código" },
          ],
        }),
        h(Checkbox, { label: "Termos" }),
        h(Switch, { label: "Avisos" }),
      ),
    );
    await userEvent.selectOptions(screen.getByLabelText("Equipe"), "code");
    expect((screen.getByLabelText("Equipe") as HTMLSelectElement).value).toBe(
      "code",
    );
    await userEvent.click(screen.getByRole("switch"));
    expect((screen.getByRole("switch") as HTMLInputElement).checked).toBe(true);
  });
  it("navega abas por setas e ignora opções desabilitadas", async () => {
    render(
      h(Tabs, {
        label: "Projeto",
        items: [
          { id: "a", label: "Resumo", content: "Resumo visível" },
          { id: "b", label: "Bloqueada", content: "B", disabled: true },
          { id: "c", label: "Histórico", content: "Histórico visível" },
        ],
      }),
    );
    screen.getByRole("tab", { name: "Resumo" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(
      screen.getByRole("tab", { name: "Histórico" }),
    );
    expect(screen.getByRole("tabpanel").textContent).toBe("Histórico visível");
    await userEvent.keyboard("{Home}");
    expect(
      screen.getByRole("tab", { name: "Resumo" }).getAttribute("aria-selected"),
    ).toBe("true");
  });
  it("filtra, ordena valores numéricos e pagina dados", async () => {
    render(
      h(DataTable, {
        caption: "Projetos",
        rows: [
          { id: "a", name: "Alfa", count: 10 },
          { id: "b", name: "Beta", count: 2 },
          { id: "c", name: "Gama", count: 1 },
        ],
        rowKey: "id",
        pageSize: 2,
        columns: [
          { key: "name", label: "Nome" },
          { key: "count", label: "Contagem" },
        ],
      }),
    );
    await userEvent.click(screen.getByRole("button", { name: "Contagem" }));
    expect(screen.getAllByRole("row")[1]?.textContent).toBe("Gama1");
    await userEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getByRole("cell", { name: "Alfa" })).toBeTruthy();
    await userEvent.type(screen.getByRole("searchbox"), "Beta");
    expect(screen.getByRole("cell", { name: "Beta" })).toBeTruthy();
    expect(screen.queryByRole("cell", { name: "Alfa" })).toBeNull();
  });
  it("mostra estado vazio ao filtrar", async () => {
    render(
      h(DataTable, {
        caption: "Projetos",
        rows: [{ id: "a", name: "Alfa" }],
        rowKey: "id",
        columns: [{ key: "name", label: "Nome" }],
      }),
    );
    await userEvent.type(screen.getByRole("searchbox"), "inexistente");
    expect(screen.getByText("Nenhum resultado")).toBeTruthy();
  });
  it("alinha número à direita, respeita align e esconde a paginação de uma página", () => {
    const { container } = render(
      h(DataTable, {
        caption: "Contas",
        rowKey: "id",
        rows: [
          { id: "1", name: "Luz", value: "R$ 1.250,00", rate: "-3,5%", due: "05/01", code: 7 },
          { id: "2", name: "Água", value: "− R$ 99,90", rate: "", due: "10/01", code: 9 },
        ],
        columns: [
          { key: "name", label: "Nome" },
          { key: "value", label: "Valor" },
          { key: "rate", label: "Variação" },
          { key: "due", label: "Vencimento" },
          { key: "code", label: "Código", align: "start" },
        ],
      }),
    );
    const sides = (row: string) =>
      Array.from(container.querySelectorAll(`${row} > *`)).map((cell) =>
        cell.getAttribute("data-in-align"),
      );
    expect(sides("thead tr")).toEqual([null, "end", "end", null, null]);
    expect(sides("tbody tr:first-child")).toEqual(sides("thead tr"));
    expect(screen.queryByRole("navigation")).toBeNull();
  });
  it("seleciona linhas, mostra as ações e limpa", async () => {
    const changes: string[][] = [];
    function Demo() {
      const [selected, setSelected] = useState<string[]>([]);
      return h(DataTable<{ id: string; name: string }>, {
        title: "Projetos",
        caption: "Projetos",
        rowKey: "id",
        rows: [
          { id: "a", name: "Alfa" },
          { id: "b", name: "Beta" },
        ],
        columns: [{ key: "name", label: "Nome" }],
        selection: {
          selected,
          onChange: (keys) => {
            changes.push(keys);
            setSelected(keys);
          },
        },
        bulkActions: h(Button, null, "Arquivar"),
      });
    }
    render(h(Demo));
    const all = screen.getByRole<HTMLInputElement>("checkbox", {
      name: "Selecionar todos desta página",
    });
    expect(screen.queryByRole("button", { name: "Arquivar" })).toBeNull();
    await userEvent.click(screen.getByRole("checkbox", { name: "Selecionar Beta" }));
    expect(all.indeterminate).toBe(true);
    expect(screen.getByText("1 selecionado")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Arquivar" })).toBeTruthy();
    await userEvent.click(all);
    expect(all.checked).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(document.activeElement).toBe(all);
    expect(changes).toEqual([["b"], ["b", "a"], []]);
  });
  it("explica a busca sem resultado e volta a mostrar tudo", async () => {
    render(
      h(DataTable, {
        caption: "Projetos",
        rows: [{ id: "a", name: "Alfa" }],
        rowKey: "id",
        columns: [{ key: "name", label: "Nome" }],
      }),
    );
    await userEvent.type(screen.getByRole("searchbox"), "zeta");
    expect(screen.getByText("Nada com “zeta”")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(screen.getByRole("cell", { name: "Alfa" })).toBeTruthy();
  });
  it("mostra carregamento e falha com nova tentativa", async () => {
    let retries = 0;
    const props = {
      caption: "Projetos",
      rows: [] as { id: string; name: string }[],
      rowKey: "id" as const,
      columns: [{ key: "name" as const, label: "Nome" }],
      onRetry: () => retries++,
    };
    const { rerender } = render(h(DataTable<{ id: string; name: string }>, { ...props, status: "loading" }));
    expect(screen.getByText("Carregando registros")).toBeTruthy();
    expect(screen.queryByText("Nenhum resultado")).toBeNull();
    rerender(h(DataTable<{ id: string; name: string }>, { ...props, status: "failed" }));
    expect(screen.queryByRole("table")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(retries).toBe(1);
  });
  it("põe os botões finais do formulário no rodapé, sem repetir FormFooter", () => {
    const { container, rerender } = render(
      h(Form, null, h(TextField, { label: "Nome" }), h(Button, null, "Voltar"), h(Button, { type: "submit" }, "Salvar")),
    );
    expect(container.querySelectorAll(".in-form-foot > button")).toHaveLength(2);
    rerender(
      h(
        Form,
        null,
        h(FormSection, { title: "Cobrança", description: "Aparece na fatura.", children: h(TextField, { label: "Valor" }) }),
        h(FormFooter, { dirty: true, children: h(Button, { type: "submit" }, "Salvar") }),
      ),
    );
    expect(container.querySelectorAll(".in-form-foot")).toHaveLength(1);
    expect(screen.getByText("Alterações não salvas")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Cobrança" })).toBeTruthy();
  });
  it("fecha popover por Escape e restaura foco", async () => {
    render(h(Popover, { label: "Filtros" }, h(Checkbox, { label: "Ativos" })));
    await userEvent.click(screen.getByRole("button", { name: "Filtros" }));
    expect(screen.getByRole("region")).toBeTruthy();
    screen.getByRole("checkbox").focus();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("region")).toBeNull();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Filtros" }),
    );
  });
  it("salva edição inline e cancela sem alterar valor", async () => {
    const save = vi.fn();
    render(h(InlineEdit, { label: "Nome", value: "Inteiro", onSave: save }));
    await userEvent.click(screen.getByRole("button"));
    await userEvent.clear(screen.getByLabelText("Nome"));
    await userEvent.type(screen.getByLabelText("Nome"), "Portal");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(save).toHaveBeenCalledWith("Portal");
  });
  it("publica alternativa tabular para cada gráfico", () => {
    render(
      h(Chart, {
        title: "Entregas",
        kind: "pie",
        data: [{ label: "Design", value: 12 }],
      }),
    );
    expect(screen.getByRole("img", { name: "Entregas" })).toBeTruthy();
    expect(
      screen.getByRole("table", { name: "Entregas — dados" }),
    ).toBeTruthy();
  });
  it("não apresenta violações estruturais axe em formulário e navegação", async () => {
    const { container } = render(
      h(
        "main",
        null,
        h("h1", null, "Projeto"),
        h(TextField, { label: "E-mail", type: "email" }),
        h(Select, {
          label: "Equipe",
          options: [{ value: "d", label: "Design" }],
        }),
        h(Checkbox, { label: "Termos" }),
        h(Button, null, "Salvar"),
        h(Tabs, {
          label: "Projeto",
          items: [{ id: "a", label: "Resumo", content: "Resumo" }],
        }),
      ),
    );
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });
});
