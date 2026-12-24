// Castor INTEIRO em 3D: uma entrada por animação. A forma e o traço ficam em castor.js; as poses, em castor-poses.js.
(function (g) {
  "use strict";
  const { item, animacoes } = g.InteiroCastor;
  g.InteiroObjetos3D.definir("castor", Object.fromEntries(animacoes.map((a) => [a, { item: (id, op) => item(id, a, op) }])));
})(typeof window === "undefined" ? globalThis : window);
