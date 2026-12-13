import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// O MCP empacotado serve guia do Terminal, demandas e skills a partir de um JSON gerado.
// Mudou docs/terminal/README.md, demandas/ ou as skills sem regenerar: este teste falha.
describe("conhecimento servido pelo MCP", () => {
  it("knowledge.generated.json está em dia com as fontes", () => {
    const output = execFileSync(process.execPath, ["--experimental-strip-types", "scripts/generate-agent-knowledge.ts", "--check"], {
      cwd: new URL("../", import.meta.url),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    expect(output).toContain("em dia");
  });
});
