#!/usr/bin/env node
// Valida as demandas de consumidores (demandas/*/demanda.json) e gera demandas/RANKING.md.
// Prioridade = projetos distintos × maior importância × média de relevância.
// Desempate: usos totais (desc), depois data de criação (asc).
// Uso: node scripts/rank-demandas.mjs [--dir demandas] [--check] [--json]
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const TIPOS = ["componente", "variante", "padrao", "token"];
export const STATUS = ["aberta", "planejada", "implementada", "recusada"];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;

export function validateDemanda(d, folder) {
  const errors = [];
  const req = (cond, msg) => { if (!cond) errors.push(`${folder}: ${msg}`); };
  req(d && typeof d === "object", "demanda.json não é um objeto");
  if (errors.length) return errors;
  req(d.schemaVersion === "1.0", "schemaVersion deve ser \"1.0\"");
  req(typeof d.slug === "string" && SLUG.test(d.slug), "slug kebab-case obrigatório");
  req(d.slug === folder, `slug (${d.slug}) deve ser igual ao nome da pasta`);
  req(typeof d.titulo === "string" && d.titulo.trim(), "titulo obrigatório");
  req(TIPOS.includes(d.tipo), `tipo deve ser ${TIPOS.join("|")}`);
  req(STATUS.includes(d.status), `status deve ser ${STATUS.join("|")}`);
  req(typeof d.resumo === "string" && d.resumo.trim(), "resumo obrigatório");
  req(DATA.test(d.criadaEm ?? ""), "criadaEm AAAA-MM-DD");
  req(DATA.test(d.atualizadaEm ?? ""), "atualizadaEm AAAA-MM-DD");
  req(Array.isArray(d.ocorrencias) && d.ocorrencias.length > 0, "ao menos uma ocorrência");
  const projetos = new Set();
  for (const [i, o] of (Array.isArray(d.ocorrencias) ? d.ocorrencias : []).entries()) {
    const at = `ocorrencias[${i}]`;
    req(typeof o.projeto === "string" && o.projeto.trim(), `${at}.projeto obrigatório`);
    req(!projetos.has(o.projeto), `${at}: projeto ${o.projeto} repetido (um registro por projeto)`);
    projetos.add(o.projeto);
    req(Array.isArray(o.rotas), `${at}.rotas deve ser lista`);
    req(Number.isInteger(o.usos) && o.usos >= 1, `${at}.usos inteiro ≥ 1`);
    for (const k of ["importancia", "relevancia"]) req(Number.isInteger(o[k]) && o[k] >= 1 && o[k] <= 5, `${at}.${k} inteiro 1–5`);
    req(DATA.test(o.registradaEm ?? ""), `${at}.registradaEm AAAA-MM-DD`);
  }
  if (d.status === "implementada") req(typeof d.release === "string" && d.release, "implementada exige release");
  return errors;
}

export function scoreDemanda(d) {
  const oc = d.ocorrencias;
  const projetos = new Set(oc.map((o) => o.projeto)).size;
  const importancia = Math.max(...oc.map((o) => o.importancia));
  const relevancia = oc.reduce((s, o) => s + o.relevancia, 0) / oc.length;
  const usos = oc.reduce((s, o) => s + o.usos, 0);
  return { projetos, importancia, relevancia: Math.round(relevancia * 100) / 100, usos, prioridade: Math.round(projetos * importancia * relevancia * 100) / 100 };
}

export function loadDemandas(dir) {
  const items = [];
  const errors = [];
  if (!existsSync(dir)) return { items, errors: [`pasta ${dir} não existe`] };
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith("_") || entry.name.startsWith(".")) continue;
    const file = join(dir, entry.name, "demanda.json");
    if (!existsSync(file)) { errors.push(`${entry.name}: falta demanda.json`); continue; }
    if (!existsSync(join(dir, entry.name, "especificacao.md"))) errors.push(`${entry.name}: falta especificacao.md`);
    let data;
    try { data = JSON.parse(readFileSync(file, "utf8")); } catch (e) { errors.push(`${entry.name}: JSON inválido (${e.message})`); continue; }
    const errs = validateDemanda(data, entry.name);
    if (errs.length) { errors.push(...errs); continue; }
    items.push({ ...data, score: scoreDemanda(data) });
  }
  return { items: rank(items), errors };
}

export function rank(items) {
  return [...items].sort((a, b) =>
    b.score.prioridade - a.score.prioridade ||
    b.score.usos - a.score.usos ||
    a.criadaEm.localeCompare(b.criadaEm) ||
    a.slug.localeCompare(b.slug));
}

export function renderRanking(items) {
  const abertas = items.filter((d) => d.status === "aberta" || d.status === "planejada");
  const fechadas = items.filter((d) => d.status === "implementada" || d.status === "recusada");
  const row = (d, i) => `| ${i + 1} | [${d.titulo}](./${d.slug}/especificacao.md) | ${d.tipo} | ${d.status} | ${d.score.prioridade} | ${d.score.projetos} | ${d.score.importancia} | ${d.score.relevancia} | ${d.score.usos} | ${d.ocorrencias.map((o) => o.projeto).join(", ")} |`;
  const head = "| # | Demanda | Tipo | Status | Prioridade | Projetos | Importância (máx.) | Relevância (média) | Usos | Origem |\n| ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |";
  const out = [
    "# Ranking de demandas",
    "",
    "Gerado por `npm run demandas:rank`. Não edite à mão.",
    "",
    "Prioridade = projetos distintos × maior importância × média de relevância. Desempate: usos totais, depois a demanda mais antiga.",
    "",
    "## Abertas e planejadas",
    "",
    abertas.length ? `${head}\n${abertas.map(row).join("\n")}` : "Nenhuma demanda aberta.",
    "",
    "## Implementadas e recusadas",
    "",
    fechadas.length ? fechadas.map((d) => `- [${d.titulo}](./${d.slug}/especificacao.md) — ${d.status}${d.release ? ` em ${d.release}` : ""}`).join("\n") : "Nenhuma.",
    "",
  ];
  return out.join("\n");
}

function main(argv) {
  const dirFlag = argv.indexOf("--dir");
  const dir = resolve(dirFlag >= 0 ? argv[dirFlag + 1] : "demandas");
  const { items, errors } = loadDemandas(dir);
  if (errors.length) {
    console.error(errors.map((e) => `✗ ${e}`).join("\n"));
    return 4;
  }
  const md = renderRanking(items);
  const target = join(dir, "RANKING.md");
  if (argv.includes("--check")) {
    const current = existsSync(target) ? readFileSync(target, "utf8").replaceAll("\r\n", "\n") : "";
    if (current !== md) { console.error("✗ demandas/RANKING.md desatualizado: rode npm run demandas:rank"); return 6; }
  } else {
    writeFileSync(target, md, "utf8");
  }
  if (argv.includes("--json")) console.log(JSON.stringify(items.map((d) => ({ slug: d.slug, status: d.status, ...d.score })), null, 2));
  else console.log(`demandas: ${items.length} válidas${argv.includes("--check") ? ", ranking em dia" : `, ranking em ${target}`}`);
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exitCode = main(process.argv.slice(2));
