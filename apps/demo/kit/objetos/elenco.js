// INTEIRO Objetos — elenco: vinte pessoas em SVG, da cintura para cima (ou de corpo inteiro), em cor chapada e sem contorno.
// Tudo é função do estado: expressão e gesto são números, e o meio do caminho entre dois é um desenho válido.
// A luz vem da esquerda e corta cada pessoa em duas metades; o violeta fica na costura e em detalhes pequenos. Carregue depois de objetos/paleta.js.
(function (g) {
  "use strict";
  const { paleta, mistura, recorte: T, tempo } = g.InteiroPaleta, { lim } = tempo;
  const n = (v) => +v.toFixed(1), mz = (a, b, k) => a + (b - a) * k, mv = (a, b, k) => a.map((v, i) => mz(v, b[i], k));

  // rosto = [meia largura, maxilar, queixo]; porte = meia largura dos ombros; cilios, sardas, brinco e oculos são detalhes do rosto.
  // roupa é a cor da peça; tom troca essa cor só neste desenho. escura vale para as pessoas em 3D.
  const pessoas = Object.freeze(Object.fromEntries(Object.entries({
    bia: { nome: "Bia", idade: 27, descricao: "cachos volumosos", pele: "parda", cabelo: "preto", penteado: "cachos", traje: "cardigan", roupa: "principal", tom: "metal", rosto: [86, 27, 426], porte: 140, cilios: true, brinco: "ponto" },
    amina: { nome: "Amina", idade: 30, descricao: "véu e vestido longo", pele: "oliva", cabelo: "preto", penteado: "veu", traje: "sueter", pano: "azul", roupa: "azul", tom: "indigo", escura: true, rosto: [85, 25, 426], porte: 140, cilios: true, saia: true },
    caio: { nome: "Caio", idade: 31, descricao: "topete e óculos quadrados", pele: "clara", cabelo: "loiro", penteado: "topete", traje: "sueter", roupa: "apoio", escura: true, rosto: [87, 33, 430], porte: 154, oculos: "quadrado" },
    cida: { nome: "Cida", idade: 64, descricao: "coque alto e óculos redondos", pele: "clara", cabelo: "grisalho", penteado: "coque", traje: "cardigan", roupa: "apoio", rosto: [86, 30, 424], porte: 144, cilios: true, oculos: "redondo", brinco: "ponto", rugas: true },
    davi: { nome: "Davi", idade: 41, descricao: "cabeça raspada e barba cheia", pele: "escura", cabelo: "preto", penteado: "barba", traje: "camisa", roupa: "azul", rosto: [91, 38, 434], porte: 168 },
    igor: { nome: "Igor", idade: 17, descricao: "boné e moletom", pele: "parda", cabelo: "castanho", penteado: "bone", traje: "moletom", roupa: "metal", pano: "perigo", rosto: [86, 27, 426], porte: 140 },
    jonas: { nome: "Jonas", idade: 52, descricao: "cabelo grisalho de lado, barba curta e terno", pele: "rosada", cabelo: "grisalho", penteado: "lado", traje: "blazer", roupa: "base", gravata: true, rosto: [90, 36, 434], porte: 162, rugas: true },
    lia: { nome: "Lia", idade: 23, descricao: "rabo de cavalo alto e sardas", pele: "rosada", cabelo: "cobre", penteado: "rabo", traje: "moletom", roupa: "destaque", rosto: [84, 25, 422], porte: 134, cilios: true, sardas: true },
    malu: { nome: "Malu", idade: 38, descricao: "tranças longas e blazer", pele: "escura", cabelo: "preto", penteado: "trancas", traje: "blazer", roupa: "perigo", rosto: [86, 28, 428], porte: 144, cilios: true, brinco: "argola" },
    nara: { nome: "Nara", idade: 35, descricao: "turbante com nó e argolas", pele: "marrom", cabelo: "castanho", penteado: "turbante", traje: "camiseta", roupa: "ouro", pano: "principal", rosto: [87, 27, 428], porte: 146, cilios: true, brinco: "argola", saia: true },
    otto: { nome: "Otto", idade: 71, descricao: "calvo, bigode branco e suspensórios", pele: "rosada", cabelo: "grisalho", penteado: "calvo", traje: "suspensorio", roupa: "papel", rosto: [93, 40, 430], porte: 168, rugas: true },
    rafa: { nome: "Rafa", idade: 24, descricao: "cabelo alto com laterais raspadas e jaqueta", pele: "marrom", cabelo: "preto", penteado: "alto", traje: "jaqueta", roupa: "apoio", blusa: "papel", rosto: [87, 33, 432], porte: 152 },
    raul: { nome: "Raul", idade: 38, descricao: "capuz fundo e cavanhaque; faz o vilão", pele: "oliva", cabelo: "castanho", penteado: "capuz", traje: "capuz", roupa: "perigo", pano: "perigo", escura: true, rosto: [86, 30, 432], porte: 158 },
    sofia: { nome: "Sofia", idade: 33, descricao: "cabelo ondulado longo, jaleco e estetoscópio", pele: "oliva", cabelo: "cacau", penteado: "ondas", traje: "jaleco", roupa: "azul", rosto: [85, 26, 424], porte: 142, cilios: true },
    teca: { nome: "Teca", idade: 9, descricao: "criança, dois coques e jardineira", pele: "marrom", cabelo: "preto", penteado: "chiquinhas", traje: "jardineira", roupa: "azul", rosto: [90, 32, 412], porte: 112, cilios: true },
    yuki: { nome: "Yuki", idade: 26, descricao: "chanel com franja reta", pele: "clara", cabelo: "preto", penteado: "chanel", traje: "listrada", roupa: "perigo", rosto: [85, 28, 424], porte: 136, cilios: true },
    luiz: { nome: "Luiz", idade: 36, descricao: "cabelo curto ondulado, barba ligada ao bigode e moletom escuro", pele: "rosada", cabelo: "preto", penteado: "curto", traje: "moletom", roupa: "corpo", rosto: [88, 38, 436], porte: 164, olhos: 0.86, sobrancelha: 6.6, nariz: 5, riso: true },
    iara: { nome: "Iara", idade: 29, descricao: "cabelo liso muito longo, repartido ao meio", pele: "oliva", cabelo: "preto", penteado: "liso", traje: "camiseta", roupa: "apoio", rosto: [87, 30, 424], porte: 140, cilios: true, brinco: "ponto", saia: true },
    zeca: { nome: "Zeca", idade: 68, descricao: "cabelo crespo e barba brancos", pele: "escura", cabelo: "grisalho", penteado: "crespo", traje: "cardigan", roupa: "ouro", rosto: [90, 36, 432], porte: 158, rugas: true },
    nico: { nome: "Nico", idade: 10, descricao: "criança, cabelo liso de franja", pele: "clara", cabelo: "castanho", penteado: "tigela", traje: "moletom", roupa: "azul", rosto: [89, 31, 412], porte: 114 },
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
  const reto = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linejoin="round"/>`;
  const forma = (d, c, x = "") => `<path d="${d}" fill="${c}"${x}/>`;
  const bola = (x, y, r, c, e = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}"${e}/>`;
  const oval = (x, y, a, b, c, e = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${c}"${e}/>`;
  const caixa = (x, y, w, h, r, c, e = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${c}"${e}/>`;
  const recorte = (id, d, s) => `<clipPath id="${id}">${forma(d, "black")}</clipPath><g clip-path="url(#${id})">${s}</g>`;

  // A luz corta tudo em duas metades. LUZ devolve a cor; SOMBRA leva a cor ao violeta e nunca a deixa tão escura que suma no fundo.
  const lum = (c) => [1, 3, 5].reduce((s, i, j) => s + parseInt(c.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][j], 0);
  const noEscuro = (c) => { const m = mistura(c, T.noite, 0.47), L = lum(m); return L >= 70 ? m : mistura(m, T.reflexo, (70 - L) / (lum(T.reflexo) - L)); };
  const LUZ = Object.assign((c) => c, { k: "" }), SOMBRA = Object.assign((c) => noEscuro(c), { escuro: true, k: "e" });
  const duas = (id, linha, f) => f(LUZ) + recorte(id, linha, f(SOMBRA));
  const funda = (c, k = 0.3) => mistura(c, T.fundo, k), clara = (c, k = 0.28) => mistura(c, T.papel, k);
  const costura = (d, t) => (t.escuro ? "" : reto(d, T.violeta, 6.5));

  /** Contorno de cachos: um arco por cacho em volta de uma elipse, de um ângulo a outro (em meias-voltas). */
  const cachos = (cx, cy, a, b, m, r, de, ate) => { let d = ""; for (let i = 0; i <= m; i++) { const v = Math.PI * (de + ((ate - de) * i) / m), q = `${n(cx + a * Math.cos(v))} ${n(cy + b * Math.sin(v))}`; d += i ? `A${r} ${r} 0 0 1 ${q}` : `M${q}`; } return d + "Z"; };
  const luas = (L, c) => L.map(([x, y, r, g0]) => forma(`M${-r} 0A${r} ${r} 0 0 1 ${r} 0A${n(r * 1.25)} ${n(r * 1.25)} 0 0 0 ${-r} 0Z`, c, ` transform="translate(${x} ${y}) rotate(${g0})"`)).join("");

  /** Cabelo, pano e barba, em peças: tr = atrás de tudo; pe = sobre o peito; ro = no rosto, atrás das feições; bi = bigode; ci = na frente. */
  function cabelo(p, t, w, h, pele, pano) {
    const b = t(h), l = lum(h) > 120 ? t(clara(h, 0.35)) : t.escuro ? mistura(b, T.papel, 0.13) : mistura(h, T.mecha, 0.28), s = t(funda(h)), x0 = 300 - w, x1 = 300 + w, V = { tr: "", pe: "", ro: "", bi: "", ci: "" }, P = t(pano), Pl = t(clara(pano, 0.25)), Ps = t(funda(pano, 0.28));
    const barba = (fundo) => forma(`M${x0 - 1} 300C${x0 + 8} 342 236 355 260 353.5Q284 345 300 350.5Q316 345 340 353.5C364 355 ${x1 - 8} 342 ${x1 + 1} 300C${x1 + 7} 378 ${n(300 + fundo * 0.14)} ${fundo} 300 ${fundo + 7}C${n(300 - fundo * 0.14)} ${fundo} ${x0 - 7} 378 ${x0 - 1} 300Z`, b);
    const lados = `M${x0} 300Q${x0 - 2} 232 ${x0 + 20} 208Q${x0 + 10} 250 ${x0 + 9} 312ZM${x1} 300Q${x1 + 2} 232 ${x1 - 20} 208Q${x1 - 10} 250 ${x1 - 9} 312Z`;
    const bigode = forma("M254 366Q266 346 300 351Q334 346 346 366Q322 360 300 361T254 366Z", b);
    switch (p.penteado) {
      case "cachos":
        V.tr = forma(cachos(300, 262, 142, 144, 15, 36, 0.76, 2.24), b) + luas([[196, 196, 17, -40], [180, 270, 17, -70], [244, 142, 17, -20], [316, 128, 17, 5], [384, 158, 17, 30], [420, 226, 17, 60], [420, 304, 17, 90], [196, 338, 16, -95]], l);
        V.ci = forma("M200 306Q188 236 216 204A26 26 0 0 1 252 184A28 28 0 0 1 298 178A28 28 0 0 1 344 182A27 27 0 0 1 382 204Q412 236 400 306Q392 270 380 250A24 24 0 0 1 344 230A26 26 0 0 1 300 222A26 26 0 0 1 256 230A24 24 0 0 1 220 250Q208 270 200 306Z", mistura(b, l, 0.45)); break;
      case "curto":
        V.ro = forma(`M${x0 - 1} 300L${x0 + 9} 318Q${x0 + 14} 362 246 366Q270 346 300 350Q330 346 354 366Q${x1 - 14} 362 ${x1 - 9} 318L${x1 + 1} 300C${x1 + 4} 376 352 434 300 444C248 434 ${x0 - 4} 376 ${x0 - 1} 300Z`, t(mistura(pele, h, 0.26)))
          + forma(`M${x0 - 1} 296L${x0 + 7} 300Q${x0 + 10} 352 244 378Q250 398 266 404Q282 410 292 403Q300 400 308 403Q318 410 334 404Q350 398 356 378Q${x1 - 10} 352 ${x1 - 7} 300L${x1 + 1} 296C${x1 + 6} 378 354 438 300 447C246 438 ${x0 - 6} 378 ${x0 - 1} 296Z`, b);
        V.bi = forma("M300 353C286 344 266 350 254 366C248 374 244 382 246 390C254 380 262 370 276 366Q290 362 300 364Q310 362 324 366C338 370 346 380 354 390C356 382 352 374 346 366C334 350 314 344 300 353Z", b);
        V.ci = forma(`M${x0 - 3} 302C${x0 - 13} 276 ${x0 - 16} 246 ${x0 - 9} 222C${x0 - 14} 198 ${x0 + 4} 176 ${x0 + 20} 170C${x0 + 26} 146 262 132 284 140C302 124 340 126 352 142C374 142 ${x1 + 2} 162 ${x1 + 2} 182C${x1 + 16} 196 ${x1 + 17} 216 ${x1 + 10} 230C${x1 + 15} 254 ${x1 + 11} 282 ${x1 + 3} 302Q${x1 + 1} 268 ${x1 - 7} 244Q${x1 - 9} 212 ${x1 - 23} 201Q334 190 300 192Q262 189 ${x0 + 24} 202Q${x0 + 9} 212 ${x0 + 7} 244Q${x0 - 1} 268 ${x0 - 3} 302Z`, b)
          + forma("M222 196C220 172 242 156 264 160C250 168 238 180 236 200ZM268 152C282 138 312 138 322 156C306 150 288 154 278 170ZM330 148C350 144 370 158 370 178C360 166 346 162 332 166ZM384 190C396 200 400 220 394 236C392 220 386 208 378 202Z", l) + forma("M244 197C250 184 268 176 284 184C300 172 326 174 336 188C350 184 364 192 372 206Q338 197 300 198Q268 196 244 197Z", s); break;
      case "lado":
        V.ro = barba(437);
        V.ci = forma(`M${x0 - 5} 304C${x0 - 20} 214 220 150 294 142C366 132 ${x1 + 14} 172 ${x1 + 11} 238Q${x1 + 15} 272 ${x1 + 5} 304Q${x1 + 1} 264 ${x1 - 12} 242Q320 236 268 206Q232 226 ${x0 + 13} 252Q${x0 + 1} 274 ${x0 - 5} 304Z`, b) + forma("M268 206Q320 236 378 242Q330 214 300 176Q280 186 268 206Z", s) + forma("M226 210Q250 164 312 156Q262 176 248 210Z", l); break;
      case "barba":
        V.ro = barba(456) + forma(lados, b, ' opacity="0.6"') + forma("M226 232Q240 196 284 188Q252 206 242 236Z", t(mistura(pele, T.lume, 0.22))); break;
      case "crespo":
        V.ro = barba(434); V.tr = forma(cachos(300, 236, 112, 98, 17, 17, 0.9, 2.1), s);
        V.ci = forma(`M${x0 - 5} 296Q${x0 - 20} 262 ${x0 - 8} 226` + [[206, 194], [226, 166], [254, 148], [286, 140], [318, 140], [348, 149], [376, 167], [395, 195]].map(([x, y]) => `A19 19 0 0 1 ${x} ${y}`).join("") + `A19 19 0 0 1 ${x1 + 8} 226Q${x1 + 20} 262 ${x1 + 5} 296L${x1 - 6} 240Q${x1 - 20} 214 346 210Q300 202 254 210Q${x0 + 20} 214 ${x0 + 6} 240Z`, b) + luas([[232, 184, 11, -35], [268, 166, 11, -15], [308, 160, 11, 5], [346, 172, 11, 25], [290, 188, 9, 0]], s); break;
      case "calvo":
        V.ci = [1, -1].map((k) => `<g transform="matrix(${k} 0 0 1 ${k > 0 ? 0 : 600} 0)">${forma(`M${x0 + 6} 250A16 16 0 0 0 ${x0 - 10} 272A17 17 0 0 0 ${x0 - 16} 302A15 15 0 0 0 ${x0 - 4} 330L${x0 + 5} 312Q${x0 + 2} 280 ${x0 + 6} 250Z`, b)}</g>`).join("") + forma("M228 226Q244 192 288 184Q256 202 246 230Z", t(mistura(pele, T.lume, 0.3)));
        V.bi = forma("M300 353C280 340 244 346 228 376C254 382 284 380 300 368C316 380 346 382 372 376C356 346 320 340 300 353Z", b); break;
      case "alto":
        V.ci = forma(lados, b, ' opacity="0.6"') + forma(`M${x0 + 2} 240C${x0 - 14} 184 ${x0 - 6} 122 224 110Q300 92 376 110C${x1 + 6} 122 ${x1 + 14} 184 ${x1 - 2} 240Q${x1 - 12} 214 ${x1 - 26} 208Q300 198 ${x0 + 26} 208Q${x0 + 12} 214 ${x0 + 2} 240Z`, b) + luas([[230, 146, 13, -25], [276, 128, 13, -8], [326, 128, 13, 8], [370, 146, 13, 25], [254, 176, 12, -15], [302, 164, 12, 0], [350, 176, 12, 15]], l); break;
      case "topete":
        V.ci = forma(`M${x0 - 5} 302C${x0 - 15} 250 ${x0 - 8} 214 ${x0 + 6} 196C214 140 266 116 334 124C394 132 418 168 398 214C404 242 ${x1 + 10} 272 ${x1 + 5} 302Q${x1} 262 ${x1 - 12} 236Q326 234 262 210Q232 226 ${x0 + 10} 262Z`, b) + forma("M262 210Q326 234 388 212Q400 190 396 172Q340 206 262 210Z", s) + forma("M220 192Q250 146 334 142Q274 160 250 196Z", l); break;
      case "tigela":
        V.ci = forma(`M${x0 - 6} 300C${x0 - 20} 196 232 138 300 138S${x1 + 20} 196 ${x1 + 6} 300L${x1 - 6} 262Q${x1 - 10} 242 ${x1 - 16} 236L330 244L322 232L270 244L262 230L${x0 + 14} 242Q${x0 + 8} 250 ${x0 + 6} 264Z`, b) + forma("M216 226Q226 172 288 156Q250 184 240 226Z", l); break;
      case "coque":
        V.tr = bola(300, 138, 38, b) + forma("M272 136Q276 110 304 106Q286 120 286 142Z", l);
        V.ci = forma(`M${x0 - 6} 304C${x0 - 16} 196 236 146 300 146S${x1 + 16} 196 ${x1 + 6} 304Q${x1 - 2} 250 344 212Q300 196 256 212Q${x0 + 2} 250 ${x0 - 6} 304Z`, b) + forma("M220 224Q238 176 296 160Q258 186 246 214Z", l) + forma("M344 212Q380 244 394 304Q398 220 352 176Q336 190 344 212Z", s); break;
      case "rabo":
        V.tr = forma("M350 160C392 84 480 104 490 188C498 262 452 302 474 384C418 372 392 318 402 258C408 214 388 196 350 160Z", b) + forma("M430 118C470 150 466 214 450 262C438 306 448 350 474 384C452 302 498 262 490 188Q478 128 430 118Z", s);
        V.ci = forma(`M${x0 - 5} 304C${x0 - 17} 196 238 144 304 144S${x1 + 15} 196 ${x1 + 5} 302Q${x1 - 2} 246 346 204Q296 250 ${x0 + 12} 260Q${x0} 276 ${x0 - 5} 304Z`, b) + forma("M220 236Q238 180 312 162Q266 190 250 234Z", l) + caixa(-9, -22, 18, 44, 9, t(T.violeta), ' transform="translate(372 164) rotate(44)"'); break;
      case "ondas":
        V.tr = forma("M300 140C396 138 424 206 416 292C412 340 446 372 436 430C430 476 448 500 430 540H170C152 500 170 476 164 430C154 372 188 340 184 292C176 206 204 138 300 140Z", s);
        V.pe = forma("M206 350C194 392 176 412 184 458C190 492 172 516 186 556C216 566 236 544 230 506C226 472 234 440 220 404Z", b) + forma("M394 350C406 392 424 412 416 458C410 492 428 516 414 556C384 566 364 544 370 506C374 472 366 440 380 404Z", b);
        V.ci = forma(`M${x0 - 8} 384C${x0 - 26} 340 ${x0 - 16} 296 ${x0 - 12} 252C${x0 - 6} 178 246 140 310 140S${x1 + 8} 178 ${x1 + 12} 252C${x1 + 16} 296 ${x1 + 26} 340 ${x1 + 8} 384C${x1 - 2} 340 ${x1 + 4} 292 ${x1 - 12} 254Q348 232 324 184Q292 234 ${x0 + 14} 256C${x0 - 2} 292 ${x0 + 2} 340 ${x0 - 8} 384Z`, b) + forma("M214 246Q232 182 312 162Q262 196 244 242Z", l); break;
      case "liso":
        V.tr = forma("M300 140C396 140 414 214 412 300L428 560H172L188 300C186 214 204 140 300 140Z", s);
        V.pe = forma("M210 380L190 600H226L232 420ZM390 380L410 600H374L368 420Z", b);
        V.ci = forma(`M${x0 - 2} 430C${x0 - 22} 380 ${x0 - 16} 300 ${x0 - 12} 252C${x0 - 6} 178 246 140 300 140S${x1 + 6} 178 ${x1 + 12} 252C${x1 + 16} 300 ${x1 + 22} 380 ${x1 + 2} 430C${x1 - 2} 360 ${x1 + 6} 300 300 182C${x0 - 6} 300 ${x0 + 2} 360 ${x0 - 2} 430Z`, b) + forma("M212 262Q226 190 292 160Q250 204 232 262Z", l); break;
      case "trancas": {
        const tr = (L, c, c2) => L.map(([x, y0, x2, y1]) => { const m = Math.round((y1 - y0) / 24); return Array.from({ length: m }, (_, i) => { const k = i / m, x3 = x + (x2 - x) * k, y = y0 + (y1 - y0) * k; return forma(`M${n(x3)} ${n(y - 5)}L${n(x3 + 11)} ${n(y + 9)}L${n(x3)} ${n(y + 29)}L${n(x3 - 11)} ${n(y + 9)}Z`, i % 2 ? c2 : c); }).join("") + caixa(x2 - 8, y1 - 2, 16, 18, 5, t(T.ouro)); }).join("");
        V.tr = forma(`M${x0 - 10} 300Q${x0 - 16} 144 300 142T${x1 + 10} 300V420H${x0 - 10}Z`, s) + tr([[200, 290, 170, 500], [400, 290, 430, 500]], b, l); V.pe = tr([[204, 370, 196, 560], [396, 370, 404, 560], [222, 420, 226, 590], [378, 420, 374, 590]], b, l);
        V.ci = forma(`M${x0 - 10} 330C${x0 - 22} 184 236 140 300 140S${x1 + 22} 184 ${x1 + 10} 330Q${x1 + 2} 246 300 192Q${x0 - 2} 246 ${x0 - 10} 330Z`, b) + traco("M300 146V190M264 152Q248 184 226 214M336 152Q352 184 374 214M232 170Q212 198 202 244M368 170Q388 198 398 244", l, 4); break; }
      case "chanel":
        V.tr = forma("M300 140C404 140 418 222 416 300V414Q416 430 400 430H200Q184 430 184 414V300C182 222 196 140 300 140Z", s);
        V.ci = forma(`M300 138C404 138 420 222 418 300V416Q416 434 398 434H362C388 390 ${x1 + 2} 330 ${x1 - 7} 243H${x0 + 7}C${x0 - 2} 330 212 390 238 434H202Q184 434 182 416V300C180 222 196 138 300 138Z`, b) + forma("M210 240Q216 176 282 156Q244 190 238 240Z", l); break;
      case "chiquinhas":
        V.tr = [194, 406].map((x) => forma(cachos(x, 168, 44, 44, 9, 17, 0, 2), b)).join("") + luas([[180, 156, 13, -30], [204, 182, 12, 20], [396, 150, 13, 0], [420, 180, 12, 50]], l);
        V.ci = forma(`M${x0 - 5} 300C${x0 - 15} 196 236 146 300 146S${x1 + 15} 196 ${x1 + 5} 300Q${x1 - 6} 240 300 200Q${x0 + 6} 240 ${x0 - 5} 300Z`, b) + forma("M298 146H302L301 201H299Z", s) + [[220, 196, -42], [380, 196, 42]].map(([x, y, r]) => caixa(-20, -8, 40, 16, 8, t(T.violeta), ` transform="translate(${x} ${y}) rotate(${r})"`)).join(""); break;
      case "turbante":
        V.tr = forma("M292 150C266 112 300 92 322 106C342 90 376 110 354 136Q336 154 292 150Z", Ps);
        V.ci = forma(`M${x0 - 6} 272C${x0 - 28} 178 228 118 300 118S${x1 + 28} 178 ${x1 + 6} 272Q${x1 - 20} 216 300 212T${x0 - 6} 272Z`, P) + forma(`M${x0 - 10} 246Q246 164 372 146Q396 170 402 200Q286 176 ${x0 + 4} 262Z`, Pl) + forma("M372 146Q396 170 402 200Q340 186 280 198Q330 160 372 146Z", Ps) + forma("M300 126C286 102 314 94 326 112C346 96 364 116 340 134Q320 140 300 126Z", P); break;
      case "bone":
        V.tr = forma(`M${x0 - 6} 250H${x1 + 6}Q${x1 + 10} 330 ${x1 - 2} 352H${x0 + 2}Q${x0 - 10} 330 ${x0 - 6} 250Z`, s);
        V.ci = forma(`M${x0 - 5} 244Q${x0 - 9} 300 ${x0 + 2} 322Q${x0 + 10} 284 ${x0 + 20} 244ZM${x1 + 5} 244Q${x1 + 9} 300 ${x1 - 2} 322Q${x1 - 10} 284 ${x1 - 20} 244Z`, b) + forma(`M${x0 - 10} 246C${x0 - 16} 168 238 128 300 128S${x1 + 16} 168 ${x1 + 10} 246Q300 208 ${x0 - 10} 246Z`, P) + forma("M222 214Q232 164 284 144Q254 172 250 206Z", Pl) + caixa(290, 121, 20, 10, 5, Ps) + forma(`M${x0 - 20} 250Q300 184 ${x1 + 20} 250Q${x1 + 20} 264 ${x1 + 4} 262Q300 218 ${x0 - 4} 262Q${x0 - 20} 264 ${x0 - 20} 250Z`, Ps); break;
      case "veu":
        V.tr = forma("M300 128C400 128 412 214 406 300C402 380 430 470 470 548H130C170 470 198 380 194 300C188 214 200 128 300 128Z", Ps);
        V.ci = forma("M300 130C396 130 410 214 405 296C400 392 372 470 300 478C228 470 200 392 195 296C190 214 204 130 300 130ZM300 200C240 200 222 244 222 300C224 366 262 418 300 420C338 418 376 366 378 300C378 244 360 200 300 200Z", P, ' fill-rule="evenodd"') + forma("M300 200C240 200 222 244 222 300C214 232 236 180 300 180S386 232 378 300C378 244 360 200 300 200Z", Ps) + forma("M212 250Q216 168 288 146Q240 184 230 246Z", Pl); break;
      case "capuz":
        V.tr = forma("M300 96C416 96 434 210 432 312C430 420 424 470 400 506H200C176 470 170 420 168 312C166 210 184 96 300 96Z", Ps);
        V.ro = forma(`M${x0 - 4} 170H${x1 + 4}V262Q300 222 ${x0 - 4} 262Z`, t(funda(pele, 0.5))) + forma("M272 404Q300 396 328 404Q332 430 300 444Q268 430 272 404Z", b); V.bi = bigode;
        V.ci = forma("M300 100C408 100 424 212 422 312C420 420 380 486 300 492C220 486 180 420 178 312C176 212 192 100 300 100ZM300 190C234 190 214 244 214 306C216 380 256 440 300 444C344 440 384 380 386 306C386 244 366 190 300 190Z", P, ' fill-rule="evenodd"') + forma("M300 190C234 190 214 244 214 306C198 232 230 160 300 160S402 232 386 306C386 244 366 190 300 190Z", Ps) + forma("M198 246Q206 150 286 120Q232 166 222 240Z", Pl); break;
    }
    if (p.imberbe) { V.bi = ""; if (/^(lado|crespo|curto)$/.test(p.penteado)) V.ro = ""; }
    return V;
  }

  /** Roupa por cima do tronco já recortado: cor apagada e uma costura violeta. */
  function veste(tr, p, c, blusa, t, pele, fim) {
    const b = t(c), l = t(clara(c)), s = t(funda(c, 0.34)), pp = t(T.papel), ps = t(mistura(T.papel, T.fundo, 0.22)), pl = t(pele), bl = t(blusa);
    const decote = (y) => forma(`M244 470H356V496Q346 ${y} 300 ${y}T244 496Z`, pl), gola = (y, cor) => decote(y) + reto(`M240 486Q250 ${y + 2} 300 ${y + 2}T360 486`, cor, 10), fecho = (y) => forma(`M297 ${y}H303V${fim}H297Z`, s), botoes = (L, cor) => L.filter((y) => y < fim).map((y) => bola(300, y, 6, cor)).join("");
    const colarinho = (cor) => forma("M252 470L300 560L348 470Z", pl) + forma("M248 472L300 560L258 598L222 506ZM352 472L300 560L342 598L378 506Z", cor), bolso = forma("M352 632H404V694L378 706L352 694Z", s);
    switch (tr) {
      case "camiseta": return gola(560, s) + costura("M240 488Q250 562 300 562", t);
      case "listrada": return [574, 634, 694, 754, 814, 874].map((y) => `<rect x="60" y="${y}" width="480" height="30" fill="${pp}"/>`).join("") + gola(560, s) + costura("M240 488Q250 562 300 562", t);
      case "camisa": return fecho(556) + botoes([612, 672, 732, 792, 852], pp) + colarinho(l) + bolso + costura("M222 506L258 598L300 560", t);
      case "cardigan": return forma("M222 492L300 700L378 492L344 470H256Z", pp) + forma("M254 470L300 566L346 470Z", pl) + costura("M221 490L300 702", t) + fecho(700) + botoes([736, 796, 856], s);
      case "sueter": return forma("M246 466H354V520Q300 548 246 520Z", l) + costura("M244 519Q270 535 300 535", t) + forma(`M150 690L300 740L450 690V716L300 766L150 716Z`, l, ' opacity="0.5"');
      case "moletom": return forma("M254 470L300 560L346 470Z", pl) + forma("M200 516Q206 466 256 464Q262 522 300 562Q338 522 344 464Q394 466 400 516Q362 596 300 626Q238 596 200 516Z", l) + forma("M256 464Q262 522 300 562Q338 522 344 464L356 466Q350 536 300 584Q250 536 244 466Z", s) + forma("M262 596H271L269 676H260ZM329 596H338L340 660H331Z", pp) + forma(`M220 ${fim}L240 714H360L380 ${fim}Z`, l, ' opacity="0.5"') + costura("M200 516Q238 596 300 626", t);
      case "blazer": return forma("M232 480L300 716L368 480Z", pp) + forma("M254 470L300 536L346 470Z", pl) + forma("M250 478L300 538L272 566L238 498ZM350 478L300 538L328 566L362 498Z", ps) + (p.gravata ? forma("M288 544H312L306 566L318 656L300 690L282 656L294 566Z", t(T.gravata)) : "") + forma("M230 484L300 718L210 620L230 594L200 566ZM370 484L300 718L390 620L370 594L400 566Z", l) + costura("M230 484L300 720", t) + fecho(716);
      case "jaqueta": return forma(`M236 480L262 ${fim}H338L364 480Z`, bl) + forma("M252 470L300 556L348 470Z", pl) + forma("M250 474L300 556L270 586L240 500ZM350 474L300 556L330 586L360 500Z", t(clara(blusa, 0.4))) + forma(`M297 556H303V${fim}H297Z`, t(funda(blusa, 0.25))) + [620, 690, 760, 830].filter((y) => y < fim).map((y) => bola(300, y, 5, t(funda(blusa, 0.45)))).join("") + forma("M240 478L262 590L206 574L196 512ZM360 478L338 590L394 574L404 512Z", l) + costura(`M240 480L263 594V${fim}`, t) + forma("M176 654H236V672H176ZM364 654H424V672H364Z", s);
      case "jaleco": return forma(`M234 482L292 700V${fim}H308V700L366 482Z`, bl) + forma("M252 470L300 566L348 470Z", pl) + forma("M230 484L296 706L208 614L228 590L200 564ZM370 484L304 706L392 614L372 590L400 564Z", t(mistura(T.papel, T.fundo, 0.1))) + costura("M230 484L297 708", t) + forma(`M294 704H297V${fim}H294ZM303 704H306V${fim}H303Z`, ps) + traco("M246 500Q232 584 262 640M354 500Q368 584 344 626", t(T.grafite), 7) + bola(262, 654, 15, t(T.cinza)) + bola(262, 654, 7, t(T.grafite));
      case "suspensorio": return fecho(556) + botoes([612, 672, 732, 792], s) + [`M206 500L226 ${fim}H252L236 490Z`, `M394 500L374 ${fim}H348L364 490Z`].map((d) => forma(d, t(T.grafite))).join("") + colarinho(l) + forma("M300 562L256 540V588ZM300 562L344 540V588Z", t(T.gravata)) + bola(300, 563, 9, t(funda(T.gravata, 0.3))) + costura(`M206 500L226 ${fim}`, t);
      case "jardineira": return `<rect x="60" y="440" width="480" height="${fim - 440}" fill="${bl}"/>` + decote(552) + forma(`M222 616H378V${fim}H222ZM100 ${fim}V730Q206 706 222 640H378Q394 706 500 730V${fim}Z`, b) + forma("M226 624L238 496H264L256 624ZM374 624L362 496H336L344 624Z", b) + bola(240, 634, 9, pp) + bola(360, 634, 9, pp) + forma("M264 664H336V712L300 726L264 712Z", s) + costura("M222 616H300", t);
      default: return forma("M276 548H285L283 640H274ZM315 548H324L326 626H317Z", pp) + forma(`M220 ${fim}L240 714H360L380 ${fim}Z`, l, ' opacity="0.35"');
    }
  }

  function mao(id, x, y, giro, dedos, pol, lado, pele) {
    const f = (t) => { const c = t(pele), s = t(mistura(pele, T.fundo, 0.3)), d = dedos.map((l, i) => traco(`M${n(-20 + i * 13.4)} -38L${n(-22 + i * 14.6)} ${n(-46 - l * 1.12)}`, c, i === 3 ? 12.5 : 14.4));
      return traco(`M-18 -10Q${n(-28 - 12 * pol)} ${n(-22 - 6 * pol)} ${n(-30 - 20 * pol)} ${n(-42 - 12 * pol)}`, c, 15) + d.join("") + forma("M-27 -42Q-27 -50 -20 -50H20Q27 -50 27 -42L24 -10Q22 14 16 24H-16Q-22 14 -25 -10Z", c) + [0, 1, 2].map((i) => traco(`M${n(-13.4 + i * 13.5)} ${dedos[i] < 9 && dedos[i + 1] < 9 ? -56 : -62}V-36`, s, 2.6)).join("") + dedos.map((l, i) => (l < 9 ? forma(`M${n(-26 + i * 13.6)} -34h12.4v5q-6 4 -12.4 0Z`, s) : "")).join(""); };
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(lado * 1.1)} 1.1) rotate(${n(giro)})">${duas(id, lado > 0 ? "M6 -130H90V60H-2L4 -20Z" : "M-90 -130H-12L-4 -20L2 60H-90Z", f)}</g>`;
  }
  /** Braço em duas peças, a de cima e o antebraço, cada uma numa cor. nu = cor do braço sob manga curta. */
  function braco(id, a, lado, pele, nu, c, B, omb, curta, punho, segura) {
    const X = (x) => 300 + lado * (B + x), s = [X(-40), 574 + omb], e = [X(a[0]), a[1] + omb * 0.4], m = [X(a[2]), a[3]], q = (o, d, k) => [mz(o[0], d[0], k), mz(o[1], d[1], k)], pt = (v) => `${n(v[0])} ${n(v[1])}`, h = (a[4] * Math.PI) / 180, dobra = m[1] < e[1] - 20, L = (o, d, cor, w, r) => (r ? reto : traco)(`M${pt(o)}L${pt(d)}`, cor, w);
    const lz = lado < 0, meio = (v) => (lz ? v : mistura(noEscuro(v), v, 0.44)), cima = lz ? funda(c, 0.1) : noEscuro(clara(c, 0.1)), ante = lz ? clara(c, 0.1) : meio(c);
    const obj = segura ? `<g transform="translate(${n(m[0] + lado * Math.sin(h) * 70)} ${n(m[1] - Math.cos(h) * 70 - 46)}) scale(0.9)">${segura}</g>` : "";
    const manga = curta ? L(q(s, e, 0.4), e, lz ? nu : noEscuro(nu), 52) + L(e, m, dobra ? meio(nu) : lz ? nu : noEscuro(nu), 46) + L(s, q(s, e, 0.1), cima, 78) + L(s, q(s, e, 0.56), cima, 78, true) : L(s, e, cima, 76) + L(e, q(e, m, 0.9), dobra ? ante : cima, 64) + (punho ? L(q(e, m, 0.8), q(e, m, 0.94), meio(punho), 64, true) : "");
    return manga + obj + mao(id, m[0], m[1], a[4], a.slice(5, 9), a[9], lado, pele);
  }

  /** Objetos que cabem na mão, em volta do ponto em que os dedos fecham. */
  const ARO = (x, y, r, w, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const MAO = {
    celular: (t) => caixa(-42, -112, 84, 160, 14, t(T.grafite)) + caixa(-34, -100, 68, 126, 5, t(T.roupa.azul)) + caixa(-22, -80, 40, 9, 4, t(T.papel)) + caixa(-22, -60, 26, 9, 4, t(T.papel)),
    livro: (t) => caixa(-60, -104, 120, 150, 6, t(T.roupa.principal)) + caixa(-60, -104, 18, 150, 6, t(funda(T.roupa.principal))) + caixa(-26, -74, 66, 11, 4, t(T.papel)) + caixa(-26, -50, 42, 11, 4, t(T.papel)),
    lampada: (t) => forma("M0 -108C36 -108 56 -82 54 -52C52 -26 30 -18 26 16H-26C-30 -18 -52 -26 -54 -52C-56 -82 -36 -108 0 -108Z", t(T.ouro)) + reto("M-12 14L-20 -40L0 -26L20 -40L12 14", t(funda(T.ouro, 0.4)), 6) + caixa(-22, 16, 44, 12, 4, t(T.cinza)) + caixa(-16, 31, 32, 11, 4, t(T.cinza)),
    cafe: (t) => ARO(52, -38, 24, 12, t(T.papel)) + forma("M-50 -84H50L42 28Q40 42 26 42H-26Q-40 42 -42 28Z", t(T.papel)) + forma("M-50 -84H50L48 -66H-48Z", t(T.cafe)) + forma("M-46 -30H46L44 -8H-44Z", t(T.violeta)),
    chave: (t) => ARO(0, -84, 32, 20, t(T.ouro)) + forma("M-9 -50H9V48H-9ZM9 8H30V24H9ZM9 32H36V48H9Z", t(T.ouro)),
    moeda: (t) => bola(0, -46, 56, t(T.ouro)) + bola(0, -46, 43, t(funda(T.ouro, 0.18))) + forma("M-8 -74H8V-18H-8Z", t(clara(T.ouro, 0.4))),
    lupa: (t) => caixa(-11, -44, 22, 92, 8, t(T.grafite)) + bola(0, -88, 46, t(T.roupa.azul), ' fill-opacity="0.45"') + ARO(0, -88, 46, 13, t(T.cinza)),
    caixa: (t) => caixa(-66, -90, 132, 120, 5, t(T.roupa.destaque)) + caixa(-66, -90, 132, 26, 5, t(clara(T.roupa.destaque))) + caixa(-12, -90, 24, 120, 0, t(T.violeta)),
  };
  const objetos = Object.freeze(Object.keys(MAO));
  const marca = (x) => { let z = 7; for (const c of JSON.stringify(x)) z = (z * 31 + c.charCodeAt(0)) >>> 0; return z.toString(36); };

  /** Traços que se trocam para criar outra pessoa a partir de uma do elenco. */
  const tracos = Object.freeze({ pele: Object.freeze(Object.keys(T.pele)), cabelo: Object.freeze(Object.keys(T.cabelo)), penteado: Object.freeze([...new Set(Object.values(pessoas).map((p) => p.penteado))]), oculos: Object.freeze(["sem", "redondo", "quadrado"]), brinco: Object.freeze(["sem", "ponto", "argola"]) });
  const COR_DA_COSTURA = { escolha: "principal", perigo: "perigo", real: "destaque", ok: "apoio" };

  /** Uma pessoa com dois lados: à esquerda vale e; à direita, e.outro. A linha é a mesma que já divide o rosto, e a cor dela diz o que os lados vivem. */
  const emPares = (v) => Object.fromEntries(String(v).split(";").map((x) => x.trim()).filter(Boolean).map((x) => { const i = x.indexOf(":"); if (i < 1) throw new Error(`INTEIRO Elenco: esperava "nome:valor" e recebeu "${x}".`); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }));
  function metades(quem, { outro, costura = "escolha", solta = 0, ...e }) {
    if (!COR_DA_COSTURA[costura]) throw new Error(`INTEIRO Elenco: a costura "${costura}" não existe. Opções: ${Object.keys(COR_DA_COSTURA).join(", ")}.`);
    if (!(solta >= 0 && solta <= 1)) throw new Error(`INTEIRO Elenco: solta vai de 0 a 1 e recebeu ${solta}.`);
    const { quem: par = quem, ...b } = typeof outro === "string" ? emPares(outro) : outro, id = e.id || `el-${quem}-${marca([quem, e, outro])}`, fim = e.corpo === "inteiro" ? 1500 : 760, L = desenhar(quem, { ...e, so: "linha" }), meio = (s, k) => `<g clip-path="url(#${id}-${k})">${s}</g>`, dx = solta * 30, dy = solta * 44, fio = `<path d="${L.linha}" transform="${L.gira}" stroke-width="3.6"/><path d="M300 ${n(L.pe)}V${fim}"/>`, cor = paleta("noite")[COR_DA_COSTURA[costura]] || T.violeta;
    const direita = `<path d="${L.linha}L300 1000H1200V-400H316Z" transform="${L.gira}"/><path d="M300 ${n(L.pe - 2)}H1200V1700H300Z"/>`, esquerda = `<path d="${L.linha}L300 1000H-600V-400H316Z" transform="${L.gira}"/><path d="M300 ${n(L.pe - 2)}H-600V1700H300Z"/>`;
    const tinta = `<g fill="none" stroke="${cor}" stroke-width="5" stroke-linejoin="round">`;
    return `<clipPath id="${id}-A">${esquerda}</clipPath><clipPath id="${id}-B">${direita}</clipPath>${meio(desenhar(quem, { ...e, id: `${id}a` }), "A")}${solta ? `${tinta}${fio}</g>` : ""}<g${solta ? ` transform="translate(${n(dx)} ${n(dy)})"` : ""}>${meio(desenhar(par, { ...e, segura: undefined, ...b, id: `${id}b` }), "B")}${tinta}${fio}</g></g>`;
  }

  /** Conteúdo SVG de uma pessoa do elenco no quadro 600 × 760 (ou 600 × 1500 de corpo inteiro). */
  function desenhar(quem, e = {}) {
    // "bia; penteado:coque; pele:escura" é a Bia com outros traços. Vale também no quem dos objetos 3D.
    if (/;/.test(quem)) { const i = quem.indexOf(";"), nome = quem.slice(0, i).trim(), t = emPares(quem.slice(i + 1)), errado = Object.keys(t).find((c) => !(c in tracos)); if (errado) throw new Error(`INTEIRO Elenco: o traço "${errado}" não existe. Opções: ${Object.keys(tracos).join(", ")}.`); return desenhar(nome, { ...t, ...Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined)) }); }
    const base = pessoas[quem];
    if (!base) throw new Error(`INTEIRO Elenco: "${quem}" não existe. Opções: ${nomes.join(", ")}.`);
    if (e.outro && !e.so) return metades(quem, e);
    const novos = Object.keys(tracos).filter((t) => e[t]), p = novos.length ? { ...base, ...Object.fromEntries(novos.map((t) => [t, e[t] === "sem" ? undefined : e[t]])) } : base;
    // O corte vem sem a barba de quem o usa no elenco; para ter barba, o penteado é "barba".
    if (e.penteado && e.penteado !== base.penteado && e.penteado !== "barba" && !/^(barba|lado|crespo|curto|calvo)$/.test(base.penteado)) p.imberbe = true;
    for (const t of novos) if (!tracos[t].includes(e[t])) throw new Error(`INTEIRO Elenco: ${t} "${e[t]}" não existe. Opções: ${tracos[t].join(", ")}.`);
    const traje = e.traje && e.traje !== "proprio" ? e.traje : p.traje;
    if (traje !== "capuz" && !trajes.includes(traje)) throw new Error(`INTEIRO Elenco: traje "${traje}" não existe. Opções: ${trajes.join(", ")}.`);
    if (e.segura && !/</.test(e.segura) && !MAO[e.segura]) throw new Error(`INTEIRO Elenco: o objeto "${e.segura}" não cabe na mão. Opções: ${objetos.join(", ")}.`);
    const id = e.id || `el-${quem}-${marca(e)}`, vida = e.vida || 0, inteiro = e.corpo === "inteiro", rosto = (x) => ROSTOS[x || "neutro"] || ROSTOS.neutro, A = rosto(e.antes || e.expressao), Z = rosto(e.expressao), k = lim(e.k === undefined ? 1 : e.k), F = Object.fromEntries(Object.keys(Z).map((c) => [c, mv(A[c], Z[c], k)]));
    const [w, mx, qx] = p.rosto, pele = T.pele[p.pele], h = T.cabelo[p.cabelo], tom = (c) => T.roupa[c] || (/^#/.test(c) && c) || mistura(paleta("noite")[c] || T.cinza, T.cinza, 0.5), c = traje === "jaleco" ? mistura(T.papel, T.cinza, 0.12) : tom(e.roupa || p.tom || p.roupa), pano = tom(p.pano || "principal"), blusa = tom(traje === "jaleco" ? (p.traje === "jaleco" ? p.roupa : "azul") : p.blusa || "papel"), B = Math.round(p.porte * 1.08);
    const resp = Math.sin(vida * 1.9) * 3.5, fase = (vida + nomes.indexOf(quem) * 0.7) % 3.4, pisca = vida && fase < 0.16 ? Math.sin((fase / 0.16) * Math.PI) : 0, omb = F.omb[0] + resp * 0.6, olhar = e.olhar || [0, 0], aberto = F.o[0] * (1 - pisca), fx = olhar[0] * 8, fy = F.fy[0] * 0.8 + olhar[1] * 5;
    const crianca = p.idade < 12, cob = p.penteado === "veu" || p.penteado === "capuz", zoom = inteiro ? 1.24 : 1.3, pelo = !p.imberbe && (p.penteado === "barba" || p.penteado === "lado" || p.penteado === "crespo");
    const cabeca = (s) => (s ? `<g transform="translate(0 ${n(F.cy[0] + resp * 0.5)}) rotate(${n(F.inc[0])} 300 470) translate(300 ${inteiro ? 456 : crianca ? 462 : 458}) scale(${zoom}) translate(-300 -440)">${s}</g>` : "");
    const OY = crianca ? 300 : 291, DX = 44, gr = (crianca ? 1.16 : 1.06) * (p.olhos || 1), BY = crianca ? 374 : 381, nz = p.nariz || 0;
    // A luz desce pela testa, contorna o nariz e a boca, e acompanha o olhar.
    const X = (v) => n(v + fx), Y0 = (v) => n(v + fy), linha = `M${X(316)} 20C${X(296)} 120 ${X(312)} 236 ${X(303)} ${Y0(272)}L${X(323 + nz)} ${Y0(342)}Q${X(319 + nz)} ${Y0(354)} ${X(303)} ${Y0(353)}L${X(306)} ${Y0(366)}L${X(303)} 400Q${n(311 + fx * 0.5)} 416 300 470V900H800V20Z`;
    const FACE = `M${300 - w} 262C${298 - w} 158 ${302 + w} 158 ${300 + w} 262L${298 + w} 320C${295 + w} 362 ${326 + mx} ${qx - 20} ${300 + mx} ${qx - 6}Q300 ${qx + 8} ${300 - mx} ${qx - 6}C${274 - mx} ${qx - 20} ${305 - w} 362 ${302 - w} 320Z`;

    const face = (t, nu) => {
      const V = cabelo(p, t, w, h, pele, pano), pl = t(pele), fundo = t(mistura(pele, T.fundo, 0.32)), tinta = t.escuro ? T.tintaNoite : T.tinta, branco = t.escuro ? T.brancoNoite : T.branco, lx = (l) => 300 + l * DX, cilio = p.cilios && !crianca;
      const olho = (l) => {
        const x = lx(l), a = 22.5 * (p.olhos ? gr * 1.08 : gr), cad = (q) => `M${n(x + l * (a + 1))} ${n(q)}l${l * 7} -6`;
        if (aberto <= 0.18) return traco(F.riso[0] >= 0.3 ? `M${n(x - a)} ${OY + 6}Q${x} ${OY - 20} ${n(x + a)} ${OY + 6}` : `M${n(x - a)} ${OY - 1}Q${x} ${OY + 17} ${n(x + a)} ${OY - 1}`, tinta, 7);
        const gi = F.pal[1] * 0.3, yE = l < 0 ? OY - gi * 0.6 : OY + gi, yD = l < 0 ? OY + gi : OY - gi * 0.6, top = OY - 21 * gr * aberto * (1 - F.pal[0] * 1.5), bot = OY + 17 * gr * (0.45 + 0.55 * aberto), px = x + lim((F.p[0] + olhar[0] * 8) / 12, -1, 1) * 9, py = OY - 1.5 + lim((F.p[1] + olhar[1] * 9) / 14, -1, 1) * 6, r = (F.p[2] < 12 ? 7.6 : 10.2) * gr;
        const cm = `C${n(x - a * 0.5)} ${n(top)} ${n(x + a * 0.5)} ${n(top)} ${n(x + a)} ${n(yD)}`, d = `M${n(x - a)} ${n(yE)}${cm}C${n(x + a * 0.5)} ${n(bot)} ${n(x - a * 0.5)} ${n(bot)} ${n(x - a)} ${n(yE)}Z`;
        return recorte(`${id}-o${l}${t.k}`, d, forma(d, branco) + bola(px, py, r, e.iris ? t(e.iris) : tinta) + bola(px + 3.2, py - 3.8, 2.7, branco)) + traco(`M${n(x - a)} ${n(yE)}${cm}` + (cilio ? cad(l < 0 ? yE : yD) : ""), tinta, 6);
      };
      const sobr = (l, dy, giro) => { const x = lx(l), reta = p.sobrancelha ? 4 : 0, y = OY - 33 + reta, f = p.sobrancelha || (p.cilios ? 4.6 : 6.4); return forma(`M${n(x - l * 24)} ${n(y - f)}Q${x} ${n(y - 13 + reta - f)} ${n(x + l * 27)} ${y + 2}Q${x} ${n(y - 9 + f)} ${n(x - l * 24)} ${n(y + f)}Z`, p.cabelo === "grisalho" ? (t.escuro ? T.grisalhoNoite : T.grisalhoDia) : p.cabelo === "loiro" || p.cabelo === "cobre" ? t(funda(h, 0.5)) : tinta, ` transform="translate(0 ${n(dy * 0.72)}) rotate(${n(giro * 0.9)} ${x} ${y})"`); };
      let [bw, cl, cr, tt, bb, r, dentes] = F.b; const fala = lim(e.fala || 0), Y = (v) => BY + (v - 401) * 0.86; bb += fala * 34; bw = (bw - fala * 3) * 0.9; r = Math.max(r, fala * 0.75);
      const vao = (bb - tt) * 0.645, curva = (v) => `C${n(300 - bw * r)} ${n(Y(v))} ${n(300 + bw * r)} ${n(Y(v))} ${n(300 + bw)} ${n(Y(cr))}`, db = `M${n(300 - bw)} ${n(Y(cl))}${curva(tt)}C${n(300 + bw * r)} ${n(Y(bb))} ${n(300 - bw * r)} ${n(Y(bb))} ${n(300 - bw)} ${n(Y(cl))}Z`, alto = (Y(cl) + Y(cr)) / 8 + Y(tt) * 0.75;
      const claroB = lum(pele) < 95 || (pelo && lum(h) < 90), labio = t(claroB ? T.labioClaro : mistura(pele, T.labio, 0.74));
      const boca = vao < 6 ? traco(`M${n(300 - bw)} ${n(Y(cl))}${curva((tt + bb) / 2)}`, labio, 7) : traco(db, labio, claroB ? 8 : 7) + recorte(`${id}-b${t.k}`, db, forma(db, T.boca) + (vao > 15 ? oval(300, alto + vao * 1.02, bw * 0.6, Math.min(14, vao * 0.4), t(T.lingua)) : "") + (dentes > 0.05 && vao > 8 ? `<rect x="${n(300 - bw)}" y="${n(alto - 24)}" width="${n(2 * bw)}" height="${n(24 + Math.min(11, vao * 0.42) * dentes)}" fill="${branco}"/>` : ""));
      const gota = (x, y, a) => (a < 0.05 ? "" : forma(`M${n(x)} ${n(y - 20)}q13 20 11 26a11.5 11.5 0 1 1 -22 0q-1 -8 11 -26Z`, t.escuro ? T.aguaNoite : T.agua, ` opacity="${n(a)}"`));
      const orelha = cob ? "" : [-1, 1].map((l) => forma(`M${300 + l * (w - 6)} 282Q${300 + l * (w + 17)} 272 ${300 + l * (w + 14)} 302Q${300 + l * (w + 10)} 328 ${300 + l * (w - 8)} 328Z`, pl) + forma(`M${300 + l * (w + 2)} 294q${l * 8} 0 ${l * 5} 13q${l * -2} 8 ${l * -6} 9Z`, fundo)).join(""), brinco = !p.brinco || cob ? "" : [-1, 1].map((l) => (p.brinco === "argola" ? ARO(300 + l * (w + 7), 347, 17, 6, t(T.ouro)) : bola(300 + l * (w + 7), 334, 6, t(T.violeta)))).join("");
      const sinais = traco(`M${n(281 - nz)} ${BY - (pelo ? 36 : 29)}q4 7 14 5`, fundo, 5) + (pelo || p.penteado === "curto" || p.penteado === "capuz" ? "" : traco(`M288 ${n(Math.max(Y(bb) + 1, BY + 16))}q12 5 24 0`, fundo, 4.5, ' opacity="0.7"')) + (p.rugas ? traco(`M${lx(-1) - 20} ${OY + 20}q12 8 26 5M${lx(1) + 20} ${OY + 20}q-12 8 -26 5`, fundo, 3.6) : "") + (p.riso && cl < 396 ? traco(`M${lx(-1) - 29} ${OY + 1}l-8 -4M${lx(-1) - 28} ${OY + 9}l-8 4M${lx(1) + 29} ${OY + 1}l8 -4M${lx(1) + 28} ${OY + 9}l8 4`, fundo, 3) : "") + (p.sardas ? [[-58, 326], [-44, 333], [-68, 337], [58, 326], [44, 333], [68, 337]].map(([x, y]) => bola(300 + x, y, 3, fundo)).join("") : "");
      const arm = p.oculos === "redondo" ? t(T.violeta) : tinta, oc = p.oculos === "redondo" || p.oculos === "quadrado" ? [-1, 1].map((l) => (p.oculos === "redondo" ? `<circle cx="${lx(l)}" cy="${OY + 2}" r="35" fill="${branco}" fill-opacity="0.12" stroke="${arm}" stroke-width="5.5"/>` : `<rect x="${lx(l) - 36}" y="${OY - 25}" width="72" height="54" rx="9" fill="${branco}" fill-opacity="0.12" stroke="${arm}" stroke-width="6.5"/>`)).join("") + reto(`M${lx(-1) + 35} ${OY - 4}H${lx(1) - 35}M${lx(-1) - 35} ${OY - 6}H${301 - w}M${lx(1) + 35} ${OY - 6}H${299 + w}`, arm, 6) : "";
      const mexe = (s, q = 1) => `<g transform="translate(${n(fx * q)} ${n(fy * q)})">${s}</g>`, queda = cob || p.penteado === "calvo" ? "" : `<g transform="translate(5 11)">${V.ci.replace(/fill="#[0-9a-f]+"/gi, `fill="${fundo}"`).replace(/stroke="#[0-9a-f]+"/gi, 'stroke="none"').replace(/ opacity="[\d.]+"/g, ' opacity="0"')}</g>`;
      if (nu) return `<rect x="0" y="0" width="600" height="900" fill="${pl}"/>` + queda + V.ro + mexe(sinais) + mexe(olho(-1) + olho(1)) + mexe(boca) + (V.bi ? mexe(`<g transform="translate(0 ${n(Math.min(0, tt - 408) * 0.3)})">${V.bi}</g>`) : "") + mexe(sobr(-1, F.s[0], F.s[1]) + sobr(1, F.s[2], F.s[3]), 0.7) + gota(300 + w - 22, 236, F.su[0]) + gota(lx(-1) - 6 + fx, OY + 46 + fy, F.la[0]);
      if (e.so === "contorno") return orelha + forma(FACE, pl) + V.ci;
      return orelha + forma(FACE, pl) + recorte(`${id}-f${t.k}`, FACE, queda + (p.penteado === "curto" || p.penteado === "capuz" ? V.ro : "")) + (p.penteado === "curto" || p.penteado === "capuz" ? "" : V.ro) + mexe(sinais) + mexe(olho(-1) + olho(1)) + mexe(boca) + (V.bi ? mexe(`<g transform="translate(0 ${n(Math.min(0, tt - 408) * 0.3)})">${V.bi}</g>`) : "") + brinco + V.ci + mexe(sobr(-1, F.s[0], F.s[1]) + sobr(1, F.s[2], F.s[3]), 0.7) + mexe(oc) + gota(300 + w - 12, 236, F.su[0]) + gota(lx(-1) - 6 + fx, OY + 46 + fy, F.la[0]);
    };
    // Para a pessoa de dois lados: a linha da luz, da testa ao pescoço, e como a cabeça a põe no quadro.
    if (e.so === "linha") { const y = inteiro ? 456 : crianca ? 462 : 458; return { linha: linha.replace(/V900H800V20Z$/, "").replace(/^M\S+ 20C/, (m) => m.replace(" 20C", " 132C")), gira: `translate(0 ${n(F.cy[0] + resp * 0.5)}) rotate(${n(F.inc[0])} 300 470) translate(300 ${y}) scale(${zoom}) translate(-300 -440)`, pe: y + 30 * zoom + F.cy[0] + resp * 0.5 }; }
    // Para as pessoas em 3D: as mesmas pinturas, sem a linha da luz, que lá nasce do volume. Cada camada vem em [luz, sombra].
    if (e.so === "camadas") {
      const par = (f) => [f(LUZ), f(SOMBRA)], baixo = traje === "jardineira" || p.saia ? c : ["blazer", "suspensorio", "camisa", "cardigan", "jaqueta"].includes(traje) ? T.calca : T.brim;
      return { p, B, w, mx, qx, cob, crianca, OY, DX, nz, traje, curta: CURTA[traje], cor: { pele, cabelo: h, pano, roupa: c, manga: traje === "jardineira" ? blusa : c, baixo, tinta: T.tinta, papel: T.papel, grafite: T.grafite, ouro: T.ouro, violeta: T.violeta },
        rosto: par((t) => face(t, true)), cabelo: par((t) => cabelo(p, t, w, h, pele, pano).ci), roupa: par((t) => `<rect x="0" y="400" width="600" height="600" fill="${t(c)}"/>` + veste(traje, p, c, blusa, t, pele, 930)) };
    }
    const peca = (qual) => cabeca(duas(`${id}-${qual}`, qual === "pe" ? "M300 20V1000H900V20Z" : linha, (t) => cabelo(p, t, w, h, pele, pano)[qual]));
    const tras = peca("tr"), cab = cabeca(duas(`${id}-l`, linha, face));
    if (e.so) return tras + cab;

    // Corpo.
    const fim = inteiro ? 930 : 760, yo = omb, x = (v) => n(300 + v), pesc = crianca ? 32 : 41, torso = `M${x(-B + 8)} ${fim}V${n(620 + yo)}C${x(-B + 2)} ${n(566 + yo)} ${x(-B + 24)} ${n(540 + yo)} ${x(-B + 58)} ${n(528 + yo)}L${x(-pesc - 9)} 486H${x(pesc + 9)}L${x(B - 58)} ${n(528 + yo)}C${x(B - 24)} ${n(540 + yo)} ${x(B - 2)} ${n(566 + yo)} ${x(B - 8)} ${n(620 + yo)}V${fim}Z`, META = "M300 300V1600H900V300Z", baixoC = traje === "jardineira" || p.saia ? c : ["blazer", "suspensorio", "camisa", "cardigan", "jaqueta"].includes(traje) ? T.calca : T.brim;
    const tronco = duas(`${id}-c`, META, (t) => forma(`M${300 - pesc} 400H${300 + pesc}V500L300 570L${300 - pesc} 500Z`, t(pele)) + forma(`M${300 - pesc} 410H${300 + pesc}V446Q300 ${qx + 66} ${300 - pesc} 440Z`, t(mistura(pele, T.fundo, 0.38))) + forma(torso, t(traje === "jardineira" ? blusa : c)) + recorte(`${id}-t${t.k}`, torso, veste(traje, p, c, blusa, t, pele, fim)) + (cob || traje === "sueter" || traje === "capuz" ? "" : forma(`M${301 - pesc} 476H${299 + pesc}L${291 + pesc} 495H${309 - pesc}Z`, t(pele))));
    const lenco = p.penteado !== "veu" ? "" : cabeca(duas(`${id}-pl`, META, (t) => forma("M214 410Q300 500 386 410Q440 470 428 520Q372 586 290 588Q206 580 176 520Q166 470 214 410Z", t(pano)) + forma("M192 494Q290 560 424 486Q426 506 420 520Q300 590 186 520Z", t(funda(pano, 0.25))) + costura("M188 496Q240 530 300 532", t)));
    let pernas = "";
    if (inteiro) {
      const f = e.anda, q = B - 84, lg = B > 165 ? 100 : 88, pc = (v, l) => (l < 0 ? v : noEscuro(v));
      pernas = [1, -1].map((l) => {
        const z = f === undefined ? 0 : Math.sin(f + (l > 0 ? Math.PI : 0)), up = f === undefined ? 0 : Math.max(0, Math.cos(f + (l > 0 ? Math.PI : 0))) * 60, px = 300 + l * q + z * 90, py = 1400 - up, jx = 300 + l * q + z * 46, jy = 1164 - up * 0.5;
        return traco(`M${300 + l * q} 920L${n(jx)} ${n(jy)}`, pc(baixoC, l), lg) + traco(`M${n(jx)} ${n(jy)}L${n(px)} ${n(py)}`, pc(l < 0 ? funda(baixoC, 0.08) : baixoC, l), lg - 12) + forma(`M${n(px - 42)} ${n(py + 62)}V${n(py + 22)}H${n(px + 40)}Q${n(px + 78)} ${n(py + 34)} ${n(px + 84)} ${n(py + 62)}Z`, pc(T.papel, l)) + forma(`M${n(px - 42)} ${n(py + 54)}H${n(px + 82)}L${n(px + 84)} ${n(py + 66)}H${n(px - 42)}Z`, pc(T.grafite, l));
      }).join("") + duas(`${id}-sa`, META, (t) => { const s = f === undefined ? 0 : Math.sin(f) * 22; return (p.saia ? forma(`M${x(-B + 8)} 900H${x(B - 8)}L${n(x(B + 26) + s)} 1340H${n(x(-B - 26) + s)}Z`, t(c)) + forma(`M${x(-40)} 930L${n(x(-96) + s)} 1340H${n(x(-30) + s)}Z`, t(funda(c, 0.2))) : "") + forma(`M${x(-B + 8)} 880H${x(B - 8)}V950Q300 980 ${x(-B + 8)} 950Z`, t(baixoC)); });
    }
    const G = BRACOS[e.gesto] || BRACOS.repouso, G0 = BRACOS[e.gestoAntes] || (e.gestoAntes === undefined ? G : BRACOS.repouso), kg = lim(e.kg === undefined ? 1 : e.kg), lado = e.lado < 0 ? -1 : 1, onda = e.gesto === "acenar" ? Math.sin(vida * 10) * 12 : 0, curta = CURTA[traje], manga = traje === "jardineira" ? blusa : c, punho = { blazer: T.papel, cardigan: T.papel, jaqueta: clara(c, 0.12), jaleco: T.papel }[traje] || clara(c, 0.3), sobe = inteiro ? 0 : 1;
    const um = (de, para, l) => { const fixo = (v) => v.map((z, i) => (v === BRACOS.cobrir[0] ? (i === 2 ? 50 - B : i === 3 ? z + 6 * sobe : z) : v === BRACOS.pensar[0] ? (i === 2 ? 74 - B : i === 3 ? z + 14 * sobe : z) : z)), a = mv(fixo(de), fixo(para), kg), tem = l === lado && e.gesto === "segurar" && kg > 0.5 && e.segura; a[3] += resp * 0.5; return braco(`${id}-m${l}`, a, l, pele, p.penteado === "veu" ? pano : pele, manga, B, omb, curta, punho, tem ? (MAO[e.segura] ? duas(`${id}-g`, "M0 -400V200H300V-400Z", MAO[e.segura]) : e.segura) : ""); };
    const principal = um(G0[0], G[0], lado), outro = um(G0[1] ? G0[0] : BAIXO, G[1] ? G[0] : BAIXO, -lado), cot = 300 + lado * (B + 66), bracos = outro + (onda ? `<g transform="rotate(${n(onda * kg)} ${cot} 660)">${principal}</g>` : principal);
    // As metades da faixa não se sobrepõem: na barra da roupa, a luz vazava como um fio por baixo da sombra.
    const barra = inteiro ? forma(`M${x(-B + 8)} 928H300V938H${x(-B + 8)}Z`, LUZ(baixoC)) + forma(`M300 928H${x(B - 8)}V938H300Z`, SOMBRA(baixoC)) : "";
    return tras + pernas + tronco + barra + lenco + peca("pe") + cab + (inteiro ? bracos : `<clipPath id="${id}-q"><rect x="-300" y="-300" width="1200" height="1060"/></clipPath><g clip-path="url(#${id}-q)">${bracos}</g>`);
  }

  g.InteiroElenco = Object.freeze({ sombra: noEscuro, funda, clara, nomes, pessoas, expressoes, gestos, trajes, objetos, tracos, desenhar, quadro: Object.freeze({ w: 600, h: 760 }), inteiro: Object.freeze({ w: 600, h: 1500 }) });
})(typeof window === "undefined" ? globalThis : window);
