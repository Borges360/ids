import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
// @ts-expect-error módulo .mjs sem tipos
import { loadDemandas, renderRanking, scoreDemanda, validateDemanda } from "../scripts/rank-demandas.mjs";

const base = (slug: string, ocorrencias: unknown[], extra: Record<string, unknown> = {}) => ({
  schemaVersion: "1.0",
  slug,
  titulo: slug,
  tipo: "componente",
  categoria: "navigation",
  status: "aberta",
  sinonimos: [],
  resumo: "Resumo.",
  criadaEm: "2026-11-01",
  atualizadaEm: "2026-11-01",
  ocorrencias,
  release: null,
  ...extra,
});
const oc = (projeto: string, importancia: number, relevancia: number, usos = 1) => ({
  projeto, rotas: ["/"], usos, importancia, relevancia, registradaEm: "2026-11-01",
});

function write(dir: string, d: ReturnType<typeof base>) {
  mkdirSync(join(dir, d.slug), { recursive: true });
  writeFileSync(join(dir, d.slug, "demanda.json"), JSON.stringify(d));
  writeFileSync(join(dir, d.slug, "especificacao.md"), "# x\n");
}

describe("demandas", () => {
  it("prioridade = projetos × maior importância × média de relevância", () => {
    const s = scoreDemanda(base("stepper", [oc("a", 2, 4), oc("b", 5, 2)]));
    expect(s).toMatchObject({ projetos: 2, importancia: 5, relevancia: 3, prioridade: 30, usos: 2 });
  });

  it("frequência entre projetos vence urgência em um só", () => {
    const dir = mkdtempSync(join(tmpdir(), "demandas-"));
    write(dir, base("urgente-um", [oc("a", 5, 3, 9)]));
    write(dir, base("frequente", [oc("a", 3, 3), oc("b", 3, 3), oc("c", 3, 3)]));
    const { items, errors } = loadDemandas(dir);
    expect(errors).toEqual([]);
    expect(items.map((d: { slug: string }) => d.slug)).toEqual(["frequente", "urgente-um"]);
    expect(renderRanking(items)).toContain("| 1 | [frequente]");
  });

  it("rejeita projeto repetido, notas fora de 1–5 e slug divergente da pasta", () => {
    const errs = validateDemanda(base("x", [oc("a", 6, 3), oc("a", 3, 0)]), "y");
    expect(errs.join("\n")).toMatch(/slug/);
    expect(errs.join("\n")).toMatch(/repetido/);
    expect(errs.join("\n")).toMatch(/importancia inteiro 1–5/);
    expect(errs.join("\n")).toMatch(/relevancia inteiro 1–5/);
  });

  it("ignora a pasta _modelo e exige release quando implementada", () => {
    const dir = mkdtempSync(join(tmpdir(), "demandas-"));
    mkdirSync(join(dir, "_modelo"));
    write(dir, base("feito", [oc("a", 3, 3)], { status: "implementada" }));
    expect(loadDemandas(dir).errors.join("\n")).toMatch(/release/);
  });
});
