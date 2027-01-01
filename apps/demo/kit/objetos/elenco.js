// INTEIRO Objetos — elenco fixo: seis pessoas em SVG, da cintura para cima (ou de corpo inteiro), com rosto grande.
// Tudo é função do estado: expressão e gesto são números, e o meio do caminho entre dois é um desenho válido.
// Luz de cima, pela esquerda; sombra à direita. Carregue depois de objetos/paleta.js.
(function (g) {
  "use strict";
  const { paleta, tresTons, mistura, gente, tempo } = g.InteiroPaleta, { lim } = tempo, PI2 = Math.PI * 2;
  const n = (v) => +v.toFixed(1), mz = (a, b, k) => a + (b - a) * k, mv = (a, b, k) => a.map((v, i) => mz(v, b[i], k));

  const pessoas = Object.freeze(Object.fromEntries(Object.entries({
    bia: { nome: "Bia", idade: 27, descricao: "cachos volumosos", pele: "parda", cabelo: "preto", roupa: "principal", penteado: "cachos" },
    cida: { nome: "Cida", idade: 64, descricao: "coque alto e óculos redondos", pele: "clara", cabelo: "grisalho", roupa: "apoio", penteado: "coque" },
    davi: { nome: "Davi", idade: 41, descricao: "cabeça raspada e barba cheia", pele: "escura", cabelo: "preto", roupa: "azul", penteado: "barba" },
    lia: { nome: "Lia", idade: 23, descricao: "rabo de cavalo alto", pele: "rosada", cabelo: "cobre", roupa: "destaque", penteado: "rabo" },
    nara: { nome: "Nara", idade: 35, descricao: "turbante com nó e argolas", pele: "marrom", cabelo: "castanho", roupa: "ouro", pano: "principal", penteado: "turbante" },
    raul: { nome: "Raul", idade: 38, descricao: "capuz pontudo; faz o vilão", pele: "oliva", cabelo: "castanho", roupa: "perigo", escura: true, penteado: "capuz" },
  }).map(([id, p]) => [id, Object.freeze(p)])));
  const nomes = Object.freeze(Object.keys(pessoas));

  // Rosto: s = sobrancelhas [dyE, giroE, dyD, giroD]; o = abertura do olho; riso = olho fechado sorrindo; p = pupila [x, y, raio];
  // b = boca [meia largura, canto E, canto D, controle de cima, controle de baixo, redondez, dentes];
  // inc = inclinação da cabeça; cy = cabeça sobe/desce; fy = queixo (feições); omb = ombros; ru, su, la = rubor, suor, lágrima.
  const E = (s, o, p, b, x) => ({ s, o: [o], p, b, riso: [0], inc: [0], cy: [0], fy: [0], omb: [0], ru: [0.28], su: [0], la: [0], ...x });
  const ROSTOS = {
    neutro: E([0, 0, 0, 0], 0.92, [0, 0, 13.5], [32, 404, 404, 416, 418, 0.5, 0]),
    duvida: E([-26, -16, 10, 12], 0.74, [11, -9, 13.5], [28, 420, 400, 400, 404, 0.5, 0], { inc: [-8], omb: [-6] }),
    surpresa: E([-24, -2, -24, 2], 1.34, [0, 0, 9.5], [23, 422, 422, 378, 468, 1.1, 0], { cy: [-8], omb: [-18] }),
    alivio: E([-6, -8, -6, 8], 0, [0, 0, 13], [50, 394, 394, 396, 462, 0.6, 1], { riso: [1], inc: [7], omb: [8], ru: [0.55] }),
    medo: E([-22, -28, -22, 28], 1.2, [0, 2, 7.5], [40, 428, 428, 392, 436, 0.8, 1], { inc: [-4], cy: [14], omb: [-30], su: [1] }),
    raiva: E([24, 25, 24, -25], 0.66, [0, 2, 11], [42, 434, 434, 378, 416, 0.8, 1], { cy: [10], fy: [6], omb: [-14], ru: [0.6] }),
    tristeza: E([-6, -24, -6, 24], 0.52, [0, 8, 13.5], [30, 436, 436, 390, 396, 0.6, 0], { inc: [10], cy: [18], fy: [10], omb: [22], la: [1], ru: [0.1] }),
    orgulho: E([-16, 7, -16, -7], 0.42, [0, -2, 13], [44, 392, 396, 414, 440, 0.55, 0], { inc: [-4], cy: [-16], fy: [-12], omb: [-12], ru: [0.4] }),
  };
  const expressoes = Object.freeze(Object.keys(ROSTOS));

  // Braço do lado direito de quem olha: [cotovelo x, y, pulso x, y, giro da mão, indicador, médio, anelar, mínimo, polegar]. O outro lado é espelho.
  const BAIXO = [506, 752, 510, 912, 180, 34, 38, 36, 30, 0.4];
  const BRACOS = {
    repouso: [BAIXO], apontar: [[522, 690, 452, 562, 80, 68, 4, 4, 4, 0.5]], segurar: [[516, 734, 436, 668, -14, 24, 28, 26, 20, 1]],
    recusar: [[524, 722, 462, 606, 6, 52, 60, 56, 44, 1], true], pensar: [[478, 748, 398, 596, -22, 66, 8, 6, 4, 0.3]],
    mostrar: [[505, 744, 462, 642, 54, 54, 60, 56, 44, 1]], cobrir: [[446, 716, 350, 510, -34, 54, 60, 56, 44, 0.2], true],
    acenar: [[526, 652, 506, 482, 10, 52, 60, 56, 44, 1]], comemorar: [[530, 590, 496, 396, 16, 52, 60, 56, 44, 1], true],
  };
  const gestos = Object.freeze(["repouso", "apontar", "segurar", "recusar", "pensar", "mostrar", "cobrir"]);

  const traco = (d, c, w, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  const forma = (d, c, x = "") => `<path d="${d}" fill="${c}"${x}/>`;
  const bola = (x, y, r, c, e = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}"${e}/>`;
  const oval = (x, y, a, b, c, e = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${c}"${e}/>`;

  function mao(x, y, giro, dedos, pol, lado, P) {
    const linhas = [[`M-30 -16L${n(-34 - 30 * pol)} ${n(-26 - 30 * pol)}`, 24], ...dedos.map((l, i) => [`M${-28 + i * 19} -48L${-29 + i * 19.5} ${n(-56 - l)}`, i === 3 ? 18 : 20])];
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${lado * 1.15} 1.15) rotate(${n(giro)})">${linhas.map(([d, w]) => traco(d, P.fio, w + 7) + traco(d, P.pele, w)).join("")}<rect x="-39" y="-62" width="76" height="72" rx="27" fill="${P.pele}"/>${forma("M14 -58Q40 -54 37 -24Q36 8 6 9Q30 -14 14 -58Z", P.sombra)}${dedos.map((l, i) => (l < 20 ? traco(`M${-34 + i * 19} -46q9 10 17 0`, P.fio, 5) : "")).join("")}</g>`;
  }
  function braco(a, lado, P, R, ombro, segura) {
    const X = (x) => (lado < 0 ? 600 - x : x), s = [X(448), 612 + ombro], c = [X(a[0]), a[1] + ombro * 0.4], m = [X(a[2]), a[3]], d = `M${n(s[0])} ${n(s[1])}L${n(c[0])} ${n(c[1])}L${n(m[0])} ${n(m[1])}`, f = `M${n(c[0])} ${n(c[1])}L${n(m[0])} ${n(m[1])}`;
    const h = (a[4] * Math.PI) / 180, obj = segura ? `<g transform="translate(${n(m[0] + lado * Math.sin(h) * 100)} ${n(m[1] - Math.cos(h) * 100 - 14)}) scale(0.9)">${segura}</g>` : "";
    // Antebraço levantado passa por cima do braço e precisa de contorno próprio; caído, é um traço só.
    const dobrado = m[1] < c[1] - 20 ? traco(f, R.sombra, 78) + traco(f, R.base, 60, ' transform="translate(-6 -4)"') : "";
    return traco(d, R.sombra, 86) + traco(d, R.base, 66, ' transform="translate(-7 -4)"') + dobrado + traco(f, R.luz, 9, ' transform="translate(-22 -10)" opacity="0.6"')
      + obj + mao(m[0], m[1], a[4], a.slice(5, 9), a[9], lado, P);
  }

  const cachos = (l, c) => l.map(([x, y, r]) => bola(x, y, r, c)).join("");
  /** Cabelo e acessórios: atrás da cabeça e sobre ela. */
  function penteado(p, H, R, P, C) {
    if (p.penteado === "cachos") return [cachos([[166, 244, 70], [152, 330, 62], [434, 244, 70], [448, 330, 62], [206, 162, 70], [300, 128, 80], [394, 162, 70], [180, 404, 48], [420, 404, 48]], H.base),
      [[218, 204, 38], [262, 174, 42], [326, 170, 44], [380, 202, 40]].map(([x, y, r]) => bola(x, y, r, H.base) + traco(`M${x - r * 0.5} ${y - r * 0.2}q${r * 0.4} ${-r * 0.6} ${r} ${-r * 0.1}`, H.brilho, 6)).join("")];
    if (p.penteado === "coque") return [bola(300, 104, 66, H.base) + traco("M262 82Q300 50 340 88", H.brilho, 9) + forma("M178 346Q158 150 300 148T422 346Q400 372 380 340H220Q200 372 178 346Z", H.base),
      forma("M188 306Q184 172 304 174Q418 176 412 306Q396 232 330 212Q252 214 188 306Z", H.base) + traco("M222 230Q258 196 318 196", H.brilho, 8)];
    if (p.penteado === "rabo") return [forma("M352 168Q448 66 522 152Q580 228 528 312Q502 358 548 432Q440 420 438 318Q436 244 372 214Z", H.base) + traco("M424 130Q520 150 518 250", H.brilho, 10) + forma("M180 350Q166 156 300 154T420 350Z", H.base),
      forma("M186 318Q176 168 308 170Q420 176 416 300Q380 214 300 196Q290 250 186 318Z", H.base) + traco("M222 226Q268 188 326 190", H.brilho, 8) + oval(376, 178, 24, 32, C.principal, ' transform="rotate(40 376 178)"')];
    if (p.penteado === "turbante") { const T = tresTons(C[p.pano]); return [bola(190, 404, 8, C.ouro),
      forma("M180 282Q138 192 192 138Q214 92 276 104Q290 44 352 60Q412 82 374 122Q450 140 428 224Q428 260 420 284Q362 208 300 212Q232 210 180 282Z", T.base) + forma("M352 60Q412 82 374 122Q450 140 428 224L420 284Q392 244 360 228Q424 156 330 116Q372 96 352 60Z", T.sombra) + traco("M198 226Q270 128 398 176M222 170Q286 112 366 130M318 104Q326 78 356 80", T.sombra, 9) + traco("M200 196Q214 142 268 126", T.luz, 10)
      + traco("M188 372a26 30 0 1 0 2 0", C.ouro, 9) + traco("M412 372a26 30 0 1 0 2 0", C.ouro, 9)]; }
    if (p.penteado === "barba") return ["", forma("M194 336Q212 392 246 390Q272 376 300 388Q328 376 354 390Q388 392 406 336Q434 470 380 516Q346 546 300 546T220 516Q166 470 194 336Z", H.base) + traco("M222 470Q240 512 282 524", H.brilho, 10) + oval(300, 408, 58, 40, P.pele)
      + traco("M236 212Q256 190 292 188", P.luz, 11, ' opacity="0.8"') + traco("M196 300Q198 222 246 198M404 300Q402 222 354 198", H.base, 10, ' opacity="0.55"')];
    return [forma("M330 40Q322 70 372 92Q440 132 454 244Q480 360 470 470L508 566Q400 610 300 606T92 566L130 470Q120 360 146 244Q170 130 250 90Q288 72 330 40Z", R.sombra),
      forma("M296 86Q414 120 440 250Q464 380 420 486Q372 540 300 536Q228 540 180 486Q136 380 160 250Q186 120 296 86ZM300 196Q206 198 200 300V354Q208 452 300 476Q392 452 400 354V300Q394 198 300 196Z", R.base, ' fill-rule="evenodd"') + traco("M180 300Q184 166 282 110", R.luz, 12)
      + traco("M270 520L262 640M330 520L338 622", C.papel, 8) + forma("M200 300Q206 198 300 196T400 300V318Q350 262 300 262T200 318Z", C.tinta, ' opacity="0.5"') + forma("M204 380Q214 462 300 472Q386 462 396 380Q380 440 300 446Q220 440 204 380Z", H.base, ' opacity="0.45"')];
  }

  /** Conteúdo SVG de uma pessoa do elenco no quadro 600 × 760 (ou 600 × 1500 de corpo inteiro). */
  function desenhar(quem, e = {}) {
    const p = pessoas[quem];
    if (!p) throw new Error(`INTEIRO Elenco: "${quem}" não existe. Opções: ${nomes.join(", ")}.`);
    const C = paleta("noite"), id = e.id || `el-${quem}`, vida = e.vida || 0, inteiro = e.corpo === "inteiro";
    const rosto = (x) => ROSTOS[x || "neutro"] || ROSTOS.neutro, A = rosto(e.antes || e.expressao), B = rosto(e.expressao), k = lim(e.k === undefined ? 1 : e.k);
    const F = Object.fromEntries(Object.keys(B).map((c) => [c, mv(A[c], B[c], k)]));
    const cor = C[e.roupa || p.roupa] || C[p.roupa], R = tresTons(p.escura ? mistura(cor, C.tinta, 0.45) : cor), base = gente.pele[p.pele], h = gente.cabelo[p.cabelo];
    const P = { pele: base, sombra: mistura(base, C.tinta, 0.2), fio: mistura(base, C.tinta, 0.36), luz: mistura(base, C.branco, 0.3) }, H = { base: h, brilho: mistura(h, C.branco, 0.18) };
    const resp = Math.sin(vida * 1.9) * 4, fase = (vida + nomes.indexOf(quem) * 0.7) % 3.4, pisca = vida && fase < 0.16 ? Math.sin((fase / 0.16) * Math.PI) : 0;
    const omb = F.omb[0] + resp * 0.6, olhar = e.olhar || [0, 0], o = F.o[0] * (1 - pisca), fy = F.fy[0] + olhar[1] * 5, fx = olhar[0] * 7;
    const [pele, cab] = [P.pele, penteado(p, H, R, P, C)];
    const cabeca = (s) => `<g transform="translate(0 ${n(F.cy[0] + resp * 0.5)}) rotate(${n(F.inc[0])} 300 520)">${s}</g>`;

    const olho = (x) => {
      if (o <= 0.15) return traco(`M${x - 27} 328Q${x} ${n(328 + mz(12, -26, F.riso[0]))} ${x + 27} 328`, C.tinta, 9);
      const ry = 19 * o, [px, py, pr] = F.p, cx = x + px + olhar[0] * 9, cy = 326 + lim(py + olhar[1] * 7, -ry * 0.55, ry * 0.55);
      return `<clipPath id="${id}-o${x}">${oval(x, 326, 26, ry, C.branco)}</clipPath>${oval(x, 326, 26, ry, C.branco)}<g clip-path="url(#${id}-o${x})">${bola(cx, cy, pr, gente.iris)}${bola(cx, cy, pr * 0.52, C.tinta)}${bola(cx + 5, cy - 5, 4.5, C.branco)}</g>${traco(`M${x - 28} ${n(326 - ry * 0.5)}Q${x} ${n(326 - ry * 1.45)} ${x + 28} ${n(326 - ry * 0.5)}`, C.tinta, 7)}`;
    };
    const sobr = (x, dy, giro) => traco(`M${x - 32} ${284}Q${x} ${266} ${x + 32} ${284}`, p.cabelo === "grisalho" ? mistura(h, C.tinta, 0.35) : h, 12, ` transform="translate(0 ${n(dy)}) rotate(${n(giro)} ${x} 277)"`);
    // Boca: duas curvas entre os cantos; a fala só afasta o controle de baixo.
    let [w, cl, cr, t, b, r, dentes] = F.b; const fala = lim(e.fala || 0); b += fala * 30; w -= fala * 4; r = Math.max(r, fala * 0.7);
    const d = `M${n(300 - w)} ${n(cl)}C${n(300 - w * r)} ${n(t)} ${n(300 + w * r)} ${n(t)} ${n(300 + w)} ${n(cr)}C${n(300 + w * r)} ${n(b)} ${n(300 - w * r)} ${n(b)} ${n(300 - w)} ${n(cl)}Z`, vao = (b - t) * 0.75, alto = (cl + cr) / 8 + t * 0.75;
    const boca = `<clipPath id="${id}-b">${forma(d, C.tinta)}</clipPath>${forma(d, gente.boca)}<g clip-path="url(#${id}-b)">${vao > 14 ? oval(300, (cl + cr) / 8 + b * 0.75, w * 0.62, Math.min(18, vao * 0.4), gente.lingua) : ""}${dentes > 0.05 && vao > 10 ? `<rect x="${n(300 - w)}" y="${n(alto - 20)}" width="${n(2 * w)}" height="${n(20 + Math.min(16, vao * 0.45) * dentes)}" fill="${C.branco}"/>` : ""}</g>${traco(d, mistura(gente.boca, base, 0.15), 7)}`;

    const FACE = "M196 300Q196 186 300 186T404 300V344Q404 450 300 468Q196 450 196 344Z";
    const feicoes = `<g transform="translate(${n(fx)} ${n(fy)})">${olho(252)}${olho(348)}${traco("M302 326Q316 366 300 372Q290 374 284 368", P.fio, 8)}</g>`;
    const oculos = p.penteado === "coque" ? `<g transform="translate(${n(fx)} ${n(fy)})">${[250, 350].map((x) => bola(x, 328, 42, C.branco, ` fill-opacity="0.12" stroke="${C.ouro}" stroke-width="7"`)).join("")}${traco("M292 322Q300 315 308 322M208 322L194 318M392 322L406 318", C.ouro, 7)}</g>` : "";
    const gota = (x, y, a) => (a < 0.05 ? "" : forma(`M${x} ${y - 24}q17 24 14 32a14 14 0 1 1 -28 0q-1 -10 14 -32Z`, C.azul, ` opacity="${n(a)}"`) + bola(x - 5, y + 6, 4, C.branco, ` opacity="${n(a)}"`));
    const head = oval(192, 342, 24, 34, pele) + oval(408, 342, 24, 34, P.sombra) + forma(FACE, pele)
      + `<clipPath id="${id}-f">${forma(FACE, C.tinta)}</clipPath><g clip-path="url(#${id}-f)">${forma("M424 176Q376 340 250 482H424Z", P.sombra, ' opacity="0.6"')}${oval(236, 372, 31, 19, gente.rubor, ` opacity="${n(F.ru[0])}"`)}${oval(366, 372, 31, 19, gente.rubor, ` opacity="${n(F.ru[0])}"`)}</g>`
      + (p.penteado === "barba" ? cab[1] : "") + feicoes + `<g transform="translate(${n(fx)} ${n(fy + (p.penteado === "barba" ? 3 : 0))})">${boca}</g>` + (p.penteado === "barba" ? traco("M262 392Q282 380 300 390Q318 380 338 392", H.base, 13, ` transform="translate(${n(fx)} ${n(fy + Math.min(0, t - 398) * 0.5)})"`) : cab[1])
      + `<g transform="translate(${n(fx)} ${n(fy * 0.5)})">${sobr(252, F.s[0], F.s[1])}${sobr(348, F.s[2], F.s[3])}</g>` + oculos + gota(420, 262, F.su[0]) + gota(232 + fx, 392 + fy, F.la[0]);

    // Corpo.
    const fim = inteiro ? 930 : 760, torso = `M132 ${fim}V650Q138 ${n(564 + omb)} 222 ${n(546 + omb)}L250 530H350L378 ${n(546 + omb)}Q462 ${n(564 + omb)} 468 650V${fim}Z`;
    const pescoco = forma("M248 420H352V562Q300 610 248 562Z", P.sombra);
    const tronco = forma(torso, R.base) + `<clipPath id="${id}-t">${forma(torso, C.tinta)}</clipPath><g clip-path="url(#${id}-t)">${forma(`M392 500Q500 570 476 ${fim}H412Q448 650 392 500Z`, R.sombra)}${traco("M160 700Q164 620 218 576", R.luz, 12, ' opacity="0.8"')}`
      + (p.penteado === "capuz" ? traco("M190 720Q300 690 410 720", R.sombra, 10) : `${forma("M234 524L300 668L366 524L352 510H248Z", C.papel)}${traco("M234 524L300 668L366 524", R.sombra, 12)}${traco(`M300 676V${fim}`, R.sombra, 8)}${bola(318, 712, 8, R.sombra)}${bola(318, 760, 8, R.sombra)}`)
      + `${forma("M252 522Q300 590 348 522V490H252Z", pele)}${forma("M252 522Q300 552 348 508V470H252Z", P.sombra)}</g>`;
    let pernas = "";
    if (inteiro) {
      const K = tresTons(C.corpo), f = e.anda === undefined ? null : e.anda;
      pernas = [-1, 1].map((l) => {
        const q = f === null ? 0 : Math.sin(f + (l > 0 ? Math.PI : 0)), up = f === null ? 0 : Math.max(0, Math.cos(f + (l > 0 ? Math.PI : 0))) * 60, x = 300 + l * 80 + q * 90, y = 1420 - up, d = `M${300 + l * 78} 910Q${n(300 + l * 80 + q * 40)} ${n(1170 - up * 0.6)} ${n(x)} ${n(y)}`;
        return traco(d, K.sombra, 124) + traco(d, K.base, 98, ' transform="translate(-9 0)"') + oval(x + l * 14, y + 34, 78, 40, C.base) + oval(x + l * 6, y + 22, 52, 17, K.luz);
      }).join("") + `<rect x="132" y="880" width="336" height="80" rx="34" fill="${K.base}"/>`;
    }
    const G = BRACOS[e.gesto] || BRACOS.repouso, G0 = BRACOS[e.gestoAntes] || (e.gestoAntes === undefined ? G : BRACOS.repouso), kg = lim(e.kg === undefined ? 1 : e.kg), lado = e.lado < 0 ? -1 : 1, onda = e.gesto === "acenar" ? Math.sin(vida * 10) * 14 : 0;
    const um = (de, para, l) => { const a = mv(de, para, kg); a[3] += resp * 0.5; return braco(a, l, P, R, omb, l === lado && e.gesto === "segurar" && kg > 0.5 ? e.segura : ""); };
    const principal = um(G0[0], G[0], lado), a0 = G0[0].slice(), outro = um(G0[1] ? a0 : BAIXO, G[1] ? G[0] : BAIXO, -lado);
    const bracos = outro + (onda ? `<g transform="rotate(${n(onda * kg)} ${lado < 0 ? 74 : 526} 652)">${principal}</g>` : principal);
    return cabeca(cab[0]) + pernas + cabeca(pescoco) + tronco + cabeca(head) + (inteiro ? bracos : `<clipPath id="${id}-q"><rect x="-300" y="-300" width="1200" height="1060"/></clipPath><g clip-path="url(#${id}-q)">${bracos}</g>`);
  }

  g.InteiroElenco = Object.freeze({ nomes, pessoas, expressoes, gestos, desenhar, quadro: Object.freeze({ w: 600, h: 760 }), inteiro: Object.freeze({ w: 600, h: 1500 }) });
})(typeof window === "undefined" ? globalThis : window);
