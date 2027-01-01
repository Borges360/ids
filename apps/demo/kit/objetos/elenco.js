// INTEIRO Objetos — elenco: dezesseis pessoas em SVG, da cintura para cima (ou de corpo inteiro), com rosto grande.
// Tudo é função do estado: expressão e gesto são números, e o meio do caminho entre dois é um desenho válido.
// Luz de cima, pela esquerda; sombra à direita. Carregue depois de objetos/paleta.js.
(function (g) {
  "use strict";
  const { paleta, tresTons, mistura, gente, tempo } = g.InteiroPaleta, { lim } = tempo;
  const n = (v) => +v.toFixed(1), mz = (a, b, k) => a + (b - a) * k, mv = (a, b, k) => a.map((v, i) => mz(v, b[i], k));

  // rosto = [meia largura, maxilar, queixo]; porte = meia largura dos ombros; cilios, sardas, brinco e oculos são detalhes do rosto.
  const pessoas = Object.freeze(Object.fromEntries(Object.entries({
    bia: { nome: "Bia", idade: 27, descricao: "cachos volumosos", pele: "parda", cabelo: "preto", penteado: "cachos", traje: "cardigan", roupa: "principal", rosto: [112, 66, 448], porte: 140, cilios: true, brinco: "ponto" },
    amina: { nome: "Amina", idade: 30, descricao: "véu e vestido longo", pele: "oliva", cabelo: "preto", penteado: "veu", pano: "azul", traje: "sueter", roupa: "azul", escura: true, rosto: [110, 62, 448], porte: 140, cilios: true, saia: true },
    caio: { nome: "Caio", idade: 31, descricao: "topete e óculos quadrados", pele: "clara", cabelo: "loiro", penteado: "topete", traje: "sueter", roupa: "apoio", escura: true, rosto: [114, 82, 456], porte: 154, oculos: "quadrado" },
    cida: { nome: "Cida", idade: 64, descricao: "coque alto e óculos redondos", pele: "clara", cabelo: "grisalho", penteado: "coque", traje: "cardigan", roupa: "apoio", rosto: [114, 74, 446], porte: 144, cilios: true, oculos: "redondo", brinco: "ponto", rugas: true },
    davi: { nome: "Davi", idade: 41, descricao: "cabeça raspada e barba cheia", pele: "escura", cabelo: "preto", penteado: "barba", traje: "camisa", roupa: "azul", rosto: [118, 90, 458], porte: 168 },
    igor: { nome: "Igor", idade: 17, descricao: "boné e moletom", pele: "parda", cabelo: "castanho", penteado: "bone", pano: "perigo", traje: "moletom", roupa: "metal", rosto: [112, 68, 448], porte: 140 },
    jonas: { nome: "Jonas", idade: 52, descricao: "cabelo grisalho de lado, barba curta e terno", pele: "rosada", cabelo: "grisalho", penteado: "lado", traje: "blazer", roupa: "base", pano: "destaque", rosto: [116, 92, 460], porte: 162, rugas: true },
    lia: { nome: "Lia", idade: 23, descricao: "rabo de cavalo alto e sardas", pele: "rosada", cabelo: "cobre", penteado: "rabo", pano: "principal", traje: "moletom", roupa: "destaque", rosto: [110, 62, 446], porte: 134, cilios: true, sardas: true },
    malu: { nome: "Malu", idade: 38, descricao: "tranças longas e blazer", pele: "escura", cabelo: "preto", penteado: "trancas", traje: "blazer", roupa: "perigo", rosto: [112, 68, 450], porte: 144, cilios: true, brinco: "argola" },
    nara: { nome: "Nara", idade: 35, descricao: "turbante com nó e argolas", pele: "marrom", cabelo: "castanho", penteado: "turbante", pano: "principal", traje: "camiseta", roupa: "ouro", rosto: [112, 66, 450], porte: 146, cilios: true, brinco: "argola", saia: true },
    otto: { nome: "Otto", idade: 71, descricao: "calvo, bigode branco e suspensórios", pele: "rosada", cabelo: "grisalho", penteado: "calvo", traje: "suspensorio", roupa: "papel", pano: "perigo", rosto: [120, 94, 456], porte: 168, rugas: true },
    rafa: { nome: "Rafa", idade: 24, descricao: "cabelo alto com laterais raspadas e jaqueta", pele: "marrom", cabelo: "preto", penteado: "alto", traje: "jaqueta", roupa: "apoio", rosto: [112, 80, 454], porte: 152 },
    raul: { nome: "Raul", idade: 38, descricao: "capuz fundo e cavanhaque; faz o vilão", pele: "oliva", cabelo: "castanho", penteado: "capuz", traje: "capuz", roupa: "perigo", escura: true, rosto: [110, 74, 458], porte: 158 },
    sofia: { nome: "Sofia", idade: 33, descricao: "cabelo ondulado longo, jaleco e estetoscópio", pele: "oliva", cabelo: "cacau", penteado: "ondas", traje: "jaleco", roupa: "azul", rosto: [110, 64, 448], porte: 142, cilios: true },
    teca: { nome: "Teca", idade: 9, descricao: "criança, dois coques e jardineira", pele: "marrom", cabelo: "preto", penteado: "chiquinhas", pano: "destaque", traje: "jardineira", roupa: "azul", rosto: [118, 76, 440], porte: 112, cilios: true },
    yuki: { nome: "Yuki", idade: 26, descricao: "chanel com franja reta", pele: "clara", cabelo: "preto", penteado: "chanel", traje: "listrada", roupa: "perigo", rosto: [112, 68, 446], porte: 136, cilios: true },
  }).map(([id, p]) => [id, Object.freeze(p)])));
  const nomes = Object.freeze(Object.keys(pessoas));

  // Rosto: s = sobrancelhas [dyE, giroE, dyD, giroD]; o = abertura do olho; pal = pálpebra [quanto desce, inclinação]; riso = olho fechado (1 sorrindo, -1 sereno);
  // p = pupila [x, y, raio]; b = boca [meia largura, canto E, canto D, controle de cima, controle de baixo, redondez, dentes];
  // inc = inclinação da cabeça; cy = cabeça sobe/desce; fy = feições; omb = ombros; ru, su, la = rubor, suor, lágrima.
  const E = (s, o, p, b, x) => ({ s, o: [o], p, b, pal: [0, 0], riso: [0], inc: [0], cy: [0], fy: [0], omb: [0], ru: [0.3], su: [0], la: [0], ...x });
  const ROSTOS = {
    neutro: E([0, 0, 0, 0], 0.88, [0, 0, 16], [25, 399, 399, 411, 411, 0.5, 0]),
    alegria: E([-12, -4, -12, 4], 0, [0, 0, 15], [44, 386, 386, 394, 462, 0.72, 1], { riso: [1], inc: [3], cy: [-4], ru: [0.6] }),
    duvida: E([-20, -12, 8, 10], 0.94, [7, -7, 14], [22, 412, 400, 398, 408, 0.5, 0], { inc: [-8], omb: [-6], pal: [0.12, 0] }),
    surpresa: E([-26, -4, -26, 4], 1.22, [0, 0, 11], [17, 414, 414, 384, 452, 1.15, 0], { cy: [-8], omb: [-14] }),
    alivio: E([-8, -10, -8, 10], 0, [0, 0, 14], [32, 394, 394, 414, 426, 0.55, 0], { riso: [-1], inc: [7], cy: [6], omb: [10], ru: [0.5] }),
    medo: E([-16, -22, -16, 22], 1.18, [0, 2, 9], [34, 420, 420, 394, 428, 0.8, 1], { inc: [-4], cy: [12], omb: [-26], su: [1], ru: [0.1] }),
    raiva: E([17, 20, 17, -20], 0.96, [0, 2, 13], [32, 422, 422, 388, 408, 0.8, 1], { cy: [8], fy: [5], omb: [-12], ru: [0.55], pal: [0.3, 15] }),
    tristeza: E([-8, -20, -8, 20], 0.94, [0, 6, 15], [24, 418, 418, 396, 398, 0.6, 0], { inc: [9], cy: [16], fy: [8], omb: [20], la: [1], ru: [0.12], pal: [0.24, -14] }),
    orgulho: E([-12, 4, -12, -4], 0.9, [0, -1, 16], [40, 388, 388, 400, 436, 0.66, 1], { inc: [-4], cy: [-12], fy: [-8], omb: [-10], ru: [0.45] }),
  };
  const expressoes = Object.freeze(Object.keys(ROSTOS));

  // Braço do lado direito de quem olha: [cotovelo x, y, pulso x, y, giro da mão, indicador, médio, anelar, mínimo, polegar]. O outro lado é espelho.
  const BAIXO = [-16, 752, -20, 900, 180, 20, 22, 21, 17, 0.3];
  const BRACOS = {
    repouso: [BAIXO], apontar: [[48, 690, 34, 592, 52, 46, 2, 2, 2, 0.3]], segurar: [[34, 728, -36, 660, -10, 14, 16, 15, 12, 1]],
    recusar: [[52, 704, 8, 604, 8, 33, 37, 34, 27, 0.9], true], pensar: [[22, 716, -78, 540, -20, 40, 4, 3, 2, 0.2]],
    mostrar: [[40, 704, 62, 618, 62, 33, 37, 34, 27, 0.9]], cobrir: [[30, 660, -96, 462, -8, 33, 37, 34, 27, 0.1], true],
    acenar: [[66, 660, 52, 512, 10, 33, 37, 34, 27, 0.9]], comemorar: [[66, 590, 50, 430, 8, 2, 2, 2, 2, 0.1], true],
  };
  const gestos = Object.freeze(["repouso", "apontar", "segurar", "recusar", "pensar", "mostrar", "cobrir"]);
  const trajes = Object.freeze(["camiseta", "listrada", "camisa", "cardigan", "sueter", "moletom", "blazer", "jaqueta", "jaleco", "suspensorio", "jardineira"]);
  const CURTA = { camiseta: 1, listrada: 1, jardineira: 1 };

  const traco = (d, c, w, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  const forma = (d, c, x = "") => `<path d="${d}" fill="${c}"${x}/>`;
  const bola = (x, y, r, c, e = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}"${e}/>`;
  const oval = (x, y, a, b, c, e = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${c}"${e}/>`;
  const recorte = (id, d, s) => `<clipPath id="${id}">${forma(d, "black")}</clipPath><g clip-path="url(#${id})">${s}</g>`;
  const espelho = (s) => s + `<g transform="matrix(-1 0 0 1 600 0)">${s}</g>`;

  function mao(x, y, giro, dedos, pol, lado, P) {
    const d = dedos.map((l, i) => [`M${-21 + i * 14} -42L${n(-23 + i * 15.2)} ${n(-46 - l)}`, i === 3 ? 14 : 16]), p = [`M-20 -14Q${n(-30 - 12 * pol)} ${n(-22 - 6 * pol)} ${n(-32 - 20 * pol)} ${n(-40 - 12 * pol)}`, 17], corpo = "M-30 -44Q-30 -52 -22 -52H22Q30 -52 30 -44V-14Q28 12 0 12T-30 -14Z", tudo = [p, ...d];
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${lado * 1.12} 1.12) rotate(${n(giro)})">${tudo.map(([a, w]) => traco(a, P.fio, w + 7)).join("")}${traco(corpo, P.fio, 7)}${forma(corpo, P.pele)}${tudo.map(([a, w]) => traco(a, P.pele, w)).join("")}${[0, 1, 2].map((i) => traco(`M${-14 + i * 14.4} -50V${-36}`, P.fio, 3)).join("")}${dedos.map((l, i) => (l < 9 ? traco(`M${-27 + i * 14} -34q6 7 12 0`, P.fio, 4) : "")).join("")}</g>`;
  }
  /** Braço com cotovelo arredondado; manga curta deixa o antebraço na cor da pele. */
  function braco(a, lado, P, R, B, omb, traje, segura, malha) {
    const X = (x) => 300 + lado * (B + x), s = [X(-40), 574 + omb], c = [X(a[0]), a[1] + omb * 0.4], m = [X(a[2]), a[3]], q = (k) => [mz(s[0], c[0], k), mz(s[1], c[1], k)], r = (k) => [mz(c[0], m[0], k), mz(c[1], m[1], k)], pt = (v) => `${n(v[0])} ${n(v[1])}`;
    const cima = `M${pt(s)}L${pt(q(0.6))}`, todo = `${cima}Q${pt(c)} ${pt(r(0.42))}L${pt(m)}`, curta = CURTA[traje], h = (a[4] * Math.PI) / 180, K = traje === "jardineira" ? R.blusa : R, dobra = m[1] < c[1] - 20;
    const pele = `M${pt(q(0.3))}L${pt(q(0.6))}Q${pt(c)} ${pt(r(0.42))}L${pt(m)}`, punho = [mz(c[0], m[0], 0.84), mz(c[1], m[1], 0.84)];
    const dentro = `M${pt(q(0.22))}L${pt(q(0.6))}Q${pt(c)} ${pt(r(0.42))}L${pt(m)}`, reto = (d, cor, w) => traco(d, cor, w).replace('linecap="round"', 'linecap="butt"');
    const manga = curta ? traco(pele, malha ? malha.sombra : P.fio, 53) + traco(pele, malha ? malha.base : P.pele, 46) + reto(`M${pt(q(0.2))}L${pt(q(0.56))}`, K.sombra, 80) + traco(`M${pt(s)}L${pt(q(0.16))}`, K.base, 72) + reto(`M${pt(q(0.1))}L${pt(q(0.53))}`, K.base, 72)
      : reto(dentro, K.sombra, 76) + traco(todo, K.base, 66, ' transform="translate(-3 -2)"') + (dobra ? traco(`M${pt(punho)}L${pt(r(0.9))}`, traje === "jaleco" || traje === "blazer" ? K.sombra : K.luz, 66) : "");
    const obj = segura ? `<g transform="translate(${n(m[0] + lado * Math.sin(h) * 70)} ${n(m[1] - Math.cos(h) * 70 - 46)}) scale(0.9)">${segura}</g>` : "";
    return manga + obj + mao(m[0], m[1], a[4], a.slice(5, 9), a[9], lado, P);
  }

  /** Cabelo, pano e barba: [atrás de tudo, sobre o peito, sobre o rosto antes das feições, sobre a cabeça]. */
  function penteado(p, H, R, P, C, T) {
    const b = H.base, l = H.brilho, s = H.sombra, [w, , cy] = p.rosto, x0 = 300 - w, x1 = 300 + w, V = { tras: "", peito: "", baixo: "", cima: "" };
    const tufo = (L, c = b) => L.map(([x, y, r]) => bola(x, y, r, c)).join(""), caracol = (L) => L.map(([x, y, r]) => traco(`M${x - r} ${y}a${r} ${r} 0 1 1 ${r} ${r}`, l, 6)).join("");
    const barba = (fundo, extra = "") => forma(`M${x0 - 1} 322C${x0 + 6} 366 ${x0 + 24} 372 ${x0 + 44} 372Q270 362 300 372Q330 362 ${x1 - 44} 372C${x1 - 24} 372 ${x1 - 6} 366 ${x1 + 1} 322C${x1 + 8} 420 ${x1 - 30} ${fundo} 300 ${fundo}S${x0 - 8} 420 ${x0 - 1} 322Z`, b) + extra;
    switch (p.penteado) {
      case "cachos":
        V.tras = oval(300, 288, 158, 150, s) + tufo([[170, 196, 54], [140, 268, 54], [146, 346, 52], [186, 410, 46], [222, 142, 54], [300, 122, 58], [378, 142, 54], [430, 196, 54], [460, 268, 54], [454, 346, 52], [414, 410, 46]]) + caracol([[146, 262, 18], [176, 190, 18], [236, 136, 18], [318, 116, 18], [404, 156, 18], [456, 236, 18], [160, 346, 16], [452, 330, 16]]);
        V.cima = tufo([[206, 232, 34], [240, 198, 36], [286, 182, 38], [334, 184, 37], [374, 206, 34], [398, 240, 28]]) + caracol([[246, 200, 13], [300, 184, 14], [352, 196, 13]]); break;
      case "coque":
        V.tras = bola(300, 112, 60, b) + traco("M262 100Q282 72 314 72", l, 9) + traco("M276 142Q306 152 332 132", s, 7) + forma(`M${x0 - 14} 330Q${x0 - 24} 148 300 146T${x1 + 14} 330Q${x1 + 6} 372 ${x1 - 16} 374H${x0 + 16}Q${x0 - 6} 372 ${x0 - 14} 330Z`, s);
        V.cima = forma(`M${x0 - 10} 312C${x0 - 18} 176 246 148 300 148S${x1 + 18} 176 ${x1 + 10} 312Q${x1 - 2} 268 ${x1 - 26} 246Q346 218 322 196Q290 236 ${x0 + 24} 256Q${x0 + 4} 276 ${x0 - 10} 312Z`, b) + traco("M214 232Q238 188 292 172", l, 8) + traco("M346 182Q378 202 392 232", l, 7); break;
      case "barba":
        V.baixo = barba(506, traco("M222 430Q240 470 276 482", l, 8)) ; V.cima = forma(`M${x0} 300Q${x0 - 2} 246 ${x0 + 22} 222Q${x0 + 10} 262 ${x0 + 8} 330H${x0}ZM${x1} 300Q${x1 + 2} 246 ${x1 - 22} 222Q${x1 - 10} 262 ${x1 - 8} 330H${x1}Z`, b, ' opacity="0.55"') + traco("M232 212Q254 186 292 182", P.luz, 11, ' opacity="0.7"'); V.bigode = "M258 394Q276 374 300 384Q324 374 342 394Q322 394 300 394T258 394Z"; break;
      case "rabo":
        V.tras = forma("M356 168C396 62 520 78 540 178C556 262 500 300 536 404C462 396 430 336 440 262C444 212 412 190 356 168Z", b) + forma("M470 130C520 160 512 232 494 288C486 330 500 372 536 404C470 380 452 330 468 268C478 220 490 170 470 130Z", s) + traco("M420 118Q470 112 496 160", l, 8) + forma(`M${x0 - 10} 320Q${x0 - 18} 150 300 148T${x1 + 10} 320Z`, s);
        V.cima = forma(`M${x0 - 10} 326C${x0 - 22} 180 240 146 306 146S${x1 + 18} 190 ${x1 + 8} 316Q${x1 - 2} 250 352 206Q300 262 ${x0 + 12} 276Q${x0 - 2} 292 ${x0 - 10} 326Z`, b) + traco("M214 244Q240 192 300 174", l, 8) + traco("M238 254Q288 226 324 190", s, 5) + oval(372, 162, 18, 27, C[p.pano], ' transform="rotate(44 372 162)"'); break;
      case "turbante": {
        V.cima = forma(`M${x0 - 10} 290C${x0 - 34} 170 232 112 300 116S${x1 + 34} 170 ${x1 + 10} 290Q${x1 - 30} 218 300 214T${x0 - 10} 290Z`, T.base) + forma("M282 124C262 58 330 34 352 66C396 44 424 92 372 128Q330 148 282 124Z", T.base) + forma("M352 66C396 44 424 92 372 128Q350 138 330 136Q366 106 352 66Z", T.sombra) + forma(`M${x1 + 10} 290Q${x1 - 30} 218 318 215Q380 178 372 134C420 162 ${x1 + 26} 220 ${x1 + 10} 290Z`, T.sombra)
          + traco("M192 250Q250 168 352 138M224 218Q300 166 372 152", T.sombra, 6) + traco("M206 196Q230 152 274 138", T.luz, 9); break; }
      case "capuz":
        V.tras = forma("M300 92C424 92 468 210 468 330C468 430 452 500 420 540H180C148 500 132 430 132 330C132 210 176 92 300 92Z", R.sombra);
        V.cima = forma(`M300 104C412 104 448 214 448 330C448 440 410 520 300 528C190 520 152 440 152 330C152 214 188 104 300 104ZM300 190C222 190 ${x0 + 2} 240 ${x0 + 2} 326C${x0 + 2} 414 238 474 300 474S${x1 - 2} 414 ${x1 - 2} 326C${x1 - 2} 240 378 190 300 190Z`, R.base, ' fill-rule="evenodd"') + traco("M176 292Q186 166 272 128", R.luz, 11) + traco(`M300 190C222 190 ${x0 + 2} 240 ${x0 + 2} 326C${x0 + 2} 414 238 474 300 474S${x1 - 2} 414 ${x1 - 2} 326C${x1 - 2} 240 378 190 300 190Z`, R.sombra, 12);
        V.baixo = forma(`M${x0} 300C${x0} 180 ${x1} 180 ${x1} 300Q${x1 - 30} 246 300 246T${x0} 300Z`, P.sombra) + forma("M268 426Q300 414 332 426Q334 462 300 466T268 426Z", b); V.bigode = "M264 392Q280 380 300 386Q320 380 336 392Q320 392 300 392T264 392Z"; break;
      case "topete":
        V.cima = forma(`M${x0 - 6} 318C${x0 - 20} 268 ${x0 - 12} 222 ${x0 + 6} 196C196 128 262 96 330 102C404 108 444 150 426 208C432 236 ${x1 + 12} 284 ${x1 + 6} 318Q${x1 - 4} 270 ${x1 - 18} 234Q330 236 ${x0 + 46} 214Q${x0 + 14} 244 ${x0 + 10} 282Z`, b) + traco("M214 190Q258 132 342 132", l, 9) + traco("M262 206Q330 212 398 178", s, 6) + forma(`M${x0 - 6} 318Q${x0 - 18} 262 ${x0 + 8} 214Q${x0 + 20} 236 ${x0 + 10} 282ZM${x1 + 6} 318Q${x1 + 16} 268 ${x1 - 12} 226L${x1 - 18} 234Q${x1 - 4} 270 ${x1 + 6} 318Z`, s); break;
      case "lado":
        V.baixo = barba(482); V.bigode = "M262 394Q280 376 300 384Q320 376 338 394Q320 394 300 393T262 394Z";
        V.cima = forma(`M${x0 - 6} 326C${x0 - 24} 236 ${x0 + 2} 168 246 150C300 124 408 132 ${x1 + 2} 206Q${x1 + 20} 262 ${x1 + 6} 326Q${x1 - 2} 284 ${x1 - 14} 262Q330 250 250 200Q${x0 + 22} 232 ${x0 + 10} 274Z`, b) + traco("M262 168Q336 158 392 204", l, 8) + traco("M250 200Q290 222 340 236", s, 6); break;
      case "calvo":
        V.cima = [0, 1].map((k) => `<g${k ? ' transform="matrix(-1 0 0 1 600 0)"' : ""}>${tufo([[x0 - 4, 286, 22], [x0 - 12, 314, 22], [x0 - 4, 342, 18]])}</g>`).join("") + traco("M236 214Q258 188 296 184", P.luz, 11, ' opacity="0.8"') + traco("M262 244Q300 236 338 244M272 224Q300 218 328 224", P.fio, 4, ' opacity="0.6"'); V.bigode = "M300 380C280 364 236 372 222 408C252 412 284 410 300 396C316 410 348 412 378 408C364 372 320 364 300 380Z"; break;
      case "veu":
        V.tras = forma("M300 122C414 122 452 220 446 330C442 430 470 500 490 560H110C130 500 158 430 154 330C148 220 186 122 300 122Z", T.sombra);
        V.peito = forma("M190 420Q300 520 410 420Q452 500 436 560Q386 640 290 650Q190 640 164 560Q148 500 190 420Z", T.base) + traco("M186 524Q280 600 426 536M208 490Q300 556 408 498", T.sombra, 7) + forma("M410 420Q452 500 436 560Q386 640 290 650Q400 560 410 420Z", T.sombra, ' opacity="0.7"');
        V.cima = forma(`M300 130C408 130 440 222 436 322C432 420 396 500 300 506C204 500 168 420 164 322C160 222 192 130 300 130ZM300 200C232 200 ${x0 + 8} 250 ${x0 + 6} 322C${x0 + 6} 404 246 456 300 456S${x1 - 6} 404 ${x1 - 6} 322C${x1 - 8} 250 368 200 300 200Z`, T.base, ' fill-rule="evenodd"') + traco("M192 282Q202 184 282 158", T.luz, 10) + traco("M404 246Q432 330 392 430M196 380Q224 470 300 484", T.sombra, 7) + traco("M226 232Q262 194 300 194T374 232", T.sombra, 9); break;
      case "alto":
        V.cima = forma(`M${x0 - 2} 250C${x0 - 22} 168 ${x0 - 8} 92 214 78Q300 54 386 78C${x1 + 8} 92 ${x1 + 22} 168 ${x1 + 2} 250Q${x1 - 10} 226 ${x1 - 28} 218Q300 206 ${x0 + 28} 218Q${x0 + 10} 226 ${x0 - 2} 250Z`, b) + caracol([[222, 128, 13], [272, 104, 13], [326, 102, 13], [378, 124, 13], [246, 166, 12], [300, 150, 12], [356, 166, 12]]) + forma(`M${x0 - 2} 250Q${x0 + 10} 226 ${x0 + 28} 218Q${x0 + 8} 262 ${x0 + 6} 330H${x0 - 1}ZM${x1 + 2} 250Q${x1 - 10} 226 ${x1 - 28} 218Q${x1 - 8} 262 ${x1 - 6} 330H${x1 + 1}Z`, b, ' opacity="0.6"'); break;
      case "trancas": {
        const t = (L, c) => L.map(([a, d, f, y]) => traco(`M${a} 220Q${d} 400 ${f} ${y}`, c, 21)).join(""), conta = (L) => L.map(([, , f, y]) => `<rect x="${f - 12}" y="${y - 16}" width="24" height="20" rx="6" fill="${C.ouro}"/>`).join("");
        const A = [[190, 156, 134, 540], [206, 168, 160, 590], [214, 186, 186, 620], [410, 444, 466, 540], [394, 432, 440, 590], [386, 414, 414, 620]], F = [[196, 196, 232, 640], [404, 404, 368, 640], [200, 170, 204, 600], [400, 430, 396, 600]];
        V.tras = forma(`M${x0 - 12} 300Q${x0 - 16} 146 300 144T${x1 + 12} 300V470H${x0 - 12}Z`, s) + t(A, b) + conta(A); V.peito = t(F, b) + conta(F);
        V.cima = forma(`M${x0 - 14} 330C${x0 - 26} 184 236 142 300 142S${x1 + 26} 184 ${x1 + 14} 330Q${x1 + 2} 250 300 198Q${x0 - 2} 250 ${x0 - 14} 330Z`, b) + traco("M300 150V196M262 156Q246 190 222 224M338 156Q354 190 378 224M228 176Q206 206 192 256M372 176Q394 206 408 256", l, 5); break; }
      case "bone":
        V.tras = forma(`M${x0 - 10} 260H${x1 + 10}Q${x1 + 16} 350 ${x1 - 6} 384H${x0 + 6}Q${x0 - 16} 350 ${x0 - 10} 260Z`, s);
        V.cima = forma(`M${x0 - 8} 262Q${x0 - 14} 318 ${x0 + 2} 346Q${x0 + 14} 306 ${x0 + 26} 262ZM${x1 + 8} 262Q${x1 + 14} 318 ${x1 - 2} 346Q${x1 - 14} 306 ${x1 - 26} 262Z`, b) + forma(`M${x0 - 14} 262C${x0 - 18} 158 240 122 300 122S${x1 + 18} 158 ${x1 + 14} 262Q300 226 ${x0 - 14} 262Z`, T.base) + forma(`M300 122C372 122 ${x1 + 18} 158 ${x1 + 14} 262Q384 244 344 240Q356 170 300 122Z`, T.sombra) + traco("M212 214Q226 164 272 146", T.luz, 10) + bola(300, 122, 10, T.sombra) + forma(`M${x0 - 22} 264Q300 196 ${x1 + 22} 264Q${x1 + 24} 284 ${x1 + 2} 280Q300 232 ${x0 - 2} 280Q${x0 - 24} 284 ${x0 - 22} 264Z`, T.luz); break;
      case "ondas":
        V.tras = forma("M300 142C410 140 452 214 444 306C440 360 482 400 470 462C462 510 486 540 462 590H138C114 540 138 510 130 462C118 400 160 360 156 306C148 214 190 140 300 142Z", s);
        V.peito = forma("M178 360C166 410 146 430 156 486C164 530 142 556 160 606C200 618 226 590 218 540C212 500 222 460 204 420Z", b) + forma("M422 360C434 410 454 430 444 486C436 530 458 556 440 606C400 618 374 590 382 540C388 500 378 460 396 420Z", b) + traco("M180 440Q174 500 186 560M420 440Q426 500 414 560", l, 6);
        V.cima = forma(`M${x0 - 12} 400C${x0 - 34} 350 ${x0 - 22} 300 ${x0 - 18} 262C${x0 - 10} 180 246 142 312 142S${x1 + 14} 180 ${x1 + 18} 262C${x1 + 22} 300 ${x1 + 34} 350 ${x1 + 12} 400C${x1 - 2} 352 ${x1 + 6} 300 ${x1 - 16} 262Q354 236 328 190Q296 246 ${x0 + 18} 266C${x0 - 4} 300 ${x0 + 2} 352 ${x0 - 12} 400Z`, b) + traco("M204 262Q236 192 304 168", l, 8) + traco("M352 176Q396 204 404 254", l, 7); break;
      case "chiquinhas":
        V.tras = espelho(bola(170, 166, 62, b) + `<g>${caracol([[150, 150, 15], [190, 140, 14], [160, 190, 14]])}</g>`) + forma(`M${x0 - 6} 320Q${x0 - 14} 150 300 148T${x1 + 6} 320Z`, s);
        V.cima = forma(`M${x0 - 8} 316C${x0 - 16} 190 236 148 300 148S${x1 + 16} 190 ${x1 + 8} 316Q${x1 - 6} 250 300 204Q${x0 + 6} 250 ${x0 - 8} 316Z`, b) + traco("M300 154V202", l, 5) + traco("M222 226Q240 190 272 174", l, 7) + [[212, 200, -42], [388, 200, 42]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${oval(0, -14, 24, 10, C[p.pano])}</g>`).join(""); break;
      case "chanel":
        V.tras = forma("M300 140C420 140 448 226 448 318V424Q446 448 420 448H180Q154 448 152 424V318C152 226 180 140 300 140Z", s);
        V.cima = forma(`M300 142C416 142 446 226 446 318V426Q444 444 424 446Q400 446 ${x1 - 6} 424C${x1 + 10} 370 ${x1} 320 ${x1 - 8} 274Q300 262 ${x0 + 8} 274C${x0} 320 ${x0 - 10} 370 ${x0 + 6} 424Q200 446 176 446Q156 444 154 426V318C154 226 184 142 300 142Z`, b) + traco("M192 250Q206 190 264 170", l, 10) + traco("M252 222V264M300 214V262M348 222V264", s, 5); break;
    }
    return V;
  }

  /** Roupa sobre o tronco já recortado. B = meia largura dos ombros. */
  function roupa(tr, p, R, P, C, fim, T) {
    const x = (v) => n(300 + v), papel = C.papel, gola = forma("M246 488Q300 560 354 488V460H246Z", P.pele), deco = (f, c) => forma(`M240 496Q300 ${f} 360 496L350 480H250Z`, c);
    const bolso = (c) => traco(`M352 640h46v34q-23 14 -46 0Z`, c, 6);
    switch (tr) {
      case "camiseta": return gola + traco("M244 494Q300 562 356 494", R.sombra, 11);
      case "listrada": return [556, 612, 668, 724, 780, 836, 892].map((y) => `<rect x="60" y="${y}" width="480" height="26" fill="${papel}"/>`).join("") + gola + traco("M244 494Q300 562 356 494", R.sombra, 11);
      case "camisa": return gola + traco(`M300 556V${fim}`, R.sombra, 7) + [604, 660, 716, 772, 828].map((y) => bola(300, y, 6, papel)).join("") + forma("M244 478L300 556L262 590L226 508ZM356 478L300 556L338 590L374 508Z", R.luz) + traco("M300 556L262 590L226 508M300 556L338 590L374 508", R.sombra, 5) + bolso(R.sombra);
      case "cardigan": return forma(`M226 486L300 690L374 486Z`, papel) + gola + traco("M246 492Q300 556 354 492", mistura(papel, C.tinta, 0.18), 8) + traco("M230 496L300 690L370 496", R.luz, 18) + traco(`M300 690V${fim}`, R.luz, 18) + [724, 780, 836].map((y) => bola(300, y, 7, R.sombra)).join("");
      case "sueter": return forma("M240 470H360V522Q300 552 240 522Z", R.luz) + traco("M240 522Q300 552 360 522", R.sombra, 6) + [262, 288, 312, 338].map((a) => traco(`M${a} 484V526`, R.sombra, 4)).join("") + traco(`M180 600Q300 650 420 600M170 640Q300 690 430 640`, R.luz, 8, ' opacity="0.55"');
      case "moletom": return gola + forma("M222 506Q216 470 246 476Q300 566 354 476Q384 470 378 506Q350 588 300 592T222 506Z", R.sombra) + forma("M240 492Q300 572 360 492L354 474Q300 548 246 474Z", R.escuro) + traco("M272 578V650M328 578V640", papel, 7) + forma(`M226 ${fim}L240 716H360L374 ${fim}Z`, R.luz, ' opacity="0.5"');
      case "blazer": return forma("M232 480L300 720L368 480Z", papel) + gola + forma("M248 482L300 540L270 566L236 500ZM352 482L300 540L330 566L364 500Z", C.branco) + traco("M300 540L270 566M300 540L330 566", mistura(papel, C.tinta, 0.25), 5) + (p.pano ? forma("M288 548H312L322 660L300 690L278 660Z", C[p.pano]) + forma("M286 540H314L308 566H292Z", mistura(C[p.pano], C.tinta, 0.25)) : "") + forma("M230 486L300 720L214 620L232 596L204 572ZM370 486L300 720L386 620L368 596L396 572Z", R.luz) + traco(`M300 720V${fim}`, R.sombra, 7) + bola(312, 744, 7, R.sombra);
      case "jaqueta": return forma(`M240 486L286 620V${fim}H314V620L360 486Z`, papel) + gola + traco("M246 492Q300 556 354 492", mistura(papel, C.tinta, 0.18), 8) + traco(`M232 496L286 622V${fim}M368 496L314 622V${fim}`, C.metal, 7) + forma("M244 474L274 566L226 560L214 510ZM356 474L326 566L374 560L386 510Z", R.sombra) + traco("M180 690l36 -14M420 690l-36 -14", R.sombra, 8);
      case "jaleco": { const B = tresTons(C.branco); return forma(`M234 482L296 700V${fim}H306V700L366 482Z`, C[p.traje === "jaleco" ? p.roupa : "azul"]) + forma("M246 480Q300 590 354 480V460H246Z", P.pele) + forma("M232 482L298 700L212 612L230 590L204 564ZM368 482L302 700L388 612L370 590L396 564Z", B.luz) + traco("M232 482L298 700L212 612L230 590L204 564M368 482L302 700L388 612L370 590L396 564", B.sombra, 5) + traco(`M300 700V${fim}`, B.sombra, 6) + bolso(B.sombra) + traco("M240 496Q226 590 262 640M360 496Q374 590 340 630", C.base, 9) + bola(262, 656, 17, C.metal) + bola(262, 656, 9, C.base) + `<rect x="362" y="626" width="8" height="26" rx="3" fill="${C.destaque}"/>`; }
      case "suspensorio": return gola + traco(`M300 556V${fim}`, R.sombra, 6) + [604, 660, 716, 772].map((y) => bola(300, y, 5.5, R.sombra)).join("") + traco(`M216 510L232 ${fim}M384 510L368 ${fim}`, (C[p.pano] && p.pano !== p.roupa ? C[p.pano] : C.corpo), 24) + forma("M244 478L300 556L262 590L226 508ZM356 478L300 556L338 590L374 508Z", R.luz) + traco("M300 556L262 590L226 508M300 556L338 590L374 508", R.sombra, 5) + forma("M300 556L254 532V582ZM300 556L346 532V582Z", (C[p.pano] && p.pano !== p.roupa ? C[p.pano] : C.corpo)) + bola(300, 557, 10, mistura((C[p.pano] && p.pano !== p.roupa ? C[p.pano] : C.corpo), C.tinta, 0.3));
      case "jardineira": return `<rect x="60" y="440" width="480" height="${fim - 440}" fill="${R.blusa.base}"/>` + gola + traco("M244 494Q300 562 356 494", R.blusa.sombra, 10) + forma(`M222 624Q222 608 238 608H362Q378 608 378 624V716Q400 740 420 740V${fim}H180V740Q200 740 222 716Z`, R.base) + traco("M242 636L236 500M358 636L364 500", R.base, 28) + bola(240, 634, 10, C.ouro) + bola(360, 634, 10, C.ouro) + traco("M262 666h76v40q-38 16 -76 0Z", R.sombra, 6);
      default: return traco("M276 548V630M324 548V620", C.papel, 7) + traco("M200 720Q300 690 400 720", R.sombra, 9);
    }
  }

  /** Objetos que cabem na mão, desenhados em volta do ponto em que os dedos fecham. */
  const MAO = {
    celular: (C) => `<rect x="-44" y="-112" width="88" height="160" rx="16" fill="${C.base}"/><rect x="-35" y="-98" width="70" height="122" rx="6" fill="${C.azul}"/>` + traco("M-20 -74H20M-20 -50H8", C.branco, 9) + bola(0, 36, 5, C.metal),
    livro: (C) => `<rect x="-62" y="-104" width="124" height="150" rx="10" fill="${C.principal}"/><rect x="-62" y="-104" width="22" height="150" rx="8" fill="${tresTons(C.principal).sombra}"/>` + traco("M-20 -66H40M-20 -40H22", C.papel, 10),
    lampada: (C) => bola(0, -52, 54, C.ouro) + forma("M-28 -12H28L21 20H-21Z", C.ouro) + traco("M-14 -8L-22 -44L0 -30L22 -44L14 -8", tresTons(C.ouro).sombra, 7) + traco("M-21 28H21M-16 42H16", C.metal, 11),
    cafe: (C) => traco("M44 -62q40 4 34 38t-42 30", C.papel, 13) + forma("M-50 -84H50L42 24Q40 42 22 42H-22Q-40 42 -42 24Z", C.papel) + oval(0, -84, 50, 11, gente.cabelo.cacau) + traco("M-16 -112q-12 -14 0 -28M16 -112q-12 -14 0 -28", C.metal, 6),
    chave: (C) => `<circle cx="0" cy="-84" r="34" fill="none" stroke="${C.ouro}" stroke-width="20"/>` + traco("M0 -46V44M0 40H26M0 16H20", C.ouro, 18),
    moeda: (C) => bola(0, -46, 56, C.ouro) + `<circle cx="0" cy="-46" r="40" fill="none" stroke="${tresTons(C.ouro).sombra}" stroke-width="6"/>` + traco("M14 -64Q-14 -76 -14 -58T14 -36T-14 -28M0 -78V-14", tresTons(C.ouro).sombra, 8),
    lupa: (C) => traco("M0 -40V44", C.corpo, 22) + `<circle cx="0" cy="-88" r="46" fill="${C.azul}" fill-opacity="0.35" stroke="${C.metal}" stroke-width="13"/>` + traco("M-22 -98Q-16 -114 0 -116", C.branco, 7),
    caixa: (C) => `<rect x="-66" y="-90" width="132" height="120" rx="8" fill="${C.destaque}"/><rect x="-13" y="-90" width="26" height="120" fill="${tresTons(C.destaque).luz}"/>` + traco("M-60 -56H60", tresTons(C.destaque).sombra, 6),
  };
  const objetos = Object.freeze(Object.keys(MAO));
  const marca = (x) => { let z = 7; for (const c of JSON.stringify(x)) z = (z * 31 + c.charCodeAt(0)) >>> 0; return z.toString(36); };
  /** Conteúdo SVG de uma pessoa do elenco no quadro 600 × 760 (ou 600 × 1500 de corpo inteiro). */
  function desenhar(quem, e = {}) {
    const p = pessoas[quem];
    if (!p) throw new Error(`INTEIRO Elenco: "${quem}" não existe. Opções: ${nomes.join(", ")}.`);
    const traje = e.traje && e.traje !== "proprio" ? e.traje : p.traje;
    if (traje !== "capuz" && !trajes.includes(traje)) throw new Error(`INTEIRO Elenco: traje "${traje}" não existe. Opções: ${trajes.join(", ")}.`);
    if (e.segura && !/</.test(e.segura) && !MAO[e.segura]) throw new Error(`INTEIRO Elenco: o objeto "${e.segura}" não cabe na mão. Opções: ${objetos.join(", ")}.`);
    const C = paleta("noite"), id = e.id || `el-${quem}-${marca(e)}`, vida = e.vida || 0, inteiro = e.corpo === "inteiro";
    const rosto = (x) => ROSTOS[x || "neutro"] || ROSTOS.neutro, A = rosto(e.antes || e.expressao), B = rosto(e.expressao), k = lim(e.k === undefined ? 1 : e.k);
    const F = Object.fromEntries(Object.keys(B).map((c) => [c, mv(A[c], B[c], k)]));
    const cor = C[e.roupa || (traje !== p.traje && p.roupa === "papel" ? p.pano : p.roupa)] || C[p.roupa], tons = (c) => ({ ...tresTons(c), escuro: mistura(c, C.tinta, 0.62) }), escura = p.escura && !e.roupa, R = traje === "jaleco" ? tons(C.branco) : tons(escura ? mistura(cor, C.tinta, 0.34) : cor); R.blusa = tons(C[p.traje === "jardineira" ? p.pano : "papel"]);
    const base = gente.pele[p.pele], h = gente.cabelo[p.cabelo], P = { pele: base, sombra: mistura(base, C.tinta, 0.17), fio: mistura(base, C.tinta, 0.34), luz: mistura(base, C.branco, 0.3) }, H = { base: h, brilho: mistura(h, C.branco, 0.2), sombra: mistura(h, C.tinta, 0.3) };
    const resp = Math.sin(vida * 1.9) * 3.5, fase = (vida + nomes.indexOf(quem) * 0.7) % 3.4, pisca = vida && fase < 0.16 ? Math.sin((fase / 0.16) * Math.PI) : 0;
    const omb = F.omb[0] + resp * 0.6, olhar = e.olhar || [0, 0], aberto = F.o[0] * (1 - pisca), fy = F.fy[0] + olhar[1] * 5, fx = olhar[0] * 8, [w, mx, qx] = p.rosto;
    const T = tresTons(mistura(C[p.pano || "principal"], C.tinta, p.penteado === "veu" ? 0.12 : 0)), cab = penteado(p, H, R, P, C, T), cob = p.penteado === "veu" || p.penteado === "capuz";
    const cabeca = (s) => (s ? `<g transform="translate(0 ${n(F.cy[0] + resp * 0.5)}) rotate(${n(F.inc[0])} 300 470)">${s}</g>` : "");

    const OY = 318, DX = 49, grande = p.idade < 12 ? 1.14 : 1;
    const olho = (l) => {
      const x = 300 + l * DX;
      if (aberto <= 0.18) return traco(F.riso[0] >= 0.3 ? `M${x - 24} ${OY + 8}Q${x} ${OY - 24} ${x + 24} ${OY + 8}` : `M${x - 24} ${OY}Q${x} ${OY + 20} ${x + 24} ${OY}`, C.tinta, 8) + (p.cilios && F.riso[0] < 0.3 ? traco(`M${x + l * 23} ${OY + 2}l${l * 10} ${5}`, C.tinta, 6) : "");
      const a = 22 * grande, b = 26 * grande * aberto, r = Math.min(F.p[2] * grande, b * 0.86), cx = x + lim((F.p[0] + olhar[0] * 8) / 12, -1, 1) * (a - r * 0.72), cy = OY + lim((F.p[1] + olhar[1] * 9) / 14, -1, 1) * Math.max(0, b - r * 0.8);
      const corte = OY - b + 2 * b * F.pal[0], gi = F.pal[1] * l * -1, d = `M${x - a} ${OY}A${n(a)} ${n(b)} 0 1 1 ${x + a} ${OY}A${n(a)} ${n(b)} 0 1 1 ${x - a} ${OY}Z`;
      const linha = F.pal[0] > 0.06 ? traco(`M${n(x - a - 1)} ${n(corte)}H${n(x + a + 1)}`, C.tinta, 7, ` transform="rotate(${n(gi)} ${x} ${n(corte)})"`) : traco(`M${n(x - a * 0.98)} ${n(OY - b * 0.4)}Q${x} ${n(OY - b * 1.62)} ${n(x + a * 0.98)} ${n(OY - b * 0.4)}`, C.tinta, 6.5);
      return recorte(`${id}-o${l}`, d, `${forma(d, C.branco)}${bola(cx, cy, r, gente.iris)}${bola(cx, cy, r * 0.62, C.tinta)}${bola(cx + r * 0.36, cy - r * 0.4, r * 0.32, C.branco)}${bola(cx - r * 0.34, cy + r * 0.42, r * 0.15, C.branco)}${F.pal[0] > 0.01 ? `<rect x="${x - 50}" y="${n(corte - 80)}" width="100" height="80" fill="${P.sombra}" transform="rotate(${n(gi)} ${x} ${n(corte)})"/>` : ""}`) + linha
        + (p.cilios ? traco(`M${n(x + l * a * 0.94)} ${n(Math.max(corte, OY - b * 0.45))}l${l * 11} ${-7}`, C.tinta, 6) : "");
    };
    const sobr = (l, dy, giro) => { const x = 300 + l * (DX + 1), f = p.cilios ? 9 : p.idade > 60 ? 15 : 12; return traco(`M${x - l * 24} 273Q${x + l * 2} 259 ${x + l * 26} 270`, mistura(h, C.tinta, p.cabelo === "grisalho" ? 0.3 : p.cabelo === "loiro" ? 0.28 : 0.1), f, ` transform="translate(0 ${n(dy)}) rotate(${n(giro)} ${x} 268)"`); };
    // Boca: duas curvas entre os cantos; a fala só afasta o controle de baixo.
    let [bw, cl, cr, t, b, r, dentes] = F.b; const fala = lim(e.fala || 0); b += fala * 34; bw -= fala * 3; r = Math.max(r, fala * 0.75);
    const db = `M${n(300 - bw)} ${n(cl)}C${n(300 - bw * r)} ${n(t)} ${n(300 + bw * r)} ${n(t)} ${n(300 + bw)} ${n(cr)}C${n(300 + bw * r)} ${n(b)} ${n(300 - bw * r)} ${n(b)} ${n(300 - bw)} ${n(cl)}Z`, vao = (b - t) * 0.75, alto = (cl + cr) / 8 + t * 0.75, labio = cab.baixo && !cob ? mistura(gente.rubor, base, 0.45) : p.pele === "escura" ? mistura(gente.rubor, base, 0.6) : mistura(gente.boca, base, 0.12);
    const boca = vao < 6 ? traco(`M${n(300 - bw)} ${n(cl)}C${n(300 - bw * r)} ${n((t + b) / 2)} ${n(300 + bw * r)} ${n((t + b) / 2)} ${n(300 + bw)} ${n(cr)}`, labio, 7.5)
      : recorte(`${id}-b`, db, `${forma(db, gente.boca)}${vao > 16 ? oval(300, alto + vao * 1.02, bw * 0.62, Math.min(17, vao * 0.42), gente.lingua) : ""}${dentes > 0.05 && vao > 9 ? `<rect x="${n(300 - bw)}" y="${n(alto - 24)}" width="${n(2 * bw)}" height="${n(24 + Math.min(13, vao * 0.45) * dentes)}" fill="${C.branco}"/>` : ""}`) + traco(db, cab.baixo && !cob ? labio : gente.boca, 5);

    const FACE = `M${300 - w} 296C${300 - w} 130 ${300 + w} 130 ${300 + w} 296C${300 + w} ${n(qx - 62)} ${300 + mx} ${qx} 300 ${qx}C${300 - mx} ${qx} ${300 - w} ${n(qx - 62)} ${300 - w} 296Z`;
    const gota = (x, y, a) => (a < 0.05 ? "" : forma(`M${n(x)} ${n(y - 22)}q15 22 13 29a13 13 0 1 1 -26 0q-1 -9 13 -29Z`, C.azul, ` opacity="${n(a)}"`) + bola(x - 4, y + 6, 3.5, C.branco, ` opacity="${n(a)}"`));
    const orelha = cob ? "" : [-1, 1].map((l) => oval(300 + l * (w + 3), 330, 20, 27, l < 0 ? base : P.sombra) + traco(`M${300 + l * (w + 8)} 320q${l * 6} 8 ${-l * 2} 20`, P.fio, 4.5)).join("");
    const brinco = !p.brinco || cob ? "" : [-1, 1].map((l) => (p.brinco === "argola" ? `<circle cx="${300 + l * (w + 8)}" cy="380" r="21" fill="none" stroke="${C.ouro}" stroke-width="7"/>` : bola(300 + l * (w + 6), 360, 8, C.ouro))).join("");
    const mexe = (s, q = 1) => `<g transform="translate(${n(fx * q)} ${n(fy * q)})">${s}</g>`;
    const oc = p.oculos ? [-1, 1].map((l) => (p.oculos === "redondo" ? `<circle cx="${300 + l * 51}" cy="322" r="39" fill="${C.branco}" fill-opacity="0.1" stroke="${C.principal}" stroke-width="7"/>` : `<rect x="${300 + l * 51 - 38}" y="290" width="76" height="62" rx="16" fill="${C.branco}" fill-opacity="0.1" stroke="${C.tinta}" stroke-width="8"/>`)).join("") + traco(`M289 316Q300 310 311 316M${300 - 90} 314L${300 - w} 308M${300 + 90} 314L${300 + w} 308`, p.oculos === "redondo" ? C.principal : C.tinta, 7) : "";
    const sinais = (p.sardas ? [[-66, 358], [-50, 366], [-78, 370], [66, 358], [50, 366], [78, 370]].map(([x, y]) => bola(300 + x, y, 3.6, P.fio, ' opacity="0.75"')).join("") : "") + (p.rugas ? traco("M228 350q8 7 18 7M372 350q-8 7 -18 7M244 376q-10 10 -10 22M356 376q10 10 10 22", P.fio, 4, ' opacity="0.65"') : "");
    const rubor = [-1, 1].map((l) => oval(300 + l * 72, 366, 24, 15, gente.rubor, ` opacity="${n(F.ru[0])}"`)).join("");
    const nariz = traco(p.porte > 150 ? "M284 358Q286 372 300 372T316 358" : "M289 360Q300 373 311 360", P.fio, 6.5);
    const rostoSvg = orelha + forma(FACE, base) + recorte(`${id}-f`, FACE, forma(`M${300 + w + 20} 130V${qx + 20}H250Q${300 + w - 14} 430 ${300 + w - 20} 300Q${300 + w - 22} 210 340 130Z`, P.sombra, ' opacity="0.7"') + cab.baixo + (cob || p.penteado === "calvo" || p.penteado === "barba" || p.penteado === "alto" ? "" : `<g transform="translate(0 13)" opacity="0.22">${cab.cima.replace(/fill="#[0-9a-f]+"/gi, `fill="${C.tinta}"`).replace(/stroke="#[0-9a-f]+"/gi, 'stroke="none"')}</g>`))
      + (p.penteado === "barba" || p.penteado === "lado" ? cab.baixo : "") + mexe(rubor + sinais + nariz) + mexe(olho(-1) + olho(1)) + mexe(boca)
      + (cab.bigode ? mexe(forma(cab.bigode, h, ` transform="translate(0 ${n(Math.min(0, t - 404) * 0.35 - 2)})"`)) : "") + brinco + cab.cima + mexe(sobr(-1, F.s[0], F.s[1]) + sobr(1, F.s[2], F.s[3]), 0.7) + mexe(oc) + gota(300 + w - 6, 250, F.su[0]) + gota(300 - 66 + fx, 384 + fy, F.la[0]);
    if (e.so === "contorno") return cabeca(cab.tras) + cabeca(orelha + forma(FACE, base) + cab.cima);
    if (e.so === "cabeca") return cabeca(cab.tras) + cabeca(rostoSvg);

    // Corpo.
    const Bq = p.porte, fim = inteiro ? 930 : 760, x = (v) => n(300 + v), yo = 520 + omb, torso = `M${x(-Bq + 14)} ${fim}V${n(yo + 96)}C${x(-Bq)} ${n(yo + 22)} ${x(-Bq + 26)} ${n(yo + 4)} ${x(-76)} ${n(yo - 12)}L${x(-46)} 488H${x(46)}L${x(76)} ${n(yo - 12)}C${x(Bq - 26)} ${n(yo + 4)} ${x(Bq)} ${n(yo + 22)} ${x(Bq - 14)} ${n(yo + 96)}V${fim}Z`;
    const pescoco = forma("M256 400H344V520Q300 560 256 520Z", base) + forma(`M256 430Q300 ${qx + 52} 344 430V470Q300 ${qx + 66} 256 486Z`, P.sombra);
    const tronco = forma(torso, R.base) + recorte(`${id}-t`, torso, roupa(traje, p, R, P, C, fim, T) + forma(`M${x(Bq + 40)} 590Q${x(Bq - 36)} 650 ${x(Bq - 62)} ${fim}H${x(Bq + 40)}Z`, C.tinta, ' opacity="0.16"') + (traje === "sueter" || traje === "capuz" ? "" : forma(`M250 462H350V486Q300 ${qx + 62} 250 486Z`, P.sombra))) + (traje === "sueter" || traje === "capuz" ? "" : forma("M255 480H345V490H255Z", P.sombra));
    let pernas = "";
    if (inteiro) {
      const K = tresTons(traje === "jardineira" || p.saia ? R.base : p.traje === "blazer" ? mistura(cor, C.tinta, 0.3) : ["camiseta", "listrada", "moletom", "jaqueta", "sueter"].includes(traje) ? mistura(C.azul, C.tinta, 0.48) : C.corpo), f = e.anda, q = Bq - 74, lg = Bq > 155 ? 104 : 92;
      pernas = [1, -1].map((l) => {
        const z = f === undefined ? 0 : Math.sin(f + (l > 0 ? Math.PI : 0)), up = f === undefined ? 0 : Math.max(0, Math.cos(f + (l > 0 ? Math.PI : 0))) * 60, px = 300 + l * q + z * 90, py = 1400 - up, d = `M${300 + l * q} 920Q${n(300 + l * q + z * 40)} ${n(1160 - up * 0.6)} ${n(px)} ${n(py)}`;
        return traco(d, K.sombra, lg + 8) + traco(d, K.base, lg - 6, ' transform="translate(-5 0)"') + forma(`M${n(px - 46)} ${n(py + 62)}V${n(py + 26)}Q${n(px - 40)} ${n(py)} ${n(px)} ${n(py)}Q${n(px + 46)} ${n(py)} ${n(px + 78)} ${n(py + 40)}Q${n(px + 84)} ${n(py + 62)} ${n(px + 66)} ${n(py + 62)}Z`, C.papel) + traco(`M${n(px - 44)} ${n(py + 62)}H${n(px + 70)}`, C.destaque, 12);
      }).join("") + (p.saia ? forma(`M${x(-Bq + 14)} 910H${x(Bq - 14)}L${n(x(Bq + 30) + (f === undefined ? 0 : Math.sin(f) * 22))} 1340Q300 1386 ${n(x(-Bq - 30) + (f === undefined ? 0 : Math.sin(f) * 22))} 1340Z`, K.base) + traco(`M252 980Q244 1160 222 1346M348 980Q356 1160 378 1346`, K.sombra, 9) : "") + `<rect x="${x(-Bq + 14)}" y="880" width="${2 * Bq - 28}" height="86" rx="34" fill="${K.base}"/>`;
    }
    const G = BRACOS[e.gesto] || BRACOS.repouso, G0 = BRACOS[e.gestoAntes] || (e.gestoAntes === undefined ? G : BRACOS.repouso), kg = lim(e.kg === undefined ? 1 : e.kg), lado = e.lado < 0 ? -1 : 1, onda = e.gesto === "acenar" ? Math.sin(vida * 10) * 12 : 0;
    const um = (de, para, l) => { const fixo = (v) => (v === BRACOS.cobrir[0] ? v.map((z, i) => (i === 2 ? 56 - Bq : z)) : v), a = mv(fixo(de), fixo(para), kg); a[3] += resp * 0.5; return braco(a, l, P, R, Bq, omb, traje, l === lado && e.gesto === "segurar" && kg > 0.5 && e.segura ? (MAO[e.segura] ? MAO[e.segura](C) : e.segura) : "", p.penteado === "veu" ? T : null); };
    const principal = um(G0[0], G[0], lado), outro = um(G0[1] ? G0[0] : BAIXO, G[1] ? G[0] : BAIXO, -lado), cot = 300 + lado * (Bq + 66);
    const bracos = outro + (onda ? `<g transform="rotate(${n(onda * kg)} ${cot} 660)">${principal}</g>` : principal);
    return cabeca(cab.tras) + pernas + cabeca(pescoco) + tronco + cabeca(cab.peito) + cabeca(rostoSvg) + (inteiro ? bracos : `<clipPath id="${id}-q"><rect x="-300" y="-300" width="1200" height="1060"/></clipPath><g clip-path="url(#${id}-q)">${bracos}</g>`);
  }

  g.InteiroElenco = Object.freeze({ nomes, pessoas, expressoes, gestos, trajes, objetos, desenhar, quadro: Object.freeze({ w: 600, h: 760 }), inteiro: Object.freeze({ w: 600, h: 1500 }) });
})(typeof window === "undefined" ? globalThis : window);
