// INTEIRO Motion — fundos e efeitos. Fundo fica abaixo do texto em contraste; efeito aponta para uma coisa só.
(function () {
  "use strict";
  const M = window.InteiroMotion, P = window.InteiroPecas;
  const { el, txt, traco, desenhar, aparecer, registrar, largura, caber, bloco, quadro, trecho, mistura, acaso, limitar } = P;
  const D = M.dur, sen = Math.sin;
  /** Canvas em 1× do quadro, atrás do SVG. */
  function tela(k) { const c = document.createElement("canvas"); c.width = k.p.w; c.height = k.p.h; c.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; k.p.no.insertBefore(c, k.p.svg); return c.getContext("2d"); }

  registrar("fundo-pontos", (k, o) => {
    const { w, h } = k.p, x = tela(k), i = o.intensidade / 100, g = 60; quadro(k.tl, k.at, k.dur, (t) => { x.clearRect(0, 0, w, h); x.fillStyle = k.C.escolha; const e = trecho(t, 0, 1); for (let a = g / 2; a < w; a += g) for (let b = g / 2; b < h; b += g) { const v = 0.5 + 0.5 * sen(a / 260 - t * 0.7 + sen(b / 210 + t * 0.35) * 1.4); x.globalAlpha = e * i * (0.08 + 0.42 * v * v); x.beginPath(); x.arc(a, b, 2 + 2 * v, 0, 7); x.fill(); } }); return k.at + 1;
  });
  registrar("fundo-ondas", (k, o) => {
    const { w, h } = k.p, x = tela(k), n = Math.round(o.linhas), i = o.intensidade / 100; quadro(k.tl, k.at, k.dur, (t) => { x.clearRect(0, 0, w, h); x.lineWidth = 2; const e = trecho(t, 0, 1.4); for (let l = 0; l < n; l++) { const q = l / (n - 1), y0 = h * (0.3 + 0.4 * q); x.strokeStyle = l === Math.floor(n / 2) ? k.C.escolha : k.C.neutro; x.globalAlpha = i * (l === Math.floor(n / 2) ? 1 : 0.25 + 0.45 * sen(q * Math.PI)); x.beginPath(); for (let a = 0; a <= w * e; a += 12) { const y = y0 + sen(a / (w * 0.16) - t * 0.9 + q * 2.6) * h * 0.07 * sen((a / w) * Math.PI) * (0.5 + q) + sen(a / (w * 0.07) - t * 1.3 + q * 5) * h * 0.012; if (a) x.lineTo(a, y); else x.moveTo(a, y); } x.stroke(); } }); return k.at + 1.4;
  });
  registrar("fundo-particulas", (k, o) => {
    const { w, h } = k.p, x = tela(k), n = Math.round(o.quantidade), i = o.intensidade / 100, R = Math.sqrt((w * h) / n) * 1.25; quadro(k.tl, k.at, k.dur, (t) => {
      x.clearRect(0, 0, w, h); const e = trecho(t, 0, 1.2), m = 60, ps = Array.from({ length: n }, (_, j) => { const vx = 8 + acaso(j, 3) * 18; return [((acaso(j, 1) * (w + 2 * m) + t * vx) % (w + 2 * m)) - m, acaso(j, 2) * h + sen(t * 0.4 + acaso(j, 4) * 6) * 22]; });
      x.lineWidth = 1.5; x.strokeStyle = k.C.forte; ps.forEach((a, j) => { for (let q = j + 1; q < n; q++) { const d = Math.hypot(a[0] - ps[q][0], a[1] - ps[q][1]); if (d < R) { x.globalAlpha = e * i * 0.5 * (1 - d / R); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(ps[q][0], ps[q][1]); x.stroke(); } } }); ps.forEach((a, j) => { x.fillStyle = j % 7 ? k.C.forte : k.C.escolha; x.globalAlpha = e * i; x.beginPath(); x.arc(a[0], a[1], j % 7 ? 3 : 5, 0, 7); x.fill(); });
    }); return k.at + 1.2;
  });

  registrar("efeito-holofote", (k, o) => {
    const { w, h } = k.p, cx = (o.x / 100) * w, cy = (o.y / 100) * h, L = (o.largura / 100) * w, H = (o.altura / 100) * h, r = o.forma === "circulo"; const forma = (a, b) => (r ? `M${cx - a / 2} ${cy} a${a / 2} ${b / 2} 0 1 0 ${a} 0 a${a / 2} ${b / 2} 0 1 0 ${-a} 0 Z` : `M${cx - a / 2 + 12} ${cy - b / 2} h${a - 24} q12 0 12 12 v${b - 24} q0 12 -12 12 h${24 - a} q-12 0 -12 -12 v${24 - b} q0 -12 12 -12 Z`);
    const veu = el("path", { fill: k.C.fundo, "fill-rule": "evenodd", "fill-opacity": 0 }, k.p.svg), borda = el("path", { fill: "none", stroke: k.C.escolha, "stroke-width": 3, opacity: 0 }, k.p.svg), sai = k.dur - 0.5;
    quadro(k.tl, k.at, k.dur, (t) => { const e = trecho(t, 0, 0.8), s = 1 - trecho(t, sai, 0.4, M.ease.exit), a = mistura(w * 1.6, L, e), b = mistura(h * 1.6, H, e), d = forma(a, b); veu.setAttribute("d", `M0 0 H${w} V${h} H0 Z ${d}`); veu.setAttribute("fill-opacity", (0.78 * e * s).toFixed(3)); borda.setAttribute("d", d); borda.setAttribute("opacity", (trecho(t, 0.5, 0.4) * s).toFixed(3)); });
    if (o.rotulo) { const f = k.p.tipo.body, m = largura(o.rotulo, f) / 2 + 30, acima = cy + H / 2 + f * 2.4 > h * 0.92, g = el("g", {}, k.p.svg), tx = limitar(cx, m + 40, w - m - 40), y = acima ? cy - H / 2 - 28 : cy + H / 2 + f * 1.6; txt(g, tx, y, o.rotulo, { f, a: "middle", p: 600 }); M.assentar(k.tl, g, k.at + 0.8); M.sair(k.tl, g, k.at + sai); }
    return k.at + 1.2;
  });
  registrar("efeito-marcacao", (k, o) => {
    const { w, h } = k.p, cx = (o.x / 100) * w, cy = (o.y / 100) * h, L = ((o.largura / 100) * w) / 2, H = ((o.altura / 100) * h) / 2, cor = o.tipo === "xis" ? k.C.perigo : k.C.escolha, l = 8; let ps;
    if (o.tipo === "circulo") { const pts = Array.from({ length: 41 }, (_, i) => { const a = -2.2 + (i / 40) * Math.PI * 2.1, q = 1 + 0.025 * sen(a * 2 + 1) + i * 0.0018; return `${(cx + Math.cos(a) * L * q).toFixed(1)} ${(cy + sen(a) * H * q).toFixed(1)}`; }); ps = [traco(k.p.svg, `M${pts.join(" L")}`, { cor, l })]; }
    else if (o.tipo === "sublinhado") ps = [traco(k.p.svg, `M${cx - L} ${cy + H} Q${cx} ${cy + H - 12} ${cx + L} ${cy + H - 4}`, { cor, l })];
    else if (o.tipo === "xis") ps = [traco(k.p.svg, `M${cx - L} ${cy - H} Q${cx + 8} ${cy - 6} ${cx + L} ${cy + H}`, { cor, l }), traco(k.p.svg, `M${cx + L} ${cy - H} Q${cx - 6} ${cy + 8} ${cx - L} ${cy + H}`, { cor, l })];
    else { const a = Math.atan2(H, L * 0.7), q = (r) => `${cx + L - 34 * Math.cos(a + r)} ${cy + H - 34 * sen(a + r)}`; ps = [traco(k.p.svg, `M${cx - L} ${cy - H} Q${cx + L * 0.3} ${cy - H} ${cx + L} ${cy + H}`, { cor, l }), traco(k.p.svg, `M${q(0.5)} L${cx + L} ${cy + H} L${q(-0.5)}`, { cor, l })]; }
    let t = k.at + 0.1; ps.forEach((p, i) => { t = desenhar(k.tl, p, t, i ? 0.25 : 0.6); }); if (o.rotulo) { const f = k.p.tipo.body, m = largura(o.rotulo, f) / 2 + 24, y = cy - H - 36 < f * 1.5 ? cy + H + f * 1.6 : cy - H - 36, x = o.tipo === "seta" ? cx - L : cx, g = el("g", {}, k.p.svg), tx = limitar(x, m + 30, w - m - 30); el("rect", { x: tx - m, y: y - f * 1.05, width: 2 * m, height: f * 1.5, rx: 10, fill: k.C.fundo, "fill-opacity": 0.85 }, g); txt(g, tx, y, o.rotulo, { f, a: "middle", p: 600 }); t = M.assentar(k.tl, g, t); } return t;
  });
  registrar("efeito-ordem", (k, o) => {
    const { w, h } = k.p, a = k.p.area, x = tela(k), c = k.p.vertical ? 12 : 24, l = k.p.vertical ? 9 : 8, g = Math.min(a.w / c, (a.h * 0.6) / l), x0 = a.x + (a.w - (c - 1) * g) / 2, y0 = a.y + 20, esc = Math.floor(l * 0.4) * c + Math.floor(c * 0.7);
    quadro(k.tl, k.at, k.dur, (t) => { x.clearRect(0, 0, w, h); for (let i = 0; i < c * l; i++) { const px = x0 + (i % c) * g, py = y0 + Math.floor(i / c) * g, s = 0.5 + acaso(i, 1) * 0.9, e = trecho(t, s, 1.4, M.ease.emphasis), sx = acaso(i, 2) * w + sen(t + i) * 14, sy = acaso(i, 3) * h + Math.cos(t * 0.8 + i) * 14, on = i === esc, f = trecho(t, 2.9, 0.4); x.globalAlpha = trecho(t, 0, 0.5) * (on ? 1 : mistura(0.5, 0.8, e)); x.fillStyle = on && f > 0 ? k.C.escolha : k.C.forte; x.beginPath(); x.arc(mistura(sx, px, e), mistura(sy, py, e), on ? 6 + 6 * f : 6, 0, 7); x.fill(); } });
    const m = caber(o.texto, k.p.tipo.title, a.w, 2, k.peca); return M.assentar(k.tl, bloco(k.p.svg, a.x + a.w / 2, y0 + l * g + (a.y + a.h - y0 - l * g) / 2 + m.f * 0.35 - (m.linhas.length - 1) * m.f * 0.6, m, { a: "middle", p: 600, v: "signal" }), k.at + 2.5);
  });
  registrar("efeito-onda-sonora", (k, o) => {
    const a = k.p.area, n = Math.round(o.barras), s = a.w / n, bw = Math.max(4, s * 0.5), H = Math.min(a.h * 0.5, 360), y = a.y + a.h / 2, bs = Array.from({ length: n }, (_, i) => el("rect", { x: a.x + i * s + (s - bw) / 2, width: bw, rx: bw / 2, fill: Math.abs(i - n / 2) < n * 0.18 ? k.C.escolha : k.C.neutro }, k.p.svg));
    quadro(k.tl, k.at, k.dur, (t) => bs.forEach((b, i) => { const q = Math.floor(t * 6), v = mistura(acaso(i + q * 97, 5), acaso(i + (q + 1) * 97, 5), M.ease.standard(t * 6 - q)), env = Math.pow(sen(((i + 0.5) / n) * Math.PI), 0.7), fala = 0.45 + 0.55 * Math.abs(sen(t * 1.7) * Math.cos(t * 0.63 + 0.4)), h = Math.max(bw, H * env * fala * (0.15 + 0.85 * v) * trecho(t, i * 0.008, 0.5)); b.setAttribute("y", (y - h / 2).toFixed(1)); b.setAttribute("height", h.toFixed(1)); }));
    if (o.rotulo) aparecer(k.tl, txt(k.p.svg, a.x + a.w / 2, y + H / 2 + k.p.tipo.body * 2, o.rotulo, { f: k.p.tipo.body, a: "middle", cor: k.C.texto2, v: "human" }), k.at + 0.4); return k.at + 0.9;
  });
  registrar("efeito-confirmacao", (k, o) => {
    const a = k.p.area, x = a.x + a.w / 2, R = 110, y = a.y + a.h / 2 - 70, c = traco(k.p.svg, `M${x} ${y - R} a${R} ${R} 0 1 1 -0.1 0`, { cor: k.C.real, l: 10 }), v = traco(k.p.svg, `M${x - 46} ${y + 4} l32 34 l62 -70`, { cor: k.C.real, l: 12 });
    desenhar(k.tl, c, k.at + 0.1, D.deliberate, M.ease.emphasis); const t = desenhar(k.tl, v, k.at + 0.7, D.normal, M.ease.emphasis), m = caber(o.texto, k.p.tipo.title, a.w, 2, k.peca); return M.assentar(k.tl, bloco(k.p.svg, x, y + R + 60 + m.f, m, { a: "middle", p: 600, v: "signal" }), t - 0.1);
  });
})();
