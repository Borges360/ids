// Gerado por scripts/generate-motion.mjs. Não editar.
// Forma simples de usar o catálogo num projeto com empacotador: import { montar } from "@inteiro/motion/elemento".
import "../hyperframes/assets/inteiro-elemento.js";

const modulos = {
  "vendor/three.min.js": () => import("../hyperframes/assets/vendor/three.min.js"),
  "objetos/paleta.js": () => import("../hyperframes/assets/objetos/paleta.js"),
  "objetos/elenco.js": () => import("../hyperframes/assets/objetos/elenco.js"),
  "objetos/mapas.js": () => import("../hyperframes/assets/objetos/mapas.js"),
  "objetos/traco-3d.js": () => import("../hyperframes/assets/objetos/traco-3d.js"),
  "objetos/motor-3d.js": () => import("../hyperframes/assets/objetos/motor-3d.js"),
  "objetos/gente-3d.js": () => import("../hyperframes/assets/objetos/gente-3d.js"),
  "objetos/modelos-3d.js": () => import("../hyperframes/assets/objetos/modelos-3d.js"),
  "objetos/modelos-tema-3d.js": () => import("../hyperframes/assets/objetos/modelos-tema-3d.js"),
  "objetos/principais-3d.js": () => import("../hyperframes/assets/objetos/principais-3d.js"),
  "objetos/castor-poses.js": () => import("../hyperframes/assets/objetos/castor-poses.js"),
  "objetos/castor-gestos.js": () => import("../hyperframes/assets/objetos/castor-gestos.js"),
  "objetos/castor.js": () => import("../hyperframes/assets/objetos/castor.js"),
  "objetos/3d-geral.js": () => import("../hyperframes/assets/objetos/3d-geral.js"),
  "objetos/3d-escrita.js": () => import("../hyperframes/assets/objetos/3d-escrita.js"),
  "objetos/3d-mercado.js": () => import("../hyperframes/assets/objetos/3d-mercado.js"),
  "objetos/3d-tecnologia.js": () => import("../hyperframes/assets/objetos/3d-tecnologia.js"),
  "objetos/3d-seguranca.js": () => import("../hyperframes/assets/objetos/3d-seguranca.js"),
  "objetos/3d-matematica.js": () => import("../hyperframes/assets/objetos/3d-matematica.js"),
  "objetos/3d-fisica.js": () => import("../hyperframes/assets/objetos/3d-fisica.js"),
  "objetos/3d-quimica.js": () => import("../hyperframes/assets/objetos/3d-quimica.js"),
  "objetos/3d-biologia.js": () => import("../hyperframes/assets/objetos/3d-biologia.js"),
  "objetos/3d-corpo.js": () => import("../hyperframes/assets/objetos/3d-corpo.js"),
  "objetos/3d-astronomia.js": () => import("../hyperframes/assets/objetos/3d-astronomia.js"),
  "objetos/3d-ambiente.js": () => import("../hyperframes/assets/objetos/3d-ambiente.js"),
  "objetos/3d-geografia.js": () => import("../hyperframes/assets/objetos/3d-geografia.js"),
  "objetos/3d-historia.js": () => import("../hyperframes/assets/objetos/3d-historia.js"),
  "objetos/3d-castor.js": () => import("../hyperframes/assets/objetos/3d-castor.js"),
  "objetos/traco-2d.js": () => import("../hyperframes/assets/objetos/traco-2d.js"),
  "objetos/motor-2d.js": () => import("../hyperframes/assets/objetos/motor-2d.js"),
  "objetos/modelos-2d.js": () => import("../hyperframes/assets/objetos/modelos-2d.js"),
  "objetos/2d-geral.js": () => import("../hyperframes/assets/objetos/2d-geral.js"),
  "objetos/2d-escrita.js": () => import("../hyperframes/assets/objetos/2d-escrita.js"),
  "objetos/2d-mercado.js": () => import("../hyperframes/assets/objetos/2d-mercado.js"),
  "objetos/2d-tecnologia.js": () => import("../hyperframes/assets/objetos/2d-tecnologia.js"),
  "objetos/2d-seguranca.js": () => import("../hyperframes/assets/objetos/2d-seguranca.js"),
  "objetos/2d-matematica.js": () => import("../hyperframes/assets/objetos/2d-matematica.js"),
  "objetos/2d-fisica.js": () => import("../hyperframes/assets/objetos/2d-fisica.js"),
  "objetos/2d-quimica.js": () => import("../hyperframes/assets/objetos/2d-quimica.js"),
  "objetos/2d-biologia.js": () => import("../hyperframes/assets/objetos/2d-biologia.js"),
  "objetos/2d-corpo.js": () => import("../hyperframes/assets/objetos/2d-corpo.js"),
  "objetos/2d-astronomia.js": () => import("../hyperframes/assets/objetos/2d-astronomia.js"),
  "objetos/2d-ambiente.js": () => import("../hyperframes/assets/objetos/2d-ambiente.js"),
  "objetos/2d-geografia.js": () => import("../hyperframes/assets/objetos/2d-geografia.js"),
  "objetos/2d-historia.js": () => import("../hyperframes/assets/objetos/2d-historia.js"),
  "objetos/2d-castor.js": () => import("../hyperframes/assets/objetos/2d-castor.js"),
};
const { montar, arquivos, usarCarregador } = globalThis.InteiroObjeto;
usarCarregador(async (arquivo) => {
  const modulo = await modulos[arquivo]();
  // O Three.js é UMD: num módulo ele devolve o que, num <script>, deixaria em window.
  if (arquivo === "vendor/three.min.js") globalThis.THREE ??= modulo.default ?? modulo;
});
export { arquivos, montar };
