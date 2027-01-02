// Cena contínua para agentes: do assunto da narração ao modelo ou mecanismo que o conta, com os objetos que entram nele.
import { codigoDoExemplo, itensDaCena, objetosDoCodigo, type ExemploDeCena, type ItemDoCatalogoDeCena } from "@inteiro/motion/cena";
import { usaCenario3d } from "@inteiro/motion/cenarios";
import { arquivosDaCena } from "@inteiro/motion/pecas";
import { fold, haystack, matchesWord, rank, subjectWords, type Ranked } from "./search.ts";

const DOCS = itensDaCena.map((item) => ({
  item,
  fields: [
    [3, haystack(item.id, item.nome.pt, item.nome.en)],
    [2, haystack(item.termos)],
    [1.5, haystack(...item.exemplos.map((e) => e.assunto.pt), item.descricao.pt, item.quando)],
    [0.6, haystack(...item.exemplos.flatMap((e) => codigoDoExemplo(e).match(/"[^"\n]+"/g) ?? []))],
  ] as const,
}));

/** Item pedido pelo id ou pelo nome exato. */
export const sceneByName = (query: string) => itensDaCena.filter((x) => [x.item, x.id, x.nome.pt, x.nome.en].some((v) => fold(v) === fold(query)));

/** Itens que contam o assunto, do mais ao menos indicado. */
export function findScenes(query: string, limit = 8): Ranked<ItemDoCatalogoDeCena>[] {
  // Entre histórias parecidas, o modelo vem antes: ele já monta a cena inteira.
  const found = rank(DOCS, subjectWords(query)).map((row) => ({ ...row, score: row.score * (row.item.grupo === "modelo" ? 1.25 : 1) })).sort((a, b) => b.score - a.score), best = found[0]?.score ?? 0;
  return found.filter(({ score }) => score >= best * 0.35).slice(0, limit);
}

const BASE = ["inteiro-motion.tokens.js", "inteiro-motion.js", "inteiro-pecas.js", "inteiro-cenarios.js", "inteiro-cenarios-planos.js", "inteiro-cenarios-mundos.js", "inteiro-cenarios-historias.js"];
/** Scripts do kit, na ordem, para um roteiro nos dois palcos. Os desenhos dos objetos citados entram na lista. */
export const sceneScripts = (code: string) => Object.fromEntries((["2d", "3d"] as const).map((dimensao) => [dimensao, [...BASE, ...arquivosDaCena({ dimensao, objetos: objetosDoCodigo(code, dimensao), cenario3d: usaCenario3d(code) })]]));

/** O exemplo mais próximo do assunto, com preferência pelo que já usa objetos. */
function closest(item: ItemDoCatalogoDeCena, words: string[]): { example: ExemploDeCena; index: number } {
  const points = item.exemplos.map((e) => {
    const title = haystack(e.assunto.pt), body = haystack(codigoDoExemplo(e));
    return words.reduce((sum, word) => sum + (matchesWord(title, word) ? 2 : matchesWord(body, word) ? 1 : 0), e.comObjetos ? 2 : 0);
  });
  const index = points.lastIndexOf(Math.max(...points));
  return { example: item.exemplos[index]!, index };
}

/** Ponto de partida que roda como está: roteiro com objetos, scripts e comando. */
export function sceneStart(item: ItemDoCatalogoDeCena, query: string) {
  const { example, index } = closest(item, subjectWords(query)), { largura, altura } = item.quadro;
  const camera = largura === 1920 ? "" : `// Desenhado em ${largura} × ${altura}; a câmera leva ao quadro do vídeo.\ncena.camera({ x: ${largura / 2}, y: ${altura / 2}, zoom: cena.largura / ${largura} }, 0, { dur: 0 });\n`;
  const code = camera + codigoDoExemplo(example);
  return {
    item: item.item, subject: example.assunto.pt, seconds: example.segundos, code, scripts: sceneScripts(code),
    cli: `npx inteiro motion add ${item.item} --assunto ${index + 1} --palco 2d --id minha-cena --out <pasta> --inserir`,
  };
}
