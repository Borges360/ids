// Catálogo de objetos 3D e elementos 2D para agentes: busca curta por padrão, detalhe com código por id.
import {
  codigoDeObjeto,
  opcoesDeObjeto,
  pecaDeObjeto,
  temasDeObjeto,
  tracoAtual,
  type DimensaoDeObjeto,
  type Objeto,
  type OpcoesDeObjeto,
  type TemaDeObjeto,
  type TracoDeObjeto,
} from "@inteiro/motion/objetos";
import { findScenes } from "./scene.ts";
import { fold, haystack, matchesWord, rank, subjectWords, type Haystack } from "./search.ts";
import catalogo from "@inteiro/motion/objetos.catalog.json" with { type: "json" };

export interface CatalogObject extends Objeto {
  segundos: number;
  texto?: string;
  valor?: number;
  imagens?: boolean;
  pessoas?: boolean;
  giro?: number;
  cores: Record<string, string>;
  tracos: TracoDeObjeto[];
  /** completo: modelo detalhado; simples: forma básica, com a mesma luz. */
  detalhe?: "completo" | "simples";
  /** Partes com nome, para rotular, medir, mergulhar e separar: "<id na cena>.<parte>". */
  partes?: string[];
}

export interface ObjectsRequest {
  /** Id exato: devolve o detalhe com opções e código pronto. */
  id?: string;
  /** Busca por nome, uso, movimento ou categoria. */
  query?: string;
  dimension?: DimensaoDeObjeto;
  theme?: TemaDeObjeto;
  category?: string;
  /** Opções a aplicar no código devolvido (só com id). */
  options?: OpcoesDeObjeto;
  limit?: number;
  offset?: number;
}

const OBJECTS = (catalogo as { objetos: CatalogObject[] }).objetos;
/** Temas do catálogo, na ordem da documentação. */
export const OBJECT_THEMES = Object.keys(temasDeObjeto) as TemaDeObjeto[];
/** Quantos itens há por dimensão e no total. */
export const OBJECT_COUNTS = {
  "3d": OBJECTS.filter((item) => item.dimensao === "3d").length,
  "2d": OBJECTS.filter((item) => item.dimensao === "2d").length,
  total: OBJECTS.length,
};
const BY_ID = new Map(OBJECTS.map((item) => [item.id, item]));
const DOCS = OBJECTS.map((item) => ({
  item,
  fields: [[3, haystack(item.nome)], [1.5, haystack(item.uso)], [1, haystack(item.movimento, item.categoria, temasDeObjeto[item.tema], item.tema)]] as ReadonlyArray<readonly [number, Haystack]>,
}));
/** Palavras comuns numa narração e os desenhos que as mostram. */
const REPRESENTA = new Map(Object.entries({
  "login entrar acesso": "seguranca-cracha seguranca-catraca",
  "conta": "seguranca-cofre-de-banco",
  "hacker invasor ladrao ladroes criminoso golpista": "seguranca-capuz-anonimo",
  "roubo roubar golpe": "seguranca-capuz-anonimo seguranca-anzol-com-envelope",
  "phishing email": "seguranca-anzol-com-envelope",
  "mensagem aviso": "geral-notificacao seguranca-envelope-lacrado",
  "site navegador pagina": "geral-janela-de-app",
  "internet": "tecnologia-nuvem",
  "computador": "geral-notebook tecnologia-desktop-aberto",
  "telefone aparelho": "geral-celular",
  "usuario cliente alguem": "geral-pessoa-generica",
  "gente equipe empresa": "geral-grupo-de-pessoas",
  "dinheiro pagar pagamento": "geral-moeda geral-maco-de-notas",
  "economia economizar": "geral-cofrinho",
  "tempo hora": "geral-relogio",
  "prazo validade vencer": "geral-calendario geral-ampulheta",
  "espera esperar": "geral-ampulheta",
  "ideia": "geral-lampada",
  "duvida pergunta": "geral-interrogacao castor-pensar",
  "erro errado falha": "geral-sinal-de-errado",
  "acerto certo correto": "geral-sinal-de-certo",
  "perigo risco cuidado alerta": "geral-triangulo-de-alerta",
  "meta objetivo": "geral-alvo",
  "vitoria premio": "geral-trofeu",
  "ia agente inteligencia": "geral-robo tecnologia-robo-agente",
  "documento arquivo": "geral-pasta-com-arquivos",
  "programa": "tecnologia-terminal",
  "protecao proteger seguranca": "seguranca-escudo-digital geral-cadeado",
  "defesa": "seguranca-muralha-de-fogo seguranca-escudo-digital",
  "chuva chover chove": "ambiente-chuva",
  "pacote encomenda produto compra estoque deposito": "geral-caixa",
  "veiculo transporte rota viagem": "geografia-aviao ambiente-carro-eletrico geografia-navio-cargueiro geografia-trem",
  "calor": "fisica-termometro",
  "energia": "ambiente-painel-solar fisica-turbina",
  "saude": "corpo-coracao",
}).map(([words, ids]) => [haystack(words), ids.split(" ").map((id) => `3d-${id}`)] as const));
/** Para cada palavra do assunto, os desenhos que a mostram. Os 3D vêm antes porque servem aos dois palcos. */
export function objectsFor(query: string, limit = 12) {
  const out = new Map<string, { id: string; nome: string; movimento: string; segundos: number; para: string }>();
  const flat = new Set(OBJECTS.filter((item) => item.dimensao === "3d").map((item) => item.id.slice(3)));
  const pool = DOCS.filter(({ item }) => item.dimensao === "3d" || !flat.has(item.id.slice(3)));
  const words = subjectWords(query), common = (name: Haystack) => words.filter((word) => matchesWord(name, word)).length;
  for (const word of words) {
    // A palavra inteira vence a raiz: "celular" não traz "célula". Entre os nomes, vem antes o que cobre mais da frase.
    const alike = pool.filter(({ fields }) => matchesWord(fields[0]![1], word)), same = alike.filter(({ fields }) => fields[0]![1].words.includes(word));
    const named = (same.length ? same : alike).sort((a, b) => common(b.fields[0]![1]) - common(a.fields[0]![1]) || b.item.dimensao.localeCompare(a.item.dimensao) || a.item.nome.length - b.item.nome.length);
    // Numa frase, um desenho por palavra basta; o segundo só entra se cobrir mais de uma palavra dela.
    const byName = words.length > 3 ? named.filter(({ fields }, i) => i === 0 || common(fields[0]![1]) > 1) : named;
    const drawn = [...REPRESENTA].find(([key]) => matchesWord(key, word))?.[1] ?? [], byDrawing = pool.filter(({ item }) => drawn.includes(item.id));
    const chosen = byName.length ? [...byName.slice(0, 2), ...byDrawing.slice(0, 1)] : byDrawing.length || words.length > 2 ? byDrawing : pool.filter(({ fields }) => matchesWord(fields[1]![1], word) || matchesWord(fields[2]![1], word)).slice(0, words.length > 1 ? 2 : 6);
    for (const { item } of chosen) if (out.size < limit && !out.has(item.id)) out.set(item.id, { id: item.id, nome: item.nome, movimento: item.movimento, segundos: item.segundos, para: word });
  }
  return [...out.values()];
}
const short = (item: CatalogObject) => ({ id: item.id, nome: item.nome, movimento: item.movimento, ...(item.detalhe === "completo" ? { detalhe: item.detalhe } : {}) });

/** Contagem por dimensão, tema e categoria: o mapa que cabe numa resposta curta. */
function summary(items: CatalogObject[]) {
  const map: Record<string, Record<string, Record<string, number>>> = {};
  for (const item of items) {
    const theme = ((map[item.dimensao] ??= {})[item.tema] ??= {});
    theme[item.categoria] = (theme[item.categoria] ?? 0) + 1;
  }
  return map;
}

/** Linhas de roteiro que põem um objeto na cena. */
export const objectSceneCode = (id: string) => codigoDeObjeto(id, undefined, BY_ID.get(id)).cena;

function detail(id: string, asked?: OpcoesDeObjeto) {
  const options = asked?.traco ? { ...asked, traco: tracoAtual(asked.traco) } : asked;
  const item = BY_ID.get(id);
  if (!item) {
    const near = rank(DOCS, subjectWords(id.replace(/^[23]d-/, "")).filter((word) => word.length > 3)).slice(0, 8).map((found) => found.item);
    return { error: `O objeto "${id}" não existe.`, near: near.map(short), hint: "Busque com query; o id tem o formato 3d-<tema>-<nome> ou 2d-<tema>-<nome>." };
  }
  const usable = opcoesDeObjeto.filter(
    (option) =>
      option.em.includes(item.dimensao) &&
      (option.id !== "texto" || item.texto !== undefined) &&
      (option.id !== "valor" || item.valor !== undefined) &&
      (!option.id.startsWith("imagem") || item.imagens) &&
      (!["quem", "expressao", "traje"].includes(option.id) || item.pessoas),
  );
  const unknown = Object.keys(options ?? {}).filter((key) => !usable.some((option) => option.id === key));
  if (unknown.length) return { error: `${id} não aceita: ${unknown.join(", ")}.`, options: usable.map((option) => option.id) };
  if (options?.traco && !item.tracos.includes(options.traco)) return { error: `${id} não aceita o traço ${options.traco}.`, options: item.tracos };
  const code = codigoDeObjeto(id, options, item);
  return {
    ...item,
    temaNome: temasDeObjeto[item.tema],
    opcoes: usable.map(({ id: name, tipo, para }) => ({
      id: name,
      tipo,
      para,
      ...(name === "texto" ? { padrao: item.texto } : name === "valor" ? { padrao: item.valor } : name === "cores" ? { padrao: item.cores } : name === "traco" ? { padrao: item.tracos[0], aceita: item.tracos } : {}),
    })),
    arquivos: {
      lista: code.arquivos,
      obter: "npx inteiro motion init --out <pasta> (pacote @inteiro/cli). Sem npm: os arquivos de vendor/ e objetos/ estão em /apps/demo/kit/ no site da documentação.",
    },
    codigo: { cena: code.cena, importar: code.importar, componente: code.componente, pagina: code.pagina, pacote: code.pacote, video: code.video, cli: code.cli, manual: code.manual },
    regras: [
      ...(item.partes ? [`Tem partes com nome: ${item.partes.join(", ")}. Na cena, "<id>.<parte>" aceita rotular, medir, mergulhar, fluir e seta; fazer(id, "separar") abre a vista explodida e fazer(id, "cortar") mostra o interior.`] : []),
      "Em explicação narrada, use codigo.cena: o objeto entra na cena contínua, age na palavra falada e pode ir dentro de um mecanismo ou modelo. inteiro_get_motion, com o assunto em query, diz qual.",
      "Na página, use a tag (componente) ou a lista de parâmetros (pagina): um arquivo só, que carrega o resto. O código manual é para quem controla o tempo quadro a quadro.",
      `No vídeo, a composição ${pecaDeObjeto[item.dimensao]} aparece uma vez por projeto. Para outro objeto, use inteiro motion add com outro --id.`,
      ...(item.texto === undefined ? ["Este item não tem opção de texto: o que estiver escrito no desenho não muda. Para outro texto, use nome, uma ficha ou outro item."] : ["Mantenha em texto o mesmo separador do valor padrão."]),
    ],
  };
}

export function getObjects(request: ObjectsRequest = {}) {
  if (request.id) return detail(request.id.trim(), request.options);
  const category = request.category ? fold(request.category) : undefined;
  const scope = OBJECTS.filter(
    (item) =>
      (!request.dimension || item.dimensao === request.dimension) &&
      (!request.theme || item.tema === request.theme) &&
      (!category || fold(item.categoria) === category),
  );
  const query = request.query?.trim();
  if (!query && !request.theme && !category) {
    return {
      total: scope.length,
      temas: temasDeObjeto,
      mapa: summary(scope),
      hint: "Filtre com query, dimension, theme ou category para receber ids; chame de novo com id para receber opções e código.",
    };
  }
  let found = scope;
  if (query) {
    // Primeiro quem tem todas as palavras; sem nenhum, quem tem mais delas; por fim, o desenho que representa a palavra.
    const inScope = new Set(scope), scored = rank(DOCS.filter(({ item }) => inScope.has(item)), subjectWords(query));
    const best = Math.max(0, ...scored.map(({ hits }) => hits.length));
    found = scored.filter(({ hits }) => hits.length === best).map(({ item }) => item);
    if (!found.length) found = objectsFor(query).map(({ id }) => BY_ID.get(id)!).filter((item) => inScope.has(item));
  }
  const offset = Math.max(0, Math.trunc(request.offset ?? 0));
  const limit = Math.min(100, Math.max(1, Math.trunc(request.limit ?? 40)));
  const page = found.slice(offset, offset + limit);
  return {
    total: found.length,
    offset,
    objetos: page.map(short),
    ...(offset + page.length < found.length ? { proximo: offset + page.length } : {}),
    ...(query && offset === 0 ? { cenas: findScenes(query, 3).map(({ item }) => ({ id: item.item, quando: item.quando })), naCena: "Numa explicação narrada, os objetos entram em cenas, mecanismos e modelos. Chame inteiro_get_motion com a mesma query para receber o roteiro combinado." } : {}),
    hint: found.length ? "Chame de novo com id para receber opções e código." : "Nada encontrado. Sem filtros, a ferramenta devolve o mapa de temas e categorias.",
  };
}
