// INTEIRO Motion — diagramas. Cada parte entra na ordem em que se explica; um destaque por diagrama.
(function () {
  "use strict";
  const M = window.InteiroMotion, P = window.InteiroPecas;
  const { el, txt, traco, desenhar, aparecer, seta, registrar, pares, lista, formatador, achar, largura, quebrar, caber, bloco, erro, cabecalho, acaso, quadro } = P;
  const D = M.dur;

  /** Cartão com texto centrado. Todos os cartões de um diagrama usam o mesmo tamanho de letra. */
  function cartao(k, x, y, w, h, texto, f, on) {
    const g = el("g", {}, k.p.svg);
    const cor = on ? k.C.escolha : k.C.superficie; P.placa(g, x, y, w, h, { cor });
    const linhas = quebrar(texto, f, w - 20);
    bloco(g, x + w / 2, y + h / 2 + f * 0.35 - ((linhas.length - 1) * f * 1.25) / 2, { f, linhas }, { a: "middle", p: 700, cor: P.sobre(cor) });
    return g;
  }
  const tamanho = (k, textos, f, w, linhas, piso) => Math.min(...textos.map((s) => caber(s, f, w - 20, linhas, k.peca, piso).f));

  registrar("diagrama-fluxo", (k, o) => {
    const b = cabecalho(k, o), s = lista(o.passos, { peca: k.peca, nome: "passos", min: 2, max: 5, letras: 32 }), n = s.length, V = k.p.vertical, on = achar(s, o.destaque, k.peca), vao = V ? 78 : 90;
    const w = V ? b.w : (b.w - vao * (n - 1)) / n, h = V ? Math.min(150, (b.h - vao * (n - 1)) / n) : 220, f = tamanho(k, s, k.p.tipo.body, w, V ? 2 : 3), y0 = V ? b.y + (b.h - n * h - (n - 1) * vao) / 2 : b.y + (b.h - h) / 2;
    let t = b.fim;
    s.forEach((x, i) => {
      const cx = V ? b.x : b.x + i * (w + vao), cy = V ? y0 + i * (h + vao) : y0;
      if (i) { const r = V ? seta(k.p.svg, b.x + w / 2, cy - vao + 10, b.x + w / 2, cy - 14, { cor: k.C.forte, l: 15, t: 30 }) : seta(k.p.svg, cx - vao + 12, cy + h / 2, cx - 14, cy + h / 2, { cor: k.C.forte }); desenhar(k.tl, r[0], t, 0.25); t = desenhar(k.tl, r[1], t + 0.18, 0.15); }
      const g = cartao(k, cx, cy, w, h, x, f, i === on);
      if (!V) txt(g, cx, cy - 24, String(i + 1).padStart(2, "0"), { f: k.p.tipo.floor, p: 700, v: "machine", cor: i === on ? k.C.escolha : k.C.texto3 });
      t = M.assentar(k.tl, g, t, { distance: 16 });
    });
    return t;
  });

  registrar("diagrama-linha-do-tempo", (k, o) => {
    const b = cabecalho(k, o), ds = lista(o.marcos, { peca: k.peca, nome: "marcos", min: 2, max: 6 }).map((s) => { const i = s.indexOf(":"); if (i < 1) throw erro(k.peca, `"${s}" está sem data. Escreva data: texto.`); return { d: s.slice(0, i).trim(), t: s.slice(i + 1).trim() }; });
    ds.forEach((d) => { if (d.t.length > 40) throw erro(k.peca, `"${d.t}" passa de 40 letras.`); });
    const n = ds.length, V = k.p.vertical, on = achar(ds.map((d) => d.d), o.destaque, k.peca), f = k.p.tipo.caption, fd = k.p.tipo.body; let fim = b.fim; const total = 0.5 * n + 0.4;
    if (V) {
      const x = b.x + 14, passo = b.h / n;
      desenhar(k.tl, traco(k.p.svg, `M${x} ${b.y + 10} V${b.y + b.h - passo * 0.4}`, { cor: k.C.neutro, l: 9 }), b.fim, total);
      ds.forEach((d, i) => { const y = b.y + 24 + i * passo, g = el("g", {}, k.p.svg), m = caber(d.t, f, b.w - 70, 2, k.peca); el("circle", { cx: x, cy: y, r: i === on ? 14 : 11, fill: i === on ? k.C.escolha : k.C.forte, stroke: k.C.fundo, "stroke-width": 5 }, g); txt(g, x + 48, y + fd * 0.35, d.d, { f: fd, v: "machine", p: 700, cor: i === on ? k.C.escolha : k.C.texto }); bloco(g, x + 48, y + fd * 0.35 + m.f * 1.4, m, { cor: k.C.texto2 }); fim = M.assentar(k.tl, g, b.fim + 0.2 + i * 0.5); });
      return fim;
    }
    const slot = b.w / n, y = b.y + b.h * 0.42;
    desenhar(k.tl, traco(k.p.svg, `M${b.x} ${y} H${b.x + b.w}`, { cor: k.C.neutro, l: 9 }), b.fim, total);
    ds.forEach((d, i) => { const x = b.x + 14 + i * slot, g = el("g", {}, k.p.svg), m = caber(d.t, k.p.tipo.caption + 4, slot - 40, 3, k.peca); if (largura(d.d, fd, true) > slot - 20) throw erro(k.peca, `a data "${d.d}" não cabe. Encurte.`); el("circle", { cx: x, cy: y, r: i === on ? 15 : 11, fill: i === on ? k.C.escolha : k.C.forte, stroke: k.C.fundo, "stroke-width": 5 }, g); txt(g, x - 12, y - 44, d.d, { f: fd + 8, v: "machine", p: 700, cor: i === on ? k.C.escolha : k.C.texto }); bloco(g, x - 12, y + 74, m, { cor: i === on ? k.C.texto : k.C.texto2 }); fim = M.assentar(k.tl, g, b.fim + 0.2 + i * 0.5); });
    return fim;
  });

  registrar("diagrama-ciclo", (k, o) => {
    const b = cabecalho(k, o), s = lista(o.etapas, { peca: k.peca, nome: "etapas", min: 3, max: 6, letras: 22 }), n = s.length, on = achar(s, o.destaque, k.peca), V = k.p.vertical;
    const w = V ? 250 : 330, h = V ? 104 : 108, rx = Math.min((b.w - w) / 2, V ? 1e9 : 560), ry = (b.h - h) / 2 - 6, cx = b.x + b.w / 2, cy = b.y + b.h / 2, f = tamanho(k, s, k.p.tipo.caption + 4, w, 2), ang = (i) => -Math.PI / 2 + (i / n) * Math.PI * 2, pt = (a) => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    // O arco começa e termina fora dos cartões: procura na elipse o primeiro ponto livre.
    const dentro = (a, i) => { const [x, y] = pt(a), [px, py] = pt(ang(i)); return Math.abs(x - px) < w / 2 + 18 && Math.abs(y - py) < h / 2 + 18; };
    let t = b.fim;
    const cs = s.map((x, i) => { const [px, py] = pt(ang(i)); return cartao(k, px - w / 2, py - h / 2, w, h, x, f, i === on); });
    s.forEach((_, i) => {
      t = M.assentar(k.tl, cs[i], t, { duration: 0.35 });
      let a0 = ang(i), a1 = ang(i + 1); while (dentro(a0, i) && a0 < a1) a0 += 0.01; while (dentro(a1, (i + 1) % n) && a1 > a0) a1 -= 0.01;
      if (a1 - a0 < 0.06) return;
      const pts = Array.from({ length: 25 }, (_, j) => pt(a0 + ((a1 - a0) * j) / 24)), e = pts[24], p = pts[21], g = Math.atan2(e[1] - p[1], e[0] - p[0]), q = (r) => `${e[0] - 26 * Math.cos(g + r)} ${e[1] - 26 * Math.sin(g + r)}`;
      desenhar(k.tl, traco(k.p.svg, `M${pts.map((v) => v.join(" ")).join(" L")}`, { cor: k.C.forte, l: V ? 14 : 11 }), t, 0.35);
      t = desenhar(k.tl, traco(k.p.svg, `M${q(0.5)} L${e.join(" ")} L${q(-0.5)}`, { cor: k.C.forte, l: V ? 14 : 11 }), t + 0.25, 0.15);
    });
    if (o.centro) { const m = caber(o.centro, k.p.tipo.heading, Math.max(200, 2 * rx - w - 60), 2, k.peca); t = M.assentar(k.tl, bloco(k.p.svg, cx, cy + m.f * 0.35 - (m.linhas.length - 1) * m.f * 0.6, m, { a: "middle", v: "human", cor: k.C.texto }), t); }
    return t;
  });

  registrar("diagrama-arvore", (k, o) => {
    const V = k.p.vertical, b = cabecalho(k, o), rs = lista(o.ramos, { peca: k.peca, nome: "ramos", min: 2, max: V ? 3 : 4 }).map((s) => { const i = s.indexOf(":"); return i < 0 ? { n: s, f: [] } : { n: s.slice(0, i).trim(), f: s.slice(i + 1).split(",").map((x) => x.trim()).filter(Boolean) }; });
    rs.forEach((r) => { if (r.f.length > 3) throw erro(k.peca, `"${r.n}" tem ${r.f.length} folhas; o limite é 3.`); });
    const n = rs.length, slot = b.w / n, w = Math.min(slot - (V ? 10 : 24), 400), h = V ? 96 : 108, W = Math.min(b.w * 0.6, 420), f = tamanho(k, rs.map((r) => r.n), Math.min(k.p.tipo.caption + 4, V ? 36 : 99), w, 1, 34), folhas = rs.flatMap((r) => r.f), ff = folhas.length ? Math.min(...folhas.map((s) => caber(s, Math.min(f, k.p.tipo.caption), w - 30, 2, k.peca).f)) : k.p.tipo.floor;
    const cx = b.x + b.w / 2, y1 = b.y + 10, y2 = y1 + h + (V ? 110 : 120), y3 = y2 + h + 34;
    let t = M.assentar(k.tl, cartao(k, cx - W / 2, y1, W, h, o.raiz, caber(o.raiz, k.p.tipo.body, W - 40, 1, k.peca).f, true), b.fim), fim = t;
    const ym = (y1 + h + y2) / 2;
    rs.forEach((r, i) => {
      const x = b.x + slot * (i + 0.5), ti = t + i * 0.3;
      desenhar(k.tl, traco(k.p.svg, `M${cx} ${y1 + h} V${ym} H${x} V${y2}`, { cor: k.C.neutro, l: V ? 12 : 9 }), ti, D.normal);
      fim = M.assentar(k.tl, cartao(k, x - w / 2, y2, w, h, r.n, f, false), ti + 0.35);
      let y = y3 + ff;
      r.f.forEach((s, j) => { const g = el("g", {}, k.p.svg), ls = quebrar(s, ff, w - 60); el("rect", { x: x - w / 2 + 8, y: y - ff * 0.45, width: 14, height: 4, rx: 2, fill: k.C.forte }, g); bloco(g, x - w / 2 + 36, y, { f: ff, linhas: ls }, { cor: k.C.texto2 }); y += ls.length * ff * 1.25 + 16; fim = M.assentar(k.tl, g, ti + 0.6 + j * 0.15); });
      if (y - ff > b.y + b.h) throw erro(k.peca, "a árvore não cabe na altura. Use menos folhas.");
    });
    return fim;
  });

  registrar("diagrama-rede-neural", (k, o) => {
    const b = cabecalho(k, o), cs = String(o.camadas).split("/").map((v) => P.numero(v, k.peca)), n = cs.length;
    if (n < 2 || n > 6 || cs.some((c) => c < 1 || c > 8 || !Number.isInteger(c))) throw erro(k.peca, "use de 2 a 6 camadas com 1 a 8 neurônios, como 3/5/5/2.");
    const nomes = o.nomes ? lista(o.nomes, { peca: k.peca, nome: "nomes", min: n, max: n, letras: 16 }) : [], f = Math.max(k.p.tipo.floor, k.p.tipo.label), H = b.h - (nomes.length ? f * 2.4 : 0), passo = Math.min(H / Math.max(...cs), 130), r = passo * 0.3, m = Math.max(60, nomes.length ? Math.max(largura(nomes[0], f), largura(nomes[n - 1], f)) / 2 : 0), dx = (b.w - 2 * m) / (n - 1), pos = cs.map((c, i) => Array.from({ length: c }, (_, j) => [b.x + m + i * dx, b.y + H / 2 + (j - (c - 1) / 2) * passo]));
    if (nomes.length && Math.max(...nomes.map((s) => largura(s, f))) > dx - 8) throw erro(k.peca, "nomes das camadas não cabem lado a lado. Encurte ou deixe vazio.");
    const arestas = []; pos.slice(1).forEach((c, i) => pos[i].forEach((a, p) => c.forEach((z, q) => arestas.push({ i, l: el("line", { x1: a[0], y1: a[1], x2: z[0], y2: z[1], stroke: k.C.neutro, "stroke-width": 2, opacity: 0 }, k.p.svg), s: acaso(p * 11 + q, i) }))));
    const pulsos = arestas.filter((a) => a.s > 0.55).map((a) => ({ ...a, c: el("circle", { r: 6, fill: k.C.escolha, opacity: 0 }, k.p.svg) }));
    const bases = pos.map((c) => c.map(([x, y]) => el("circle", { cx: x, cy: y, r, fill: k.C.painel, opacity: 0 }, k.p.svg)));
    const nos = pos.map((c) => c.map(([x, y]) => el("circle", { cx: x, cy: y, r, fill: k.C.escolha, "fill-opacity": 0, stroke: k.C.forte, "stroke-width": 3, opacity: 0 }, k.p.svg)));
    nos.forEach((c, i) => { aparecer(k.tl, [...bases[i], ...c], b.fim + i * 0.2, D.fast); if (nomes[i]) aparecer(k.tl, txt(k.p.svg, pos[i][0][0], b.y + b.h - 6, nomes[i], { f, a: "middle", cor: k.C.texto2 }), b.fim + i * 0.2); });
    for (let i = 0; i < n - 1; i++) aparecer(k.tl, arestas.filter((a) => a.i === i).map((a) => a.l), b.fim + 0.2 + i * 0.2, D.fast, 0.45);
    const t0 = b.fim + 0.3 + n * 0.2, ciclo = 0.7 * (n - 1) + 0.5, resto = Math.max(ciclo, k.dur - t0);
    quadro(k.tl, t0, resto, (t) => {
      const u = t % ciclo;
      pulsos.forEach((p) => { const v = (u - p.i * 0.7 - p.s * 0.1) / 0.6, vis = v > 0 && v < 1, e = M.ease.standard(P.limitar(v, 0, 1)); p.c.setAttribute("opacity", vis ? 1 : 0); if (vis) { p.c.setAttribute("cx", P.mistura(+p.l.getAttribute("x1"), +p.l.getAttribute("x2"), e)); p.c.setAttribute("cy", P.mistura(+p.l.getAttribute("y1"), +p.l.getAttribute("y2"), e)); } });
      nos.forEach((c, i) => { const d = t <= 0 ? 0 : Math.max(0, 1 - Math.abs(u - i * 0.7) / 0.35); c.forEach((x) => x.setAttribute("fill-opacity", d.toFixed(3))); });
    });
    return t0;
  });

  registrar("diagrama-matriz", (k, o) => {
    const b = cabecalho(k, o), it = pares(o.itens, { peca: k.peca, min: 2, max: 8, campos: 2, letras: 20 }), on = achar(it.map((d) => d.rotulo), o.destaque, k.peca), f = k.p.tipo.caption, V = k.p.vertical;
    const h = b.h - f * 3.2, w = V ? b.w : Math.min(b.w, h * 2.1), x = b.x + (b.w - w) / 2, y = b.y + f * 1.6;
    it.forEach((d) => { if (d.valores.some((v) => v < 0 || v > 100)) throw erro(k.peca, `"${d.rotulo}": posição vai de 0 a 100.`); });
    aparecer(k.tl, [0, 1, 2, 3].map((i) => el("rect", { x: x + (i % 2) * (w / 2 + 2), y: y + Math.floor(i / 2) * (h / 2 + 2), width: w / 2 - 2, height: h / 2 - 2, rx: 8, fill: k.C.painel }, k.p.svg)), b.fim - 0.2);
    aparecer(k.tl, [txt(k.p.svg, x, y - f * 0.5, `↑ ${o.eixoY}`, { f, cor: k.C.texto2 }), txt(k.p.svg, x + w, y + h + f * 1.3, `${o.eixoX} →`, { f, a: "end", cor: k.C.texto2 })], b.fim);
    // Rótulos: tenta à direita, à esquerda, em cima e embaixo; se bater em tudo, é erro de dado.
    const caixas = it.map((d) => { const cx = x + 40 + (d.valores[0] / 100) * (w - 80), cy = y + 40 + (1 - d.valores[1] / 100) * (h - 80); return { cx, cy, x0: cx - 18, x1: cx + 18, y0: cy - 18, y1: cy + 18 }; }), usados = [...caixas], bate = (a, c) => a.x0 < c.x1 && a.x1 > c.x0 && a.y0 < c.y1 && a.y1 > c.y0;
    let fim = b.fim;
    it.forEach((d, i) => {
      const { cx, cy } = caixas[i], L = largura(d.rotulo, f), g = el("g", {}, k.p.svg), ops = [["start", cx + 28, cy + f * 0.35, cx + 24], ["end", cx - 28, cy + f * 0.35, cx - 28 - L], ["middle", cx, cy - 32, cx - L / 2], ["middle", cx, cy + 32 + f * 0.7, cx - L / 2]];
      const op = ops.find(([, , ty, x0]) => { const c = { x0, x1: x0 + L, y0: ty - f * 0.85, y1: ty + f * 0.2 }; return c.x0 >= x && c.x1 <= x + w && !usados.some((u, j) => u !== caixas[i] && bate(c, u)) && usados.push(c); });
      if (!op) throw erro(k.peca, `"${d.rotulo}" não tem espaço ao redor. Afaste os itens ou encurte o nome.`);
      el("circle", { cx, cy, r: i === on ? 17 : 13, fill: i === on ? k.C.escolha : k.C.forte }, g); txt(g, op[1], op[2], d.rotulo, { f, a: op[0], p: i === on ? 600 : 400, cor: i === on ? k.C.texto : k.C.texto2 });
      fim = M.assentar(k.tl, g, b.fim + 0.3 + i * 0.25);
    });
    return fim;
  });

  registrar("diagrama-funil", (k, o) => {
    const b = cabecalho(k, o), ds = pares(o.dados, { peca: k.peca, min: 2, max: 5, campos: 1 }), n = ds.length, V = k.p.vertical, on = achar(ds.map((d) => d.rotulo), o.destaque, k.peca), fmt = formatador(ds.map((d) => d.valor), o), f = k.p.tipo.caption;
    ds.forEach((d, i) => { if (d.valor <= 0 || (i && d.valor > ds[i - 1].valor)) throw erro(k.peca, "as etapas precisam ser positivas e decrescentes."); });
    const vao = 14, h = Math.min((b.h - vao * (n - 1)) / n, 150), y0 = b.y + (b.h - n * h - (n - 1) * vao) / 2, W = V ? b.w * 0.42 : b.w * 0.46, cx = b.x + W / 2; let fim = b.fim;
    ds.forEach((d, i) => {
      const y = y0 + i * (h + vao), w = Math.max(16, (d.valor / ds[0].valor) * W), t = b.fim + i * 0.4, r = el("rect", { x: cx - w / 2, y, width: w, height: h, rx: 8, fill: i === on ? k.C.escolha : k.C.neutro }, k.p.svg), w0 = i ? Math.max(16, (ds[i - 1].valor / ds[0].valor) * W) : 16;
      aparecer(k.tl, r, t, D.fast); k.tl.fromTo(r, { attr: { x: cx - w0 / 2, width: w0 } }, { attr: { x: cx - w / 2, width: w }, duration: D.normal, ease: M.ease.enter }, t);
      const g = el("g", {}, k.p.svg), tx = b.x + W + 44, resto = b.x + b.w - tx, nome = caber(d.rotulo, f, resto - (V ? 0 : 260), 1, k.peca);
      txt(g, tx, y + h / 2 - 4, fmt(d.valor), { f: k.p.tipo.body, v: "machine", p: 700, cor: i === on ? k.C.texto : k.C.texto2 }); txt(g, tx, y + h / 2 + nome.f * 1.05, d.rotulo, { f: nome.f, cor: k.C.texto2 });
      if (i) txt(g, b.x + b.w, y + h / 2 - 4, `${Math.round((d.valor / ds[i - 1].valor) * 100)}%`, { f, a: "end", v: "machine", cor: i === on ? k.C.escolha : k.C.texto3 });
      fim = M.assentar(k.tl, g, t + 0.2);
    });
    return fim;
  });
})();
