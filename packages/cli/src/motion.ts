// inteiro motion: leva o kit de vídeo e o catálogo de objetos para um projeto, sem depender do repositório do IDS.
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getObjects } from "@inteiro/agent-core";
import { arquivos, composicaoHtml, pecas, type Peca } from "@inteiro/motion/pecas";
import { arquivosDeObjeto, objetos, pecaDeObjeto, temasDeObjeto, variaveisDeObjeto, type Objeto, type OpcoesDeObjeto } from "@inteiro/motion/objetos";
import { bool, EXIT, flag } from "./args.ts";

type Flags = Record<string, string | boolean>;
type Result = { exitCode: number; data?: unknown; text?: string };

const packages = fileURLToPath(new URL("../../", import.meta.url));
const FONTS = ["recursive-latin-full-normal.woff2", "recursive-latin-ext-full-normal.woff2", "LICENSE"];
const USAGE = "Uso: inteiro motion list|show <id>|init --out <pasta>|add <id> --out <pasta> [--id <nome>] [--<variável> <valor>] [--valores <json>]";
const usage = (text: string): Result => ({ exitCode: EXIT.usage, data: { ok: false, error: text }, text });
const exists = (path: string) => stat(path).then(() => true, () => false);

async function walk(dir: string, base = dir): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(path, base)));
    else out.push(relative(base, path).replaceAll("\\", "/"));
  }
  return out;
}

/** Arquivos do kit: destino relativo → origem. As fontes vêm de @inteiro/composition. */
async function kitFiles(onlyObjects: boolean) {
  const kit = join(packages, "motion/hyperframes");
  const objects = new Set([...arquivosDeObjeto["3d"], ...arquivosDeObjeto["2d"], "vendor/three.LICENSE", "inteiro-brand.css"].map((file) => `assets/${file}`));
  const files = new Map<string, string>();
  for (const file of await walk(kit))
    if (!file.startsWith("assets/fonts/") && !file.startsWith(".hyperframes") && (!onlyObjects || objects.has(file))) files.set(file, join(kit, file));
  for (const font of FONTS) files.set(`assets/fonts/${font}`, join(packages, "composition/fonts", font));
  return files;
}

async function init(cwd: string, flags: Flags): Promise<Result> {
  const target = flag(flags, "out");
  if (!target) return usage("Uso: inteiro motion init --out <pasta> [--so-objetos] [--yes] [--dry-run]");
  const out = resolve(cwd, target), written: string[] = [], edited: string[] = [];
  const pending: Array<[string, Buffer]> = [];
  for (const [name, source] of await kitFiles(bool(flags, "so-objetos"))) {
    const bytes = await readFile(source), current = await readFile(join(out, name)).catch(() => null);
    if (current?.equals(bytes)) continue;
    if (current) edited.push(name);
    pending.push([name, bytes]);
  }
  if (edited.length && !bool(flags, "yes") && !bool(flags, "y"))
    return { exitCode: EXIT.review, data: { ok: false, edited }, text: `Já existem com outro conteúdo: ${edited.join(", ")}.\nRepita com --yes para sobrescrever, ou escolha outra pasta.` };
  for (const [name, bytes] of pending) {
    written.push(name);
    if (bool(flags, "dry-run")) continue;
    await mkdir(dirname(join(out, name)), { recursive: true });
    await writeFile(join(out, name), bytes);
  }
  return { exitCode: EXIT.ok, data: { ok: true, dryRun: bool(flags, "dry-run"), out: target, written }, text: `${bool(flags, "dry-run") ? "Copiaria" : "Kit em"} ${target}: ${written.length} arquivo(s).` };
}

function list(flags: Flags): Result {
  const dim = flag(flags, "dim"), tema = flag(flags, "tema"), query = flag(flags, "query");
  if (dim && !["3d", "2d", "pecas"].includes(dim)) return usage("--dim aceita 3d, 2d ou pecas.");
  if (tema && !objetos.some((item) => item.tema === tema)) return usage(`--tema aceita ${Object.keys(temasDeObjeto).join(", ")}.`);
  const fold = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const words = fold(query).split(/\s+/).filter(Boolean), hit = (...values: string[]) => words.every((word) => fold(values.join(" ")).includes(word));
  const rows = [
    ...(tema || (dim && dim !== "pecas") ? [] : pecas.filter((item) => hit(item.id, item.descricao, item.quando)).map((item) => ({ id: item.id, tipo: "peca", nome: item.descricao }))),
    ...objetos.filter((item) => (!dim || item.dimensao === dim) && (!tema || item.tema === tema) && hit(item.id, item.nome, item.uso, item.movimento, item.categoria)).map((item) => ({ id: item.id, tipo: item.dimensao, nome: `${item.nome}: ${item.movimento}` })),
  ];
  return { exitCode: EXIT.ok, data: rows, text: rows.map((row) => `${row.id}  ${row.nome}`).join("\n") || "Nada encontrado." };
}

const find = (id: string): { peca: Peca; objeto?: Objeto } | null => {
  const objeto = objetos.find((item) => item.id === id);
  const peca = pecas.find((item) => item.id === (objeto ? pecaDeObjeto[objeto.dimensao] : id));
  return peca ? { peca, ...(objeto ? { objeto } : {}) } : null;
};
const missing = (id: string): Result => ({ exitCode: EXIT.notFound, data: { ok: false, error: `Item desconhecido: ${id}` }, text: `Item desconhecido: ${id}. Veja inteiro motion list --query <texto>.` });

function show(id: string): Result {
  const item = find(id);
  if (!item) return missing(id);
  if (!item.objeto) return { exitCode: EXIT.ok, data: item.peca, text: `${item.peca.id}: ${item.peca.descricao}\nQuando: ${item.peca.quando}\nLimites: ${item.peca.limites}\n\n${item.peca.variaveis.map((v) => `  ${v.id} (${v.type}) = ${JSON.stringify(v.default)}  ${v.label}`).join("\n")}` };
  const data = getObjects({ id }) as { nome: string; uso: string; movimento: string; opcoes: Array<{ id: string; para: string; padrao?: unknown }>; codigo: { importar: string; pagina: string; video: string } };
  return { exitCode: EXIT.ok, data, text: `${id}: ${data.nome}. ${data.uso}; ${data.movimento}.\n\nOpções\n${data.opcoes.map((o) => `  ${o.id}${o.padrao === undefined ? "" : ` = ${JSON.stringify(o.padrao)}`}  ${o.para}`).join("\n")}\n\nImportar\n${data.codigo.importar}\n\nNa página\n${data.codigo.pagina}\n\nNo vídeo\n${data.codigo.video}` };
}

async function add(cwd: string, id: string, flags: Flags): Promise<Result> {
  const item = find(id), target = flag(flags, "out");
  if (!item) return missing(id);
  if (!target) return usage(USAGE);
  const name = flag(flags, "id") || (item.objeto ? id.slice(3) : id), out = resolve(cwd, target);
  if (!/^[a-z][a-z0-9-]*$/.test(name)) return usage(`--id aceita letras minúsculas, números e hífen, começando por letra: ${name}`);
  let values: Record<string, unknown>;
  try {
    values = JSON.parse(flag(flags, "valores") || "{}") as Record<string, unknown>;
  } catch {
    return usage("--valores precisa ser um JSON, por exemplo '{\"texto\":\"Olá\"}'.");
  }
  // Cada variável também é uma opção: --tema noite --cores "principal:teal".
  for (const v of item.peca.variaveis) {
    const given = flags[v.id];
    if (given === undefined || v.id === "objeto") continue;
    values[v.id] = v.type === "boolean" ? given !== "false" : v.type === "number" ? Number(given) : String(given);
  }
  const known = new Set(["out", "id", "valores", "yes", "y", "dry-run", "json", "cwd", "quiet", ...item.peca.variaveis.map((v) => v.id)]);
  const typo = Object.keys(flags).filter((key) => !known.has(key));
  if (typo.length) return usage(`${id} não aceita: ${typo.join(", ")}. Aceita: ${item.peca.variaveis.map((v) => v.id).join(", ")}.`);
  if (item.objeto) values = { objeto: id, ...variaveisDeObjeto(values as OpcoesDeObjeto) };
  const unknown = Object.keys(values).filter((key) => !item.peca.variaveis.some((v) => v.id === key));
  if (unknown.length) return usage(`${id} não aceita: ${unknown.join(", ")}. Aceita: ${item.peca.variaveis.map((v) => v.id).join(", ")}.`);
  if (!(await exists(join(out, "assets/inteiro-pecas.js")))) return { exitCode: EXIT.notFound, data: { ok: false, error: "kit ausente" }, text: `${target} não tem o kit. Rode antes: inteiro motion init --out ${target}` };
  // Os valores viram o padrão da composição: ela já abre certa no estúdio, e o index ainda pode trocar.
  const peca: Peca = { ...item.peca, variaveis: item.peca.variaveis.map((v) => (v.id in values ? { ...v, default: values[v.id] } : v)) };
  const file = `compositions/${name}.html`, html = composicaoHtml(peca, name), path = join(out, file), current = await readFile(path, "utf8").catch(() => null);
  if (current !== null && current !== html && !bool(flags, "yes")) return { exitCode: EXIT.review, data: { ok: false, edited: [file] }, text: `${file} já existe com outro conteúdo. Use outro --id ou repita com --yes.` };
  if (!bool(flags, "dry-run")) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, html);
  }
  const scripts = [...arquivos, ...(item.objeto ? arquivosDeObjeto[item.objeto.dimensao].filter((a) => !/\/[23]d-/.test(a) || a.endsWith(`/${item.objeto!.dimensao}-${item.objeto!.tema}.js`)) : [])].map((a) => `<script src="assets/${a}"></script>`);
  const host = `<div id="${name}" data-composition-id="${name}" data-composition-src="${file}"\n  data-start="0" data-duration="${item.peca.segundos}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>`;
  return { exitCode: EXIT.ok, data: { ok: true, file, scripts, host }, text: `${file} criado.\n\nNo <head> do index.html, o que ainda faltar:\n${scripts.join("\n")}\n\nNa linha do tempo:\n${host}` };
}

export async function motionCommand(cwd: string, cmd: string[], flags: Flags): Promise<Result> {
  if (cmd[0] === "list") return list(flags);
  if (cmd[0] === "show" && cmd[1]) return show(cmd[1]);
  if (cmd[0] === "init") return init(cwd, flags);
  if (cmd[0] === "add" && cmd[1]) return add(cwd, cmd[1], flags);
  return usage(USAGE);
}
