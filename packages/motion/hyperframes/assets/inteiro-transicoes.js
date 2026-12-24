// INTEIRO Motion — transições. Cobrem o quadro inteiro no meio da duração, que é onde fica o corte. Sempre da esquerda para a direita.
(function () {
  "use strict";
  const M = window.InteiroMotion, P = window.InteiroPecas;
  const { el, caixa, registrar, quadro, trecho, mistura } = P;
  const E = M.ease, painel = (k, s) => caixa({ position: "absolute", background: k.C.fundo, ...s }, k.p.no);
  // Meia transição para cobrir, uma folga coberta em volta do corte, meia para descobrir.
  const MEIO = 0.5, SAI = 0.7;

  registrar("transicao-iris", (k, o) => {
    const { w, h } = k.p, x = (o.x / 100) * w, y = (o.y / 100) * h, R = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([a, b]) => Math.hypot(a - x, b - y))) + 4, p = el("path", { fill: k.C.fundo, "fill-rule": "evenodd" }, k.p.svg), c = el("circle", { cx: x, cy: y, fill: "none", stroke: k.C.escolha, "stroke-width": 4 }, k.p.svg);
    quadro(k.tl, k.at, 1.2, (t) => { const r = t < 0.6 ? R * (1 - trecho(t, 0, MEIO, E.standard)) : R * trecho(t, SAI, MEIO, E.standard); p.setAttribute("d", r >= R ? "" : r < 1 ? `M0 0H${w}V${h}H0Z` : `M0 0H${w}V${h}H0Z M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`); c.setAttribute("r", r); c.setAttribute("opacity", r < 2 || r >= R ? 0 : 1); }); return k.at + 1.2;
  });
  registrar("transicao-persiana", (k, o) => {
    const n = Math.round(o.faixas), d = 0.32, s = (MEIO - d) / Math.max(1, n - 1); for (let i = 0; i < n; i++) { const f = painel(k, { top: "0", bottom: "0", left: `${(i * 100) / n}%`, width: `calc(${100 / n}% + 1px)` }); k.tl.fromTo(f, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: d, ease: E.standard }, k.at + i * s); k.tl.fromTo(f, { scaleX: 1, transformOrigin: "100% 50%" }, { scaleX: 0, duration: d, ease: E.standard, immediateRender: false }, k.at + SAI + i * s); } return k.at + 1.2;
  });
  registrar("transicao-mosaico", (k, o) => {
    const { w, h } = k.p, c = Math.round(k.p.vertical ? Math.max(4, o.colunas / 2) : o.colunas), l = Math.ceil(h / (w / c)), q = []; for (let i = 0; i < c * l; i++) { const x = i % c, y = Math.floor(i / c); q.push({ e: el("rect", { x: (x * w) / c - 0.5, y: (y * h) / l - 0.5, width: w / c + 1, height: h / l + 1, fill: k.C.fundo }, k.p.svg), a: ((x / Math.max(1, c - 1)) * 0.7 + P.acaso(i, 2) * 0.3) * 0.34, on: P.acaso(i, 8) > 0.93 }); }
    q.forEach((b) => { if (b.on) b.e.setAttribute("fill", k.C.escolhaSutil); }); quadro(k.tl, k.at, 1.2, (t) => q.forEach((b) => b.e.setAttribute("opacity", (t < 0.6 ? trecho(t, b.a, 0.16) : 1 - trecho(t, SAI + b.a, 0.16)).toFixed(3)))); return k.at + 1.2;
  });
  registrar("transicao-pilha", (k) => {
    [["elevado", 0, 0.16], ["escolhaSutil", 0.07, 0.08], ["fundo", 0.14, 0]].forEach(([c, a, s]) => { const f = painel(k, { inset: "0", background: k.C[c] }); k.tl.fromTo(f, { xPercent: -101 }, { xPercent: 0, duration: MEIO - 0.14, ease: E.standard }, k.at + a); k.tl.fromTo(f, { xPercent: 0 }, { xPercent: 101, duration: MEIO - 0.16, ease: E.standard, immediateRender: false }, k.at + SAI + 0.16 - s); }); return k.at + 1.2;
  });
  registrar("transicao-dobra", (k) => {
    const p = caixa({ position: "absolute", inset: "0", perspective: `${k.p.h * 1.6}px`, overflow: "hidden" }, k.p.no); [["0", "auto", "50% 0%", -96, "fundo"], ["auto", "0", "50% 100%", 96, "fundo"]].forEach(([t, b, o, g, c], i) => { const f = caixa({ position: "absolute", left: "-1px", right: "-1px", top: t, bottom: b, height: "calc(50% + 1px)", background: k.C[c], boxSizing: "border-box", borderBottom: i ? "0" : `2px solid ${k.C.escolha}` }, p); k.tl.fromTo(f, { rotationX: g, transformOrigin: o }, { rotationX: 0, transformOrigin: o, duration: MEIO, ease: E.standard }, k.at); k.tl.fromTo(f, { rotationX: 0, transformOrigin: o }, { rotationX: g, transformOrigin: o, duration: MEIO, ease: E.standard, immediateRender: false }, k.at + SAI); }); return k.at + 1.2;
  });
  registrar("transicao-varredura", (k) => {
    const { w } = k.p, b = w * 0.4, f = painel(k, { top: "0", bottom: "0", left: "0", width: `${w + 2 * b}px`, background: `linear-gradient(to right, transparent, ${k.C.fundo} ${b}px, ${k.C.fundo} ${w + b}px, transparent)` }); quadro(k.tl, k.at, 1.2, (t) => { const x = t < 0.6 ? mistura(-(w + 2 * b), -b, trecho(t, 0, MEIO, E.standard)) : mistura(-b, w, trecho(t, SAI, MEIO, E.standard)); f.style.transform = `translateX(${x.toFixed(1)}px)`; }); return k.at + 1.2;
  });
})();
