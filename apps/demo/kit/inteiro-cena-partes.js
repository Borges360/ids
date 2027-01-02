// INTEIRO Motion — o que se prende às partes de um objeto, e o que compara ou soma objetos. Carregue depois de inteiro-cena.js.
//
//   cena.objeto("placa", { x: 540, y: 800, w: 900, h: 620, objeto: "tecnologia-placa-de-video" });
//   cena.rotular("placa.aletas", { texto: "Aletas", apoio: "espalham o calor" }, "f2:aletas");
//   cena.medir("placa.chip", { valor: 83, unidade: "°C", max: 110 }, "f2:graus");
//   cena.fluir("ar", { por: [[200, 1200], "placa.ventoinhas", "placa.aletas"], tipo: "ar" }, "f3:ar");
//   cena.escala(["pessoa", "rack"], { medidas: { rack: 2.2 } }, "f4:tamanho");
//   cena.multidao("gente", { x: 540, y: 800, w: 760, h: 700, objeto: "geral-pessoa-generica", quantidade: 200, destaque: 1 }, "f5:duzentas");
//
// Rótulo, medidor e fluxo são desenhados na frente, em px do quadro: acompanham giro e câmera, e o texto não cresce no mergulho.
// O instante vem por último e é opcional: sem ele, a peça espera um cena.mostrar.
(function (g) {
  "use strict";
  const Cena = g.InteiroCena, P = g.InteiroPecas; if (!Cena) throw new Error("INTEIRO Cena: carregue assets/inteiro-cena.js antes de assets/inteiro-cena-partes.js");
  const { el, limitar, largura, acaso } = P, { erro, cor, tom, sobre, escuro, alfa, freada, superficie, pele, brilho, contornado, poe, f2, linhaD } = Cena.util, num = (v) => typeof v === "number" && Number.isFinite(v);
  const nomeSeguro = (s) => String(s).replaceAll(".", "-");

  // ---------- Etiqueta: rótulo ou medidor preso a uma parte ----------
  const DIRS = [[1, -0.55], [-1, -0.55], [1, 0.55], [-1, 0.55], [0.25, -1], [-0.25, -1], [0.25, 1], [-0.25, 1], [1, 0], [-1, 0]];
  const etiqueta = {
    medida(e, o, t) {
      const teto = (t.vertical ? 1080 : 1920) * (t.vertical ? 0.5 : 0.3), cabe = (s, f, alvo, peso) => { while (f > t.floor && largura(s, f) * peso > alvo) f -= 2; return f; };
      if (o.valor !== undefined) { const f = o.f || (t.vertical ? 112 : 96), fmt = P.formatador([e.valor.v0, ...e.alvos], { casas: o.casas, sufixo: o.unidade ? `${/^[°%]/.test(o.unidade) ? "" : " "}${o.unidade}` : "" }), s = [e.valor.v0, ...e.alvos].map(fmt).reduce((a, b) => (b.length > a.length ? b : a), ""), fa = t.floor, arco = num(o.max) ? f * 1.5 : 0; return { tela: true, medidor: true, f, fa, fmt, arco, w: Math.ceil(Math.max(largura(s, f) * 1.12, o.apoio ? largura(o.apoio, fa) * 1.05 : 0) + arco + 64), h: Math.ceil(f * 1.1 + (o.apoio ? fa * 1.35 : 0) + 36) }; }
      const f = cabe(o.texto, o.f || t.niveis.rotulo.max, teto, 1.06), fa = t.floor; return { tela: true, f, fa, w: Math.ceil(Math.max(largura(o.texto, f) * 1.06, o.apoio ? largura(o.apoio, fa) * 1.05 : 0) + 52), h: Math.ceil(f * 1.25 + (o.apoio ? fa * 1.25 : 0) + 26) };
    },
    desenho(e, m, q, C, r) {
      const o = e.o, W = r.largura, H = r.altura, a = r.areaSegura, z0 = cor(o.cor || (o.valor === undefined ? "escolha" : "alerta")), fio = (w, c, mais) => el("path", { fill: "none", stroke: c, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...mais }, q), g0 = r.vertical ? 5 : 3.5, sombra = fio(g0 + 6, alfa(C.fundo, 0.75)), linha = fio(g0, z0), alvo1 = el("circle", { r: g0 * 2.4, fill: C.fundo, stroke: z0, "stroke-width": g0 }, q), alvo2 = el("circle", { r: g0 * 0.9, fill: z0 }, q);
      // A caixa mora num nó próprio, para ter sombra e escala sem mexer no fio.
      const no = P.caixa({ position: "absolute", left: "0", top: "0", width: `${m.w}px`, height: `${m.h}px` }, q.parentNode), s2 = el("svg", { viewBox: `${-m.w / 2} ${-m.h / 2} ${m.w} ${m.h}`, width: m.w, height: m.h }, no); Object.assign(s2.style, { position: "absolute", left: "0", top: "0", overflow: "visible" });
      const sup = superficie(s2, C), fundo = P.mescla(C.painel, z0, 0.16), tinta = sobre(fundo), x0 = -m.w / 2 + m.arco + 32 || 0; let n = null, arcoV = null, tinge = null;
      if (m.medidor) {
        n = P.txt(s2, x0, -m.h / 2 + 18 + m.f * 0.9, "", { f: m.f, p: 600, v: "machine", cor: C.texto }); if (o.apoio) P.txt(s2, x0, m.h / 2 - 18 - m.fa * 0.2, o.apoio, { f: m.fa, p: 400, cor: C.texto2 });
        if (m.arco) { const R = m.f * 0.56, cx = -m.w / 2 + 26 + R, cy = R * 0.18, d = (k) => { const ps = Array.from({ length: 41 }, (_, i) => { const b = Math.PI * (0.8 + 1.4 * k * (i / 40)); return [cx + R * Math.cos(b), cy + R * Math.sin(b)]; }); return linhaD(ps); }; el("path", { d: d(1), fill: "none", stroke: C.fundo, "stroke-width": m.f * 0.12, "stroke-linecap": "round" }, s2); const v = el("path", { fill: "none", stroke: z0, "stroke-width": m.f * 0.12, "stroke-linecap": "round" }, s2), ag = el("circle", { r: m.f * 0.1, fill: C.claro }, s2); arcoV = (k) => { poe(v, "d", d(Math.max(0.001, k))); const b = Math.PI * (0.8 + 1.4 * k); poe(ag, "cx", f2(cx + R * Math.cos(b))); poe(ag, "cy", f2(cy + R * Math.sin(b))); }; tinge = (c) => poe(v, "stroke", c); }
      } else { const alto = m.f * 1.25 + (o.apoio ? m.fa * 1.25 : 0); P.txt(s2, 0, -alto / 2 + m.f * 0.96, o.texto, { f: m.f, p: 600, a: "middle", cor: C.texto }); if (o.apoio) P.txt(s2, 0, alto / 2 - m.fa * 0.34, o.apoio, { f: m.fa, p: 400, a: "middle", cor: C.texto2 }); }
      const onde = (x) => { const b = e.alvo(x.t), p = x.projeta(b.p), k = p[2]; return { x: p[0], y: p[1], w: Math.min(b.w * k, W), h: Math.min(b.h * k, H) }; };
      /** Lugar da caixa para uma direção e uma distância, sempre dentro da área segura. */
      const lugar = (b, d, k) => { const cx = b.x + d[0] * (Math.abs(d[0]) > 0.5 ? b.w / 2 + m.w / 2 : m.w * 0.5) + Math.sign(d[0]) * (Math.abs(d[0]) > 0.5 ? k : 0), cy = b.y + d[1] * (Math.abs(d[1]) > 0.9 ? b.h / 2 + m.h / 2 : b.h * 0.3 + m.h * 0.5) + Math.sign(d[1]) * (Math.abs(d[1]) > 0.9 ? k : k * 0.5); return [limitar(cx, a.x - a.w / 2 + m.w / 2, a.x + a.w / 2 - m.w / 2), limitar(cy, a.y - a.h / 2 + m.h / 2, a.y + a.h / 2 - m.h / 2)]; };
      const cobre = (c, b, folga) => { const w = Math.min(c[0] + m.w / 2 + folga, b.x + b.w / 2) - Math.max(c[0] - m.w / 2 - folga, b.x - b.w / 2), h = Math.min(c[1] + m.h / 2 + folga, b.y + b.h / 2) - Math.max(c[1] - m.h / 2 - folga, b.y - b.h / 2); return w > 0 && h > 0 ? (w * h) / (m.w * m.h) : 0; };
      /** O lado é escolhido uma vez, com a câmera do momento em que o rótulo aparece: ele não pula de um lado para o outro. */
      const escolhe = (x) => {
        if (e.lugar) return e.lugar; const t = e.opacidade.segs.length ? e.opacidade.segs[0].at + 0.9 : x.t, cam = r.olhar(t), y = { t, cam, projeta: (p) => x.projeta(p) }, b = onde(y), dono = e.dono ? (() => { const d = e.dono(t), p = x.projeta(d.p); return { x: p[0], y: p[1], w: d.w * p[2], h: d.h * p[2] }; })() : null, pedido = { direita: [0, 2, 8], esquerda: [1, 3, 9], cima: [4, 5], baixo: [6, 7] }[o.lado];
        let melhor = null; (pedido ? pedido.map((i) => DIRS[i]) : DIRS).forEach((d, i) => [56, 120, 210, 320].forEach((k) => { const c = lugar(b, d, k), nota = cobre(c, b, 18) * 40 + e.vizinhos().reduce((q2, v) => q2 + cobre(c, v, 14) * 30, 0) + (dono ? cobre(c, dono, 0) * 3 : 0) + (Math.hypot(c[0] - b.x, c[1] - b.y) / W) * 1.2 + i * 0.01; if (!melhor || nota < melhor.nota) melhor = { nota, d, k, caixa: { x: c[0], y: c[1], w: m.w, h: m.h } }; })); return (e.lugar = melhor);
      };
      return (s, x) => {
        const L = escolhe(x), b = onde(x), c = lugar(b, L.d, L.k); if (e.temTexto) { const ex = c[0] - b.x, ey = c[1] - b.y; if (Math.abs(ex) / (b.w + m.w) > Math.abs(ey) / (b.h + m.h)) b.x += Math.sign(ex) * (b.w / 2 + 8); else b.y += Math.sign(ey) * (b.h / 2 + 8); } const k = limitar(s.traco / 0.45, 0, 1), k2 = freada(limitar((s.traco - 0.35) / 0.65, 0, 1)), dx = c[0] - b.x, dy = c[1] - b.y, perto = Math.abs(dx) / m.w > Math.abs(dy) / m.h ? [c[0] - Math.sign(dx) * (m.w / 2), c[1]] : [limitar(b.x, c[0] - m.w / 2 + 30, c[0] + m.w / 2 - 30), c[1] - Math.sign(dy) * (m.h / 2)], ps = [[b.x, b.y], [b.x + (perto[0] - b.x) * k, b.y + (perto[1] - b.y) * k]];
        [sombra, linha].forEach((p) => poe(p, "d", linhaD(ps))); [alvo1, alvo2].forEach((p) => { poe(p, "cx", f2(b.x)); poe(p, "cy", f2(b.y)); }); no.style.transform = `translate(${f2(c[0] - m.w / 2)}px, ${f2(c[1] - m.h / 2)}px) scale(${f2(0.7 + 0.3 * k2)})`; no.style.opacity = f2(limitar(k2 * 2, 0, 1)); sup(m.w, m.h, 12, pele(z0, C), s.realce, s.corRealce);
        if (tinge) { tinge(s.cor); poe(linha, "stroke", s.cor); poe(alvo1, "stroke", s.cor); poe(alvo2, "fill", s.cor); } if (n) { const v = e.ler(x.t), q2 = m.fmt(v); if (n.textContent !== q2) n.textContent = q2; if (arcoV) arcoV(limitar((v - (o.min || 0)) / (o.max - (o.min || 0)), 0, 1)); }
      };
    },
  };

  // ---------- Fluxo ----------
  /** Curva que passa por todos os pontos, sem quina. */
  const curva = (ps) => { const s = [], n = ps.length; for (let i = 0; i < n - 1; i++) { const a = ps[i - 1] || ps[i], b = ps[i], c = ps[i + 1], d = ps[i + 2] || c; for (let j = 0; j < 20; j++) { const u = j / 20; s.push(b.map((v, q) => 0.5 * (2 * v + (c[q] - a[q]) * u + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * u * u + (3 * v - a[q] - 3 * c[q] + d[q]) * u * u * u))); } } s.push(ps[n - 1]); return s; };
  const FLUXOS = { ar: { cor: "info", faixas: 5, v: 1.1, comp: 0.16 }, calor: { cor: "perigo", fim: "alerta", faixas: 4, v: 0.55, comp: 0.2, onda: 1 }, energia: { cor: "alerta", faixas: 2, v: 1.7, comp: 0.07 }, liquido: { cor: "escolha", faixas: 1, v: 0.6, comp: 0.12 } };
  const fluxo = {
    medida: () => ({ tela: true, w: 1, h: 1 }),
    desenho(e, m, q, C, r) {
      const o = e.o, F = FLUXOS[o.tipo], c1 = cor(o.cor || F.cor), c2 = o.cor || !F.fim ? c1 : cor(F.fim), N = o.quantidade || F.faixas * 5, larg = o.largura || (r.vertical ? 90 : 76), liquido = o.tipo === "liquido", fina = o.tipo === "energia" ? 9 : 12;
      const tubo = liquido ? [el("path", { fill: "none", stroke: escuro(c1), "stroke-width": larg * 0.5, "stroke-linecap": "round", "stroke-linejoin": "round" }, q), el("path", { fill: "none", stroke: c1, "stroke-width": larg * 0.38, "stroke-linecap": "round", "stroke-linejoin": "round" }, q)] : [];
      const fios = Array.from({ length: N }, (_, i) => [el("path", { fill: "none", stroke: C.fundo, "stroke-opacity": 0.35, "stroke-width": fina + 8, "stroke-linecap": "round", "stroke-linejoin": "round" }, q), el("path", { fill: "none", "stroke-width": fina, "stroke-linecap": "round", "stroke-linejoin": "round" }, q)]);
      return (s, x) => {
        const c = Cena.util.caminho(e.rota(x.t).map((p) => { const v = x.projeta(p); return [v[0], v[1], 0]; })), z = x.cam.zoom, T = Math.max(0, x.t - e.desde()), L = c.total, v = (F.v * 620 * (o.velocidade || 1)) / Math.max(300, L / z), frente = limitar(s.traco, 0, 1) * L;
        tubo.forEach((p) => poe(p, "d", frente > 2 ? linhaD(c.entre(0, frente)) : ""));
        fios.forEach(([a, b], i) => {
          const faixa = F.faixas > 1 ? (i % F.faixas) / (F.faixas - 1) - 0.5 : 0, u = (acaso(i, 61) + T * v * (0.85 + 0.3 * acaso(i, 62))) % 1, d0 = u * L, d1 = Math.min(L, d0 + F.comp * (0.7 + 0.6 * acaso(i, 63)) * Math.min(L, 900 * z)), dentro = d0 < frente && d1 - d0 > 4; if (!dentro) { poe(a, "d", ""); poe(b, "d", ""); return; }
          const ps = Array.from({ length: 9 }, (_, j) => { const d = d0 + ((d1 - d0) * j) / 8, k = d / L, { p } = c.em(d), q0 = c.em(d - 45 * z).p, q1 = c.em(d + 45 * z).p, dl = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, dir = [(q1[0] - q0[0]) / dl, (q1[1] - q0[1]) / dl], abre = 0.45 + 0.55 * Math.sin(Math.PI * limitar(k, 0.02, 0.98)), lado = faixa * larg * z * abre + (F.onda ? Math.sin(d / (34 * z) - T * 5 + i) * 11 * z : liquido ? 0 : Math.sin(d / (120 * z) + i * 1.7) * 5 * z); return [p[0] - dir[1] * lado, p[1] + dir[0] * lado]; }), D = linhaD(ps), k = (d0 + d1) / 2 / L, op = limitar(Math.min(u, 1 - u) * 7, 0, 1);
          poe(a, "d", D); poe(b, "d", D); poe(b, "stroke", liquido ? P.mescla(c1, C.claro, 0.6) : tom(c1, c2, k)); poe(a, "stroke-opacity", f2(0.35 * op)); poe(b, "stroke-opacity", f2(0.95 * op));
        });
      };
    },
  };

  // ---------- Multidão ----------
  function pintorDaMultidao(e, m, tela, C) {
    const o = e.o, N = o.quantidade, q = tela.getContext("2d"), esc = tela.width / m.w, altas = new Set(Array.isArray(o.destaque) ? o.destaque.map((i) => i - 1) : []), plano = e.plano;
    // Filas em profundidade: as de trás são menores e mais juntas. A quantidade pedida é a desenhada.
    const filas = Math.max(1, Math.round(Math.sqrt((N * m.h * 0.9) / m.w))), pesos = Array.from({ length: filas }, (_, i) => 1 / (0.55 + 0.45 * (filas === 1 ? 1 : i / (filas - 1)))), soma = pesos.reduce((a, b) => a + b, 0); let resto = N, acum = 0; const lugares = [];
    pesos.forEach((p, i) => { acum += p; const n = i === filas - 1 ? resto : Math.min(resto, Math.round((N * acum) / soma) - (N - resto)); resto -= n; const k = filas === 1 ? 1 : i / (filas - 1), w = m.w * (0.72 + 0.28 * k), passo = w / Math.max(1, n); for (let j = 0; j < n; j++) lugares.push({ x: m.w / 2 - w / 2 + passo * (j + 0.5), y: m.h * (0.2 + 0.72 * (filas === 1 ? 0.8 : k)), t: 1, passo, fila: i }); });
    const maior = Math.max(...lugares.map((l) => l.passo)), lado = Math.min(Math.max(maior * 1.7, (m.h / filas) * 1.35), m.h * 0.9); lugares.forEach((l) => { l.t = lado * (0.62 + 0.38 * (filas === 1 ? 1 : l.fila / (filas - 1))); });
    if (!altas.size && o.destaque) { const c = lugares.map((l, i) => [Math.hypot(l.x - m.w / 2, (l.y - m.h * 0.62) * 1.6), i]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < Math.min(N, o.destaque); i++) altas.add(c[i][1]); }
    const carimbo = (x3) => { const c = document.createElement("canvas"), px = Math.min(700, Math.max(24, Math.round(lado * esc))); c.width = c.height = px; e.motor.pintar(c, x3, x3.duracao * 0.9, { sombra: false, fundo: false }); return c; }; let normal = null, forte = null, chave = "";
    const limpa = () => { normal = forte = null; chave = ""; }; [e.x3, e.x3b].forEach((x) => x.pronto && x.pronto.then(limpa)); if (plano) throw erro("a multidão usa um objeto 3d-….");
    return (s) => {
      const k = Math.round(s.traco * 500) / 500; if (`${k}` === chave) return false; chave = `${k}`; if (!normal) { normal = carimbo(e.x3); forte = carimbo(e.x3b); } q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, tela.width, tela.height); q.scale(esc, esc); const sobe = freada(limitar((k - 0.7) / 0.3, 0, 1));
      lugares.forEach((l, i) => { const chega = freada(limitar((limitar(k / 0.7, 0, 1) * (filas + 2) - l.fila) / 2, 0, 1)); if (chega < 0.01) return; const alto = altas.has(i), t = l.t * (alto ? 1 + 0.35 * sobe : 1) * (0.5 + 0.5 * chega); q.globalAlpha = chega * (alto || !altas.size ? 1 : 1 - 0.35 * sobe); q.fillStyle = alfa(C.tinta, 0.35); q.beginPath(); q.ellipse(l.x, l.y + l.t * 0.42, t * 0.26, t * 0.07, 0, 0, 7); q.fill(); q.drawImage(alto && sobe > 0.02 ? forte : normal, l.x - t / 2, l.y + l.t * 0.44 - t * 0.94, t, t); }); q.globalAlpha = 1; return true;
    };
  }
  const multidao = { medida: (e, o) => ({ html: true, w: o.w, h: o.h }), desenho: Object.assign((e, m, no, C, r) => { const c = document.createElement("canvas"), k = Math.min(2, r.zoomMaximo()); c.width = Math.round(m.w * k); c.height = Math.round(m.h * k); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; no.appendChild(c); const p = pintorDaMultidao(e, m, c, C); return (s) => p(s); }, { naTela: pintorDaMultidao }) };

  /** Prende um nome, e às vezes um número, a uma parte. Devolve o id da etiqueta. */
  const presa = (f) => (alvo, o, ref, extra) => {
    const { api, novo, achar, centro, limites, escalaEm, valor, els } = f, a = achar(alvo), id = o.id || `${extra}-${nomeSeguro(alvo)}`, e = novo("etiqueta", id, { x: f.W / 2, y: f.H / 2, cor: extra === "medidor" ? "alerta" : "escolha", ...o, fixo: true, camada: 5 }, {}); if (a.tipo === "seta") throw f.erro(`"${alvo}" é uma seta. Use o texto dela.`);
    e.alvo = (t) => { const b = limites(alvo, t); return { p: centro(alvo, t), w: b.w, h: b.h }; }; e.dono = a.pai ? (t) => { const b = limites(a.pai.id, t); return { p: centro(a.pai.id, t), w: b.w, h: b.h }; } : null; e.temTexto = ["caixa", "ficha", "bloco", "rotulo"].includes(a.tipo); e.ler = (t) => valor(e.valor, t); e.vizinhos = () => [...els.values()].filter((q) => q !== e && q.tipo === "etiqueta" && q.lugar).map((q) => q.lugar.caixa);
    if (ref !== undefined) api.mostrar(id, ref); return id;
  };
  Cena.comando("rotular", (f) => { const p = presa(f); /** Nome preso a uma parte, com linha que acompanha giro e câmera. o: texto, apoio, cor, lado, id. */ return (alvo, o, ref) => { if (!o || !o.texto) throw f.erro(`o rótulo de "${alvo}" precisa de texto.`); return p(alvo, o, ref, "rotulo"); }; }, { etiqueta });
  Cena.comando("medir", (f) => { const p = presa(f); /** Medidor preso a uma parte. O número é sempre de quem escreve a cena. o: valor, unidade, de, min, max (com ele, há um mostrador), apoio, casas, cor. */ return (alvo, o, ref) => {
    if (!o || !num(o.valor)) throw f.erro(`o medidor de "${alvo}" precisa de valor, um número com fonte. O kit nunca inventa medida.`); if (num(o.max) && !(o.valor <= o.max && o.valor >= (o.min || 0))) throw f.erro(`o medidor de "${alvo}" vai de ${o.min || 0} a ${o.max} e recebeu ${o.valor}.`); const id = p(alvo, o, undefined, "medidor"), e = f.achar(id); e.valor.v0 = num(o.de) ? o.de : o.min || 0; e.alvos.push(o.valor); if (ref !== undefined) { f.api.mostrar(id, ref); f.trecho(e.valor, f.quando(ref) + 0.3, f.D.slow, f.para(o.valor), f.E.enter); } else e.valor.v0 = o.valor; return id; }; });
  Cena.comando("fluir", (f) => /** Ar, calor, energia ou líquido por partes com nome, elementos ou pontos. o: por, tipo, cor, quantidade, largura, velocidade. */ (id, o, ref) => {
    o = { tipo: "ar", ...o }; if (!FLUXOS[o.tipo]) throw f.erro(`o fluxo "${o.tipo}" não existe. Use ${Object.keys(FLUXOS).join(", ")}.`); if (!Array.isArray(o.por) || o.por.length < 2) throw f.erro(`o fluxo "${id}" precisa de por: uma lista com dois ou mais elementos, partes ou pontos.`); o.por.forEach((p) => typeof p === "string" && f.achar(p));
    const e = f.novo("fluxo", id, { x: f.W / 2, y: f.H / 2, ...o, fixo: true, camada: 1 }, {}); e.rota = (t) => { const ps = o.por.map((p) => (typeof p === "string" ? f.centro(p, t) : [p[0], p[1], p[2] || 0])); return curva(ps); }; e.desde = () => (e.opacidade.segs[0] ? e.opacidade.segs[0].at : 0); if (ref !== undefined) f.api.mostrar(id, ref, { dur: 1 }); return id;
  }, { fluxo });
  Cena.comando("multidao", (f) => /** Muitas cópias do mesmo objeto, na quantidade informada. o: x, y, w, h, objeto, quantidade, destaque (quantas, ou quais posições), cor, rotulo. */ (id, o, ref) => {
    if (id !== null && typeof id === "object") { ref = o; o = id; id = o.id || "multidao"; } o = { x: f.area.x, y: f.area.y, w: f.area.w, h: f.area.h * 0.8, ...o }; if (!Number.isInteger(o.quantidade) || o.quantidade < 1 || o.quantidade > 5000) throw f.erro(`a multidão "${id}" precisa de quantidade: um número inteiro de 1 a 5000.`); if (typeof o.objeto !== "string") throw f.erro(`a multidão "${id}" precisa de objeto: o id de um item 3D do catálogo.`);
    const n = /^3d-/.test(o.objeto) ? o.objeto : `3d-${o.objeto}`, e = f.novo("multidao", id, o, {}), c = P.cores(false)[o.cor || "real"]; e.motor = P.motorDoObjeto(n, `Cena, "${id}"`); const abre = (cores) => e.motor.criar(n, { tema: "noite", fundo: false, sombra: false, giro: o.giro, inclinacao: o.inclinacao === undefined ? 14 : o.inclinacao, cores }); e.x3 = abre({ principal: g.InteiroPaleta.paleta("noite").principal, ...o.cores }); /* de longe, a roupa apagada do elenco sumiria */ e.x3b = abre({ principal: c, corpo: c, azul: c, apoio: c, ouro: c });
    if (o.rotulo) f.api.rotulo(`${id}-rotulo`, { x: o.x, y: o.y + o.h / 2 + f.tipo.caption, texto: o.rotulo, f: f.tipo.niveis.rotulo.max, peso: 800 }); if (ref !== undefined) { f.api.mostrar(id, ref, { dur: 1.4 }); if (o.rotulo) f.api.mostrar(`${id}-rotulo`, f.quando(ref) + 1); } return id;
  }, { multidao });
  const PESSOA = 1.75;
  Cena.comando("escala", (f) => /** Põe objetos lado a lado, no mesmo chão, no tamanho real. quem: nomes de objetos da cena; "pessoa" entra sozinha com 1,75 m. o: medidas { nome: metros } (obrigatórias), x, y, w, h. */ (quem, o, ref) => {
    o = { ...o }; if (!Array.isArray(quem) || quem.length < 2) throw f.erro('a escala compara dois ou mais objetos: cena.escala(["pessoa", "rack"], { medidas: { rack: 2.2 } }).'); const { api, els, area, tipo } = f, x = o.x === undefined ? area.x : o.x, y = o.y === undefined ? area.y : o.y, w = o.w || area.w * 0.94, h = o.h || area.h * 0.84, alturas = quem.map((id) => { const v = (o.medidas || {})[id] ?? (els.get(id) && els.get(id).o.altura) ?? (id === "pessoa" ? PESSOA : undefined); if (!num(v) || v <= 0) throw f.erro(`falta a altura real de "${id}", em metros: medidas: { ${id}: … }.`); return v; });
    quem.forEach((id) => { if (!els.has(id)) { if (id !== "pessoa") f.achar(id); api.objeto(id, { x, y, w: 400, h: 640, objeto: "3d-geral-pessoa-generica", giro: -12, inclinacao: f.tresD ? 0 : 6 }); } if (f.achar(id).tipo !== "objeto") throw f.erro(`"${id}" não é um objeto do catálogo, e a escala só compara objetos.`); });
    // Quanto cada objeto mede no desenho dele, para todos saírem com os mesmos px por metro.
    const at = ref === undefined ? 0 : f.quando(ref), ds = quem.map((id) => { const e = f.achar(id), m = f.medida(e), z = e.x3.tamanho; if (!z) throw f.erro(`"${id}" não tem medida própria e não entra na escala.`); if (!f.tresD) { const p = e.motor.projetar(e.x3, null, e.x3.duracao * 0.9, { proporcao: m.w / m.h }); return { e, alto: p.alto * m.h, larg: p.w * m.w, dy: p.y * m.h }; } const a = ((e.x3.giro || 0) * Math.PI) / 180, lx = Math.abs(z.x * Math.cos(a)) + Math.abs(z.z * Math.sin(a)), k = Math.min(m.w / lx, m.h / z.y) / 1.14; return { e, alto: z.y * k, larg: lx * k, dy: 0 }; });
    const fr = tipo.niveis.rotulo.max, vao = f.vertical ? 50 : 90, cabe = ds.map((d, i) => (d.larg / d.alto) * alturas[i]), pxm = Math.min((h - fr * 1.6) / Math.max(...alturas), (w - vao * quem.length) / cabe.reduce((a, b) => a + b, 0)), total = cabe.reduce((a, b) => a + b * pxm + vao, -vao), chao = y + h / 2; let cx = x - total / 2; const nomes = [];
    ds.forEach((d, i) => { const L = cabe[i] * pxm, A = alturas[i] * pxm, k = A / d.alto, id = quem[i]; f.trecho(d.e.escala, at, 0, () => k); f.trecho(d.e.x, at, 0, () => cx0 + L / 2); f.trecho(d.e.y, at, 0, () => chao - A / 2 - d.dy * k); const cx0 = cx; const t = `${id}-altura`, v = `${alturas[i].toLocaleString("pt-BR", { maximumFractionDigits: 2 })} m`; api.tracado(`${t}-regua`, { x: cx0 - 14, y: chao, cor: "texto2", largura: 6, pontos: [[0, 0], [0, -A]] }); api.rotulo(t, { x: cx0 + L / 2, y: chao - A - fr * 0.75, texto: v, f: fr, peso: 900 }); nomes.push(id, `${t}-regua`, t); cx += L + vao; });
    api.tracado(`${quem.join("-")}-chao`, { x, y: chao, cor: "escolha", largura: 8, pontos: [[-total / 2 - 30, 0], [total / 2 + 30, 0]] }); nomes.unshift(`${quem.join("-")}-chao`); if (ref !== undefined) api.mostrar(nomes, at, { intervalo: 0.12 }); return nomes;
  });
})(typeof window === "undefined" ? globalThis : window);
