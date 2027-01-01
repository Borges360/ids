import { readFileSync } from "node:fs";

const { objetos } = JSON.parse(readFileSync(new URL("../../packages/motion/objetos.catalog.json", import.meta.url), "utf8")) as { objetos: Array<{ id: string; dimensao: string; tema: string; segundos: number }> };

/** Motores de objetos sem desenho: conhecem os ids e as durações reais do catálogo, o bastante para montar cenas sem navegador. */
export function motoresDeObjeto() {
  const motor = (dimensao: string) => {
    const registro = Object.fromEntries(objetos.filter((o) => o.dimensao === dimensao).map((o) => [o.id, o]));
    return {
      registro, fontes: Promise.resolve(), pintar() {},
      criar(id: string) {
        const o = registro[id]!;
        return { duracao: o.segundos, traco: "estudio", pronto: Promise.resolve(), ...(o.tema === "castor" ? { pintar() {} } : { tamanho: { x: 1, y: 1, z: 1 } }) };
      },
    };
  };
  return { InteiroObjetos3D: motor("3d"), InteiroObjetos2D: motor("2d") };
}
