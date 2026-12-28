// INTEIRO Motion — texto em movimento. A frase inteira precisa de tempo parado: use InteiroMotion.segurar(texto).
(function () {
  "use strict";
  const M = window.InteiroMotion, P = window.InteiroPecas;
  const { el, txt, aparecer, registrar, lista, largura, quebrar, caber, erro } = P;
  const D = M.dur;
  let uid = 0;
  /** Recorte por linha: o texto sobe de trás de uma borda invisível. */
  function mascara(k, x, y, w, h) { const id = `in-mascara-${++uid}`, c = el("clipPath", { id }, el("defs", {}, k.p.svg)); el("rect", { x, y, width: w, height: h }, c); return el("g", { "clip-path": `url(#${id})` }, k.p.svg); }

  registrar("texto-linhas", (k, o) => {
    const a = k.p.area, m = caber(o.texto, k.p.tipo.display, a.w - 40, k.p.vertical ? 6 : 4, k.peca), lh = m.f * 1.18, y0 = a.y + (a.h - m.linhas.length * lh) / 2, c = o.alinhar === "centro"; let t = k.at + 0.1;
    m.linhas.forEach((l, i) => { const g = mascara(k, 0, y0 + i * lh - m.f * 0.08, k.p.w, lh + m.f * 0.1), n = txt(g, c ? a.x + a.w / 2 : a.x, y0 + i * lh + m.f * 0.92, l, { f: m.f, p: 700, v: "signal", a: c ? "middle" : "start" }); k.tl.fromTo(n, { y: lh * 1.1 }, { y: 0, duration: D.deliberate, ease: M.ease.emphasis }, t); t += M.tokens.stagger.line * 1.5; });
    return t + D.deliberate;
  });
  registrar("texto-destaque", (k, o) => {
    const i0 = o.texto.toLowerCase().indexOf(String(o.trecho).trim().toLowerCase()); if (!String(o.trecho).trim() || i0 < 0) throw erro(k.peca, `o trecho "${o.trecho}" não está na frase.`);
    const a = k.p.area, m = caber(o.texto, k.p.tipo.title + 8, a.w - 40, 5, k.peca), lh = m.f * 1.45, y0 = a.y + (a.h - m.linhas.length * lh) / 2, i1 = i0 + String(o.trecho).trim().length;
    // Cada palavra é um bloco HTML: a marca acompanha a largura real da letra, e não uma estimativa.
    const cx = P.caixa({ position: "absolute", left: `${a.x}px`, top: `${y0}px`, width: `${a.w}px`, fontFamily: "var(--in-font-family-sans)", fontSize: `${m.f}px`, lineHeight: 1.45, fontWeight: 600, color: k.C.texto, fontVariationSettings: "var(--in-font-voice-signal)" }, k.p.no);
    let pos = 0, t = k.at + 0.1; const marcas = [], todas = [];
    m.linhas.forEach((l) => { const lin = P.caixa({ whiteSpace: "pre" }, cx); let grupo = null; l.split(" ").forEach((w, j, arr) => { const p0 = o.texto.indexOf(w, pos); pos = p0 + w.length; const on = p0 < i1 && pos > i0; const s = document.createElement("span"); s.style.cssText = "display:inline-block;position:relative;white-space:pre"; s.textContent = w; if (on) { if (!grupo) { grupo = document.createElement("span"); grupo.style.cssText = "display:inline-block;position:relative;white-space:pre"; const f = document.createElement("span"); f.style.cssText = `position:absolute;left:-0.12em;right:-0.12em;top:0.14em;bottom:0.1em;border-radius:0.12em;background:${k.C.escolha};transform-origin:0 50%`; grupo.appendChild(f); marcas.push({ f, g: grupo }); lin.appendChild(grupo); } else grupo.appendChild(document.createTextNode(" ")); grupo.appendChild(s); } else { grupo = null; lin.appendChild(s); } if (j < arr.length - 1 && !on) lin.appendChild(document.createTextNode(" ")); else if (on && j < arr.length - 1) { const px = o.texto.indexOf(arr[j + 1], pos); if (px >= i1) lin.appendChild(document.createTextNode(" ")); } todas.push(s); }); });
    t = M.assentar(k.tl, todas, t) + 0.3;
    marcas.forEach(({ f, g }) => { k.tl.fromTo(f, { scaleX: 0 }, { scaleX: 1, duration: D.normal, ease: M.ease.emphasis }, t); k.tl.fromTo(g, { color: k.C.texto }, { color: k.C.inverso, duration: D.fast, ease: "none" }, t + 0.12); t += 0.3; });
    return t + 0.2;
  });
  registrar("texto-contorno", (k, o) => {
    const a = k.p.area, f = Math.min(380, a.w / (largura(o.texto, 1) * 1.02)), x = a.x + a.w / 2, y = a.y + a.h / 2 + f * 0.3, at = { f, a: "middle", p: 800 };
    if (f < k.p.tipo.display * 0.6) throw erro(k.peca, "palavra longa demais para o quadro.");
    // Um texto só: o contorno é o traço e o preenchimento avança num degradê de corte seco. Dois textos sobrepostos reprovam na conferência do vídeo.
    const id = `in-preenche-${++uid}`, g = el("linearGradient", { id }, el("defs", {}, k.p.svg)), corte = [1, 0].map((op) => el("stop", { offset: 0, "stop-color": k.C.texto, "stop-opacity": op }, g));
    const n = txt(k.p.svg, x, y, o.texto, { ...at, cor: `url(#${id})` }); for (const [c, v] of [["stroke", k.C.escolha], ["stroke-width", 3], ["paint-order", "stroke"]]) n.setAttribute(c, v);
    aparecer(k.tl, n, k.at + 0.1, D.normal); k.tl.fromTo(corte, { attr: { offset: 0 } }, { attr: { offset: 1 }, duration: D.slow, ease: M.ease.standard }, k.at + 0.7); k.tl.fromTo(n, { attr: { "stroke-opacity": 1 } }, { attr: { "stroke-opacity": 0 }, duration: D.fast, ease: "none" }, k.at + 0.7 + D.slow);
    if (o.apoio) { const m = caber(o.apoio, k.p.tipo.body, a.w, 2, k.peca); return M.assentar(k.tl, P.bloco(k.p.svg, x, y + f * 0.22 + m.f * 1.5, m, { a: "middle", cor: k.C.texto2, v: "human" }), k.at + 1.5); }
    return k.at + 0.7 + D.slow;
  });
  registrar("texto-troca", (k, o) => {
    const a = k.p.area, s = lista(o.palavras, { peca: k.peca, nome: "palavras", min: 2, max: 6, letras: 18 }), r = Number(o.ritmo) || 1.2, f = Math.min(k.p.tipo.display, ...s.map((w) => a.w / largura(w, 1)), caber(o.inicio, k.p.tipo.display, a.w, 2, k.peca).f), q = quebrar(o.inicio, f, a.w), lh = f * 1.2, y0 = a.y + (a.h - (q.length + 1) * lh) / 2 + f * 0.92;
    q.forEach((l, i) => M.assentar(k.tl, txt(k.p.svg, a.x, y0 + i * lh, l, { f, p: 600, cor: k.C.texto2 }), k.at + 0.1 + i * 0.1));
    const y = y0 + q.length * lh, g = mascara(k, 0, y - f * 1.02, k.p.w, lh * 1.12); let t = k.at + 0.4;
    s.forEach((w, i) => { const n = txt(g, a.x, y, w, { f, p: 700, cor: k.C.escolha }); k.tl.fromTo(n, { y: lh * 1.15 }, { y: 0, duration: D.normal, ease: M.ease.emphasis }, t); if (i < s.length - 1) { k.tl.to(n, { y: -lh * 1.2, duration: D.normal * M.tokens.exitRatio, ease: M.ease.exit }, t + r - 0.12); t += r; } });
    return t + D.normal;
  });
})();
