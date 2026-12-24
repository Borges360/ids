// Catálogo de objetos 3D e elementos 2D para agentes: busca curta por padrão, detalhe com código por id.
import {
  codigoDeObjeto,
  opcoesDeObjeto,
  pecaDeObjeto,
  temasDeObjeto,
  type DimensaoDeObjeto,
  type Objeto,
  type OpcoesDeObjeto,
  type TemaDeObjeto,
  type TracoDeObjeto,
} from "@inteiro/motion/objetos";
import catalogo from "@inteiro/motion/objetos.catalog.json" with { type: "json" };

export interface CatalogObject extends Objeto {
  segundos: number;
  texto?: string;
  valor?: number;
  imagens?: boolean;
  giro?: number;
  cores: Record<string, string>;
  tracos: TracoDeObjeto[];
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
const fold = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[-_\s]+/g, " ").trim();
const HAY = new Map(OBJECTS.map((item) => [item.id, fold([item.nome, item.uso, item.movimento, item.categoria, temasDeObjeto[item.tema]].join(" "))]));
const short = (item: CatalogObject) => ({ id: item.id, nome: item.nome, movimento: item.movimento });

/** Contagem por dimensão, tema e categoria: o mapa que cabe numa resposta curta. */
function summary(items: CatalogObject[]) {
  const map: Record<string, Record<string, Record<string, number>>> = {};
  for (const item of items) {
    const theme = ((map[item.dimensao] ??= {})[item.tema] ??= {});
    theme[item.categoria] = (theme[item.categoria] ?? 0) + 1;
  }
  return map;
}

function detail(id: string, options?: OpcoesDeObjeto) {
  const item = BY_ID.get(id);
  if (!item) {
    const words = fold(id.replace(/^[23]d-/, "")).split(" ");
    const near = OBJECTS.filter((candidate) => words.some((word) => word.length > 3 && HAY.get(candidate.id)!.includes(word))).slice(0, 8);
    return { error: `O objeto "${id}" não existe.`, near: near.map(short), hint: "Busque com query; o id tem o formato 3d-<tema>-<nome> ou 2d-<tema>-<nome>." };
  }
  const usable = opcoesDeObjeto.filter(
    (option) =>
      option.em.includes(item.dimensao) &&
      (option.id !== "texto" || item.texto !== undefined) &&
      (option.id !== "valor" || item.valor !== undefined) &&
      (!option.id.startsWith("imagem") || item.imagens),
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
    codigo: { importar: code.importar, componente: code.componente, pagina: code.pagina, pacote: code.pacote, video: code.video, cli: code.cli, manual: code.manual },
    regras: [
      "Na página, use a tag (componente) ou a lista de parâmetros (pagina): um arquivo só, que carrega o resto. O código manual é para quem controla o tempo quadro a quadro.",
      `No vídeo, a composição ${pecaDeObjeto[item.dimensao]} aparece uma vez por projeto. Para outro objeto, use inteiro motion add com outro --id.`,
      ...(item.texto === undefined ? [] : ["Mantenha em texto o mesmo separador do valor padrão."]),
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
    // Primeiro quem tem todas as palavras; sem nenhum, quem tem mais delas.
    const words = fold(query).split(" ").filter((word) => word.length > 1 && !["de", "da", "do", "em", "um", "uma", "com", "para"].includes(word));
    const scored = scope
      .map((item) => ({ item, hits: words.filter((word) => HAY.get(item.id)!.includes(word)).length, name: words.filter((word) => fold(item.nome).includes(word)).length }))
      .filter(({ hits }) => hits > 0)
      .sort((a, b) => b.hits - a.hits || b.name - a.name);
    const best = scored[0]?.hits ?? 0;
    found = scored.filter(({ hits }) => hits === best).map(({ item }) => item);
  }
  const offset = Math.max(0, Math.trunc(request.offset ?? 0));
  const limit = Math.min(100, Math.max(1, Math.trunc(request.limit ?? 40)));
  const page = found.slice(offset, offset + limit);
  return {
    total: found.length,
    offset,
    objetos: page.map(short),
    ...(offset + page.length < found.length ? { proximo: offset + page.length } : {}),
    hint: found.length ? "Chame de novo com id para receber opções e código." : "Nada encontrado. Sem filtros, a ferramenta devolve o mapa de temas e categorias.",
  };
}
