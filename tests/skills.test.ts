import { describe, expect, it } from "vitest";
import { allTokens } from "@inteiro/tokens";
import { skillIndex, skillNameFor, tokenSkill, topLevelSkills } from "../packages/cli/src/skills-gen.ts";

describe("skills", () => {
  it("gera uma skill endereçável por token canônico", () => {
    const tokens = allTokens();
    const names = new Set(tokens.map(skillNameFor));
    expect(names.size).toBe(tokens.length);
    expect(skillIndex().length).toBe(tokens.length);
  });

  it("frontmatter das skills de token contém name e description", () => {
    const skill = tokenSkill(allTokens()[0]!);
    expect(skill.name.length).toBeGreaterThan(0);
    expect(skill.name.length).toBeLessThanOrEqual(64);
    expect(skill.description.length).toBeGreaterThan(0);
    expect(skill.body).toContain("Quando usar");
  });

  it("possui skills de nível superior", () => {
    const names = topLevelSkills().map((s) => s.name);
    for (const required of [
      "inteiro",
      "inteiro-interface",
      "inteiro-audit",
      "inteiro-migrate",
      "inteiro-choose-token",
      "inteiro-identity",
      "inteiro-a11y",
      "inteiro-voice",
      "inteiro-components",
      "inteiro-validate",
      "inteiro-conformance",
      "inteiro-demand"
    ]) {
      expect(names).toContain(required);
    }
  });

  it("inteiro-conformance cobre páginas, fluxos não destrutivos, versão e 100%", () => {
    const skill = topLevelSkills().find((s) => s.name === "inteiro-conformance")!;
    expect(skill.description.length).toBeLessThanOrEqual(1024);
    for (const trecho of ["Inventário", "Versão do INTEIRO instalado", "inteiro-demand", "Critério de saída (100%)", "homelab"]) {
      expect(skill.body).toContain(trecho);
    }
    expect(Object.keys(skill.files ?? {})).toEqual([
      "references/fluxos-seguros.md",
      "references/checklist-frontend.md",
      "references/relatorio.md"
    ]);
    expect(skill.files!["references/fluxos-seguros.md"]).toContain("context.route");
    expect(skill.body).toContain("DataTable");
    expect(skill.body).toContain("var(--in-space-400)");
  });

  it("inteiro-demand registra em demandas/ com ranking", () => {
    const skill = topLevelSkills().find((s) => s.name === "inteiro-demand")!;
    expect(skill.body).toContain("demandas:rank");
    expect(skill.body).toContain("inteiro-demand: <slug>");
  });

  it("generate --only grava só as skills pedidas com referências", async () => {
    const { mkdtemp, readFile, readdir } = await import("node:fs/promises");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const { generateSkills } = await import("../packages/cli/src/skills-gen.ts");
    const out = await mkdtemp(join(tmpdir(), "skills-"));
    const res = await generateSkills(out, { dryRun: false, only: ["inteiro-conformance", "inteiro-demand"] });
    expect(res.count).toBe(2);
    expect((await readdir(out)).sort()).toEqual(["inteiro-conformance", "inteiro-demand"]);
    expect(await readFile(join(out, "inteiro-conformance", "references", "relatorio.md"), "utf8")).toContain("Placar");
    await expect(generateSkills(out, { dryRun: true, only: ["nao-existe"] })).rejects.toThrow(/desconhecida/);
  });
});
