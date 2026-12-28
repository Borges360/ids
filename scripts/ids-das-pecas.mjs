// O id de uma peça de vídeo (objeto 3D/2D ou composição) é dado histórico: quem produz vídeo guarda
// quais peças usou. Id lançado não some: a peça que muda de id traz o antigo em substitui: ["id-antigo"].
//
// packages/motion/ids-publicados.json guarda os ids da última versão lançada. Fica no repositório porque a
// esteira faz checkout raso e sem tags. Quem o atualiza é scripts/sync-version.mjs, na troca de versão.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const REGISTRO = "packages/motion/ids-publicados.json";
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

/** Objetos e composições dos catálogos gerados, só com o que interessa aqui: { id, substitui? }. */
export function pecasDoCatalogo(root) {
  const { objetos } = readJson(join(root, "packages/motion/objetos.catalog.json"));
  const { compositions } = readJson(join(root, "packages/motion/kit.catalog.json"));
  return [...objetos, ...compositions].map(({ id, substitui }) => ({ id, ...(substitui ? { substitui } : {}) }));
}

/** Compara as peças de agora com o registro da versão anterior. Devolve uma frase por problema. */
export function problemasDeIds(registro, pecas) {
  const problemas = [];
  const atuais = new Set();
  const sucessora = new Map();
  for (const { id } of pecas) {
    if (atuais.has(id)) problemas.push(`${id}: id repetido no catálogo`);
    atuais.add(id);
  }
  for (const { id, substitui = [] } of pecas) {
    if (!Array.isArray(substitui) || substitui.some((antigo) => typeof antigo !== "string" || !antigo)) {
      problemas.push(`${id}: substitui precisa ser uma lista de ids`);
      continue;
    }
    for (const antigo of substitui) {
      if (atuais.has(antigo)) problemas.push(`${antigo}: está em substitui de ${id} e não pode ser id de outra peça`);
      if (sucessora.has(antigo)) problemas.push(`${antigo}: está em substitui de ${sucessora.get(antigo)} e de ${id}; só uma peça pode suceder`);
      sucessora.set(antigo, id);
    }
  }
  for (const id of registro.vigentes) {
    if (!atuais.has(id) && !sucessora.has(id)) problemas.push(`${id}: sumiu desde a ${registro.versao}. Registre-o em substitui: ["${id}"] na peça que o sucede`);
  }
  for (const id of registro.aposentados) {
    if (atuais.has(id)) { if (!sucessora.has(id)) problemas.push(`${id}: foi aposentado até a ${registro.versao} e não pode voltar como id de peça`); }
    else if (!sucessora.has(id)) problemas.push(`${id}: saiu do substitui onde estava na ${registro.versao}. Nome antigo fica registrado para sempre`);
  }
  return problemas;
}

/** Fotografia dos ids para a versão que está sendo lançada. */
export function novoRegistro(versao, pecas) {
  return {
    versao,
    vigentes: pecas.map(({ id }) => id).sort(),
    aposentados: pecas.flatMap(({ substitui = [] }) => substitui).sort(),
  };
}

/** Passa o registro para a versão nova. Falha, sem gravar, se algum id lançado tiver se perdido. */
export function atualizarRegistro(root, versao) {
  const path = join(root, REGISTRO);
  if (!existsSync(path)) return false;
  const registro = readJson(path);
  if (registro.versao === versao) return false;
  const pecas = pecasDoCatalogo(root);
  const problemas = problemasDeIds(registro, pecas);
  if (problemas.length) throw new Error(`ids de peças perdidos desde a ${registro.versao}:\n${problemas.map((p) => `  - ${p}`).join("\n")}`);
  writeFileSync(path, `${JSON.stringify(novoRegistro(versao, pecas), null, 2)}\n`, "utf8");
  return true;
}
