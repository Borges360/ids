// Guia do Terminal, demandas de consumidores e skills canônicas para agentes.
// Fonte: knowledge.generated.json, gerado por scripts/generate-agent-knowledge.ts e conferido
// por npm run check:agent-knowledge (o MCP empacotado não lê o repositório).
import knowledge from "./knowledge.generated.json" with { type: "json" };

export interface Demand {
  rank: number;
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
  especificacao: string;
}

interface Knowledge {
  terminalGuide: { source: string; sections: Array<{ id: string; title: string; markdown: string }> };
  demands: { source: string; formula: string; process: string; items: Demand[] };
  skills: Array<{ name: string; description: string; body: string; files: Record<string, string> }>;
}

const DATA = knowledge as Knowledge;

const fold = (value: string) =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[-_\s]+/g, " ").trim();

/** Guia normativo do INTEIRO Terminal: sem tópico, o índice; com tópico, as seções que o mencionam. */
export function getTerminalGuide(topic?: string) {
  const { source, sections } = DATA.terminalGuide;
  if (!topic?.trim()) {
    return { source, sections: sections.map(({ id, title }) => ({ id, title })), hint: "Passe topic com o id ou um termo (ex.: adaptador-pi-1-4, vendoring, Esc)." };
  }
  const q = fold(topic);
  const exact = sections.filter((section) => fold(section.id) === q || fold(section.title) === q);
  const found = exact.length ? exact : sections.filter((section) => fold(`${section.title} ${section.markdown}`).includes(q));
  return { source, topic, sections: found };
}

const summary = ({ especificacao: _spec, ocorrencias, ...demand }: Demand) => ({
  ...demand,
  projetos: ocorrencias.map((item) => item.projeto),
});

/**
 * Demandas de consumidores (o que os projetos pediram e o INTEIRO ainda não oferece), ranqueadas.
 * slug devolve a demanda completa com a especificação; query busca; status filtra.
 */
export function getDemands(request: { slug?: string; query?: string; status?: string } = {}) {
  const { source, formula, items } = DATA.demands;
  if (request.slug) {
    const demand = items.find((item) => item.slug === request.slug);
    if (!demand) throw new Error(`Demanda desconhecida: ${request.slug}. Slugs: ${items.map((item) => item.slug).join(", ")}.`);
    return { source, formula, demand };
  }
  const q = request.query ? fold(request.query) : "";
  const filtered = items
    .filter((item) => !request.status || item.status === request.status)
    .filter((item) =>
      !q ||
      fold([item.slug, item.titulo, item.resumo, item.tipo, item.categoria ?? "", ...(item.sinonimos ?? []), ...item.ocorrencias.map((o) => String(o.projeto))].join(" ")).includes(q),
    );
  return {
    source,
    formula,
    total: filtered.length,
    items: filtered.map(summary),
    register: "Para registrar ou atualizar uma demanda, siga a skill inteiro-demand (inteiro_get_skill name=inteiro-demand); o registro é um commit no repositório do IDS.",
  };
}

/** Processo de registro e priorização (demandas/README.md). */
export function getDemandProcess() {
  return DATA.demands.process;
}

/** Skills canônicas do INTEIRO: sem nome, o índice; com nome, SKILL.md e os arquivos de referência. */
export function getSkill(name?: string) {
  if (!name?.trim()) {
    return {
      skills: DATA.skills.map(({ name: id, description, files }) => ({ name: id, description, files: Object.keys(files) })),
      install: "npx inteiro skills generate --only <nomes> --out <dir> instala no projeto.",
    };
  }
  const skill = DATA.skills.find((item) => item.name === name.trim());
  if (!skill) throw new Error(`Skill desconhecida: ${name}. Skills: ${DATA.skills.map((item) => item.name).join(", ")}.`);
  return skill;
}
