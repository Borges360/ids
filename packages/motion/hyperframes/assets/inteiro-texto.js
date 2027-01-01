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
    m.linhas.forEach((l, i) => { const g = mascara(k, 0, y0 + i * lh - m.f * 0.08, k.p.w, lh + m.f * 0.1), n = txt(g, c ? a.x + a.w / 2 : a.x, y0 + i * lh + m.f * 0.92, l, { f: m.f, p: 900, v: "signal", a: c ? "middle" : "start" }); k.tl.fromTo(n, { y: lh * 1.1 }, { y: 0, duration: D.deliberate, ease: M.ease.emphasis }, t); t += M.tokens.stagger.line * 1.5; });
    return t + D.deliberate;
  });
  registrar("texto-destaque", (k, o) => {
    const i0 = o.texto.toLowerCase().indexOf(String(o.trecho).trim().toLowerCase()); if (!String(o.trecho).trim() || i0 < 0) throw erro(k.peca, `o trecho "${o.trecho}" não está na frase.`);
    const a = k.p.area, m = caber(o.texto, k.p.tipo.title + 8, a.w - 40, 5, k.peca), lh = m.f * 1.45, y0 = a.y + (a.h - m.linhas.length * lh) / 2, i1 = i0 + String(o.trecho).trim().length;
    // Cada palavra é um bloco HTML: a marca acompanha a largura real da letra, e não uma estimativa.
    const cx = P.caixa({ position: "absolute", left: `${a.x}px`, top: `${y0}px`, width: `${a.w}px`, fontFamily: "var(--in-font-family-sans)", fontSize: `${m.f}px`, lineHeight: 1.45, fontWeight: 800, color: k.C.texto, fontVariationSettings: "var(--in-font-voice-signal)" }, k.p.no);
    let pos = 0, t = k.at + 0.1; const marcas = [], todas = [];
    m.linhas.forEach((l) => { const lin = P.caixa({ whiteSpace: "pre" }, cx); let grupo = null; l.split(" ").forEach((w, j, arr) => { const p0 = o.texto.indexOf(w, pos); pos = p0 + w.length; const on = p0 < i1 && pos > i0; const s = document.createElement("span"); s.style.cssText = "display:inline-block;position:relative;white-space:pre"; s.textContent = w; if (on) { if (!grupo) { grupo = document.createElement("span"); grupo.style.cssText = "display:inline-block;position:relative;white-space:pre"; const f = document.createElement("span"); f.style.cssText = `position:absolute;left:-0.12em;right:-0.12em;top:0.14em;bottom:0.1em;border-radius:0.12em;background:${k.C.escolha};transform-origin:0 50%`; grupo.appendChild(f); marcas.push({ f, g: grupo }); lin.appendChild(grupo); } else grupo.appendChild(document.createTextNode(" ")); grupo.appendChild(s); } else { grupo = null; lin.appendChild(s); } if (j < arr.length - 1 && !on) lin.appendChild(document.createTextNode(" ")); else if (on && j < arr.length - 1) { const px = o.texto.indexOf(arr[j + 1], pos); if (px >= i1) lin.appendChild(document.createTextNode(" ")); } todas.push(s); }); });
    t = M.assentar(k.tl, todas, t) + 0.3;
    marcas.forEach(({ f, g }) => { k.tl.fromTo(f, { scaleX: 0 }, { scaleX: 1, duration: D.normal, ease: M.ease.emphasis }, t); k.tl.fromTo(g, { color: k.C.texto }, { color: k.C.inverso, duration: D.fast, ease: "none" }, t + 0.12); t += 0.3; });
    return t + 0.2;
  });
  registrar("texto-contorno", (k, o) => {
    const a = k.p.area, f = Math.min(380, a.w / (largura(o.texto, 1) * 1.02)), x = a.x + a.w / 2, y = a.y + a.h / 2 + f * 0.3, at = { f, a: "middle", p: 1000 };
    if (f < k.p.tipo.display * 0.6) throw erro(k.peca, "palavra longa demais para o quadro.");
    // Um texto só: o contorno é o traço e o preenchimento avança num degradê de corte seco. Dois textos sobrepostos reprovam na conferência do vídeo.
    const id = `in-preenche-${++uid}`, g = el("linearGradient", { id }, el("defs", {}, k.p.svg)), corte = [1, 0].map((op) => el("stop", { offset: 0, "stop-color": k.C.texto, "stop-opacity": op }, g));
    const n = txt(k.p.svg, x, y, o.texto, { ...at, cor: `url(#${id})` }); for (const [c, v] of [["stroke", k.C.escolha], ["stroke-width", 3], ["paint-order", "stroke"]]) n.setAttribute(c, v);
    aparecer(k.tl, n, k.at + 0.1, D.normal); k.tl.fromTo(corte, { attr: { offset: 0 } }, { attr: { offset: 1 }, duration: D.slow, ease: M.ease.standard }, k.at + 0.7); k.tl.fromTo(n, { attr: { "stroke-opacity": 1 } }, { attr: { "stroke-opacity": 0 }, duration: D.fast, ease: "none" }, k.at + 0.7 + D.slow);
    if (o.apoio) { const m = caber(o.apoio, k.p.tipo.body, a.w, 2, k.peca); return M.assentar(k.tl, P.bloco(k.p.svg, x, y + f * 0.22 + m.f * 1.5, m, { a: "middle", cor: k.C.texto2, v: "human" }), k.at + 1.5); }
    return k.at + 0.7 + D.slow;
  });
  /** Legenda de impacto: 2 a 4 palavras grandes, com contorno escuro e uma em cor. Com a transcrição, cada palavra aparece quando é dita. */
  registrar("legenda-impacto", (k, o) => {
    const { w, h, vertical } = k.p, cb = M.tokens.captionBox.portrait, n = vertical ? k.p.tipo.niveis.legenda : { ...k.p.tipo.niveis.titulo, min: 72 }, larg = vertical ? (cb.right - cb.left) * w : w * 0.8, cx = vertical ? ((cb.left + cb.right) / 2) * w : w / 2, topo = (vertical ? cb.top : 0.74) * h, alto = ((vertical ? cb.bottom : 0.9) - (vertical ? cb.top : 0.74)) * h, limpa = (s) => String(s).normalize("NFD").replace(/[^a-zA-Z0-9%$ ]/g, "").toLowerCase().trim(), chave = limpa(o.destaque);
    let ps; // [palavra, início, fim]
    if (String(o.palavras || "").trim()) { let j; try { j = JSON.parse(o.palavras); } catch { throw erro(k.peca, "palavras não é um JSON válido. Cole o conteúdo do .words.json."); } ps = (Array.isArray(j) ? j : j.words || j.palavras || []).map((p) => (Array.isArray(p) ? p : [p.word ?? p.palavra ?? p.text, p.start ?? p.inicio, p.end ?? p.fim])).map(([s, a, b]) => [String(s).trim(), Number(a) - (Number(o.desde) || 0), Number(b) - (Number(o.desde) || 0)]); if (!ps.length || ps.some(([s, a, b]) => !s || !Number.isFinite(a) || !Number.isFinite(b))) throw erro(k.peca, "cada palavra precisa de texto, começo e fim, como no .words.json."); }
    else { const s = String(o.texto).trim().split(/\s+/); if (s.length < 2 || s.length > 4) throw erro(k.peca, `"${o.texto}" tem ${s.length} palavra(s); a legenda de impacto tem de 2 a 4. Divida em duas legendas.`); ps = s.map((p) => [p, 0.05, k.dur]); if (chave && !s.some((p) => limpa(p) === chave)) throw erro(k.peca, `a palavra em cor "${o.destaque}" não está na legenda.`); }
    // Blocos de até 4 palavras: a pontuação e a pausa fecham um bloco, e nenhuma palavra fica sozinha se houver com quem ficar.
    const bs = []; ps.forEach((p, i) => { const u = bs[bs.length - 1], a = ps[i - 1]; if (!u || u.length >= 4 || (u.length >= 2 && (/[.,;:!?…]$/.test(a[0]) || p[1] - a[2] > 0.35)) || (u.length === 3 && ps.length - i === 2)) bs.push([p]); else u.push(p); }); if (bs.length > 1 && bs[bs.length - 1].length === 1 && bs[bs.length - 2].length > 2) bs[bs.length - 1].unshift(bs[bs.length - 2].pop());
    const cor = k.C[o.cor] || k.C.alerta, mede = (s, f) => largura(s, f) * 1.08, nos = bs.map((b, i) => {
      let f = n.max, ls; const arruma = () => { ls = [[]]; b.forEach((p) => { const u = ls[ls.length - 1], s = [...u, p].map((q) => q[0]).join(" "); if (u.length && mede(s, f) > larg) ls.push([p]); else u.push(p); }); return ls.length <= 2 && ls.every((l) => mede(l.map((q) => q[0]).join(" "), f) <= larg) && ls.length * f * n.entrelinha <= alto; }; while (!arruma() && f > k.p.tipo.niveis.rotulo.min) f -= 2; if (!arruma()) throw erro(k.peca, `"${b.map((p) => p[0]).join(" ")}" não cabe na faixa da legenda. Encurte.`);
      const no = P.caixa({ position: "absolute", left: `${cx - larg / 2}px`, top: `${topo}px`, width: `${larg}px`, height: `${alto}px`, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily: "var(--in-font-family-sans)", fontSize: `${f}px`, fontWeight: n.peso, lineHeight: n.entrelinha, letterSpacing: `${n.letra}em`, whiteSpace: "nowrap", color: k.C.texto, paintOrder: "stroke fill", webkitTextStroke: `${(f * 0.18).toFixed(1)}px ${k.C.fundo}`, textShadow: `0 ${(f * 0.06).toFixed(1)}px ${(f * 0.16).toFixed(1)}px ${k.C.fundo}`, visibility: "hidden" }, k.p.no); ["caption", "safe"].forEach((z) => no.setAttribute(`data-layout-allow-${z}-zone`, ""));
      const forte = b.findIndex((p) => limpa(p[0]) === chave && chave), maior = forte >= 0 ? forte : b.reduce((m, p, j) => (limpa(p[0]).length > limpa(b[m][0]).length ? j : m), 0), ss = []; ls.forEach((l) => { const lin = P.caixa({ whiteSpace: "pre" }, no); l.forEach((p, j) => { const s = document.createElement("span"); s.style.cssText = `display:inline-block;${b.indexOf(p) === maior ? `color:${cor}` : ""}`; s.textContent = p[0]; lin.appendChild(s); if (j < l.length - 1) lin.appendChild(document.createTextNode(" ")); ss.push([s, p[1]]); }); });
      const fim = bs[i + 1] ? Math.min(bs[i + 1][0][1], b[b.length - 1][2] + 0.5) : b[b.length - 1][2] + 0.4; return { no, ss, ini: b[0][1], fim };
    });
    // Tudo sai do instante: cada palavra dá um golpe curto quando é dita, e nenhuma some antes do bloco.
    P.quadro(k.tl, k.at, k.dur, (t) => nos.forEach((b) => { const on = t >= b.ini && t < b.fim; b.no.style.visibility = on ? "visible" : "hidden"; if (on) b.ss.forEach(([s, a]) => { const u = M.freada((t - a) / 0.18); s.style.opacity = t < a ? 0 : Math.min(1, u * 1.6).toFixed(3); s.style.transform = `scale(${(1 + 0.35 * (1 - u)).toFixed(4)})`; }); }));
    return k.at + Math.min(k.dur, nos[nos.length - 1].fim);
  });
  registrar("texto-troca", (k, o) => {
    const a = k.p.area, s = lista(o.palavras, { peca: k.peca, nome: "palavras", min: 2, max: 6, letras: 18 }), r = Number(o.ritmo) || 1.2, f = Math.min(k.p.tipo.display, ...s.map((w) => a.w / largura(w, 1)), caber(o.inicio, k.p.tipo.display, a.w, 2, k.peca).f), q = quebrar(o.inicio, f, a.w), lh = f * 1.2, y0 = a.y + (a.h - (q.length + 1) * lh) / 2 + f * 0.92;
    q.forEach((l, i) => M.assentar(k.tl, txt(k.p.svg, a.x, y0 + i * lh, l, { f, p: 600, cor: k.C.texto2 }), k.at + 0.1 + i * 0.1));
    const y = y0 + q.length * lh, g = mascara(k, 0, y - f * 1.02, k.p.w, lh * 1.12); let t = k.at + 0.4;
    s.forEach((w, i) => { const n = txt(g, a.x, y, w, { f, p: 1000, cor: k.C.escolha }); k.tl.fromTo(n, { y: lh * 1.15 }, { y: 0, duration: D.normal, ease: M.ease.emphasis }, t); if (i < s.length - 1) { k.tl.to(n, { y: -lh * 1.2, duration: D.normal * M.tokens.exitRatio, ease: M.ease.exit }, t + r - 0.12); t += r; } });
    return t + D.normal;
  });
})();
