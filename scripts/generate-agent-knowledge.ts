// Gera o conhecimento que o MCP serve sem ler o repositório em tempo de execução:
//   - guia do INTEIRO Terminal (docs/terminal/README.md, por seção);
//   - demandas de consumidores (demandas/*/demanda.json + especificacao.md, ranqueadas);
//   - skills canônicas (as mesmas que `inteiro skills generate` grava, inclusive conformance e demand).
//
//   node --experimental-strip-types scripts/generate-agent-knowledge.ts          grava
//   node --experimental-strip-types scripts/generate-agent-knowledge.ts --check  falha se estiver desatualizado
//
// Saída versionada: packages/agent-core/src/knowledge.generated.json (embutida no bundle do MCP).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { topLevelSkills } from "../packages/cli/src/skills-gen.ts";
// @ts-expect-error módulo .js sem tipos
import { loadDemandas } from "./rank-demandas.mjs";

interface Demanda {
  slug: string;
  titulo: string;
  tipo: string;
  categoria?: string;
  status: string;
  sinonimos?: string[];
  resumo: string;
  criadaEm: string;
  atualizadaEm: string;
  release?: string | null;
  ocorrencias: Array<Record<string, unknown>>;
  score: { prioridade: number; projetos: number; importancia: number; relevancia: number; usos: number };
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(root, "packages/agent-core/src/knowledge.generated.json");
const lf = (text: string) => text.replace(/\r\n/g, "\n");
const slug = (title: string) =>
  title.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function terminalGuide() {
  const source = lf(readFileSync(join(root, "docs/terminal/README.md"), "utf8"));
  const sections: Array<{ id: string; title: string; markdown: string }> = [];
  let current: { title: string; lines: string[] } | undefined;
  let fence = false;
  const flush = () => {
    if (current) sections.push({ id: slug(current.title), title: current.title, markdown: current.lines.join("\n").trim() });
  };
  for (const line of source.split("\n")) {
    if (line.startsWith("```")) fence = !fence;
    if (!fence && line.startsWith("## ")) {
      flush();
      current = { title: line.slice(3).trim(), lines: [] };
    } else if (current) current.lines.push(line);
  }
  flush();
  return { source: "docs/terminal/README.md", sections };
}

function demands() {
  const dir = join(root, "demandas");
  const { items, errors } = loadDemandas(dir) as { items: Demanda[]; errors: string[] };
  if (errors.length) throw new Error(`Demandas inválidas:\n${errors.join("\n")}`);
  return {
    source: "demandas/",
    formula: "prioridade = projetos distintos × maior importância × média de relevância; desempate: usos totais, depois a mais antiga",
    process: lf(readFileSync(join(dir, "README.md"), "utf8")),
    items: items.map((item, index) => ({
      rank: index + 1,
      ...item,
      especificacao: lf(readFileSync(join(dir, item.slug, "especificacao.md"), "utf8")),
    })),
  };
}

function skills() {
  return topLevelSkills().map((skill) => ({
    name: skill.name,
    description: skill.description,
    body: lf(skill.body),
    files: Object.fromEntries(Object.entries(skill.files ?? {}).map(([path, content]) => [path, lf(content)])),
  }));
}

const content = `${JSON.stringify(
  { generatedBy: "scripts/generate-agent-knowledge.ts", terminalGuide: terminalGuide(), demands: demands(), skills: skills() },
  null,
  2,
)}\n`;

if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = lf(readFileSync(target, "utf8"));
  } catch {
    current = "";
  }
  if (current !== content) {
    console.error("Conhecimento do MCP desatualizado: rode npm run generate:agent-knowledge.");
    process.exit(1);
  }
  console.log("Conhecimento do MCP em dia: guia do Terminal, demandas e skills.");
} else {
  writeFileSync(target, content);
  console.log(`Conhecimento do MCP gerado em ${target}`);
}
