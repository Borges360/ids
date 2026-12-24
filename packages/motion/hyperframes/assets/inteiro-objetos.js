// INTEIRO Motion — ponte entre o catálogo de objetos (3D e 2D) e a linha do tempo do vídeo.
// Carregue antes os arquivos de assets/objetos da dimensão usada (e assets/vendor/three.min.js no 3D).
(function () {
  "use strict";
  const { registrar, quadro, erro, caixa } = window.InteiroPecas;

  /** "principal:<cor>; apoio:<cor>" → { principal, apoio }. */
  const cores = (s, peca) => Object.fromEntries(String(s || "").split(";").map((p) => p.trim()).filter(Boolean).map((p) => { const i = p.indexOf(":"); if (i < 1) throw erro(peca, `cor "${p}" fora do formato papel:cor.`); return [p.slice(0, i).trim(), p.slice(i + 1).trim()]; }));
  const opcoes = (o, peca) => ({ tema: o.tema, traco: o.traco || undefined, texto: o.texto, valor: o.valor, velocidade: o.velocidade, fundo: o.fundo, giro: o.giro, inclinacao: o.inclinacao, aproximar: o.aproximar, imagemA: o.imagemA, imagemB: o.imagemB, cores: cores(o.cores, peca) });
  const motor = (nome, k, o, dim) => {
    const m = window[nome];
    if (!m) throw erro(k.peca, `faltam os arquivos do catálogo ${dim} no index.html (assets/objetos).`);
    if (!m.registro[o.objeto]) throw erro(k.peca, `o objeto "${o.objeto}" não está carregado. Confira o id e o arquivo do tema em assets/objetos.`);
    return m;
  };
  const instante = (t, x, o) => (o.repetir && !x.continuo ? t % x.duracao : t);

  registrar("objeto-3d", (k, o) => {
    const m = motor("InteiroObjetos3D", k, o, "3D"), x = m.criar(o.objeto, opcoes(o, k.peca)), c = document.createElement("canvas");
    c.width = k.p.w; c.height = k.p.h; c.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; k.p.no.appendChild(c);
    let agora = 0; const pinta = (t) => { agora = t; m.pintar(c, x, instante(t, x, o)); };
    const fim = quadro(k.tl, k.at, k.dur, pinta);
    // Fonte e imagens chegam depois do primeiro quadro: repinta o instante atual.
    x.pronto.then(() => pinta(agora));
    return fim;
  });

  registrar("elemento-2d", (k, o) => {
    const m = motor("InteiroObjetos2D", k, o, "2D"), monta = () => m.criar(o.objeto, { ...opcoes(o, k.peca), proporcao: k.p.w / k.p.h }), no = caixa({ position: "absolute", inset: "0" }, k.p.no);
    let x = monta(), agora = 0; const pinta = (t) => { agora = t; m.pintar(no, x, instante(t, x, o)); };
    const fim = quadro(k.tl, k.at, k.dur, pinta);
    // As larguras dependem da fonte: monta de novo quando a Recursive chega.
    m.fontes.then(() => { x = monta(); pinta(agora); });
    return fim;
  });
})();
