// INTEIRO Motion — conteúdo: lista, código, terminal, tabela e conversa. Texto entra por linha inteira, nunca letra a letra.
(function () {
  "use strict";
  const M = window.InteiroMotion, P = window.InteiroPecas;
  const { el, txt, traco, desenhar, aparecer, registrar, lista, largura, quebrar, caber, bloco, erro, cabecalho } = P;
  const D = M.dur, linhasDe = (s) => String(s).replace(/\\n/g, "\n").split("\n");

  registrar("conteudo-lista", (k, o) => {
    const b = cabecalho(k, o), s = lista(o.itens, { peca: k.peca, max: 6, letras: 60 }), n = s.length, col = 96, f = Math.min(...s.map((x) => caber(x, k.p.tipo.heading, b.w - col, 2, k.peca).f)), ms = s.map((x) => quebrar(x, f, b.w - col)), total = ms.reduce((a, l) => a + l.length * f * 1.25, 0), vao = Math.min(56, (b.h - total) / Math.max(1, n));
    if (vao < 14) throw erro(k.peca, "a lista não cabe na altura. Use menos itens ou frases menores.");
    let y = b.y + Math.max(0, (b.h - total - vao * (n - 1)) / 3) + f, t = b.fim, ant = null;
    ms.forEach((l, i) => {
      const g = el("g", {}, k.p.svg), dentro = el("g", {}, g);
      if (o.marca === "feito") { const c = traco(dentro, `M${b.x + 6} ${y - f * 0.3} l${f * 0.24} ${f * 0.24} l${f * 0.46} ${-f * 0.52}`, { cor: k.C.ok, l: 6 }); desenhar(k.tl, c, t + 0.2, 0.3); }
      else if (o.marca === "ponto") el("rect", { x: b.x, y: y - f * 0.38, width: 36, height: 5, rx: 2, fill: k.C.escolha }, dentro);
      else txt(dentro, b.x, y, String(i + 1).padStart(2, "0"), { f: f * 0.8, v: "machine", cor: k.C.escolha });
      bloco(dentro, b.x + col, y, { f, linhas: l }, { p: 500 });
      M.assentar(k.tl, g, t);
      if (ant) k.tl.fromTo(ant, { opacity: 1 }, { opacity: 0.55, duration: D.normal, ease: M.ease.standard }, t);
      ant = dentro; y += l.length * f * 1.25 + vao; t += Math.max(0.2, Number(o.ritmo) || 0.9);
    });
    // No fim todos voltam à mesma leitura.
    k.tl.to(k.p.svg.querySelectorAll("g > g"), { opacity: 1, duration: D.normal, ease: M.ease.standard }, t);
    return t + D.normal;
  });

  // Janela comum de código e terminal.
  function janela(k, b, nome, linhas, max, colunas) {
    if (k.p.vertical) max = 3; if (linhas.length > max) throw erro(k.peca, `${linhas.length} linhas; o limite${k.p.vertical ? " no vertical" : ""} é ${max}. Divida em duas cenas.`);
    const maior = Math.max(1, ...linhas.map((l) => l.length)); if (maior > colunas) throw erro(k.peca, `uma linha tem ${maior} letras; o limite neste formato é ${colunas}. Quebre a linha.`);
    const barra = 64, f = Math.max(k.p.tipo.floor, Math.min(k.p.vertical ? 60 : 44, Math.floor((b.w - 110) / (maior * 0.6)), Math.floor((b.h - barra - 60) / (linhas.length * 1.5)))), h = Math.min(b.h, barra + 64 + linhas.length * f * 1.5);
    if (maior * f * 0.6 > b.w - 100) throw erro(k.peca, `uma linha de ${maior} letras não cabe a ${f} px. Quebre a linha.`);
    if (barra + 40 + linhas.length * f * 1.5 > b.h) throw erro(k.peca, "o bloco não cabe na altura. Use menos linhas.");
    const y = b.y + Math.max(0, (b.h - h) / 2), g = el("g", {}, k.p.svg);
    P.placa(g, b.x, y, b.w, h, { cor: k.C.superficie }); el("rect", { x: b.x + 10, y: y + barra, width: b.w - 20, height: h - barra - 10, rx: 8, fill: k.C.fundo }, g);
    txt(g, b.x + 32, y + barra / 2 + 10, nome, { f: k.p.tipo.floor, v: "machine", p: 700, cor: P.sobre(k.C.superficie) });
    return { t: M.assentar(k.tl, g, b.fim - 0.1), f, x: b.x + 40, y: y + barra + 28 + f, passo: f * 1.5 };
  }
  const CHAVE = new Set("def return if elif else for while in not and or is None True False class import from as with lambda try except raise async await const let var function new export default true false null undefined typeof of switch case break continue public private protected static void int string bool echo fn use select SELECT FROM WHERE AND OR ORDER BY GROUP JOIN ON LIMIT INSERT UPDATE DELETE".split(" "));
  function pintar(no, linha, C) {
    const re = /(\/\/.*|#.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-zÀ-ÿ_$][\wÀ-ÿ$]*)|(\s+)|(.)/g; let m;
    while ((m = re.exec(linha))) { const cor = m[1] ? C.texto3 : m[2] ? C.ok : m[3] ? C.alerta : m[4] ? (CHAVE.has(m[4]) ? C.escolha : linha[re.lastIndex] === "(" ? C.info : C.texto) : C.texto2; el("tspan", { fill: cor }, no, m[0]); }
  }
  registrar("conteudo-codigo", (k, o) => {
    const b = cabecalho(k, o), ls = linhasDe(o.codigo), j = janela(k, b, o.arquivo, ls, 14, k.p.vertical ? 34 : 64);
    const foco = new Set(); String(o.foco || "").split(",").filter((s) => s.trim()).forEach((s) => { const m = s.trim().match(/^(\d+)(?:-(\d+))?$/); if (!m || Number(m[2] || m[1]) > ls.length || Number(m[1]) < 1) throw erro(k.peca, `foco "${s}" inválido. Use 2 ou 2-4, até a linha ${ls.length}.`); for (let i = +m[1]; i <= +(m[2] || m[1]); i++) foco.add(i); });
    let t = j.t; const nos = ls.map((l, i) => { const g = el("g", {}, k.p.svg), no = txt(g, j.x, j.y + i * j.passo, undefined, { f: j.f, v: "machine" }); pintar(no, l, k.C); t = aparecer(k.tl, g, j.t + i * 0.09, D.fast); return { g, no }; });
    if (foco.size) {
      const at = t + 0.5; nos.forEach((x, i) => { if (!foco.has(i + 1)) k.tl.fromTo(x.no, { opacity: 1 }, { opacity: 0.35, duration: D.normal, ease: M.ease.standard }, at); });
      [...foco].forEach((i) => M.costurar(k.tl, el("rect", { x: j.x - 22, y: j.y + (i - 1) * j.passo - j.f * 1.05, width: 4, height: j.passo, fill: k.C.escolha }, k.p.svg), at, { duration: D.normal })); t = at + D.normal;
    }
    return t;
  });
  registrar("conteudo-terminal", (k, o) => {
    const b = cabecalho(k, o), ls = linhasDe(o.linhas), j = janela(k, b, o.nome, ls, 12, k.p.vertical ? 34 : 64); let t = j.t;
    ls.forEach((l, i) => { const c = l[0], cor = c === "$" ? k.C.texto : c === "+" ? k.C.ok : c === "!" ? k.C.perigo : k.C.texto2, no = txt(k.p.svg, j.x, j.y + i * j.passo, undefined, { f: j.f, v: "machine", cor }); el("tspan", { fill: c === "$" ? k.C.escolha : cor }, no, c === "+" ? "✓" : c === "!" ? "✗" : c || ""); el("tspan", {}, no, l.slice(1)); aparecer(k.tl, no, t, D.fast); t += Number(o.ritmo) || 0.6; });
    return t;
  });

  registrar("conteudo-tabela", (k, o) => {
    const b = cabecalho(k, o), cols = lista(o.colunas, { peca: k.peca, nome: "colunas", min: 2, max: k.p.vertical ? 3 : 5 }), n = cols.length;
    const ls = lista(o.linhas, { peca: k.peca, nome: "linhas", max: 6 }).map((s) => { const c = s.split("/").map((x) => x.trim()); if (c.length !== n) throw erro(k.peca, `"${s}" tem ${c.length} células e a tabela tem ${n} colunas.`); return c; });
    const on = P.achar(ls.map((l) => l[0]), o.destaque, k.peca), pri = b.w * (n === 2 ? 0.55 : 0.36), cw = (b.w - pri) / (n - 1), x = (j) => (j ? b.x + pri + cw * j : b.x + 28), a = (j) => (j ? "end" : "start"), W = (j) => (j ? cw : pri) - 50, h = Math.min(116, b.h / (ls.length + 1)), fc = Math.min(...cols.map((s, j) => caber(s, k.p.tipo.caption, W(j), 1, k.peca).f)), f = Math.min(...ls.flatMap((l) => l.map((s, j) => caber(s, k.p.tipo.body, W(j), 1, k.peca).f)));
    const y0 = b.y + Math.max(0, (b.h - h * (ls.length + 1)) / 3); aparecer(k.tl, cols.map((s, j) => txt(k.p.svg, x(j) - (j ? 28 : 0), y0 + h * 0.6, s, { f: fc, a: a(j), cor: k.C.texto2 })), b.fim - 0.1); let t = b.fim;
    ls.forEach((l, i) => { const y = y0 + h * (i + 1), g = el("g", {}, k.p.svg); if (i === on) { el("rect", { x: b.x, y, width: b.w, height: h, rx: 8, fill: k.C.escolhaSutil }, g); el("rect", { x: b.x, y, width: 4, height: h, fill: k.C.escolha }, g); } el("line", { x1: b.x, x2: b.x + b.w, y1: y, y2: y, stroke: k.C.borda, "stroke-width": 2 }, g); l.forEach((s, j) => txt(g, x(j) - (j ? 28 : 0), y + h / 2 + f * 0.35, s, { f, a: a(j), v: j ? "machine" : "rational", p: i === on ? 700 : 500, cor: i === on || !j ? k.C.texto : k.C.texto2 })); M.assentar(k.tl, g, t); t += 0.25; });
    return t + 0.25;
  });

  registrar("conteudo-conversa", (k, o) => {
    const b = cabecalho(k, o), ls = linhasDe(o.falas).map((s) => s.trim()).filter(Boolean); if (!ls.length || ls.length > 5) throw erro(k.peca, `${ls.length} falas; use de 1 a 5.`);
    const f = k.p.vertical ? 42 : 46, max = b.w * (k.p.vertical ? 0.88 : 0.62), it = ls.map((s) => { const r = s[0] === ">", texto = r ? s.slice(1).trim() : s; if (texto.length > 110) throw erro(k.peca, `fala com ${texto.length} letras; o limite é 110.`); const q = quebrar(texto, f, max - 72); return { r, q, w: Math.max(...q.map((l) => largura(l, f))) + 72, h: q.length * f * 1.3 + 44 }; });
    const total = it.reduce((s, x) => s + x.h, 0) + 28 * (it.length - 1); if (total > b.h) throw erro(k.peca, "a conversa não cabe na altura. Use menos falas ou frases menores.");
    let y = b.y + (b.h - total) / 2, t = b.fim;
    it.forEach((x) => { const g = el("g", {}, k.p.svg), px = x.r ? b.x + b.w - x.w : b.x; const cor = x.r ? k.C.escolha : k.C.superficie; P.placa(g, px, y, x.w, x.h, { cor, r: 26 }); x.q.forEach((l, i) => txt(g, px + 36, y + 22 + f * (1 + i * 1.3), l, { f, p: 700, cor: P.sobre(cor), v: x.r ? "human" : "rational" })); M.assentar(k.tl, g, t, { distance: 24 }); y += x.h + 28; t += Number(o.ritmo) || 1.2; });
    return t;
  });
})();
