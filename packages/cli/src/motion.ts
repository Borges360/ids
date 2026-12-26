// inteiro motion: leva o kit de vídeo e o catálogo de objetos para um projeto, sem depender do repositório do IDS.
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getObjects } from "@inteiro/agent-core";
import { arquivos, arquivosDaCena, cenasContinuas, composicaoHtml, pecas, type CenaContinua, type Peca } from "@inteiro/motion/pecas";
import { codigoDoExemplo, composicaoDoItem, itensDaCena, objetosDoCodigo, type ItemDoCatalogoDeCena } from "@inteiro/motion/cena";
import { arquivosDeObjeto, arquivosDoObjeto, objetos, pecaDeObjeto, temasDeObjeto, variaveisDeObjeto, type Objeto, type OpcoesDeObjeto } from "@inteiro/motion/objetos";
import { bool, EXIT, flag } from "./args.ts";

type Flags = Record<string, string | boolean>;
type Result = { exitCode: number; data?: unknown; text?: string };

const packages = fileURLToPath(new URL("../../", import.meta.url));
const FONTS = ["recursive-latin-full-normal.woff2", "recursive-latin-ext-full-normal.woff2", "LICENSE"];
const USAGE = "Uso: inteiro motion list|show <id>|init --out <pasta>|add <id> --out <pasta> [--id <nome>] [--<variável> <valor>] [--valores <json>] [--inserir [--inicio <s>] [--duracao <s>] [--faixa <n>]]";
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
  const objects = new Set([...arquivosDeObjeto["3d"], ...arquivosDeObjeto["2d"], "vendor/three.LICENSE", "inteiro-brand.css", "inteiro-elemento.js"].map((file) => `assets/${file}`));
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
    ...(tema || (dim && dim !== "pecas") ? [] : [...pecas, ...cenasContinuas].filter((item) => hit(item.id, item.descricao, item.quando)).map((item) => ({ id: item.id, tipo: "peca", nome: item.descricao }))),
    ...(tema || (dim && dim !== "pecas") ? [] : itensDaCena.filter((item) => hit(item.item, item.nome.pt, item.descricao.pt, item.quando)).map((item) => ({ id: item.item, tipo: item.grupo, nome: `${item.nome.pt}: ${item.descricao.pt}` }))),
    ...objetos.filter((item) => (!dim || item.dimensao === dim) && (!tema || item.tema === tema) && hit(item.id, item.nome, item.uso, item.movimento, item.categoria)).map((item) => ({ id: item.id, tipo: item.dimensao, nome: `${item.nome}: ${item.movimento}` })),
  ];
  return { exitCode: EXIT.ok, data: rows, text: rows.map((row) => `${row.id}  ${row.nome}`).join("\n") || "Nada encontrado." };
}

const find = (id: string): { peca: Peca; objeto?: Objeto; cena?: CenaContinua; pronto?: ItemDoCatalogoDeCena } | null => {
  const pronto = itensDaCena.find((item) => item.item === id);
  if (pronto) return { pronto, peca: { id, categoria: "cena", segundos: pronto.exemplos[0]!.segundos, variaveis: [], descricao: pronto.descricao.pt, quando: pronto.quando, limites: "" } };
  const cena = cenasContinuas.find((item) => item.id === id);
  if (cena) return { peca: cena, cena };
  const objeto = objetos.find((item) => item.id === id);
  const peca = pecas.find((item) => item.id === (objeto ? pecaDeObjeto[objeto.dimensao] : id));
  return peca ? { peca, ...(objeto ? { objeto } : {}) } : null;
};
const missing = (id: string): Result => ({ exitCode: EXIT.notFound, data: { ok: false, error: `Item desconhecido: ${id}` }, text: `Item desconhecido: ${id}. Veja inteiro motion list --query <texto>.` });

function show(id: string): Result {
  const item = find(id);
  if (!item) return missing(id);
  if (item.pronto) {
    const x = item.pronto, exemplos = x.exemplos.map((e) => ({ assunto: e.assunto.pt, segundos: e.segundos, codigo: codigoDoExemplo(e) })), rotulo = x.grupo === "modelo" ? "Momentos" : "Verbos";
    const verbos = Object.entries(x.verbos).map(([v, d]) => `  ${v}${d ? `  { ${d} }` : ""}`).join("\n");
    return { exitCode: EXIT.ok, data: { id, grupo: x.grupo, nome: x.nome.pt, descricao: x.descricao.pt, quando: x.quando, opcoes: x.opcoes, verbos: x.verbos, exemplos }, text: `${id}: ${x.descricao.pt}\nQuando: ${x.quando}\nRecebe: ${x.opcoes}\n\n${rotulo}\n${verbos}\n\n${exemplos.map((e, i) => `Assunto ${i + 1}: ${e.assunto} (${e.segundos} s)\n${e.codigo}`).join("\n\n")}` };
  }
  if (!item.objeto) return { exitCode: EXIT.ok, data: item.peca, text: `${item.peca.id}: ${item.peca.descricao}\nQuando: ${item.peca.quando}\nLimites: ${item.peca.limites}\n\n${item.peca.variaveis.map((v) => `  ${v.id} (${v.type}) = ${JSON.stringify(v.default)}  ${v.label}`).join("\n")}` };
  const data = getObjects({ id }) as { nome: string; uso: string; movimento: string; opcoes: Array<{ id: string; para: string; padrao?: unknown }>; codigo: { importar: string; pagina: string; video: string } };
  return { exitCode: EXIT.ok, data, text: `${id}: ${data.nome}. ${data.uso}; ${data.movimento}.\n\nOpções\n${data.opcoes.map((o) => `  ${o.id}${o.padrao === undefined ? "" : ` = ${JSON.stringify(o.padrao)}`}  ${o.para}`).join("\n")}\n\nImportar\n${data.codigo.importar}\n\nNa página\n${data.codigo.pagina}\n\nNo vídeo\n${data.codigo.video}` };
}

/** Põe no index do vídeo os scripts que faltam e a cena no fim da linha do tempo. Devolve null quando não reconhece o arquivo. */
export function inserirNoIndex(html: string, name: string, scripts: string[], host: string): string | null {
  const quebra = html.includes("\r\n") ? "\r\n" : "\n", raiz = html.search(/<div\b[^>]*\bid="root"/), fimDoHead = html.search(/<\/head>/i);
  if (raiz < 0 || fimDoHead < 0) return null;
  let fundo = 0, fim = -1;
  for (const m of html.slice(raiz).matchAll(/<div\b|<\/div>/g)) {
    fundo += m[0] === "</div>" ? -1 : 1;
    if (!fundo) { fim = raiz + m.index; break; }
  }
  if (fim < 0) return null;
  const linha = html.lastIndexOf("\n", fim) + 1, corte = /^\s*$/.test(html.slice(linha, fim)) ? linha : fim;
  const cena = html.includes(`data-composition-id="${name}"`) ? "" : host.split("\n").map((l) => `      ${l}`).join(quebra) + quebra;
  const comCena = html.slice(0, corte) + cena + html.slice(corte);
  // Cada script que falta entra logo antes do próximo da lista que o arquivo já tem; sem próximo, depois do anterior ou no fim do <head>.
  const src = (s: string) => /src="([^"]+)"/.exec(s)![1]!;
  let saida = comCena;
  scripts.forEach((script, i) => {
    if (saida.includes(`src="${src(script)}"`)) return;
    const depois = scripts.slice(i + 1).find((s) => saida.includes(`src="${src(s)}"`)), antes = scripts.slice(0, i).reverse().find((s) => saida.includes(`src="${src(s)}"`));
    const achado = (s: string) => saida.indexOf(`src="${src(s)}"`);
    const onde = depois ? saida.lastIndexOf("<script", achado(depois)) : antes ? saida.indexOf("</script>", achado(antes)) + "</script>".length : saida.search(/<\/head>/i);
    saida = saida.slice(0, onde) + (depois ? `${script}${quebra}    ` : antes ? `${quebra}    ${script}` : `    ${script}${quebra}`) + saida.slice(onde);
  });
  return saida;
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
  const known = new Set(["out", "id", "valores", "yes", "y", "dry-run", "json", "cwd", "quiet", "inserir", "inicio", "duracao", "faixa", ...(item.pronto ? ["palco", "assunto"] : []), ...item.peca.variaveis.map((v) => v.id)]);
  const typo = Object.keys(flags).filter((key) => !known.has(key));
  if (typo.length) return usage(`${id} não aceita: ${typo.join(", ")}. Aceita: ${item.pronto ? "palco, assunto" : item.peca.variaveis.map((v) => v.id).join(", ")}.`);
  const palco = flag(flags, "palco") || "2d", assunto = flags.assunto === undefined ? 1 : Number(flags.assunto);
  if (palco !== "2d" && palco !== "3d") return usage("--palco aceita 2d ou 3d.");
  if (item.pronto && !item.pronto.exemplos[assunto - 1]) return usage(`--assunto aceita 1 a ${item.pronto.exemplos.length}: ${item.pronto.exemplos.map((e) => e.assunto.pt).join(", ")}.`);
  if (item.objeto) values = { objeto: id, ...variaveisDeObjeto(values as OpcoesDeObjeto) };
  const unknown = Object.keys(values).filter((key) => !item.peca.variaveis.some((v) => v.id === key));
  if (unknown.length) return usage(`${id} não aceita: ${unknown.join(", ")}. Aceita: ${item.peca.variaveis.map((v) => v.id).join(", ")}.`);
  if (!(await exists(join(out, "assets/inteiro-pecas.js")))) return { exitCode: EXIT.notFound, data: { ok: false, error: "kit ausente" }, text: `${target} não tem o kit. Rode antes: inteiro motion init --out ${target}` };
  const numero = (nome: string, padrao: number) => (flags[nome] === undefined ? padrao : Number(flags[nome]));
  const inicio = numero("inicio", 0), duracao = numero("duracao", item.pronto ? item.pronto.exemplos[assunto - 1]!.segundos : item.peca.segundos), faixa = numero("faixa", 1);
  if (![inicio, duracao, faixa].every(Number.isFinite) || inicio < 0 || duracao <= 0) return usage("--inicio, --duracao e --faixa precisam ser números; a duração, maior que zero.");
  // Os valores viram o padrão da composição: ela já abre certa no estúdio, e o index ainda pode trocar.
  const peca: Peca = { ...item.peca, variaveis: item.peca.variaveis.map((v) => (v.id in values ? { ...v, default: values[v.id] } : v)) };
  const file = `compositions/${name}.html`, html = item.pronto ? composicaoDoItem(item.pronto, { id: name, dimensao: palco, assunto: assunto - 1 }) : item.cena ? (await readFile(join(packages, `motion/hyperframes/compositions/${id}.html`), "utf8")).replaceAll(id, name) : composicaoHtml(peca, name), path = join(out, file), current = await readFile(path, "utf8").catch(() => null);
  if (current !== null && current !== html && !bool(flags, "yes")) return { exitCode: EXIT.review, data: { ok: false, edited: [file] }, text: `${file} já existe com outro conteúdo. Use outro --id ou repita com --yes.` };
  if (!bool(flags, "dry-run")) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, html);
  }
  const scripts = [...arquivos, ...(item.cena ? arquivosDaCena(item.cena) : item.pronto ? arquivosDaCena({ dimensao: palco, objetos: objetosDoCodigo(codigoDoExemplo(item.pronto.exemplos[assunto - 1]!), palco) }) : []), ...(item.objeto ? arquivosDoObjeto(item.objeto) : [])].map((a) => `<script src="assets/${a}"></script>`);
  const host = `<div id="${name}" data-composition-id="${name}" data-composition-src="${file}"\n  data-start="${inicio}" data-duration="${duracao}" data-track-index="${faixa}" data-track-kind="graphics" data-width="1920" data-height="1080"></div>`;
  if (bool(flags, "inserir")) {
    const index = join(out, "index.html"), antes = await readFile(index, "utf8").catch(() => null);
    const depois = antes === null ? null : inserirNoIndex(antes, name, scripts, host);
    if (antes === null || depois === null) return { exitCode: EXIT.review, data: { ok: false, file, scripts, host }, text: `${file} criado, mas não achei onde inserir em ${target}/index.html. Cole à mão.\n\nNo <head>:\n${scripts.join("\n")}\n\nNa linha do tempo:\n${host}` };
    if (!bool(flags, "dry-run") && depois !== antes) await writeFile(index, depois);
    return { exitCode: EXIT.ok, data: { ok: true, file, scripts, host, index: "index.html", inserido: depois !== antes }, text: depois === antes ? `${file} criado. O index.html já tinha ${name}.` : `${file} criado e inserido em index.html, dos ${inicio} aos ${inicio + duracao} segundos.` };
  }
  return { exitCode: EXIT.ok, data: { ok: true, file, scripts, host }, text: `${file} criado.\n\nNo <head> do index.html, o que ainda faltar:\n${scripts.join("\n")}\n\nNa linha do tempo:\n${host}` };
}

export async function motionCommand(cwd: string, cmd: string[], flags: Flags): Promise<Result> {
  if (cmd[0] === "list") return list(flags);
  if (cmd[0] === "show" && cmd[1]) return show(cmd[1]);
  if (cmd[0] === "init") return init(cwd, flags);
  if (cmd[0] === "add" && cmd[1]) return add(cwd, cmd[1], flags);
  return usage(USAGE);
}
