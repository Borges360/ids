// INTEIRO Motion — divisão de tela. Peças sempre transparentes: ficam sobre a gravação.
(function () {
  "use strict";
  const M = window.InteiroMotion, P = window.InteiroPecas;
  const { el, txt, registrar, lista, largura, caber, bloco, erro } = P;
  const D = M.dur;
  registrar("tela-painel", (k, o) => {
    const { w, h, vertical: V } = k.p, q = { metade: 0.5, terco: 0.36, "dois-tercos": 0.667 }[o.parte], dir = o.lado === "direita";
    // No vertical o painel ocupa a faixa de baixo da área livre: dividir em colunas deixaria o texto ilegível.
    const L = V ? w : w * q, x = V ? 0 : dir ? w - L : 0, y = V ? h * (0.70 - Math.min(q, 0.45)) : 0, H = V ? h - y : h, a = k.p.area, tx = V ? a.x + 28 : x + 72, tw = V ? a.w - 28 : L - 72 - (dir ? w * 0.05 : 60), g = el("g", {}, k.p.svg);
    el("rect", { x, y, width: L, height: H, fill: k.C.fundo }, g); k.tl.fromTo(g, V ? { y: H } : { x: dir ? L : -L }, { x: 0, y: 0, duration: D.deliberate, ease: M.ease.emphasis }, k.at);
    const seam = el("rect", V ? { x: 0, y, width: w, height: 2, fill: k.C.escolha } : { x: dir ? x : x + L - 2, y: 0, width: 2, height: h, fill: k.C.escolha }, k.p.svg); M.costurar(k.tl, seam, k.at + 0.5, { axis: V ? "inline" : "block" });
    const m = caber(o.titulo, k.p.tipo.heading, tw, 3, k.peca), itens = o.itens ? lista(o.itens, { peca: k.peca, max: 4, letras: 48 }).map((s) => caber(s, k.p.tipo.body, tw - 40, 3, k.peca)) : [], alto = m.linhas.length * m.f * 1.25 + 40 + itens.reduce((s, i) => s + i.linhas.length * i.f * 1.25 + 34, 0), lim = V ? a.y + a.h - y - 40 : h * 0.86; if (alto > lim) throw erro(k.peca, "o conteúdo não cabe no painel. Corte itens ou aumente a parte.");
    let cy = V ? y + 40 : (h - alto) / 2, t = k.at + 0.6; M.assentar(k.tl, bloco(k.p.svg, tx, cy + m.f, m, { p: 600, v: "signal" }), t); cy += m.linhas.length * m.f * 1.25 + 40; t += 0.4;
    itens.forEach((i) => { const u = el("g", {}, k.p.svg); el("rect", { x: tx, y: cy + i.f * 0.6, width: 20, height: 4, rx: 2, fill: k.C.escolha }, u); bloco(u, tx + 40, cy + i.f, i, { cor: k.C.texto }); M.assentar(k.tl, u, t); t += Number(o.ritmo) || 0.8; cy += i.linhas.length * i.f * 1.25 + 34; });
    return t;
  });
  registrar("tela-moldura", (k, o) => {
    const { w, h } = k.p, a = k.p.area, L = (w * Number(o.largura)) / 100, circ = o.forma === "circulo", H = circ ? L : (L * 9) / 16, [vert, lado] = o.canto.split("-"), f = 28, ln = o.nome ? largura(o.nome, f) + 48 : 0; if (ln > L && !circ) throw erro(k.peca, "o nome é mais largo que a moldura. Encurte ou aumente a largura.");
    const x = lado === "direita" ? a.x + a.w - L : a.x, y = vert === "baixo" ? a.y + a.h - H - (o.nome ? 30 : 0) : a.y, C = { fill: "none", stroke: k.C.escolha, "stroke-width": 4, pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1 };
    const m = circ ? el("circle", { cx: x + L / 2, cy: y + L / 2, r: L / 2, ...C }, k.p.svg) : el("rect", { x, y, width: L, height: H, rx: 12, ...C }, k.p.svg); P.desenhar(k.tl, m, k.at + 0.1, D.slow);
    if (o.nome) { const g = el("g", {}, k.p.svg), nx = x + (L - ln) / 2; el("rect", { x: nx, y: y + H - 26, width: ln, height: 52, rx: 26, fill: k.C.painel, stroke: k.C.escolha, "stroke-width": 2 }, g); txt(g, nx + ln / 2, y + H + 10, o.nome, { f, a: "middle", p: 600 }); M.assentar(k.tl, g, k.at + 0.9); }
    return k.at + 1.4;
  });
})();
