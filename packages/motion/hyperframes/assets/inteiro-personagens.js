// INTEIRO Motion — personagens. As pessoas são o elenco de objetos/elenco.js, da cintura para cima;
// corpo inteiro só na jornada. O robô é desenhado aqui, no mesmo quadro. Fala é legenda; balão é só pensamento.
(function () {
  "use strict";
  const M = window.InteiroMotion, P = window.InteiroPecas;
  const { el, txt, traco, desenhar, aparecer, registrar, lista, largura, quebrar, caber, erro, cabecalho, quadro, trecho, mistura, acaso, limitar } = P;
  const D = M.dur, sen = Math.sin;
  const n1 = (v) => v.toFixed(1);

  // Valores antigos das variáveis continuam valendo.
  const QUEM = { a: "lia", b: "cida", c: "bia", d: "davi" };
  const ROUPA = { violeta: "principal", menta: "apoio", azul: "azul", ambar: "destaque", neutro: "metal" };
  const HUMOR = { neutra: "neutro", feliz: "alegria", preocupada: "medo" };
  const GESTO = { parado: "repouso", falar: "mostrar" };
  const humor = (x) => HUMOR[x] || x || "neutro";
  function elenco(peca) {
    const E = window.InteiroElenco;
    if (!E) throw erro(peca, "carregue assets/objetos/paleta.js e assets/objetos/elenco.js antes de assets/inteiro-personagens.js.");
    return E;
  }

  /** Robô da cintura para cima, no quadro 600 × 760. Devolve o conteúdo SVG. */
  function robo(C, e) {
    const cor = C.escolha, k = e.k === undefined ? 1 : e.k, x = e.expressao, kg = e.kg === undefined ? 1 : e.kg, resp = sen((e.vida || 0) * 1.9) * 4, g = e.gesto || "repouso", lado = e.lado < 0 ? -1 : 1;
    const r = (a, b, w, h, rx, f, o = "") => `<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="${rx}" fill="${f}"${o}/>`, t = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const ALVO = { apontar: [566, 520], mostrar: [528, 590], recusar: [500, 540], pensar: [370, 500], acenar: [540, 440], comemorar: [520, 330], segurar: [430, 640], cobrir: [340, 380] }, ambos = g === "comemorar" || g === "recusar" || g === "cobrir";
    const braco = (l, ativo) => { const X = (v) => (l < 0 ? 600 - v : v), a = ativo && ALVO[g] ? ALVO[g] : null, m = a ? [mistura(500, a[0], kg), mistura(880, a[1], kg)] : [500, 880], d = `M${X(440)} ${590 + resp}L${X(a ? mistura(506, 526, kg) : 506)} ${a ? mistura(660, 690, kg) : 660}L${n1(X(m[0]))} ${n1(m[1])}`; return t(d, C.forte, 62) + t(d, C.neutro, 40) + `<circle cx="${n1(X(m[0]))}" cy="${n1(m[1])}" r="40" fill="${C.forte}"/>`; };
    const pisca = e.vida && (e.vida + 1.3) % 3 < 0.14, feliz = x === "orgulho" || x === "alegria" || x === "alivio", triste = x === "tristeza" || x === "medo" || x === "raiva", ry = pisca ? 4 : (x === "surpresa" ? 32 : feliz ? 12 : 25), fala = e.fala || 0;
    const boca = x === "surpresa" ? `<ellipse cx="300" cy="352" rx="18" ry="${n1(22 * k)}" fill="${cor}"/>` : fala > 0.05 ? r(266, 340, 68, n1(10 + fala * 34), 14, cor) : t(`M262 ${triste ? 362 : 346}Q300 ${triste ? 330 : feliz ? 384 : 362} 338 ${triste ? 362 : 346}`, cor, 12);
    return r(270, 440, 60, 110, 8, C.neutro) + r(150, 520 + resp, 300, 240 - resp, 60, C.elevado, ` stroke="${C.forte}" stroke-width="10"`) + `<circle cx="300" cy="${640 + resp}" r="34" fill="${cor}"/>`
      + `<g transform="translate(0 ${n1(resp * 0.5)}) rotate(${x === "duvida" ? -7 * k : 0} 300 450)">${t("M300 186V130", C.forte, 14)}<circle cx="300" cy="118" r="24" fill="${cor}"/>${r(140, 180, 320, 270, 70, C.forte)}${r(174, 214, 252, 202, 44, C.rebaixado)}${[244, 356].map((a) => `<ellipse cx="${a}" cy="288" rx="22" ry="${ry}" fill="${cor}"/>`).join("")}${boca}</g>`
      + braco(-lado, ambos) + braco(lado, true);
  }

  /** Uma figura (pessoa do elenco ou robô) num <svg> de x, y, largura w. `posar(estado)` redesenha o quadro. */
  function figura(k, pai, quem, x, y, w, o = {}) {
    const E = elenco(k.peca), id = QUEM[quem] || quem, h = (w * (o.inteiro ? 1500 : 760)) / 600;
    if (id !== "robo" && !E.pessoas[id]) throw erro(k.peca, `"${quem}" não existe. Opções: ${E.nomes.join(", ")}, robo.`);
    const no = el("svg", { x: n1(x), y: n1(y), width: n1(w), height: n1(h), viewBox: `0 0 600 ${o.inteiro ? 1500 : 760}`, overflow: "visible" }, pai), uid = `${pai.ownerSVGElement ? "f" : "s"}-${String(k.peca).replace(/\W/g, "")}-${id}-${Math.round(x)}-${Math.round(k.at * 100)}`;
    // Da cintura para baixo a figura se desfaz no cenário: corte reto flutuando parece recorte mal feito.
    const g = el("g", {}, no); if (!o.inteiro) { const d = el("defs", {}, no), G = el("linearGradient", { id: `${uid}-some`, gradientUnits: "userSpaceOnUse", x1: 0, y1: 610, x2: 0, y2: 765 }, d); el("stop", { offset: 0, "stop-color": k.C.claro }, G); el("stop", { offset: 1, "stop-color": k.C.claro, "stop-opacity": 0 }, G); el("rect", { x: -300, y: -300, width: 1200, height: 1300, fill: `url(#${uid}-some)` }, el("mask", { id: `${uid}-cintura`, maskUnits: "userSpaceOnUse", x: -300, y: -300, width: 1200, height: 1300 }, d)); g.setAttribute("mask", `url(#${uid}-cintura)`); }
    return { no, w, h, posar(e) { g.innerHTML = id === "robo" ? robo(k.C, e) : E.desenhar(o.tracos ? `${id}; ${o.tracos}` : id, { id: uid, roupa: ROUPA[o.cor], traje: o.traje, ...(o.outro ? { outro: o.outro, costura: o.costura || "escolha", solta: o.costura === "perigo" ? 0.6 : 0 } : {}), corpo: o.inteiro ? "inteiro" : "meio", ...e }); } };
  }

  /** Estado de uma ação no instante t: sai do neutro e do repouso e chega à expressão e ao gesto. */
  function pose(acao, t, expr, v) {
    const g = GESTO[acao] || acao || "repouso", e = { vida: t + 0.01, antes: "neutro", expressao: humor(expr), k: trecho(t, 0.4, 0.5), gestoAntes: "repouso", gesto: g, kg: trecho(t, 0.6, 0.55), lado: v, olhar: [0, 0] };
    if (acao === "apontar" || acao === "mostrar") e.olhar = [v * e.kg, 0];
    if (acao === "pensar") e.olhar = [v * 0.6 * e.kg, -0.9 * e.kg];
    if (acao === "comemorar") e.expressao = "alegria";
    if (acao === "segurar") e.olhar = [v * 0.5 * e.kg, 0.5 * e.kg];
    if (acao === "falar") e.fala = boca(t, 9) * e.kg;
    return e;
  }
  const boca = (t, s) => { const i = Math.floor(t * 7); return mistura(acaso(i, s), acaso(i + 1, s), t * 7 - i) * 0.9; };
  function chao(k, x0, x1, y, at) { desenhar(k.tl, traco(k.p.svg, `M${x0} ${y} H${x1}`, { cor: k.C.borda, l: 3 }), at, D.deliberate); }

  /** Fala como legenda grande: centrada em cx, com a base em `base`. Desce do tamanho de título ao de rótulo até caber em 3 linhas. */
  function legenda(k, texto, cx, base, w) {
    const N = k.p.tipo.niveis; let f = N.titulo.min, ls;
    for (;; f -= 4) { ls = quebrar(texto, f, w * 0.88); if (f <= N.rotulo.min || (ls.length <= 3 && ls.every((l) => largura(l, f) <= w * 0.88))) break; }
    const g = el("g", {}, k.p.svg); ls.forEach((l, i) => { const t = txt(g, cx, base - (ls.length - 1 - i) * f * 1.08, l, { f, p: 900, a: "middle" }); t.setAttribute("stroke", k.C.fundo); t.setAttribute("stroke-width", n1(f * 0.2)); t.setAttribute("stroke-linejoin", "round"); t.setAttribute("paint-order", "stroke"); });
    return { g, f, h: ls.length * f * 1.08 };
  }

  /** Balão de pensamento, com uma figura dentro. */
  function pensamento(k, qual, x, y, r) {
    const C = k.C, g = el("g", {}, k.p.svg), s = el("g", { transform: `translate(${n1(x)} ${n1(y)}) scale(${n1(r / 100)})` }, g), c = { fill: "none", stroke: C.escolha, "stroke-width": 13, "stroke-linecap": "round", "stroke-linejoin": "round" };
    [[-108, 118, 13], [-82, 90, 20]].forEach(([cx, cy, rr]) => el("circle", { cx, cy, r: rr, fill: C.texto }, s)); [[-52, 8, 60], [4, -36, 70], [58, 2, 60], [12, 36, 64], [-26, 24, 60]].forEach(([cx, cy, rr]) => el("circle", { cx, cy, r: rr, fill: C.texto }, s));
    const d = { duvida: "M-30 -30Q-26 -62 4 -62Q36 -60 34 -32Q32 -14 12 -4Q2 4 2 18M2 50v2", ideia: "M-18 24Q-18 8 -30 -4Q-46 -26 -32 -46Q-20 -66 2 -66Q24 -66 36 -46Q50 -26 34 -4Q22 8 22 24ZM-14 42h32M-8 58h20", alerta: "M2 -64L62 44H-58ZM2 -24v30M2 26v2", coracao: "M2 46Q-62 4 -50 -32Q-40 -58 -16 -50Q-4 -46 2 -32Q8 -46 20 -50Q44 -58 54 -32Q66 4 2 46Z" }[qual];
    if (!d) throw erro(k.peca, `pensamento "${qual}" não existe. Opções: duvida, ideia, alerta, coracao.`);
    el("path", { d, ...c }, s); return g;
  }

  registrar("personagem", (k, o) => {
    const a = k.p.area, V = k.p.vertical, lat = !V && o.lado !== "centro" && !!o.fala, v = o.lado === "direita" ? -1 : 1;
    const y1 = a.y + a.h - 10, cabe = o.fala && !lat ? a.h * (V ? 0.74 : 0.72) : a.h * (V ? 0.76 : 0.94), w = Math.min((cabe * 600) / 760, a.w), H = (w * 760) / 600;
    const leg = o.fala && !lat ? legenda(k, o.fala, a.x + a.w / 2, y1 - 12, a.w) : null, base = leg ? y1 - leg.h - 40 : y1;
    const x = V || o.lado === "centro" ? a.x + (a.w - w) / 2 : o.lado === "direita" ? a.x + a.w - w : a.x;
    chao(k, x, x + w, base, k.at); const fora = el("g", {}, k.p.svg), fig = figura(k, fora, o.variante, x, base - H, w, { cor: o.cor, traje: o.traje, tracos: o.tracos, outro: o.outro, costura: o.costura }); M.assentar(k.tl, fora, k.at + 0.1, { distance: 24 }); quadro(k.tl, k.at, k.dur, (t) => fig.posar({ ...pose(o.acao, t, o.expressao, v), segura: o.objeto }));
    if (o.acao === "pensar") { const r = w * 0.17; M.assentar(k.tl, pensamento(k, o.pensamento || "duvida", limitar(x + w / 2 + v * w * 0.4, a.x + r * 1.3, a.x + a.w - r * 1.3), base - H + r * 0.6, r), k.at + 0.9); }
    if (!o.fala) return k.at + 1.2;
    if (leg) { k.p.svg.appendChild(leg.g); return M.assentar(k.tl, leg.g, k.at + 1); }
    const W = a.w - w - 24, L = legenda(k, o.fala, v > 0 ? x + w + 24 + W / 2 : a.x + W / 2, 0, W); L.g.setAttribute("transform", `translate(0 ${n1(a.y + (a.h + L.h) / 2)})`); const g = el("g", {}, k.p.svg); g.appendChild(L.g); return M.assentar(k.tl, g, k.at + 1);
  });

  registrar("personagem-dialogo", (k, o) => {
    const a = k.p.area, V = k.p.vertical, fs = String(o.falas).replace(/\\n/g, "\n").split("\n").map((s) => s.trim()).filter(Boolean).map((s) => ({ d: s[0] === ">", s: s[0] === ">" ? s.slice(1).trim() : s })); if (!fs.length || fs.length > 4 || fs.some((f) => f.s.length > 80)) throw erro(k.peca, "use de 1 a 4 falas com até 80 letras cada.");
    const y1 = a.y + a.h - 10, base = y1 - a.h * (V ? 0.24 : 0.28), w = Math.min(a.w * (V ? 0.58 : 0.44), ((base - a.y) * 600) / 760), H = (w * 760) / 600, xs = [a.x, a.x + a.w - w], r = Number(o.ritmo) || 2.6, t0 = 1;
    // No vertical a dupla sobe para o meio do quadro, onde o olho está.
    const pe = V ? Math.min(base, a.y + (a.h * 0.86 + H) / 2) : base; chao(k, a.x, a.x + a.w, pe, k.at);
    const bs = [[o.quemA, o.corA], [o.quemB, o.corB]].map(([q, c], i) => { const f = el("g", {}, k.p.svg), b = figura(k, f, q, xs[i], pe - H, w, { cor: c }); M.assentar(k.tl, f, k.at + 0.1 + i * 0.15, { distance: 24 }); return b; });
    quadro(k.tl, k.at, k.dur, (t) => bs.forEach((b, i) => { const n = Math.floor((t - t0) / r), f = t >= t0 ? fs[n] : null, fala = f && f.d === (i === 1), u = t - t0 - n * r, v = i ? -1 : 1, q = fala ? trecho(u, 0, 0.35) * (1 - trecho(u, r - 0.6, 0.35)) : 0;
      b.posar({ vida: t + i * 1.4 + 0.01, antes: "neutro", expressao: fala ? "orgulho" : "neutro", k: fala ? q : 1, gestoAntes: "repouso", gesto: "mostrar", kg: q, lado: v, olhar: [v * 0.8, 0], fala: fala && u < r - 0.7 ? boca(u, i + 2) : 0 });
      b.no.setAttribute("opacity", n1(f && !fala ? 0.72 : 1)); }));
    let t = k.at + t0; fs.forEach((f, i) => { const L = legenda(k, f.s, a.x + a.w / 2, 0, a.w), g = el("g", {}, k.p.svg); L.g.setAttribute("transform", `translate(0 ${n1(Math.min(y1 - 12, pe + 36 + L.h))})`); g.appendChild(L.g); M.assentar(k.tl, g, t); if (i < fs.length - 1) M.sair(k.tl, g, t + r - 0.25); t += r; }); return t;
  });

  registrar("personagem-mesa", (k, o) => {
    const a = k.p.area, V = k.p.vertical, C = k.C, avisos = o.avisos ? lista(o.avisos, { peca: k.peca, nome: "avisos", max: 4, letras: 30 }) : [];
    const y1 = a.y + a.h - 10, w = Math.min(V ? a.w * 0.92 : a.w * 0.52, (a.h * (V ? 0.62 : 0.94) * 600) / 760), H = (w * 760) / 600, x = V ? a.x + (a.w - w) / 2 : a.x, e = w / 600;
    const f = el("g", {}, k.p.svg), fig = figura(k, f, o.variante, x, y1 - H, w, { cor: o.cor, traje: o.traje });
    // A mesa corta a figura na cintura; o computador fica de costas para quem assiste.
    const pos = el("g", { transform: `translate(${n1(x + w / 2)} ${n1(y1)}) scale(${e.toFixed(3)})` }, f);
    el("rect", { x: -340, y: -64, width: 680, height: 30, rx: 12, fill: C.forte }, pos); el("rect", { x: -310, y: -34, width: 620, height: 34, fill: C.painel }, pos);
    el("path", { d: "M-138 -182 q0 -18 18 -18 h240 q18 0 18 18 l10 118 h-296 Z", fill: C.elevado, stroke: C.forte, "stroke-width": 7 }, pos); const luz = el("circle", { cx: 0, cy: -132, r: 17, fill: C.escolha }, pos);
    M.assentar(k.tl, f, k.at + 0.1, { distance: 24 }); quadro(k.tl, k.at, k.dur, (t) => { fig.posar({ vida: t + 0.01, expressao: humor(o.expressao), olhar: [sen(t * 1.3) * 0.25, 0.9] }); luz.setAttribute("opacity", n1(0.65 + 0.35 * sen(t * 2))); });
    let t = k.at + 1; const F = k.p.tipo.body, h = F + 44, vao = 20, bx = V ? a.x : x + w + 24, topo = V ? Math.max(a.y, y1 - H - avisos.length * (h + vao)) : a.y + (a.h - avisos.length * (h + vao)) / 2;
    avisos.forEach((s, i) => { const m = caber(s, F, (V ? a.w : a.x + a.w - bx) - 90, 1, k.peca), u = i === avisos.length - 1, g = el("g", {}, k.p.svg), yy = topo + i * (h + vao), W = largura(s, m.f) + 90; el("rect", { x: bx, y: yy, width: W, height: h, rx: 12, fill: C.elevado, stroke: u ? C.escolha : C.borda, "stroke-width": 2 }, g); el("circle", { cx: bx + 34, cy: yy + h / 2, r: 8, fill: u ? C.escolha : C.forte }, g); txt(g, bx + 60, yy + h / 2 + m.f * 0.35, s, { f: m.f, cor: u ? C.texto : C.texto2 }); M.assentar(k.tl, g, t, { distance: 24 }); t += 1; }); return t;
  });

  registrar("personagem-jornada", (k, o) => {
    const b = cabecalho(k, o), s = lista(o.etapas, { peca: k.peca, nome: "etapas", min: 2, max: 4, letras: 20 }), n = s.length, V = k.p.vertical, f = Math.min(...s.map((x) => caber(x, k.p.tipo.body, b.w / n - 16, 1, k.peca).f)), y = b.y + b.h - f * 3, H = Math.min(b.h - f * 3.4, V ? 950 : 800), w = (H * 600) / 1500, xs = s.map((_, i) => b.x + (b.w * (i + 0.5)) / n);
    chao(k, b.x, b.x + b.w, y, k.at + 0.2); const g = el("g", {}, k.p.svg), pos = el("g", {}, g), fig = figura(k, pos, o.variante, -w / 2, -H * 0.985, w, { cor: o.cor, traje: o.traje, inteiro: true }), ini = Math.max(0.8, b.fim - k.at), passo = Math.max(1.1, (k.dur - ini - 0.9) / n), anda = Math.min(passo * 0.72, 1.6), x0 = b.x + w * 0.2;
    aparecer(k.tl, g, k.at + ini - 0.3, 0.3); const X = (t) => { const i = Math.floor(t / passo); if (t < 0) return x0; if (i >= n) return xs[n - 1]; return mistura(i ? xs[i - 1] : x0, xs[i], trecho(t - i * passo, 0, anda, (z) => z * z * (3 - 2 * z))); };
    quadro(k.tl, k.at, k.dur, (t) => { const u = t - ini, x = X(u), i = Math.floor(u / passo), l = u - i * passo, m = u >= 0 && i < n ? limitar(Math.min(l / 0.2, (anda - l) / 0.25), 0, 1) : 0, fimT = u - passo * (n - 1) - anda, sobe = m * Math.abs(sen(t * 9)) * H * 0.008; pos.setAttribute("transform", `translate(${n1(x)} ${n1(y - sobe)})`); fig.posar(fimT > 0 ? pose("comemorar", fimT + 0.5, "orgulho", 1) : { vida: t + 0.01, expressao: "orgulho", antes: "neutro", k: 0.6, anda: m > 0.05 ? t * 9 : undefined, olhar: [0.8 * m, 0] }); });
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
})();
