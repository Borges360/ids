// INTEIRO Motion — personagens genéricos. Um só esqueleto: a pose é uma função do tempo, e pés, mãos e olhos têm alvo.
// Tom de pele neutro (o osso do texto) e roupa na paleta de dados: ninguém em particular, qualquer pessoa.
(function () {
  "use strict";
  const M = window.InteiroMotion, P = window.InteiroPecas;
  const { el, txt, traco, desenhar, aparecer, registrar, lista, largura, quebrar, caber, erro, cabecalho, quadro, trecho, mistura, acaso, limitar } = P;
  const D = M.dur, sen = Math.sin, PI2 = Math.PI * 2;
  const corDe = (C, id) => ({ violeta: C.escolha, menta: C.ok, azul: C.info, ambar: C.alerta, neutro: C.forte })[id] || C.escolha;

  // Medidas em unidades do boneco: 400 de altura, pés em y = 0.
  const OMBRO = -262, QUADRIL = -150, BRACO = 60, PERNA = 66;
  /** Articulação de dois ossos: do ponto a ao alvo b, dobrando para o lado `s`. */
  function junta(a, b, L, s) {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const max = L * 2 - 0.5; if (d > max) { dx *= max / d; dy *= max / d; d = max; }
    const h = Math.sqrt(Math.max(0, L * L - (d * d) / 4)); return [[a[0] + dx / 2 - (dy / d) * h * s, a[1] + dy / 2 + (dx / d) * h * s], [a[0] + dx, a[1] + dy]];
  }
  const n1 = (v) => v.toFixed(1);

  /** Monta o boneco num <g>. `mover(pose)` redesenha tudo a partir da pose. */
  function boneco(pai, C, variante, cor, o) {
    o = o || {}; const robo = variante === "robo", pele = robo ? C.forte : C.texto, roupa = robo ? C.elevado : corDe(C, cor), calca = C.neutro, acento = corDe(C, cor), cabelo = C.neutro;
    const g = el("g", {}, pai), membro = (c, l) => el("path", { fill: "none", stroke: c, "stroke-width": l, "stroke-linecap": "round", "stroke-linejoin": "round" }, g), sombra = o.sombra === false ? null : el("ellipse", { cx: 0, cy: 6, rx: 74, ry: 9, fill: C.rebaixado }, g);
    const bracoT = membro(roupa, 25), maoT = el("circle", { r: 13, fill: pele }, g), pernas = [membro(calca, 30), membro(calca, 30)], pes = [0, 1].map(() => el("path", { fill: C.forte }, g));
    const tronco = el("g", {}, g); el("path", { d: robo ? "M-46 -276 h92 a14 14 0 0 1 14 14 v104 a14 14 0 0 1 -14 14 h-92 a14 14 0 0 1 -14 -14 v-104 a14 14 0 0 1 14 -14 Z" : "M-30 -282 H30 Q56 -282 56 -250 L48 -150 Q46 -136 32 -136 H-32 Q-46 -136 -48 -150 L-56 -250 Q-56 -282 -30 -282 Z", fill: roupa, stroke: robo ? C.forte : "none", "stroke-width": 4 }, tronco);
    if (robo) el("circle", { cx: 0, cy: -216, r: 15, fill: acento }, tronco);
    const cab = el("g", {}, g); if (!robo) el("rect", { x: -13, y: -304, width: 26, height: 34, rx: 10, fill: pele }, cab);
    if (robo) { el("line", { x1: 0, x2: 0, y1: -386, y2: -412, stroke: C.forte, "stroke-width": 6 }, cab); el("circle", { cx: 0, cy: -416, r: 9, fill: acento }, cab); el("rect", { x: -13, y: -300, width: 26, height: 26, fill: C.neutro }, cab); el("rect", { x: -56, y: -388, width: 112, height: 92, rx: 24, fill: C.forte }, cab); el("rect", { x: -44, y: -374, width: 88, height: 62, rx: 16, fill: C.rebaixado }, cab); }
    else {
      if (variante === "b") el("circle", { cx: 0, cy: -398, r: 22, fill: cabelo }, cab);
      if (variante === "c") [[-42, -350], [-40, -378], [-20, -396], [6, -400], [30, -390], [44, -368], [44, -344]].forEach(([x, y]) => el("circle", { cx: x, cy: y, r: 20, fill: cabelo }, cab));
      el("circle", { cx: 0, cy: -342, r: 46, fill: pele }, cab);
      if (variante === "a") el("path", { d: "M-47 -346 Q-50 -394 0 -394 Q50 -394 47 -346 Q40 -366 18 -370 Q-12 -374 -30 -364 Q-42 -358 -47 -346 Z", fill: cabelo }, cab);
      if (variante === "b") el("path", { d: "M-48 -336 Q-54 -394 0 -394 Q54 -394 48 -336 Q44 -364 0 -372 Q-44 -364 -48 -336 Z", fill: cabelo }, cab);
      if (variante === "c") el("path", { d: "M-46 -350 Q-44 -390 0 -390 Q44 -390 46 -350 Q24 -374 0 -372 Q-24 -374 -46 -350 Z", fill: cabelo }, cab);
    }
    const tinta = robo ? acento : C.fundo, rosto = el("g", {}, cab), olhos = [-17, 17].map((x) => el("ellipse", { cx: x, cy: -344, rx: robo ? 8 : 5.5, ry: robo ? 9 : 7, fill: tinta }, rosto)), boca = el("path", { fill: "none", stroke: tinta, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, rosto), sobr = [-17, 17].map(() => el("path", { fill: "none", stroke: robo ? "none" : cabelo, "stroke-width": 5, "stroke-linecap": "round" }, rosto));
    if (variante === "d") [-19, 19].forEach((x) => el("circle", { cx: x, cy: -343, r: 15, fill: "none", stroke: C.neutro, "stroke-width": 4 }, rosto)), el("path", { d: "M-4 -344 H4", stroke: C.neutro, "stroke-width": 4 }, rosto);
    const bracoF = membro(roupa, 25), maoF = el("circle", { r: 13, fill: pele }, g); if (robo) { bracoT.setAttribute("stroke", C.neutro); bracoF.setAttribute("stroke", C.neutro); }
    const seg = (no, a, j, b) => no.setAttribute("d", `M${n1(a[0])} ${n1(a[1])} L${n1(j[0])} ${n1(j[1])} L${n1(b[0])} ${n1(b[1])}`);
    function mover(p) {
      const y = p.sobe || 0, q = [p.quadrilX || 0, QUADRIL + y], inc = p.inclina || 0;
      tronco.setAttribute("transform", `translate(${n1(q[0])} ${n1(y)}) rotate(${n1(inc)} 0 ${QUADRIL})`);
      const ox = q[0] - Math.sin((-inc * Math.PI) / 180) * (QUADRIL - OMBRO); cab.setAttribute("transform", `translate(${n1(ox + (p.cabX || 0))} ${n1(y + (p.cabY || 0))}) rotate(${n1((p.cabR || 0) + inc)} 0 -300)`);
      const [cE, mE] = junta([ox - 42, OMBRO + y], p.maoE, BRACO, p.dobraE === undefined ? 1 : p.dobraE), [cD, mD] = junta([ox + 42, OMBRO + y], p.maoD, BRACO, p.dobraD === undefined ? -1 : p.dobraD);
      seg(bracoT, [ox - 42, OMBRO + y], cE, mE); seg(bracoF, [ox + 42, OMBRO + y], cD, mD); maoT.setAttribute("cx", n1(mE[0])); maoT.setAttribute("cy", n1(mE[1])); maoF.setAttribute("cx", n1(mD[0])); maoF.setAttribute("cy", n1(mD[1]));
      [p.peE || [-22, 0], p.peD || [22, 0]].forEach((pe, i) => { const a = [q[0] + (i ? 20 : -20), q[1] + 6], alvo = [pe[0], pe[1] - 14], [j, f] = junta(a, alvo, PERNA, p.joelho || -1); seg(pernas[i], a, j, f); pes[i].setAttribute("d", `M${n1(f[0] - 15)} ${n1(f[1] + 14)} v-10 q0 -12 15 -12 h8 q20 4 20 22 Z`); });
      const lx = (p.olhaX || 0) * 6, ly = (p.olhaY || 0) * 5; rosto.setAttribute("transform", `translate(${n1(lx)} ${n1(ly)})`); olhos.forEach((e) => e.setAttribute("ry", n1(Math.max(0.8, (robo ? 9 : p.expr === "surpresa" ? 9 : 7) * (1 - (p.pisca || 0))))));
      const ab = limitar(p.abre || 0, 0, 1), by = robo ? -324 : -320; boca.setAttribute("fill", ab > 0.05 || p.expr === "surpresa" ? tinta : "none");
      boca.setAttribute("d", p.expr === "surpresa" && ab <= 0.05 ? `M-6 ${by} a6 8 0 1 0 12 0 a6 8 0 1 0 -12 0 Z` : ab > 0.05 ? `M-11 ${by - 2} Q0 ${n1(by - 2 + ab * 4)} 11 ${by - 2} Q9 ${n1(by + 4 + ab * 14)} 0 ${n1(by + 4 + ab * 14)} Q-9 ${n1(by + 4 + ab * 14)} -11 ${by - 2} Z` : p.expr === "feliz" ? `M-14 ${by - 3} Q0 ${by + 13} 14 ${by - 3}` : p.expr === "preocupada" ? `M-11 ${by + 5} Q0 ${by - 6} 11 ${by + 5}` : `M-9 ${by} H9`);
      sobr.forEach((s, i) => { const x = i ? 17 : -17, l = i ? 1 : -1, e = p.expr, y0 = e === "surpresa" ? -368 : -361, dn = e === "preocupada" ? 6 : 0; s.setAttribute("d", `M${x - 9 * l} ${y0 - dn} L${x + 9 * l} ${y0 + dn * 0.6}`); }); if (sombra) sombra.setAttribute("rx", n1(74 + (p.sobe || 0) * 0.5));
    }
    return { g, mover };
  }

  // Vida em repouso: respiração e piscada. Partes defasadas, nunca tudo junto.
  function repouso(t, s, expr) { const r = sen((t / 3.4) * PI2 + s), ciclo = 3.1 + acaso(s, 3), f = (t + acaso(s, 5) * ciclo) % ciclo; return { maoE: [-66 + r * 1.5, -150 + r * 2], maoD: [66 - r * 1.5, -150 + sen((t / 3.4) * PI2 + s - 0.6) * 2], cabY: r * 1.6, sobe: 0, pisca: f < 0.16 ? sen((f / 0.16) * Math.PI) : 0, expr }; }
  const ate = (a, b, k) => [mistura(a[0], b[0], k), mistura(a[1], b[1], k)];
  /** Pose de uma ação no instante t. `v` é a direção para onde a pessoa se dirige (1 direita, −1 esquerda). */
  function pose(acao, t, s, expr, v) {
    const p = repouso(t, s, expr), k = trecho(t, 0.6, 0.55), c = trecho(t, 0.5, 0.45), u = Math.max(0, t - 0.95), lado = v < 0 ? "maoE" : "maoD", X = v < 0 ? -1 : 1, dob = v < 0 ? "dobraE" : "dobraD";
    if (acao === "acenar") { p[dob] = mistura(-X, X, k); p[lado] = ate(p[lado], [X * (104 + sen(u * 9) * 18 * limitar(2.6 - u * 0.5, 0.25, 1)), -346], k); p.cabR = X * 4 * c; p.olhaX = X * 0.3 * c; }
    if (acao === "apontar") { p[lado] = ate(p[lado], [X * 158, -268 + sen(t * 1.8) * 2], k); p.cabR = X * 4 * c; p.olhaX = X * c; p.inclina = X * 3 * k; }
    if (acao === "mostrar") { p[dob] = mistura(-X, X, k); p[lado] = ate(p[lado], [X * 134, -218 + sen(t * 1.8) * 3], k); p.olhaX = X * 0.8 * c; p.cabR = X * 3 * c; }
    if (acao === "pensar") { p[lado] = ate(p[lado], [X * 20, -292], k); p[v < 0 ? "maoD" : "maoE"] = ate(p[v < 0 ? "maoD" : "maoE"], [X * 10, -196], trecho(t, 0.7, 0.5)); p.cabR = -X * 5 * c; p.olhaX = X * 0.6 * c; p.olhaY = -0.9 * c; }
    if (acao === "falar") { p.dobraD = mistura(-1, 1, k); p.dobraE = mistura(1, -1, trecho(t, 0.75, 0.6)); const i = Math.floor(t * 7), a = acaso(i, s + 9), b = acaso(i + 1, s + 9); p.abre = k * mistura(a, b, t * 7 - i) * 0.9; const g = sen(t * 2.3 + s); p.maoD = ate(p.maoD, [92 + g * 12, -212 - Math.max(0, sen(t * 1.7 + s)) * 26], k); p.maoE = ate(p.maoE, [-84 - sen(t * 1.9) * 8, -186 - Math.max(0, sen(t * 1.4 + 2)) * 18], trecho(t, 0.75, 0.6)); p.cabR = sen(t * 1.6 + s) * 2.4 * k; p.olhaX = X * 0.7 * c; }
    if (acao === "comemorar") { p.dobraD = mistura(-1, 1, trecho(t, 0.66, 0.55)); p.dobraE = mistura(1, -1, k); const pulo = u > 0 && u < 1.8 ? Math.max(0, sen(((u % 0.9) / 0.6) * Math.PI)) * ((u % 0.9) < 0.6 ? 1 : 0) : 0; p.maoE = ate(p.maoE, [-92 - sen(u * 7) * 6, -362], k); p.maoD = ate(p.maoD, [92 + sen(u * 7 + 0.8) * 6, -362], trecho(t, 0.66, 0.55)); p.sobe = -26 * pulo; p.peE = [-22, -26 * pulo]; p.peD = [22, -26 * pulo]; p.expr = "feliz"; p.abre = 0.55 * k; }
    return p;
  }
  /** Passo de caminhada: `x` é a distância já andada, em unidades do boneco. O pé apoiado não escorrega. */
  function andar(x, t, s, expr, w) {
    const p = repouso(t, s, expr), L = 118, f = (x / L) % 1, pe = (q) => { q = ((q % 1) + 1) % 1; return q < 0.5 ? [L * 0.25 - q * L, 0] : [-L * 0.25 + (q - 0.5) * L, -sen((q - 0.5) * PI2) * 26]; };
    p.peE = ate([-22, 0], pe(f), w); p.peD = ate([22, 0], pe(f + 0.5), w); p.sobe = -Math.abs(sen(f * PI2)) * 5 * w; const b = Math.cos(f * PI2) * 38; p.maoE = ate(p.maoE, [-40 - b, -160], w); p.maoD = ate(p.maoD, [40 + b, -160], w); p.inclina = 4 * w; p.olhaX = 0.8 * w; return p;
  }
  function chao(k, x0, x1, y, at) { desenhar(k.tl, traco(k.p.svg, `M${x0} ${y} H${x1}`, { cor: k.C.borda, l: 3 }), at, D.deliberate); }

  /** Balão com cauda apontando para (px, py). Devolve o grupo. */
  function balao(k, x, y, w, texto, f, px, resp) {
    const ls = quebrar(texto, f, w - 72), W = Math.max(...ls.map((l) => largura(l, f))) + 72, h = ls.length * f * 1.3 + 48, x0 = limitar(x, k.p.area.x, k.p.area.x + k.p.area.w - W), g = el("g", {}, k.p.svg), cx = limitar(px, x0 + 40, x0 + W - 40), c = resp ? k.C.escolha : k.C.neutro;
    el("rect", { x: x0, y: y - h, width: W, height: h, rx: 22, fill: k.C.elevado, stroke: c, "stroke-width": 2 }, g); el("path", { d: `M${cx - 16} ${y - 2} L${cx} ${y + 24} L${cx + 16} ${y - 2}`, fill: k.C.elevado, stroke: c, "stroke-width": 2, "stroke-linejoin": "round" }, g); ls.forEach((l, i) => txt(g, x0 + 36, y - h + 24 + f * (1 + i * 1.3) - 2, l, { f })); return { g, h };
  }

  registrar("personagem", (k, o) => {
    const a = k.p.area, V = k.p.vertical, H = V ? a.h * 0.56 : a.h * 0.8, e = H / 420, x = V || o.lado === "centro" ? a.x + a.w / 2 : o.lado === "direita" ? a.x + a.w * 0.8 : a.x + a.w * 0.2, y = a.y + a.h - 10, v = o.lado === "direita" ? -1 : 1;
    chao(k, x - 190 * e, x + 190 * e, y, k.at); const fora = el("g", {}, k.p.svg), pos = el("g", { transform: `translate(${x} ${y}) scale(${e})` }, fora), b = boneco(pos, k.C, o.variante, o.cor); M.assentar(k.tl, fora, k.at + 0.1, { distance: 24 }); quadro(k.tl, k.at, k.dur, (t) => b.mover(pose(o.acao, t, 1, o.expressao, v)));
    if (!o.fala) return k.at + 1.2;
    const f = k.p.tipo.body, alto = y - 440 * e, lat = !V && o.lado !== "centro";
    if (lat) { const w = a.w * 0.5, ls = quebrar(o.fala, f + 6, w - 72), W = Math.max(...ls.map((l) => largura(l, f + 6))) + 72, h = ls.length * (f + 6) * 1.3 + 48, bx = v > 0 ? x + 180 * e : x - 180 * e - W, by = y - 372 * e, g = el("g", {}, k.p.svg); el("rect", { x: bx, y: by, width: W, height: h, rx: 22, fill: k.C.elevado, stroke: k.C.neutro, "stroke-width": 2 }, g); const cx = v > 0 ? bx : bx + W; el("path", { d: `M${cx + v * 2} ${by + 30} L${cx - v * 26} ${by + 48} L${cx + v * 2} ${by + 66}`, fill: k.C.elevado, stroke: k.C.neutro, "stroke-width": 2, "stroke-linejoin": "round" }, g); ls.forEach((l, i) => txt(g, bx + 36, by + 22 + (f + 6) * (1 + i * 1.3), l, { f: f + 6 })); return M.assentar(k.tl, g, k.at + 1); }
    const { g } = balao(k, x - a.w * 0.35, alto - 26, a.w * 0.9, o.fala, f, x); return M.assentar(k.tl, g, k.at + 1);
  });

  registrar("personagem-dialogo", (k, o) => {
    const a = k.p.area, V = k.p.vertical, fs = String(o.falas).replace(/\\n/g, "\n").split("\n").map((s) => s.trim()).filter(Boolean).map((s) => ({ d: s[0] === ">", s: s[0] === ">" ? s.slice(1).trim() : s })); if (!fs.length || fs.length > 4 || fs.some((f) => f.s.length > 80)) throw erro(k.peca, "use de 1 a 4 falas com até 80 letras cada.");
    const e = (V ? a.h * 0.46 : a.h * 0.64) / 420, y = a.y + a.h - 10, xs = V ? [a.x + a.w * 0.24, a.x + a.w * 0.76] : [a.x + a.w * 0.22, a.x + a.w * 0.78], r = Number(o.ritmo) || 2.6, t0 = 1; chao(k, a.x, a.x + a.w, y, k.at);
    const bs = [[o.quemA, o.corA], [o.quemB, o.corB]].map(([q, c], i) => { const f = el("g", {}, k.p.svg), b = boneco(el("g", { transform: `translate(${xs[i]} ${y}) scale(${e})` }, f), k.C, q, c); M.assentar(k.tl, f, k.at + 0.1 + i * 0.15, { distance: 24 }); return b; });
    quadro(k.tl, k.at, k.dur, (t) => bs.forEach((b, i) => { const n = Math.floor((t - t0) / r), f = t >= t0 ? fs[n] : null, fala = f && f.d === (i === 1), u = t - t0 - n * r, v = i ? -1 : 1, p = pose("parado", t, i + 2, "feliz", v); p.olhaX = v * 0.8; if (fala) { const q = pose("falar", u + 0.4, i + 2, "feliz", v), w = trecho(u, 0, 0.35) * (1 - trecho(u, r - 0.7, 0.35)); p.maoE = ate(p.maoE, q.maoE, w); p.maoD = ate(p.maoD, q.maoD, w); p.dobraE = mistura(1, q.dobraE, w); p.dobraD = mistura(-1, q.dobraD, w); p.abre = u < r - 0.7 ? q.abre : 0; p.cabR = q.cabR * w; } else if (f) p.cabR = sen(t * 3) * 1.6; b.mover(p); }));
    let t = k.at + t0; fs.forEach((f, i) => { const { g } = balao(k, xs[f.d ? 1 : 0] - (f.d ? a.w * (V ? 0.6 : 0.3) : 100), y - 440 * e - 26, a.w * (V ? 0.92 : 0.5), f.s, k.p.tipo.body, xs[f.d ? 1 : 0], f.d); M.assentar(k.tl, g, t); if (i < fs.length - 1) M.sair(k.tl, g, t + r - 0.25); t += r; }); return t;
  });

  registrar("personagem-mesa", (k, o) => {
    const a = k.p.area, V = k.p.vertical, e = (V ? a.h * 0.5 : a.h * 0.78) / 420, y = a.y + a.h - 10, x = V ? a.x + a.w / 2 : a.x + a.w * 0.3, C = k.C, avisos = o.avisos ? lista(o.avisos, { peca: k.peca, nome: "avisos", max: 4, letras: 30 }) : [];
    chao(k, x - 260 * e, x + 260 * e, y, k.at); const f = el("g", {}, k.p.svg), pos = el("g", { transform: `translate(${x} ${y}) scale(${e})` }, f), b = boneco(pos, C, o.variante, o.cor, { sombra: false });
    // A mesa cobre as pernas; o computador fica de costas para quem assiste.
    el("rect", { x: -230, y: -158, width: 460, height: 16, rx: 6, fill: C.forte }, pos); [-200, 184].forEach((v) => el("rect", { x: v, y: -142, width: 16, height: 142, fill: C.neutro }, pos)); el("rect", { x: -184, y: -142, width: 368, height: 100, fill: C.painel }, pos);
    el("path", { d: "M-78 -236 q0 -10 10 -10 h136 q10 0 10 10 l6 78 h-168 Z", fill: C.elevado, stroke: C.forte, "stroke-width": 4 }, pos); const luz = el("circle", { cx: 0, cy: -200, r: 8, fill: C.escolha }, pos); el("rect", { x: 128, y: -188, width: 30, height: 30, rx: 5, fill: C.neutro }, pos);
    M.assentar(k.tl, f, k.at + 0.1, { distance: 24 }); quadro(k.tl, k.at, k.dur, (t) => { const p = repouso(t, 4, o.expressao); p.maoE = [-42 + sen(t * 11) * 4, -176 + sen(t * 17) * 3]; p.maoD = [42 + sen(t * 13 + 1) * 4, -176 + sen(t * 19 + 2) * 3]; p.dobraE = 1; p.dobraD = -1; p.olhaY = 0.8; p.cabY = 3; p.cabR = sen(t * 0.9) * 1.5; b.mover(p); luz.setAttribute("opacity", n1(0.65 + 0.35 * sen(t * 2))); });
    let t = k.at + 1; const F = k.p.tipo.body, H = F + 44, vao = 20, bx = V ? a.x : a.x + a.w * 0.6, topo = V ? a.y : a.y + (a.h - avisos.length * (H + vao)) / 2;
    avisos.forEach((s, i) => { const m = caber(s, F, (V ? a.w : a.w * 0.4) - 90, 1, k.peca), u = i === avisos.length - 1, g = el("g", {}, k.p.svg), yy = topo + i * (H + vao), W = largura(s, m.f) + 90; el("rect", { x: bx, y: yy, width: W, height: H, rx: 12, fill: C.elevado, stroke: u ? C.escolha : C.borda, "stroke-width": 2 }, g); el("circle", { cx: bx + 34, cy: yy + H / 2, r: 8, fill: u ? C.escolha : C.forte }, g); txt(g, bx + 60, yy + H / 2 + m.f * 0.35, s, { f: m.f, cor: u ? C.texto : C.texto2 }); M.assentar(k.tl, g, t, { distance: 24 }); t += 1; }); return t;
  });

  registrar("personagem-jornada", (k, o) => {
    const b = cabecalho(k, o), s = lista(o.etapas, { peca: k.peca, nome: "etapas", min: 2, max: 4, letras: 20 }), n = s.length, V = k.p.vertical, f = Math.min(...s.map((x) => caber(x, k.p.tipo.body, b.w / n - 16, 1, k.peca).f)), y = b.y + b.h - f * 3, e = Math.min((b.h - f * 3.4) / 430, V ? 1.1 : 1.35), xs = s.map((_, i) => b.x + (b.w * (i + 0.5)) / n);
    chao(k, b.x, b.x + b.w, y, k.at + 0.2); const g = el("g", {}, k.p.svg), pos = el("g", {}, g), c = boneco(pos, k.C, o.variante, o.cor), ini = Math.max(0.8, b.fim - k.at), passo = Math.max(1.1, (k.dur - ini - 0.9) / n), anda = Math.min(passo * 0.72, 1.6), x0 = b.x - 30;
    aparecer(k.tl, g, k.at + ini - 0.3, 0.3); const X = (t) => { const i = Math.floor(t / passo); if (t < 0) return x0; if (i >= n) return xs[n - 1]; return mistura(i ? xs[i - 1] : x0, xs[i], trecho(t - i * passo, 0, anda, (z) => z * z * (3 - 2 * z))); };
    quadro(k.tl, k.at, k.dur, (t) => { const u = t - ini, x = X(u), i = Math.floor(u / passo), l = u - i * passo, w = u >= 0 && i < n ? limitar(Math.min(l / 0.2, (anda - l) / 0.25), 0, 1) : 0, fimT = u - passo * (n - 1) - anda; pos.setAttribute("transform", `translate(${n1(x)} ${n1(y)}) scale(${e})`); c.mover(fimT > 0 ? pose("comemorar", fimT + 0.4, 1, "feliz", 1) : andar((x - x0) / e, t, 1, "feliz", w)); });
    let fim = b.fim; s.forEach((r, i) => { const h = el("g", {}, k.p.svg), t = k.at + ini + i * passo + anda * 0.85; el("circle", { cx: xs[i], cy: y, r: 13, fill: k.C.escolha, stroke: k.C.fundo, "stroke-width": 5 }, h); txt(h, xs[i], y + f * 1.9, r, { f, a: "middle", p: 600 }); fim = M.assentar(k.tl, h, t); }); return fim;
  });

  registrar("personagem-grupo", (k, o) => {
    const b = cabecalho(k, o), n = Math.round(o.total), m = Math.round(o.destacadas); if (m > n) throw erro(k.peca, `${m} em destaque é mais que o total de ${n}.`);
    b.y += 16; b.h -= 16; const f = k.p.tipo.body, H = b.h - f * 2.6; let best = null; for (let c = 1; c <= n; c++) { const l = Math.ceil(n / c), u = Math.min(b.w / c / 0.62, H / l); if (!best || u > best.u + 0.01) best = { c, l, u }; }
    const { c, l, u } = best, r = u * 0.155, W = c * u * 0.62, x0 = b.x + (b.w - W) / 2, y0 = b.y + (H - l * u) / 2, todos = [], sel = [];
    for (let i = 0; i < n; i++) { const cx = x0 + (i % c + 0.5) * u * 0.62, cy = y0 + Math.floor(i / c) * u, g = el("g", { fill: k.C.neutro }, k.p.svg); el("circle", { cx, cy: cy + u * 0.22, r }, g); el("path", { d: `M${cx - u * 0.24} ${cy + u * 0.9} V${cy + u * 0.64} Q${cx - u * 0.24} ${cy + u * 0.43} ${cx} ${cy + u * 0.43} Q${cx + u * 0.24} ${cy + u * 0.43} ${cx + u * 0.24} ${cy + u * 0.64} V${cy + u * 0.9} Q${cx} ${cy + u * 0.95} ${cx - u * 0.24} ${cy + u * 0.9} Z` }, g); todos.push(g); if (i < m) sel.push(g); }
    k.tl.fromTo(todos, { opacity: 0 }, { opacity: 1, duration: D.normal, ease: M.ease.enter, stagger: Math.min(0.07, 1 / n) }, b.fim); const t = b.fim + 1.5; if (sel.length) k.tl.fromTo(sel, { attr: { fill: k.C.neutro } }, { attr: { fill: k.C.escolha }, duration: D.fast, ease: M.ease.standard, stagger: Math.min(0.12, 1 / n) }, t);
    const no = el("g", {}, k.p.svg), q = `${m} de ${n}`, y = b.y + b.h - f * 0.5, L = caber(`${q} ${o.legenda}`, f, b.w, 1, k.peca), tx = txt(no, b.x + b.w / 2, y, undefined, { f: L.f, a: "middle" }); el("tspan", { "font-weight": 700, fill: k.C.escolha }, tx, q); el("tspan", { fill: k.C.texto2 }, tx, ` ${o.legenda}`); return M.assentar(k.tl, no, t + 0.5);
  });
  Object.defineProperty(window, "InteiroBoneco", { value: Object.freeze({ boneco, pose, andar, balao }) });
})();
