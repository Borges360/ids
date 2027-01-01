// INTEIRO Motion — gráficos. Ordem de leitura: título, eixo, dados, destaque. Um destaque por gráfico; o resto fica neutro.
(function () {
  "use strict";
  const M = window.InteiroMotion, P = window.InteiroPecas;
  const { el, txt, traco, desenhar, aparecer, registrar, pares, lista, formatador, escala, achar, largura, caber, bloco, erro, cabecalho, limitar } = P;
  const D = M.dur, E = M.ease;

  // Eixo de valores com grade. Devolve a área do desenho e a função valor → y.
  function eixoY(k, b, esc, fmt, base) {
    const f = Math.max(28, k.p.tipo.label), esq = Math.max(...esc.marcas.map((v) => largura(fmt(v), f, true))) + 24;
    const q = { x: b.x + esq, y: b.y + f * 0.6, w: b.w - esq, h: b.h - f * 0.6 - base };
    const py = (v) => q.y + q.h - ((v - esc.min) / (esc.max - esc.min)) * q.h;
    const linhas = [], nomes = [];
    esc.marcas.forEach((v) => {
      const y = py(v);
      linhas.push(el("line", { x1: q.x, x2: q.x + q.w, y1: y, y2: y, stroke: v === 0 ? k.C.neutro : k.C.borda, "stroke-width": 2 }, k.p.svg));
      nomes.push(txt(k.p.svg, q.x - 20, y + f * 0.34, fmt(v), { f, a: "end", cor: k.C.texto3, v: "machine" }));
    });
    aparecer(k.tl, linhas, b.fim - 0.2);
    aparecer(k.tl, nomes, b.fim - 0.2);
    return { q, py };
  }
  // Rótulos do eixo de categorias: todos no mesmo tamanho, até 2 linhas.
  function rotulosX(k, itens, cx, slot, y, forte) {
    const f0 = k.p.tipo.caption, medidos = itens.map((s) => caber(s, f0, slot, 2, k.peca, k.p.vertical ? 32 : 0)), f = Math.min(...medidos.map((m) => m.f));
    return itens.map((s, i) => bloco(k.p.svg, cx(i), y + f, { f, linhas: P.quebrar(s, f, slot) }, { a: "middle", cor: i === forte ? k.C.texto : k.C.texto2, p: i === forte ? 600 : 400 }));
  }
  function altRotulos(k, itens, slot) {
    const m = itens.map((s) => caber(s, k.p.tipo.caption, slot, 2, k.peca, k.p.vertical ? 32 : 0));
    return Math.max(...m.map((x) => x.linhas.length)) * k.p.tipo.caption * 1.25 + 20;
  }
  // Barra com a ponta de dados arredondada e a base reta.
  function barra(pai, x, y, w, h, cor, dir) {
    const r = Math.min(8, w / 2, Math.abs(h));
    const d = dir === "x" ? `M0 0 H${Math.max(0, w - r)} Q${w} 0 ${w} ${r} V${h - r} Q${w} ${h} ${Math.max(0, w - r)} ${h} H0 Z`
      : dir === "baixo" ? `M0 0 V${h - r} Q0 ${h} ${r} ${h} H${w - r} Q${w} ${h} ${w} ${h - r} V0 Z`
      : `M0 ${h} V${r} Q0 0 ${r} 0 H${w - r} Q${w} 0 ${w} ${r} V${h} Z`;
    const g = el("svg", { x, y, width: w, height: h, overflow: "hidden" }, pai);
    const c = el("path", { d, fill: cor }, g);
    return { g, c };
  }
  // Cresce da base: a moldura fica parada e o desenho desliza de fora para dentro dela.
  function crescer(k, b, at, w, h, dir, d) {
    const de = dir === "x" ? { x: -w } : dir === "baixo" ? { y: -h } : { y: h };
    k.tl.fromTo(b.c, { x: 0, y: 0, ...de }, { x: 0, y: 0, duration: d || D.deliberate, ease: E.emphasis }, at);
  }
  function legenda(k, b, nomes, cores) {
    const f = k.p.tipo.caption;
    let x = b.x, y = b.y + f;
    const gs = nomes.map((n, i) => {
      const w = largura(n, f) + 28 + 48;
      if (x + w > b.x + b.w && x > b.x) { x = b.x; y += f * 1.5; }
      const g = el("g", {}, k.p.svg);
      el("rect", { x, y: y - f * 0.72, width: 20, height: 20, rx: 4, fill: cores[i] }, g);
      txt(g, x + 32, y, n, { f, cor: k.C.texto2 });
      x += w;
      return g;
    });
    aparecer(k.tl, gs, b.fim - 0.2);
    const usado = y - b.y + 32;
    return { ...b, y: b.y + usado, h: b.h - usado };
  }
  function contarSvg(k, no, valor, fmt, at, d) {
    const s = { v: 0 }, pinta = () => { no.textContent = fmt(s.v); };
    k.tl.fromTo(s, { v: 0 }, { v: valor, duration: d || D.slow, ease: E.enter, onUpdate: pinta }, at);
    pinta();
  }

  registrar("grafico-barras", (k, o) => {
    const b = cabecalho(k, o), ds = pares(o.dados, { peca: k.peca, min: 2, max: k.p.vertical ? 7 : 12, campos: 1 });
    const vs = ds.map((d) => d.valor), nomes = ds.map((d) => d.rotulo), forte = achar(nomes, o.destaque, k.peca);
    const fmt = formatador(vs, o), esc = escala(Math.min(0, ...vs), Math.max(0, ...vs), 4), fv = k.p.tipo.caption;
    const slot0 = (b.w - 160) / ds.length, base = altRotulos(k, nomes, slot0 - 12);
    const { q, py } = eixoY(k, { ...b, y: b.y + fv, h: b.h - fv }, esc, formatador(esc.marcas, o), base);
    const slot = q.w / ds.length, w = Math.min(slot * 0.62, 160), cx = (i) => q.x + slot * (i + 0.5), z = py(0);
    aparecer(k.tl, rotulosX(k, nomes, cx, slot - 12, q.y + q.h + 12, forte), b.fim - 0.1);
    const cabeValor = vs.every((v) => largura(fmt(v), fv, true) < slot - 8);
    let fim = b.fim;
    ds.forEach((d, i) => {
      const y = py(d.valor), h = Math.max(2, Math.abs(y - z)), neg = d.valor < 0, t = b.fim + 0.2 + i * M.tokens.stagger.item;
      const r = barra(k.p.svg, cx(i) - w / 2, neg ? z : y, w, h, forte < 0 || i === forte ? k.C.escolha : k.C.neutro, neg ? "baixo" : "cima");
      crescer(k, r, t, w, h, neg ? "baixo" : "cima");
      if (cabeValor || i === forte) {
        const v = txt(k.p.svg, cx(i), neg ? y + fv + 8 : y - 14, fmt(d.valor), { f: fv, a: "middle", v: "machine", p: i === forte ? 700 : 500, cor: i === forte ? k.C.texto : k.C.texto2 });
        aparecer(k.tl, v, t + 0.5);
        if (i === forte) contarSvg(k, v, d.valor, fmt, t);
      }
      fim = t + D.deliberate;
    });
    return fim;
  });

  registrar("grafico-ranking", (k, o) => {
    const b = cabecalho(k, o), ds = pares(o.dados, { peca: k.peca, min: 2, max: k.p.vertical ? 8 : 8, campos: 1 });
    if (ds.some((d) => d.valor < 0)) throw erro(k.peca, "ranking não aceita valor negativo. Use grafico-barras.");
    if (o.ordenar !== false) ds.sort((x, y) => y.valor - x.valor);
    const vs = ds.map((d) => d.valor), nomes = ds.map((d) => d.rotulo), forte = achar(nomes, o.destaque, k.peca), fmt = formatador(vs, o), f = k.p.tipo.caption;
    const passo = Math.min(b.h / ds.length, k.p.vertical ? 150 : 130), topo = b.y + (b.h - passo * ds.length) / 2;
    const cima = k.p.vertical, colN = cima ? 0 : Math.min(b.w * 0.34, Math.max(...nomes.map((n) => largura(n, f))) + 32);
    const colV = Math.max(...vs.map((v) => largura(fmt(v), f, true))) + 28, x = b.x + colN, W = b.w - colN - colV, max = Math.max(...vs) || 1;
    let fim = b.fim;
    ds.forEach((d, i) => {
      const t = b.fim + i * M.tokens.stagger.line, y = topo + i * passo, h = cima ? passo * 0.34 : Math.min(passo * 0.56, 60), yb = cima ? y + passo * 0.46 : y + (passo - h) / 2;
      const n = caber(d.rotulo, f, cima ? b.w : colN - 24, cima ? 1 : 2, k.peca), on = forte < 0 ? i === 0 : i === forte;
      aparecer(k.tl, bloco(k.p.svg, cima ? b.x : x - 24, cima ? y + passo * 0.34 : yb + h / 2 + n.f * 0.35 - (n.linhas.length - 1) * n.f * 0.62, n, { a: cima ? "start" : "end", cor: on ? k.C.texto : k.C.texto2, p: on ? 600 : 400 }), t);
      const w = Math.max(4, (d.valor / max) * W), r = barra(k.p.svg, x, yb, w, h, on ? k.C.escolha : k.C.neutro, "x");
      crescer(k, r, t + 0.1, w, h, "x");
      const v = txt(k.p.svg, x + w + 18, yb + h / 2 + f * 0.35, fmt(d.valor), { f, v: "machine", p: on ? 700 : 500, cor: on ? k.C.texto : k.C.texto2 });
      fim = aparecer(k.tl, v, t + 0.5);
    });
    return fim;
  });

  registrar("grafico-barras-agrupadas", (k, o) => {
    const nomesS = lista(o.series, { peca: k.peca, nome: "series", min: 2, max: 3, letras: 24 });
    const ds = pares(o.dados, { peca: k.peca, min: 2, max: k.p.vertical ? 4 : 8, campos: nomesS.length }), vs = ds.flatMap((d) => d.valores);
    const cs = nomesS.map((_, i) => k.C.series[i]), b = legenda(k, cabecalho(k, o), nomesS, cs), nomes = ds.map((d) => d.rotulo);
    const esc = escala(Math.min(0, ...vs), Math.max(0, ...vs), 4), base = altRotulos(k, nomes, (b.w - 160) / ds.length - 12);
    const { q, py } = eixoY(k, b, esc, formatador(esc.marcas, o), base), slot = q.w / ds.length, w = Math.min((slot * 0.7) / nomesS.length, 90), z = py(0);
    aparecer(k.tl, rotulosX(k, nomes, (i) => q.x + slot * (i + 0.5), slot - 12, q.y + q.h + 12, -1), b.fim - 0.1);
    let fim = b.fim;
    ds.forEach((d, i) => d.valores.forEach((v, j) => {
      const t = b.fim + 0.2 + j * 0.35 + i * M.tokens.stagger.item, y = py(v), h = Math.max(2, Math.abs(y - z)), neg = v < 0;
      const x = q.x + slot * (i + 0.5) + (j - nomesS.length / 2) * w + 2;
      crescer(k, barra(k.p.svg, x, neg ? z : y, w - 4, h, cs[j], neg ? "baixo" : "cima"), t, w, h, neg ? "baixo" : "cima");
      fim = Math.max(fim, t + D.deliberate);
    }));
    return fim;
  });

  registrar("grafico-linha", (k, o) => {
    const nomesS = o.series ? lista(o.series, { peca: k.peca, nome: "series", min: 1, max: 4, letras: 22 }) : [""];
    const ds = pares(o.dados, { peca: k.peca, min: 2, max: 60, campos: nomesS.length }), vs = ds.flatMap((d) => d.valores);
    const b = cabecalho(k, o), forte = achar(nomesS, o.destaque, k.peca), f = k.p.tipo.caption, fmt = formatador(vs, o);
    const min = Math.min(...vs), max = Math.max(...vs), zero = o.zero === true || o.zero === "true";
    const esc = escala(zero ? Math.min(0, min) : min, zero ? Math.max(0, max) : max, 4), n = ds.length;
    const fimNomes = nomesS.map((s, j) => (s ? `${s} ` : "") + fmt(ds[n - 1].valores[j]));
    const dirW = Math.max(...fimNomes.map((s) => largura(s, f))) + 36;
    if (dirW > b.w * 0.42) throw erro(k.peca, "nome de série longo demais para o fim da linha. Encurte para até 12 letras no vertical.");
    const { q, py } = eixoY(k, { ...b, w: b.w - dirW }, esc, formatador(esc.marcas, o), f * 1.25 + 20);
    const px = (i) => q.x + 12 + ((q.w - 24) * i) / (n - 1);
    // Rótulos do eixo x: só os que cabem, sempre o primeiro e o último.
    const maior = Math.max(...ds.map((d) => largura(d.rotulo, f))) + 32, cabem = Math.max(2, Math.floor(q.w / maior)), salto = Math.max(1, Math.ceil((n - 1) / (cabem - 1 || 1)));
    const marcas = ds.map((_, i) => i).filter((i) => i % salto === 0 && (n - 1 - i >= salto || i === n - 1)).concat((n - 1) % salto ? [n - 1] : []);
    aparecer(k.tl, marcas.map((i) => txt(k.p.svg, px(i), q.y + q.h + 12 + f, ds[i].rotulo, { f, a: i === 0 && maior > 90 ? "start" : "middle", cor: k.C.texto2 })), b.fim - 0.1);
    const ordem = nomesS.map((_, j) => j).sort((x, y) => ds[n - 1].valores[y] - ds[n - 1].valores[x]);
    // Rótulos no fim da linha, afastados quando os valores se aproximam.
    const ys = {}; let ant = -Infinity;
    ordem.forEach((j) => { ys[j] = Math.max(py(ds[n - 1].valores[j]), ant + f * 1.3); ant = ys[j]; });
    const passa = ant - (q.y + q.h); if (passa > 0) ordem.forEach((j) => { ys[j] -= passa; });
    let fim = b.fim;
    const d = Math.max(D.slow, 1.4);
    nomesS.forEach((_, j) => {
      const on = nomesS.length === 1 || forte < 0 || j === forte, cor = nomesS.length === 1 || j === forte ? k.C.escolha : forte < 0 ? k.C.series[j] : k.C.neutro;
      const pts = ds.map((x, i) => `${px(i).toFixed(1)} ${py(x.valores[j]).toFixed(1)}`), t = b.fim + 0.2 + j * 0.25;
      if (nomesS.length === 1) {
        const a = el("path", { d: `M${px(0)} ${q.y + q.h} L${pts.join(" L")} L${px(n - 1)} ${q.y + q.h} Z`, fill: cor }, k.p.svg);
        k.p.svg.insertBefore(a, k.p.svg.firstChild);
        aparecer(k.tl, a, t + d * 0.6, D.slow, 0.12);
      }
      desenhar(k.tl, traco(k.p.svg, `M${pts.join(" L")}`, { cor, l: on ? 6 : 4 }), t, d, E.standard);
      const xF = px(n - 1), yF = py(ds[n - 1].valores[j]);
      const g = el("g", {}, k.p.svg);
      el("circle", { cx: xF, cy: yF, r: 11, fill: cor, stroke: k.C.fundo, "stroke-width": 4 }, g);
      txt(g, xF + 28, ys[j] + f * 0.35, fimNomes[j], { f, p: on ? 600 : 400, cor: on ? k.C.texto : k.C.texto2 });
      fim = aparecer(k.tl, g, t + d - 0.1);
    });
    return fim;
  });

  registrar("grafico-composicao", (k, o) => {
    const b = cabecalho(k, o), ds = pares(o.dados, { peca: k.peca, min: 2, max: 5, campos: 1 }), total = ds.reduce((s, d) => s + d.valor, 0);
    if (ds.some((d) => d.valor <= 0)) throw erro(k.peca, "composição pede valores maiores que zero.");
    const forte = achar(ds.map((d) => d.rotulo), o.destaque, k.peca), cs = ds.map((_, i) => (forte < 0 ? k.C.series[i] : i === forte ? k.C.escolha : [k.C.neutro, k.C.forte][i % 2]));
    const colunas = k.p.vertical ? (ds.length > 3 ? 2 : 1) : ds.length, f = k.p.tipo.body, lin = f * 1.9, alt = k.p.vertical ? 110 : 130, linhas = Math.ceil(ds.length / colunas);
    const topo = b.y + Math.max(0, (b.h - alt - 56 - linhas * lin * 1.6) / 2), W = b.w - 4 * (ds.length - 1);
    let x = b.x, fim = b.fim;
    ds.forEach((d, i) => {
      const w = (d.valor / total) * W, t = b.fim + i * 0.22;
      const g = el("svg", { x, y: topo, width: w, height: alt, overflow: "hidden" }, k.p.svg), r = el("rect", { x: 0, y: 0, width: w, height: alt, rx: 8, fill: cs[i] }, g);
      k.tl.fromTo(r, { x: -w }, { x: 0, duration: D.normal, ease: E.enter }, t);
      x += w + 4;
      const cw = b.w / colunas, lx = b.x + (i % colunas) * cw, ly = topo + alt + 56 + Math.floor(i / colunas) * lin * 1.6 + f;
      const L = el("g", {}, k.p.svg), n = caber(d.rotulo, k.p.tipo.caption, cw - 70, 1, k.peca), pc = `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format((d.valor / total) * 100)}%`;
      el("rect", { x: lx, y: ly - f * 0.72, width: 24, height: 24, rx: 5, fill: cs[i] }, L);
      txt(L, lx + 42, ly, pc, { f, v: "machine", p: 700 });
      txt(L, lx + 42, ly + f * 1.05, d.rotulo, { f: n.f, cor: k.C.texto2 });
      fim = M.assentar(k.tl, L, t + 0.2);
    });
    return fim;
  });

  registrar("grafico-rosca", (k, o) => {
    const b = cabecalho(k, o), ds = pares(o.dados, { peca: k.peca, min: 2, max: 5, campos: 1 }), total = ds.reduce((s, d) => s + d.valor, 0);
    if (ds.some((d) => d.valor <= 0)) throw erro(k.peca, "rosca pede valores maiores que zero.");
    const i0 = Math.max(0, achar(ds.map((d) => d.rotulo), o.destaque, k.peca)), f = k.p.tipo.caption, V = k.p.vertical;
    const R = Math.min(V ? b.w * 0.36 : b.w * 0.24, (V ? b.h * 0.6 : b.h) / 2) / 1.2 - 8, cx = V ? b.x + b.w / 2 : b.x + R * 1.18, cy = V ? b.y + R * 1.18 : b.y + b.h / 2, L = R * 0.3;
    let a = -Math.PI / 2, fim = b.fim;
    const pt = (r, g) => `${(cx + r * Math.cos(g)).toFixed(2)} ${(cy + r * Math.sin(g)).toFixed(2)}`;
    ds.forEach((d, i) => {
      const da = (d.valor / total) * Math.PI * 2, folga = 5 / R, cor = i === i0 ? k.C.escolha : k.C.series[1 + ((i > i0 ? i - 1 : i) % 4)], t = b.fim + i * 0.25;
      const p = traco(k.p.svg, `M${pt(R, a + folga)} A${R} ${R} 0 ${da - 2 * folga > Math.PI ? 1 : 0} 1 ${pt(R, a + da - folga)}`, { cor, l: i === i0 ? L * 1.2 : L, ponta: "butt" });
      desenhar(k.tl, p, t, D.normal, E.standard);
      a += da;
      const lx = V ? b.x + 20 : cx + R * 1.18 + 110, lh = f * 1.75, ly = V ? cy + R * 1.18 + 70 + i * lh : cy - ((ds.length - 1) * lh) / 2 + i * lh + f * 0.35;
      const g = el("g", {}, k.p.svg), pc = `${Math.round((d.valor / total) * 100)}%`;
      el("rect", { x: lx, y: ly - f * 0.75, width: 22, height: 22, rx: 5, fill: cor }, g);
      txt(g, lx + 40, ly, pc, { f, v: "machine", p: 700, cor: i === i0 ? k.C.texto : k.C.texto2 });
      const n = caber(d.rotulo, f, b.x + b.w - lx - 40 - f * 2.6, 1, k.peca);
      txt(g, lx + 40 + f * 2.6, ly, d.rotulo, { f: n.f, cor: i === i0 ? k.C.texto : k.C.texto2, p: i === i0 ? 600 : 400 });
      fim = M.assentar(k.tl, g, t + 0.15);
    });
    const c = txt(k.p.svg, cx, cy + R * 0.16, "0%", { f: R * 0.46, a: "middle", v: "machine", p: 700 });
    aparecer(k.tl, c, b.fim); contarSvg(k, c, (ds[i0].valor / total) * 100, (v) => `${Math.round(v)}%`, b.fim);
    return fim;
  });

  registrar("grafico-dispersao", (k, o) => {
    const b = cabecalho(k, o), pts = lista(o.pontos, { peca: k.peca, nome: "pontos", min: 3, max: 80 }).map((s) => {
      const v = s.split("/"); if (v.length < 2 || v.length > 3) throw erro(k.peca, `"${s}": escreva x/y ou x/y/rótulo.`);
      return { x: P.numero(v[0], k.peca), y: P.numero(v[1], k.peca), r: (v[2] || "").trim() };
    });
    const f = k.p.tipo.caption, ex = escala(Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.x)), k.p.vertical ? 3 : 5), ey = escala(Math.min(...pts.map((p) => p.y)), Math.max(...pts.map((p) => p.y)), 4);
    const b2 = { ...b, y: b.y + f * 1.5, h: b.h - f * 1.5 }, { q, py } = eixoY(k, b2, ey, formatador(ey.marcas, {}), f * 2.9), px = (v) => q.x + ((v - ex.min) / (ex.max - ex.min)) * q.w, fx = formatador(ex.marcas, {});
    aparecer(k.tl, [...ex.marcas.map((v) => txt(k.p.svg, px(v), q.y + q.h + 14 + f, fx(v), { f: 28, a: "middle", v: "machine", cor: k.C.texto3 })),
      txt(k.p.svg, b.x, b.y + f * 0.6, `↑ ${o.eixoY}`, { f, cor: k.C.texto2 }), txt(k.p.svg, q.x + q.w, q.y + q.h + f * 2.6, `${o.eixoX} →`, { f, a: "end", cor: k.C.texto2 })], b.fim - 0.1);
    let fim = b.fim;
    pts.forEach((p, i) => {
      const g = el("circle", { cx: px(p.x), cy: py(p.y), r: p.r ? 15 : 11, fill: p.r ? k.C.escolha : k.C.forte, stroke: k.C.fundo, "stroke-width": 3 }, k.p.svg), t = b.fim + 0.1 + (i * 1.1) / pts.length;
      aparecer(k.tl, g, t, D.fast);
      k.tl.fromTo(g, { attr: { cy: py(p.y) - 24 } }, { attr: { cy: py(p.y) }, duration: D.normal, ease: E.enter }, t);
      if (p.r) { const dir = px(p.x) > q.x + q.w * 0.7; aparecer(k.tl, txt(k.p.svg, px(p.x) + (dir ? -26 : 26), py(p.y) + f * 0.35, p.r, { f, a: dir ? "end" : "start", p: 600 }), t + 0.4); }
      fim = t + D.normal;
    });
    if (o.tendencia === true || o.tendencia === "true") {
      const n = pts.length, mx = pts.reduce((s, p) => s + p.x, 0) / n, my = pts.reduce((s, p) => s + p.y, 0) / n, sxx = pts.reduce((s, p) => s + (p.x - mx) ** 2, 0);
      if (sxx > 0) {
        const m = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / sxx, y = (x) => my + m * (x - mx);
        // Recorta a reta pela faixa do eixo y.
        let xs = [ex.min, ex.max]; if (m) xs = xs.map((x) => mx + (limitar(y(x), ey.min, ey.max) - my) / m);
        fim = desenhar(k.tl, traco(k.p.svg, `M${px(xs[0])} ${py(y(xs[0]))} L${px(xs[1])} ${py(y(xs[1]))}`, { cor: k.C.escolha, l: 5 }), fim);
      }
    }
    return fim;
  });

  registrar("grafico-velas", (k, o) => {
    const b = cabecalho(k, o), ds = pares(o.dados, { peca: k.peca, min: 3, max: k.p.vertical ? 24 : 48, campos: 4 });
    ds.forEach((d) => { const [a, mx, mn, f] = d.valores; if (mx < Math.max(a, f) || mn > Math.min(a, f)) throw erro(k.peca, `"${d.rotulo}": a ordem é abertura/máxima/mínima/fechamento.`); });
    const vs = ds.flatMap((d) => d.valores), esc = escala(Math.min(...vs), Math.max(...vs), 4), f = k.p.tipo.caption, { q, py } = eixoY(k, b, esc, formatador(esc.marcas, o), f * 1.25 + 20);
    const slot = q.w / ds.length, w = Math.max(6, slot * 0.6), cx = (i) => q.x + slot * (i + 0.5), n = ds.length;
    const pos = [...new Set([0, Math.floor((n - 1) / 2), n - 1])];
    aparecer(k.tl, pos.map((i) => txt(k.p.svg, cx(i), q.y + q.h + 12 + f, ds[i].rotulo, { f, a: i === 0 ? "start" : i === n - 1 ? "end" : "middle", cor: k.C.texto2 })), b.fim - 0.1);
    let fim = b.fim;
    ds.forEach((d, i) => {
      const [a, mx, mn, fe] = d.valores, alta = fe >= a, cor = alta ? k.C.ok : k.C.perigo, t = b.fim + 0.2 + (i * 1.8) / n, y = Math.min(py(a), py(fe)), h = Math.max(3, Math.abs(py(a) - py(fe)));
      const pv = el("line", { x1: cx(i), x2: cx(i), y1: py(mx), y2: py(mn), stroke: cor, "stroke-width": 3 }, k.p.svg);
      // Alta é corpo cheio e baixa é corpo vazado: a leitura não depende só da cor.
      const c = el("rect", { x: cx(i) - w / 2, y, width: w, height: h, rx: 2, fill: alta ? cor : k.C.fundo, stroke: cor, "stroke-width": 3 }, k.p.svg);
      aparecer(k.tl, [pv, c], t, D.fast);
      k.tl.fromTo(c, { attr: { y: py(a), height: 1 } }, { attr: { y, height: h }, duration: D.fast, ease: E.enter }, t);
      fim = t + D.fast;
    });
    return fim;
  });

  registrar("grafico-calor", (k, o) => {
    const cols = lista(o.colunas, { peca: k.peca, nome: "colunas", min: 2, max: k.p.vertical ? 7 : 12, letras: 10 }), ds = pares(o.dados, { peca: k.peca, min: 2, max: 8, campos: cols.length, letras: 16 });
    const b = cabecalho(k, o), f = Math.max(28, k.p.tipo.label), vs = ds.flatMap((d) => d.valores), mn = Math.min(...vs), mx = Math.max(...vs), fmt = formatador(vs, o);
    const esq = Math.max(...ds.map((d) => largura(d.rotulo, f))) + 24, cw = (b.w - esq) / cols.length, ch = Math.min((b.h - f * 1.8) / ds.length, cw * 1.1), mostra = o.valores !== false && vs.every((v) => largura(fmt(v), 28, true) < cw - 10);
    cols.forEach((c) => { if (largura(c, 28) > cw) throw erro(k.peca, `coluna "${c}" não cabe. Abrevie.`); });
    const x0 = b.x + esq, y0 = b.y + f * 1.8;
    aparecer(k.tl, cols.map((c, j) => txt(k.p.svg, x0 + cw * (j + 0.5), b.y + f, c, { f: 28, a: "middle", cor: k.C.texto2 })), b.fim - 0.2);
    aparecer(k.tl, ds.map((d, i) => txt(k.p.svg, x0 - 20, y0 + ch * (i + 0.5) + f * 0.35, d.rotulo, { f, a: "end", cor: k.C.texto2 })), b.fim - 0.2);
    let fim = b.fim;
    ds.forEach((d, i) => d.valores.forEach((v, j) => {
      const g = el("g", {}, k.p.svg), n = mx === mn ? 1 : (v - mn) / (mx - mn), t = b.fim + (i + j) * 0.07;
      el("rect", { x: x0 + cw * j + 3, y: y0 + ch * i + 3, width: cw - 6, height: ch - 6, rx: 8, fill: k.C.elevado }, g);
      el("rect", { x: x0 + cw * j + 3, y: y0 + ch * i + 3, width: cw - 6, height: ch - 6, rx: 8, fill: k.C.escolha, "fill-opacity": (0.06 + 0.94 * n).toFixed(3) }, g);
      if (mostra) txt(g, x0 + cw * (j + 0.5), y0 + ch * (i + 0.5) + 10, fmt(v), { f: 28, a: "middle", v: "machine", p: 600, cor: n > 0.62 ? k.C.fundo : k.C.texto });
      fim = Math.max(fim, aparecer(k.tl, g, t, D.fast));
    }));
    return fim;
  });

  registrar("grafico-cascata", (k, o) => {
    const b = cabecalho(k, o), ds = pares(o.dados, { peca: k.peca, min: 2, max: k.p.vertical ? 5 : 9, campos: 1 }), f = k.p.tipo.caption;
    let s = 0; const it = ds.map((d) => { const de = s; s += d.valor; return { r: d.rotulo, de, ate: s, v: d.valor }; });
    it.push({ r: o.total, de: 0, ate: s, v: s, fim: true });
    const fmt = formatador(it.map((x) => x.v), o), esc = escala(Math.min(0, ...it.map((x) => x.ate)), Math.max(0, ...it.map((x) => x.ate)), 4), nomes = it.map((x) => x.r);
    const { q, py } = eixoY(k, { ...b, y: b.y + f, h: b.h - f }, esc, formatador(esc.marcas, o), altRotulos(k, nomes, (b.w - 160) / it.length - 10)), slot = q.w / it.length, w = Math.min(slot * 0.66, 150), cx = (i) => q.x + slot * (i + 0.5);
    aparecer(k.tl, rotulosX(k, nomes, cx, slot - 10, q.y + q.h + 12, it.length - 1), b.fim - 0.1);
    let fim = b.fim;
    it.forEach((x, i) => {
      const t = b.fim + 0.2 + i * 0.28, y = Math.min(py(x.de), py(x.ate)), h = Math.max(3, Math.abs(py(x.de) - py(x.ate))), dir = x.ate >= x.de ? "cima" : "baixo";
      crescer(k, barra(k.p.svg, cx(i) - w / 2, y, w, h, x.fim ? k.C.escolha : x.v < 0 ? k.C.perigo : k.C.ok, dir), t, w, h, dir, D.normal);
      if (i < it.length - 1) desenhar(k.tl, traco(k.p.svg, `M${cx(i) + w / 2} ${py(x.ate)} H${cx(i + 1) - w / 2}`, { cor: k.C.neutro, l: 2 }), t + 0.3, 0.2);
      // Sinal escrito: a direção não depende da cor.
      const r = (x.fim || x.v < 0 ? "" : "+") + fmt(x.v);
      if (largura(r, 28, true) > slot) throw erro(k.peca, `o valor ${r} não cabe na coluna. Use menos etapas ou arredonde (ex.: em mil).`);
      fim = aparecer(k.tl, txt(k.p.svg, cx(i), y - 12, r, { f: largura(r, f, true) > slot ? 28 : f, a: "middle", v: "machine", p: 600 }), t + 0.3);
    });
    return fim;
  });

  registrar("grafico-meta", (k, o) => {
    const b = cabecalho(k, o), v = Number(o.valor), meta = Number(o.meta); if (!(meta > 0) || !(v >= 0)) throw erro(k.peca, "valor e meta precisam ser números, com meta maior que zero.");
    const fmt = formatador([v, meta], o), max = Math.max(v, meta) * 1.12, H = 72, f = k.p.tipo.body, cy = b.y + b.h / 2 + 60, x = (n) => b.x + (n / max) * b.w;
    const fN = caber(fmt(v), k.p.tipo.display * 1.2, b.w, 1, k.peca).f, n = txt(k.p.svg, b.x, cy - 64, fmt(0), { f: fN, v: "machine", p: 700 });
    aparecer(k.tl, n, b.fim); contarSvg(k, n, v, fmt, b.fim + 0.1);
    aparecer(k.tl, el("rect", { x: b.x, y: cy, width: b.w, height: H, rx: 8, fill: k.C.elevado }, k.p.svg), b.fim - 0.2);
    crescer(k, barra(k.p.svg, b.x, cy, Math.max(4, x(v) - b.x), H, k.C.escolha, "x"), b.fim + 0.1, x(v) - b.x, H, "x", D.slow);
    const m = el("g", {}, k.p.svg), fim2 = x(meta) > b.x + b.w * 0.7;
    el("rect", { x: x(meta) - 3, y: cy - 16, width: 6, height: H + 32, rx: 3, fill: k.C.texto }, m);
    txt(m, x(meta) + (fim2 ? 3 : -3), cy + H + 26 + f, `${o.rotuloMeta} ${fmt(meta)}`, { f: k.p.tipo.caption, a: fim2 ? "end" : "start", cor: k.C.texto2 });
    return M.assentar(k.tl, m, b.fim + D.slow);
  });

  registrar("grafico-antes-depois", (k, o) => {
    const b = cabecalho(k, o), ds = pares(o.dados, { peca: k.peca, min: 1, max: 5, campos: 2 }), vs = ds.flatMap((d) => d.valores), fmt = formatador(vs, o), f = k.p.tipo.caption, forte = achar(ds.map((d) => d.rotulo), o.destaque, k.peca);
    const mn = Math.min(...vs), mx = Math.max(...vs), y0 = b.y + f * 2.4, h = b.h - f * 3.2, py = (v) => (mx === mn ? y0 + h / 2 : y0 + h - ((v - mn) / (mx - mn)) * h);
    const lad = Math.max(...vs.map((v) => largura(fmt(v), f, true))) + 30, dir = Math.max(...ds.map((d) => largura(`${fmt(d.valores[1])} ${d.rotulo}`, f))) + 34; if (lad + dir > b.w * 0.82) throw erro(k.peca, "rótulos longos demais. Encurte os nomes.");
    const xa = b.x + lad, xb = b.x + b.w - dir;
    aparecer(k.tl, [txt(k.p.svg, xa, b.y + f, o.antes, { f, a: "middle", cor: k.C.texto2 }), txt(k.p.svg, xb, b.y + f, o.depois, { f, a: "middle", cor: k.C.texto2 }), ...[xa, xb].map((x) => el("line", { x1: x, x2: x, y1: y0 - 14, y2: y0 + h + 14, stroke: k.C.borda, "stroke-width": 2 }, k.p.svg))], b.fim - 0.2);
    // Afasta rótulos próximos mantendo a ordem dos valores.
    const afastar = (c) => { const r = {}; let ant = -Infinity; ds.map((_, i) => i).sort((i, j) => ds[j].valores[c] - ds[i].valores[c]).forEach((i) => { r[i] = ant = Math.max(py(ds[i].valores[c]), ant + f * 1.25); }); const s = ant - (y0 + h + f * 0.4); if (s > 0) for (const i in r) r[i] -= s; return r; };
    const ya = afastar(0), yb = afastar(1); let fim = b.fim;
    ds.forEach((d, i) => {
      const on = forte < 0 ? ds.length === 1 : i === forte, cor = on ? k.C.escolha : k.C.neutro, t = b.fim + 0.1 + i * 0.2, tx = { f, cor: on ? k.C.texto : k.C.texto2, p: on ? 600 : 400 };
      const A = el("g", {}, k.p.svg), B = el("g", {}, k.p.svg), [va, vb] = d.valores;
      txt(A, xa - 22, ya[i] + f * 0.35, fmt(va), { ...tx, a: "end", v: "machine" }); el("circle", { cx: xa, cy: py(va), r: 11, fill: cor }, A);
      desenhar(k.tl, traco(k.p.svg, `M${xa} ${py(va)} L${xb} ${py(vb)}`, { cor, l: on ? 6 : 4 }), t + 0.2, D.deliberate);
      el("circle", { cx: xb, cy: py(vb), r: 11, fill: cor }, B); txt(B, xb + 24, yb[i] + f * 0.35, `${fmt(vb)} ${d.rotulo}`, tx);
      aparecer(k.tl, A, t); fim = aparecer(k.tl, B, t + 0.8);
    });
    return fim;
  });

  // Expressão de uma variável, lida por um analisador próprio: nada de eval.
  function compilar(s, peca, vars) {
    const F = { sen: Math.sin, sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: Math.log10, raiz: Math.sqrt, sqrt: Math.sqrt, abs: Math.abs, tanh: Math.tanh };
    const tk = String(s).replace(/,/g, ".").match(/\d+(?:\.\d+)?|[a-z]+|[-+*/^()]|\S/gi) || []; let i = 0;
    const falha = () => erro(peca, `não entendi a expressão "${s}" perto de "${tk[i] === undefined ? "fim" : tk[i]}". Use + - * / ^ ( ), pi, e, ${vars.join(", ")} e ${Object.keys(F).join(", ")}.`);
    const soma = () => { let a = prod(); while (tk[i] === "+" || tk[i] === "-") { const op = tk[i++], l = a, r = prod(); a = op === "+" ? (v) => l(v) + r(v) : (v) => l(v) - r(v); } return a; };
    const prod = () => { let a = sinal(); while (tk[i] === "*" || tk[i] === "/") { const op = tk[i++], l = a, r = sinal(); a = op === "*" ? (v) => l(v) * r(v) : (v) => l(v) / r(v); } return a; };
    const sinal = () => { if (tk[i] === "-") { i++; const a = sinal(); return (v) => -a(v); } return pot(); };
    const pot = () => { const a = atomo(); if (tk[i] === "^") { i++; const b = sinal(); return (v) => Math.pow(a(v), b(v)); } return a; };
    const atomo = () => {
      const t = tk[i]; if (t === undefined) throw falha();
      if (/^\d/.test(t)) { i++; return () => Number(t); }
      if (t === "(") { i++; const a = soma(); if (tk[i] !== ")") throw falha(); i++; return a; }
      if (vars.includes(t)) { i++; return (v) => v[t]; }
      if (t === "pi" || t === "e") { i++; return () => (t === "pi" ? Math.PI : Math.E); }
      if (Object.prototype.hasOwnProperty.call(F, t) && tk[i + 1] === "(") { i++; const a = atomo(); return (v) => F[t](a(v)); }
      throw falha();
    };
    const r = soma(); if (i < tk.length) throw falha(); return r;
  }
  registrar("grafico-funcao", (k, o) => {
    const b = cabecalho(k, o), f = k.p.tipo.caption, de = Number(o.de), ate = Number(o.ate); if (!(ate > de)) throw erro(k.peca, "o intervalo precisa de `ate` maior que `de`.");
    const fs = lista(o.expressao, { peca: k.peca, nome: "expressao", min: 1, max: 3 }), N = 400, xs = Array.from({ length: N + 1 }, (_, i) => de + ((ate - de) * i) / N), ys = fs.map((s) => { const fn = compilar(s, k.peca, ["x"]); return xs.map((x) => fn({ x })); });
    let fin = ys.flat().filter(Number.isFinite).sort((x, y) => x - y); if (!fin.length) throw erro(k.peca, "a função não tem valor real nesse intervalo.");
    // Assíntotas: corta os 2% extremos quando eles esticam demais o eixo.
    const p2 = fin[Math.floor(fin.length * 0.02)], p98 = fin[Math.floor(fin.length * 0.98)]; let mn = fin[0], mx = fin[fin.length - 1]; if (mx - mn > 8 * (p98 - p2) && p98 > p2) { mn = p2; mx = p98; }
    const ey = escala(mn, mx, 4), ex = escala(de, ate, k.p.vertical ? 4 : 6), b1 = fs.length > 1 ? legenda(k, b, fs.map((s) => `f(x) = ${s}`), k.C.series) : b, { q, py } = eixoY(k, b1, ey, formatador(ey.marcas, {}), f * 1.6), px = (x) => q.x + ((x - de) / (ate - de)) * q.w, fx = formatador(ex.marcas, {});
    aparecer(k.tl, ex.marcas.filter((v) => v >= de - 1e-9 && v <= ate + 1e-9).map((v) => txt(k.p.svg, px(v), q.y + q.h + 14 + f, fx(v), { f: 28, a: "middle", v: "machine", cor: k.C.texto3 })), b.fim - 0.1);
    let fim = b.fim;
    ys.forEach((v, j) => {
      let d = "", solto = true;
      v.forEach((y, i) => { const ok = Number.isFinite(y) && y >= ey.min && y <= ey.max; if (ok) d += `${solto ? "M" : "L"}${px(xs[i]).toFixed(1)} ${py(y).toFixed(1)} `; solto = !ok; });
      fim = desenhar(k.tl, traco(k.p.svg, d, { cor: k.C.series[j], l: 6 }), b.fim + 0.2 + j * 0.4, 1.6);
    });
    return fim;
  });
  Object.defineProperty(window, "InteiroExpressao", { value: compilar });
})();
