import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("documentação INTEIRO", () => {
  it("expõe menu, busca, trilha e índice no HTML", () => {
    const html = readFileSync(new URL("../apps/demo/index.html", import.meta.url), "utf8");
    expect(html).toContain('<html lang="en"');
    expect(html).toContain('id="sidebar"');
    expect(html).toContain('data-i18n-aria="documentation"');
    expect(html).toContain('aria-label="Documentation"');
    expect(html).toContain('id="search-dialog"');
    expect(html).toContain('id="toc"');
    expect(html).toContain('id="crumbs"');
    expect(html).toContain('data-i18n="skip"');
    expect(html).toContain("Skip to content");
    expect(html).toContain('id="theme"');
    expect(html).toContain('id="density"');
  });

  it("mantém menu, páginas e âncoras internas coerentes", async () => {
    const specifier = "../apps/demo/content/index.js";
    const mod = (await import(specifier)) as {
      catalogErrors: () => string[];
      pages: unknown[];
      pageById: Map<string, { sections: { id: string }[] }>;
    };
    expect(mod.catalogErrors()).toEqual([]);
    expect(mod.pages.length).toBeGreaterThan(20);
    for (const id of [
      "introduction/overview",
      "introduction/principles",
      "start/setup",
      "foundations/color",
      "foundations/type",
      "foundations/tokens",
      "foundations/themes",
      "components/overview",
      "components/tables",
      "components/actions",
      "components/forms",
      "components/charts",
      "patterns/forms",
      "patterns/feedback",
      "practice/identity",
      "a11y/guide",
      "engineering/guide",
      "governance/guide",
      "resources/guide"
    ]) {
      expect(mod.pageById.has(id), id).toBe(true);
    }
    const tables = mod.pageById.get("components/tables");
    expect(tables?.sections.map((section) => section.id)).toEqual(
      ["datatable", "datatablesimple", "datatablepages", "datatableloading", "datatableempty", "datatablefailed"]
    );
  });

  it("mantém a versão exibida na demo sincronizada com o pacote", async () => {
    const packageJson = JSON.parse(readFileSync(new URL("../apps/demo/package.json", import.meta.url), "utf8")) as { version: string };
    const versionModule = readFileSync(new URL("../apps/demo/version.js", import.meta.url), "utf8");
    const version = versionModule.match(/IDS_VERSION\s*=\s*["']([^"']+)["']/)?.[1];
    const html = readFileSync(new URL("../apps/demo/index.html", import.meta.url), "utf8");
    const app = readFileSync(new URL("../apps/demo/app.js", import.meta.url), "utf8");

    expect(version).toBe(packageJson.version);
    expect(html).toContain('id="version"');
    expect(app).toContain("versionLabel.textContent = `v${IDS_VERSION}`");
  });
});
