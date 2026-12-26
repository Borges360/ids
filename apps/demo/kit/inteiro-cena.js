// INTEIRO Motion — cena contínua: o que está na tela tem estado, e cada gesto parte de onde as coisas estão.
// Carregue depois de inteiro-pecas.js e inteiro-fala.js. Para o palco 3D, some os arquivos do catálogo 3D e inteiro-cena-3d.js.
//
//   window.__timelines["minha-cena"] = InteiroCena.compor("#palco", { dimensao: "2d", fala }, (cena) => {
//     cena.caixa("app", { x: 480, y: 540, titulo: "Aplicativo" });
//     cena.caixa("banco", { x: 1440, y: 540, titulo: "Banco" });
//     cena.seta("pede", { de: "app", ate: "banco", tipo: "pedido", texto: "consulta" });
//     cena.mostrar(["app", "banco"], "f1:aplicativo");      // no instante em que a palavra é dita
//     cena.mostrar("pede", "f1:pede");                      // a seta se desenha
//     cena.mover("banco", { y: 760 }, "f2:desce");          // a seta acompanha
//     cena.camera("banco", "f2:perto");
//   });
//
// Como funciona: cada propriedade de cada elemento é uma faixa de trechos no tempo. O valor de partida de um trecho é o que
// a faixa vale naquele instante, resolvido na hora de pintar, e não na hora de escrever. Por isso a ordem das linhas não
// importa, um gesto pode interromper outro sem salto, e qualquer quadro pode ser pedido em qualquer ordem.
// Coordenadas em px do quadro, x e y no centro do elemento; z (px, para a frente) só tem efeito no palco 3D.
(function (g) {
  "use strict";
  const M = g.InteiroMotion, P = g.InteiroPecas;
  if (!P) throw new Error("INTEIRO Cena: carregue assets/inteiro-pecas.js antes de assets/inteiro-cena.js");
  const { el, largura, quebrar, caber, limitar } = P, mistura = (a, b, k) => (k >= 1 ? b : k <= 0 ? a : a + (b - a) * k), /* termina exatamente no alvo */ D = M.dur, E = M.ease, T0 = M.tokens;
  const erro = (m) => P.erro("Cena", m), num = (v) => typeof v === "number" && Number.isFinite(v), lista = (v) => (Array.isArray(v) ? v : [v]);

  // ---------- Cor ----------
  const rgb = (hex) => { const m = /^#([0-9a-f]{6})/i.exec(hex); if (!m) throw erro(`a cor "${hex}" não é um token resolvido.`); const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hexa = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
  /** Nome de cor do catálogo ("escolha", "ok", "perigo", "info", "alerta", "real", "neutro"…) → hexadecimal. */
  function cor(nome) { const C = P.cores(); if (typeof C[nome] !== "string") throw erro(`a cor "${nome}" não existe. Opções: ${Object.keys(C).filter((k) => typeof C[k] === "string").join(", ")}.`); return C[nome]; }
  const tom = (a, b, k) => (k <= 0 ? a : k >= 1 ? b : hexa(rgb(a).map((v, i) => mistura(v, rgb(b)[i], k))));

  // ---------- Faixa: o valor de uma propriedade ao longo do tempo ----------
  let ordem = 0;
  const faixa = (v0) => ({ v0, segs: [], sujo: false });
  /** em(v, k, t): valor do trecho, com v = valor na partida, k = progresso com a curva e t = instante, parado no fim do trecho. */
  function trecho(f, at, dur, em, curva) { f.segs.push({ at, dur, em, curva: curva || E.standard, n: ordem++ }); f.sujo = true; }
  function valor(f, t, antes) {
    if (f.sujo) { f.segs.sort((a, b) => a.at - b.at || a.n - b.n); f.sujo = false; }
    let v = f.v0;
    for (let i = 0; i < f.segs.length; i++) {
      const s = f.segs[i], prox = f.segs[i + 1]; if (antes ? s.at >= t : s.at > t) break;
      const q = Math.min(t, s.at + s.dur, prox ? prox.at : Infinity);
      v = s.em(v, q < s.at + s.dur ? s.curva((q - s.at) / s.dur) : 1, q);
    }
    return v;
  }
  const para = (alvo) => (v, k) => mistura(v, alvo, k);

  // ---------- Caminho: pontos [x, y, z] com o comprimento acumulado ----------
  function caminho(pontos) {
    const ac = [0]; for (let i = 1; i < pontos.length; i++) ac.push(ac[i - 1] + Math.hypot(...pontos[i].map((v, j) => v - pontos[i - 1][j])));
    const total = ac[ac.length - 1];
    /** Ponto a uma distância do começo, com a direção do trecho. */
    const em = (d) => { d = limitar(d, 0, total); let i = 1; while (i < ac.length - 1 && ac[i] < d) i++; const a = pontos[i - 1], b = pontos[i] || a, L = ac[i] - ac[i - 1], u = L ? (d - ac[i - 1]) / L : 0; return { p: a.map((v, j) => mistura(v, b[j], u)), dir: L ? a.map((v, j) => (b[j] - v) / L) : [1, 0, 0] }; };
    /** Pontos entre duas distâncias. */
    const entre = (a, b) => [em(a).p, ...pontos.filter((_, i) => ac[i] > a + 0.01 && ac[i] < b - 0.01), em(b).p];
    return { total, em, entre };
  }
  const v3 = (p) => { if (!Array.isArray(p) || p.length < 2 || !p.every(num)) throw erro(`o ponto ${JSON.stringify(p)} deveria ser [x, y] ou [x, y, z].`); return [p[0], p[1], p[2] || 0]; };
  const quad = (a, c, b, n) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return a.map((v, j) => (1 - u) * (1 - u) * v + 2 * u * (1 - u) * c[j] + u * u * b[j]); });
  /** Linha quebrada com os cantos arredondados. */
  function arredonda(ps, raio) {
    if (ps.length < 3) return ps; const s = [ps[0]];
    for (let i = 1; i < ps.length - 1; i++) { const [a, b, c] = [ps[i - 1], ps[i], ps[i + 1]], la = Math.hypot(...b.map((v, j) => v - a[j])), lc = Math.hypot(...b.map((v, j) => v - c[j])), r = Math.min(raio, la / 2, lc / 2); if (r < 1) { s.push(b); continue; } s.push(...quad(b.map((v, j) => v + ((a[j] - v) * r) / la), b, b.map((v, j) => v + ((c[j] - v) * r) / lc), 8)); }
    s.push(ps[ps.length - 1]); return s;
  }

  // ---------- Peças: medida e validação de cada tipo ----------
  const TIPOS_DE_SETA = { poder: { cor: "escolha", alcance: 1 }, pedido: { cor: "escolha", alcance: 1, traco: [18, 14] }, recusa: { cor: "perigo", alcance: 0.8 } };
  const SINAIS = { certo: "ok", errado: "perigo" }, LADOS = { cima: [0, -1], baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0] };
  const pede = (o, id, nomes) => nomes.forEach((n) => { if (!num(o[n])) throw erro(`"${id}" precisa de ${n}, em px.`); });
  /** Maior tamanho em que todas as versões do texto cabem em `linhas` linhas. */
  const cabem = (vs, f, w, linhas, id) => { const m = vs.map((s) => (s ? caber(s, f, w, linhas, `Cena, "${id}"`) : { f, linhas: [] })), fm = Math.min(...m.map((x) => x.f)); return { f: fm, vs: vs.map((s) => quebrar(s, fm, w)) }; };
  /** Mede o elemento e devolve o que os palcos precisam para desenhá-lo. Refaz se um texto novo for declarado. */
  const MEDIDA = {
    caixa(e, o, t) {
      const w = o.w || 320, h = o.h || 170, dentro = w - 40, ti = e.campos.titulo, te = e.campos.texto, temTi = ti.vs.some(Boolean), temTe = te.vs.some(Boolean), livre = h - 32;
      const T1 = temTi ? cabem(ti.vs, o.f || Math.round(t.caption * 1.1), dentro, temTe || livre < 90 ? 1 : 2, e.id) : null, a1 = T1 ? T1.f * 1.25 * Math.max(...T1.vs.map((l) => l.length)) : 0;
      const n2 = Math.max(1, Math.floor((livre - a1) / (T0.type.floor * 1.25))), T2 = temTe ? cabem(te.vs, Math.max(T0.type.floor, Math.round((o.f || t.caption) * 0.92)), dentro, n2, e.id) : null, a2 = T2 ? T2.f * 1.25 * Math.max(...T2.vs.map((l) => l.length)) : 0;
      if (a1 + a2 > livre + 1) throw erro(`os textos de "${e.id}" pedem ${Math.ceil(a1 + a2 + 32)} px de altura e a caixa tem ${h}. Aumente h ou corte palavras.`);
      return { w, h, r: o.r === undefined ? 14 : o.r, titulo: T1 && { ...T1, y: -(a1 + a2) / 2, alto: a1 }, texto: T2 && { ...T2, y: -(a1 + a2) / 2 + a1, alto: a2 } };
    },
    ficha(e, o, t) { const f = o.f || t.caption, vs = e.campos.texto.vs, h = o.h || Math.round(f * 1.9), w = o.w || Math.ceil(Math.max(h, ...vs.map((s) => largura(s, f, o.mono) + f * 1.3))); vs.forEach((s) => { if (largura(s, f, o.mono) > w - f * 0.6) throw erro(`"${s}" não cabe na ficha "${e.id}" de ${w} px. Tire w ou corte letras.`); }); return { w, h, r: h / 2, f }; },
    rotulo(e, o, t) { const f = o.f || t.caption, vs = e.campos.texto.vs.map((s) => String(s).split("\n").flatMap((l) => (o.w ? quebrar(l, f, o.w) : [l]))); return { f, vs, w: o.w || Math.ceil(Math.max(1, ...vs.flat().map((l) => largura(l, f, o.voz === "machine")))), h: Math.ceil(Math.max(...vs.map((l) => l.length)) * f * 1.25) }; },
    ponto(e, o) { const r = o.r || 14; return { w: 2 * r, h: 2 * r, r }; },
    sinal(e, o) { const w = o.tam || 96; return { w, h: w }; },
    objeto(e, o) { return { w: o.w || 320, h: o.h || o.w || 320 }; },
    contador(e, o, t) { const f = o.f || t.title, s = formato(e), w = Math.ceil(Math.max(...alvos(e).map((v) => s(v).length)) * f * 0.62), fr = t.caption; return { f, fr, w: o.w || Math.ceil(Math.max(w, o.rotulo ? largura(o.rotulo, fr) * 1.1 + 8 : 0)), h: Math.ceil(f * 1.2 + (o.rotulo ? fr * 1.4 : 0)) }; },
    barra(e, o, t) { const f = t.caption; return { w: o.w || 640, h: o.h || 32, f, topo: o.rotulo || o.numero !== false ? f * 1.45 : 0 }; },
    terminal(e, o) {
      const f = o.f || T0.type.floor + 2, cols = Math.max(12, ...e.linhas.map((l) => l.texto.length + 1)), barra = Math.round(f * 1.9), passo = f * 1.5, w = o.w || Math.ceil(cols * f * 0.6 + 72), h = o.h || Math.ceil(barra + 36 + e.linhas.length * passo);
      if (cols * f * 0.6 + 56 > w) throw erro(`uma linha de "${e.id}" tem ${cols - 1} letras e não cabe em ${w} px. Quebre a linha ou aumente w.`);
      if (barra + 28 + e.linhas.length * passo > h) throw erro(`as ${e.linhas.length} linhas de "${e.id}" não cabem em ${h} px. Aumente h ou use menos linhas.`);
      return { f, barra, passo, w, h };
    },
    seta(e, o, t) { return { f: o.f || t.caption }; },
  };
  const alvos = (e) => [e.valor.v0, ...e.alvos];
  /** Número em pt-BR com as casas que os próprios valores usam. */
  const formato = (e) => P.formatador(alvos(e), { casas: e.o.casas, prefixo: e.o.prefixo, sufixo: e.o.sufixo });

  // ---------- Roteiro: elementos, gestos e o estado em qualquer instante. Não usa DOM nem GSAP. ----------
  function roteiro(o) {
    o = o || {}; const W = o.largura || 1920, H = o.altura || 1080, vertical = H > W * 1.05, tipo = vertical ? T0.type.portrait : T0.type.landscape, fala = o.fala || null, dim = o.dimensao || "2d", tresD = dim === "3d", els = new Map();
    const cam = { x: faixa(W / 2), y: faixa(H / 2), zoom: faixa(1), giro: faixa(0), inclinacao: faixa(0) };
    const sb = T0.safeBox.portrait, area = vertical ? { x: ((sb.left + sb.right) / 2) * W, y: ((sb.top + sb.bottom) / 2) * H, w: (sb.right - sb.left) * W, h: (sb.bottom - sb.top) * H } : { x: W / 2, y: H / 2, w: W, h: H };
    let fim = 0, fundo = 0, legendas = null;

    /** Instante de uma referência: segundos ou uma palavra da narração ("frase:palavra"). */
    function quando(ref) {
      let t = ref;
      if (typeof ref === "string") { if (!fala) throw erro(`"${ref}" aponta para a narração, mas a cena não recebeu fala. Passe fala: InteiroFala.criar({ cues, palavras }).`); t = fala.quando(ref); }
      if (!num(t)) throw erro(`o instante "${ref}" não é um número nem uma referência da narração.`);
      if (t < -0.3) throw erro(`"${ref}" cai ${Math.abs(t).toFixed(2)} s antes do começo da cena. Confira "desde" na fala.`);
      if (o.segundos && t > o.segundos + 0.01) throw erro(`"${ref}" cai em ${t.toFixed(2)} s e a cena tem ${o.segundos} s.`);
      return Math.max(0, t);
    }
    /** A câmera enquadra, não rodopia: giro e inclinação têm limite (safety, "câmera girando fica de fora"). */
    const angulo = (n, v) => { const [a, b] = n === "giro" ? [-40, 40] : [-10, 50]; if (!(v >= a && v <= b)) throw erro(`${n} da câmera vai de ${a} a ${b} graus e recebeu ${v}.`); return v; };
    const marca = (t) => { if (Number.isFinite(t)) fim = Math.max(fim, t); return t; };
    if (tresD) { cam.giro.v0 = angulo("giro", o.giro === undefined ? -10 : o.giro); cam.inclinacao.v0 = angulo("inclinacao", o.inclinacao === undefined ? 8 : o.inclinacao); }
    const achar = (id) => { const e = els.get(id); if (!e) throw erro(`o elemento "${id}" não existe na cena. Existem: ${[...els.keys()].join(", ") || "nenhum"}.`); return e; };
    /** Aplica o gesto a um ou a vários elementos, com intervalo entre eles. Devolve o instante em que o último termina. */
    const cada = (ids, ref, op, fn) => { const at = quando(ref), passo = op.intervalo === undefined ? T0.stagger.item : op.intervalo; let t = at; lista(ids).forEach((id, i) => { t = Math.max(t, fn(achar(id), at + i * passo)); }); return marca(t); };

    function novo(tipoDe, id, op, campos) {
      if (typeof id !== "string" || !id) throw erro(`a peça ${tipoDe} precisa de um nome.`);
      if (els.has(id)) throw erro(`já existe um elemento "${id}".`);
      op = { ...op };
      const e = { id, tipo: tipoDe, o: op, campos: {}, linhas: [], alvos: [], fixo: Boolean(op.fixo), camada: op.camada || 0,
        x: faixa(op.x || 0), y: faixa(op.y || 0), z: faixa(op.z || 0), escala: faixa(op.escala || 1), giro: faixa(op.rotacao || 0), opacidade: faixa(op.visivel ? 1 : 0), traco: faixa(op.visivel ? 1 : 0), entrada: [], realce: faixa(0), corRealce: faixa(cor("escolha")), cor: faixa(cor(op.cor || PADRAO[tipoDe] || "texto")), valor: faixa(0), tempo: faixa(op.t0 || 0) };
      Object.entries(campos || {}).forEach(([n, v]) => { e.campos[n] = { vs: [v === undefined ? "" : String(v)], trocas: [] }; });
      els.set(id, e); return e;
    }
    const PADRAO = { ponto: "escolha", barra: "escolha", caixa: "neutro", ficha: "neutro", terminal: "borda" };
    const medida = (e) => { if (!e.m) e.m = MEDIDA[e.tipo](e, e.o, tipo); return e.m; };
    const visivel = (e, t, antes) => valor(e.opacidade, t, antes);

    // ---------- Posição, com trava para referência circular ----------
    function centro(id, t) { const e = achar(id); if (e.tipo === "seta") throw erro(`"${id}" é uma seta e não tem posição própria.`); if (++fundo > 40) { fundo = 0; throw erro(`as posições de "${id}" e de quem o leva dependem uma da outra.`); } const p = [valor(e.x, t), valor(e.y, t), valor(e.z, t)]; fundo--; return p; }
    function ancora(ref, rumo, lado, t, folga) {
      if (Array.isArray(ref)) return v3(ref);
      const e = achar(ref), c = centro(ref, t), m = medida(e), k = valor(e.escala, t), hw = (m.w * k) / 2 + folga, topo = e.tipo === "barra" ? m.topo * k : 0, hh = (m.h * k) / 2 + folga;
      if (lado) { const d = LADOS[lado]; if (!d) throw erro(`o lado "${lado}" não existe. Use cima, baixo, esquerda ou direita.`); return [c[0] + d[0] * hw, c[1] + d[1] * hh - (d[1] < 0 ? topo : 0), c[2]]; }
      const dx = rumo[0] - c[0], dy = rumo[1] - c[1], L = Math.hypot(dx, dy); if (L < 1) return c;
      const q = e.tipo === "ponto" || e.tipo === "sinal" ? hw / L : Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity), u = Math.min(q, 0.49);
      return [c[0] + dx * u, c[1] + dy * u, c[2]];
    }
    /** Percurso inteiro de uma seta no instante t: as pontas acompanham os elementos. */
    function percursoDaSeta(e, t) {
      const { de, ate, curva = 0, saiPor, chegaPor } = e.o, folga = e.o.folga === undefined ? 14 : e.o.folga, meio = (e.o.pontos || []).map(v3), meioDe = (r) => (Array.isArray(r) ? v3(r) : centro(r, t)), A = meioDe(de), B = meioDe(ate);
      let ps;
      if (meio.length) ps = arredonda([ancora(de, meio[0], saiPor, t, folga), ...meio, ancora(ate, meio[meio.length - 1], chegaPor, t, folga)], 40);
      else { const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, c = [(A[0] + B[0]) / 2 + ((B[1] - A[1]) / L) * 2 * curva, (A[1] + B[1]) / 2 - ((B[0] - A[0]) / L) * 2 * curva, (A[2] + B[2]) / 2], a = ancora(de, curva ? c : B, saiPor, t, folga), b = ancora(ate, curva ? c : A, chegaPor, t, folga); ps = curva ? quad(a, c, b, 40) : [a, b]; }
      const todo = caminho(ps), k = TIPOS_DE_SETA[e.o.tipo].alcance; return k < 1 ? caminho(todo.entre(0, todo.total * k)) : todo;
    }
    /** Percurso de um viajante ou da câmera: o nome de uma seta, ou uma lista de elementos e pontos. */
    function percurso(por, t) {
      if (typeof por === "string") { const e = achar(por); if (e.tipo !== "seta") throw erro(`"${por}" não é uma seta. Para passar por elementos, use uma lista: ["${por}", …].`); return percursoDaSeta(e, t); }
      return caminho(arredonda(por.map((p) => (typeof p === "string" ? centro(p, t) : v3(p))), 60));
    }
    const conferePercurso = (por, quem) => { if (typeof por === "string") { const e = achar(por); if (e.tipo === "seta" && (e.o.de === quem || e.o.ate === quem)) throw erro(`a seta "${por}" está presa a "${quem}", que não pode andar por ela.`); } else if (!Array.isArray(por) || por.length < 2) throw erro("o percurso é o nome de uma seta ou uma lista com dois ou mais elementos ou pontos."); else por.forEach((p) => (typeof p === "string" ? achar(p) : v3(p))); return por; };
    const eixo = (por, i, de, ate) => (_, k, t) => { const c = percurso(por, t); return c.em(c.total * mistura(de, ate, k)).p[i]; };

    /** Caixa que envolve os elementos no instante t. */
    function limites(ids, t) {
      const b = [Infinity, Infinity, -Infinity, -Infinity], põe = (x, y, X, Y) => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], X); b[3] = Math.max(b[3], Y); };
      lista(ids).forEach((id) => { const e = achar(id); if (e.tipo === "seta") { const c = percursoDaSeta(e, t); c.entre(0, c.total).forEach((p) => põe(p[0], p[1], p[0], p[1])); return; } const p = centro(id, t), m = medida(e), k = valor(e.escala, t) / 2; põe(p[0] - m.w * k, p[1] - m.h * k - (m.topo || 0) * 2 * k, p[0] + m.w * k, p[1] + m.h * k); });
      return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, w: b[2] - b[0], h: b[3] - b[1] };
    }

    // ---------- Estado ----------
    /** Texto de um campo no instante t: qual versão está na tela e com que opacidade. O antigo sai antes de o novo entrar. */
    function campo(c, t) {
      const sai = D.snap, entra = D.fast; let i = 0, a = 1;
      for (const s of c.trocas) { if (t < s.at) break; const q = t - s.at; if (s.i === i) continue; if (q < sai) { a *= 1 - E.exit(q / sai); break; } i = s.i; a = E.enter(limitar((q - sai) / entra, 0, 1)); }
      return { i, a };
    }
    function tempoDoObjeto(e, t) {
      if (e.tempo.segs.length || e.o.parado) return valor(e.tempo, t);
      const s = e.opacidade.segs[0], q = (e.o.t0 || 0) + Math.max(0, t - (e.o.visivel ? 0 : s ? s.at : Infinity)); // sem ordem própria, toca uma vez a partir de quando aparece
      return Number.isFinite(q) ? (e.x3 && e.x3.continuo ? q : Math.min(q, duracao(e))) : e.o.t0 || 0;
    }
    const duracao = (e) => (e.x3 ? e.x3.duracao : 4);
    function estado(id, t) {
      const e = typeof id === "string" ? achar(id) : id, s = { opacidade: limitar(visivel(e, t), 0, 1), traco: limitar(valor(e.traco, t), 0, 1), escala: valor(e.escala, t), giro: valor(e.giro, t), realce: valor(e.realce, t), corRealce: valor(e.corRealce, t), cor: valor(e.cor, t), campos: {} };
      if (e.tipo === "seta") s.percurso = percursoDaSeta(e, t);
      else { [s.x, s.y, s.z] = centro(e.id, t); for (const n of e.entrada) if (t >= n.at && t < n.at + n.dur) s.y += n.dist * (1 - E.enter((t - n.at) / n.dur)) * (1 - visivel(e, n.at, true)); }
      for (const n in e.campos) s.campos[n] = campo(e.campos[n], t);
      if (e.tipo === "contador" || e.tipo === "barra") s.valor = valor(e.valor, t);
      if (e.tipo === "objeto") s.tempo = tempoDoObjeto(e, t);
      if (e.linhas.length) s.linhas = e.linhas.map((l) => limitar(valor(l.opacidade, t), 0, 1));
      return s;
    }
    const camera = (t) => Object.fromEntries(Object.entries(cam).map(([n, f]) => [n, valor(f, t)]));

    const api = {
      largura: W, altura: H, vertical, dimensao: dim, tipo, fala, segundos: o.segundos, elementos: els, quando, estado, limites, medida, formato, achar,
      /** Último instante em que algo muda. */ get fim() { return fim; },
      estadoDaCamera: camera,
      /** Maior aproximação que a câmera alcança, para o desenho em canvas nascer com resolução de sobra. */
      zoomMaximo: () => Math.max(1, ...cam.zoom.segs.map((s) => valor(cam.zoom, s.at + s.dur))),

      // ---------- Peças ----------
      /** Caixa com moldura. o: x, y, w, h, titulo, texto, cor (da moldura), f, z, fixo, visivel, camada. */
      caixa(id, op) { pede(op, id, ["x", "y"]); novo("caixa", id, op, { titulo: op.titulo, texto: op.texto }); return id; },
      /** Ficha: um texto curto numa pílula que se mede sozinha. o: x, y, texto, mono, f. */
      ficha(id, op) { pede(op, id, ["x", "y"]); novo("ficha", id, op, { texto: op.texto }); return id; },
      /** Texto solto. o: x, y, texto (\n quebra a linha), f, cor, voz, peso, w (largura em que quebra). */
      rotulo(id, op) { pede(op, id, ["x", "y"]); novo("rotulo", id, op, { texto: op.texto }); return id; },
      /** Ponto, para representar algo que anda. o: x, y, r, cor. */
      ponto(id, op) { novo("ponto", id, { ...op }, {}); return id; },
      /** Seta entre elementos ou pontos. tipo: poder (cheia), pedido (tracejada), recusa (para antes e termina em X). o: de, ate, texto, curva (px), pontos, saiPor, chegaPor, folga. */
      seta(id, op) {
        op = { tipo: "poder", ...op }; if (!TIPOS_DE_SETA[op.tipo]) throw erro(`o tipo de seta "${op.tipo}" não existe. Use ${Object.keys(TIPOS_DE_SETA).join(", ")}.`);
        if (op.de === undefined || op.ate === undefined) throw erro(`a seta "${id}" precisa de "de" e "ate": o nome de um elemento ou [x, y].`);
        [op.de, op.ate].forEach((r) => (Array.isArray(r) ? v3(r) : achar(r))); (op.pontos || []).forEach(v3);
        const e = novo("seta", id, { ...op, cor: op.cor || TIPOS_DE_SETA[op.tipo].cor }, { texto: op.texto }); e.tracejado = TIPOS_DE_SETA[op.tipo].traco || null; return id;
      },
      /** Sinal de certo ou de errado, que se desenha ao aparecer. o: x, y, tipo, tam. */
      sinal(id, op) { pede(op, id, ["x", "y"]); const t = op.tipo || "certo"; if (!SINAIS[t]) throw erro(`o sinal "${t}" não existe. Use certo ou errado.`); novo("sinal", id, op, { tipo: t }); return id; },
      /** Número que conta. o: x, y, valor, rotulo, prefixo, sufixo, casas, f, cor. */
      contador(id, op) { pede(op, id, ["x", "y"]); novo("contador", id, op, {}).valor.v0 = Number(op.valor) || 0; return id; },
      /** Barra de proporção. o: x, y, w, h, valor, max (100), rotulo, numero (false esconde), prefixo, sufixo, casas, cor. */
      barra(id, op) { pede(op, id, ["x", "y"]); const e = novo("barra", id, { max: 100, ...op }, {}); if (!(e.o.max > 0)) throw erro(`a barra "${id}" precisa de max maior que zero.`); e.valor.v0 = Number(op.valor) || 0; confereBarra(e, e.valor.v0); return id; },
      /** Terminal. linhas: lista ou texto com \n; "$" comando, "+" certo, "!" erro, o resto é saída. o: x, y, nome, w, h, f. */
      terminal(id, op) {
        pede(op, id, ["x", "y"]); const e = novo("terminal", id, op, {}), ls = Array.isArray(op.linhas) ? op.linhas : String(op.linhas || "").split("\n"); if (!ls.length || !ls.some(Boolean)) throw erro(`o terminal "${id}" está sem linhas.`);
        e.linhas = ls.map((s) => { const c = "$+!".includes(s[0] || " ") ? s[0] : ""; return { tipo: c, texto: c === "+" ? `✓${s.slice(1)}` : c === "!" ? `✗${s.slice(1)}` : s, opacidade: faixa(op.visivel && op.linhasVisiveis !== false ? 1 : 0) }; }); return id;
      },
      /** Objeto do catálogo, com relógio próprio. o: x, y, w, h, objeto, t0, parado, tema, texto, valor, giro, inclinacao, aproximar, traco, cores. */
      objeto(id, op) {
        pede(op, id, ["x", "y"]); if (tresD && String(op.objeto).startsWith("2d-") && !op.fixo) throw erro(`"${op.objeto}" é plano e não entra no mundo 3D. Use um item 3d-… ou fixo: true, que o põe na frente da câmera.`);
        const m = P.motorDoObjeto(op.objeto, `Cena, "${id}"`), e = novo("objeto", id, op, {}); e.motor = m; e.plano = op.objeto.startsWith("2d-");
        const { w, h } = medida(e), abrir = { tema: op.tema || "noite", texto: op.texto, valor: op.valor, giro: op.giro, inclinacao: op.inclinacao, aproximar: op.aproximar, imagemA: op.imagemA, imagemB: op.imagemB, traco: op.traco, cores: { ...o.cores, ...op.cores }, fundo: false, ...(e.plano ? { proporcao: w / h } : {}) };
        e.montar = () => (e.x3 = m.criar(op.objeto, abrir)); e.montar(); return id;
      },

      // ---------- Gestos ----------
      /** Traz para a tela: seta e sinal se desenham; o resto assenta de baixo. o: dur, distancia (px; 0 só aparece), intervalo. */
      mostrar(ids, ref, op) {
        op = op || {};
        return cada(ids, ref, op, (e, at) => {
          const desenha = e.tipo === "seta" || e.tipo === "sinal", dur = op.dur === undefined ? (desenha ? D.deliberate : D.normal) : op.dur;
          if (desenha) { const escondido = () => visivel(e, at, true) <= 0.001; trecho(e.opacidade, at, 0, () => 1); trecho(e.traco, at, dur, (v, k) => (escondido() ? k : mistura(v, 1, k)), E.standard); return at + dur; }
          trecho(e.opacidade, at, dur, para(1), E.enter); const dist = op.distancia === undefined ? T0.settleDistance.block : op.distancia; if (dist && dur) e.entrada.push({ at, dur, dist }); return at + dur;
        });
      },
      /** Tira da tela. O elemento continua onde está e pode voltar. */
      esconder(ids, ref, op) { op = op || {}; const dur = op.dur === undefined ? D.normal * T0.exitRatio : op.dur; return cada(ids, ref, op, (e, at) => { trecho(e.opacidade, at, dur, para(0), E.exit); return at + dur; }); },
      /** Leva do estado atual até o pedido. p: x, y, z (destino), dx, dy, dz (deslocamento), escala, giro (graus), opacidade, cor. */
      mover(ids, p, ref, op) {
        op = op || {}; const dur = op.dur === undefined ? D.deliberate : op.dur, NOMES = ["x", "y", "z", "dx", "dy", "dz", "escala", "giro", "opacidade", "cor"];
        Object.entries(p).forEach(([n, v]) => { if (!NOMES.includes(n)) throw erro(`mover não conhece "${n}". Opções: ${NOMES.join(", ")}.`); if (n === "cor") cor(v); else if (!num(v)) throw erro(`${n} precisa ser um número.`); });
        return cada(ids, ref, { intervalo: 0, ...op }, (e, at) => {
          for (const [n, v] of Object.entries(p)) {
            if (e.tipo === "seta" && !["opacidade", "cor"].includes(n)) throw erro(`a seta "${e.id}" acompanha os elementos em que está presa. Mova os elementos.`);
            if (n === "cor") trecho(e.cor, at, dur, (a, k) => tom(a, cor(v), k)); else if (n[0] === "d" && n.length === 2) trecho(e[n[1]], at, dur, (a, k) => a + v * k); else trecho(e[n], at, dur, para(v));
          }
          return at + dur;
        });
      },
      /** Faz um elemento percorrer uma seta ou uma lista de elementos e pontos. Ele fica onde parou, ou some com { some: true }. o: dur, de, ate (frações), some, curva. */
      viajar(id, por, ref, op) {
        op = op || {}; const e = achar(id), at = quando(ref), dur = op.dur === undefined ? D.slow : op.dur, a = op.de === undefined ? 0 : op.de, b = op.ate === undefined ? 1 : op.ate, curva = op.linear ? E.linear : E.standard;
        if (e.tipo === "seta") throw erro("uma seta não viaja. Use um ponto, uma ficha ou um objeto."); conferePercurso(por, id);
        ["x", "y", "z"].forEach((n, i) => trecho(e[n], at, dur, eixo(por, i, a, b), curva)); trecho(e.opacidade, at, Math.min(0.12, dur / 4), para(1), E.enter);
        if (op.some) { const s = D.snap; trecho(e.opacidade, at + dur, s, para(0), E.exit); return marca(at + dur + s); } return marca(at + dur);
      },
      /** Troca o texto no lugar. texto: um valor, ou { titulo, texto } na caixa. No sinal, "certo" ou "errado". */
      escrever(id, texto, ref) {
        const e = achar(id), at = quando(ref), novos = texto !== null && typeof texto === "object" ? texto : { [e.tipo === "sinal" ? "tipo" : e.tipo === "caixa" && !e.campos.texto.vs.some(Boolean) ? "titulo" : "texto"]: texto };
        Object.entries(novos).forEach(([n, v]) => { const c = e.campos[n]; if (!c) throw erro(`"${id}" não tem o texto "${n}".${e.tipo === "contador" || e.tipo === "barra" ? " Para mudar o número, use contar." : ""}`); v = String(v); if (n === "tipo" && !SINAIS[v]) throw erro(`o sinal "${v}" não existe. Use certo ou errado.`); let i = c.vs.indexOf(v); if (i < 0) i = c.vs.push(v) - 1; c.trocas.push({ at, i }); c.trocas.sort((a, b) => a.at - b.at); });
        e.m = null; medida(e); return marca(at + D.snap + D.fast);
      },
      /** Leva o número do contador ou da barra do valor atual até o novo. */
      contar(id, v, ref, op) { op = op || {}; const e = achar(id), at = quando(ref), dur = op.dur === undefined ? D.slow : op.dur; if (e.tipo !== "contador" && e.tipo !== "barra") throw erro(`"${id}" não é contador nem barra.`); if (!num(v)) throw erro(`o valor "${v}" não é um número.`); if (e.tipo === "barra") confereBarra(e, v); e.alvos.push(v); e.m = null; trecho(e.valor, at, dur, para(v), E.enter); return marca(at + dur); },
      /** Acende a moldura; com { por: segundos }, ela volta sozinha. { cor: "real" } é o laranja, uma vez por peça. { ligado: false } apaga. */
      realcar(ids, ref, op) { op = op || {}; return cada(ids, ref, op, (e, at) => { const c = cor(op.cor || "escolha"), d = D.fast; if (op.ligado !== false) trecho(e.corRealce, at, 0, () => c); trecho(e.realce, at, d, para(op.ligado === false ? 0 : 1)); if (op.por) { trecho(e.realce, at + Math.max(d, op.por), d, para(0)); return at + Math.max(d, op.por) + d; } return at + d; }); },
      /** Mostra linhas do terminal, cada uma inteira. n: número (a partir de 1), lista ou "todas". o: intervalo. */
      linha(id, n, ref, op) {
        op = op || {}; const e = achar(id), at = quando(ref), passo = op.intervalo === undefined ? 0.6 : op.intervalo, ns = n === "todas" ? e.linhas.map((_, i) => i + 1) : lista(n); if (!e.linhas.length) throw erro(`"${id}" não é um terminal.`);
        ns.forEach((q, i) => { const l = e.linhas[q - 1]; if (!l) throw erro(`"${id}" tem ${e.linhas.length} linhas; a ${q} não existe.`); trecho(l.opacidade, at + i * passo, D.fast, para(op.ligado === false ? 0 : 1), E.enter); }); return marca(at + (ns.length - 1) * passo + D.fast);
      },
      /** Toca o relógio do objeto. o: velocidade, de, ate (segundos do objeto), repetir. */
      tocar(id, ref, op) {
        op = op || {}; const e = achar(id), at = quando(ref), v = op.velocidade || 1; if (e.tipo !== "objeto") throw erro(`"${id}" não é um objeto do catálogo.`);
        const ate = op.ate === undefined ? duracao(e) : op.ate, solto = op.ate === undefined && e.x3 && e.x3.continuo; trecho(e.tempo, at, Infinity, (a, _, t) => { const q = (op.de === undefined ? a : op.de) + v * (t - at); return solto ? q : op.repetir ? q % ate : Math.min(q, Math.max(ate, op.de === undefined ? a : op.de)); });
        return op.repetir || solto ? at : marca(at + Math.max(0, ate - (op.de === undefined ? valor(e.tempo, at, true) : op.de)) / v);
      },
      /** Leva o relógio do objeto até um instante dele, em dur segundos da cena, e para ali. dur 0 salta. */
      tempo(id, ate, ref, op) { const e = achar(id), at = quando(ref), dur = op && op.dur !== undefined ? op.dur : D.deliberate; if (e.tipo !== "objeto") throw erro(`"${id}" não é um objeto do catálogo.`); trecho(e.tempo, at, dur, para(ate), E.linear); return marca(at + dur); },
      /** Move a câmera. alvo: um nome ou uma lista (enquadra), "tudo", { x, y, zoom, giro, inclinacao } ou { por: seta ou lista } (percorre). o: dur, zoom, zoomMaximo (2), margem (0,12). */
      camera(alvo, ref, op) {
        op = op || {}; const at = quando(ref), livre = alvo && typeof alvo === "object" && !Array.isArray(alvo), por = livre && alvo.por, dur = op.dur === undefined ? (por ? D.ambient : D.slow) : op.dur, vai = (n, em) => trecho(cam[n], at, dur, em, E.standard);
        const margem = op.margem === undefined ? (vertical ? 0.02 : 0.12) : op.margem, teto = op.zoomMaximo || 2;
        if (por) { conferePercurso(por); vai("x", (v, k, t) => segue(por, 0, v, k, t)); vai("y", (v, k, t) => segue(por, 1, v, k, t)); }
        else if (livre) { Object.entries(alvo).forEach(([n, v]) => { if (!cam[n] || !num(v)) throw erro(`a câmera não conhece "${n}: ${v}". Opções: x, y, zoom, giro, inclinacao e por.`); if (n === "zoom" && !(v > 0)) throw erro("o zoom precisa ser maior que zero."); if (!tresD && (n === "giro" || n === "inclinacao")) throw erro(`${n} só existe no palco 3D.`); if (n === "giro" || n === "inclinacao") angulo(n, v); vai(n, para(v)); }); }
        else if (alvo === "tudo") { vai("x", para(W / 2)); vai("y", para(H / 2)); vai("zoom", para(1)); }
        else {
          // O alvo fica no meio da área útil, que no vertical termina acima da legenda.
          lista(alvo).forEach(achar); const q = () => limites(alvo, at + dur), z = () => { if (op.zoom !== undefined) return op.zoom; const b = q(); return Math.min(teto, (area.w * (1 - 2 * margem)) / Math.max(1, b.w), (area.h * (1 - 2 * margem)) / Math.max(1, b.h)); };
          vai("x", (v, k) => mistura(v, q().x + (W / 2 - area.x) / z(), k)); vai("y", (v, k) => mistura(v, q().y + (H / 2 - area.y) / z(), k)); if (op.zoom === undefined) vai("zoom", (v, k) => mistura(v, z(), k));
        }
        if (op.zoom !== undefined) vai("zoom", para(op.zoom));
        ["giro", "inclinacao"].forEach((n) => { if (op[n] !== undefined) { if (!tresD) throw erro(`${n} só existe no palco 3D.`); vai(n, para(angulo(n, op[n]))); } }); return marca(at + dur);
      },
      /** Legenda falada, por cima de tudo e fora da câmera. Cada palavra acende quando é dita. o: f, largura, base (px até o pé do quadro), linhas. */
      legenda(op) {
        if (!fala) throw erro("a legenda precisa da fala. Passe fala: InteiroFala.criar({ cues, palavras })."); op = op || {};
        // No vertical, a faixa entre a área das peças e a interface das plataformas; a largura desvia dos botões da direita.
        const f = op.f || (vertical ? 48 : tipo.legend), w = op.largura || (vertical ? (T0.safeBox.portrait.right - 0.5) * 2 * W : Math.min(1500, W * 0.8)), base = op.base === undefined ? (vertical ? H * 0.22 : 72 * (H / 1080)) : op.base, max = T0.safety.captionCharsPerLine;
        legendas = { f, w, base, blocos: fala.blocos({ linhas: op.linhas || T0.safety.captionLines, de: 0, ate: o.segundos, cabe: (s) => s.length <= max && largura(s, f) <= w - 56 }) }; return legendas.blocos.length;
      },
      get legendas() { return legendas; },
    };
    const segue = (por, i, v, k, t) => { const c = percurso(por, t), q = 0.2; return k < q ? mistura(v, c.em(0).p[i], k / q) : c.em((c.total * (k - q)) / (1 - q)).p[i]; }; // o primeiro quinto leva a câmera até o começo do percurso
    const confereBarra = (e, v) => { if (v < 0 || v > e.o.max) throw erro(`a barra "${e.id}" vai de 0 a ${e.o.max} e recebeu ${v}.`); };
    return api;
  }

  // ---------- Palco 2D: um nó por elemento dentro de um mundo que a câmera move ----------
  const poe = (no, n, v) => { const c = no._in || (no._in = {}); if (c[n] !== v) { c[n] = v; no.setAttribute(n, v); } };
  const estilo = (no, n, v) => { const c = no._es || (no._es = {}); if (c[n] !== v) { c[n] = v; no.style[n] = v; } };
  const f2 = (v) => Math.round(v * 100) / 100, linhaD = (ps) => ps.map((p, i) => `${i ? "L" : "M"}${f2(p[0])} ${f2(p[1])}`).join("");
  const camadaDe = (pai, z) => P.caixa({ position: "absolute", left: "0", top: "0", width: "100%", height: "100%", transformOrigin: "0 0", zIndex: String(z) }, pai);

  /** Versões de um texto empilhadas no mesmo lugar: só a do instante aparece. */
  function versoes(pai, bloco, o) {
    const gs = bloco.vs.map((ls) => { const q = el("g", { opacity: 0 }, pai), alto = ls.length * bloco.f * 1.25; ls.forEach((l, i) => P.txt(q, o.x || 0, bloco.y + (bloco.alto - alto) / 2 + bloco.f * (0.98 + i * 1.25), l, { a: "middle", ...o, f: bloco.f })); return q; });
    return (c, t) => gs.forEach((q, i) => { poe(q, "opacity", i === c.i ? f2(c.a) : 0); if (t) q.childNodes.forEach((n) => poe(n, "fill", t)); });
  }
  const moldura = (s) => ({ cor: tom(s.cor, s.corRealce, s.realce), l: f2(3 + 2 * s.realce) });
  const DESENHO = {
    caixa(e, m, q, C) {
      const r = el("rect", { x: -m.w / 2, y: -m.h / 2, width: m.w, height: m.h, rx: m.r, fill: C.painel }, q), ti = m.titulo && versoes(q, m.titulo, { p: 700, cor: C.texto }), te = m.texto && versoes(q, m.texto, { cor: C.texto2 });
      return (s) => { const b = moldura(s); poe(r, "stroke", b.cor); poe(r, "stroke-width", b.l); if (ti) ti(s.campos.titulo); if (te) te(s.campos.texto); };
    },
    ficha(e, m, q, C) { const r = el("rect", { x: -m.w / 2, y: -m.h / 2, width: m.w, height: m.h, rx: m.r, fill: C.elevado }, q), te = versoes(q, { f: m.f, y: -m.f * 0.625, alto: m.f * 1.25, vs: e.campos.texto.vs.map((s) => [s]) }, { p: 600, v: e.o.mono ? "machine" : "rational" }); return (s) => { const b = moldura(s); poe(r, "stroke", b.cor); poe(r, "stroke-width", b.l); te(s.campos.texto); }; },
    rotulo(e, m, q) { const te = versoes(q, { f: m.f, y: -m.h / 2, alto: m.h, vs: m.vs }, { p: e.o.peso || 500, v: e.o.voz }); return (s) => te(s.campos.texto, tom(s.cor, s.corRealce, s.realce)); },
    ponto(e, m, q) { const luz = el("circle", { r: m.r * 1.9, opacity: 0.22 }, q), c = el("circle", { r: m.r }, q); return (s) => { const b = tom(s.cor, s.corRealce, s.realce); poe(luz, "fill", b); poe(c, "fill", b); }; },
    sinal(e, m, q) {
      const R = m.w / 2, faz = Object.entries(SINAIS).map(([n, c]) => { const k = cor(c), z = el("g", {}, q); el("circle", { r: R - 3, fill: k, "fill-opacity": 0.16, stroke: k, "stroke-width": f2(R * 0.09) }, z); const u = R * 0.42, ps = n === "certo" ? [[[-u, u * 0.1], [-u * 0.25, u * 0.8], [u * 1.05, -u * 0.75]]] : [[[-u * 0.8, -u * 0.8], [u * 0.8, u * 0.8]], [[u * 0.8, -u * 0.8], [-u * 0.8, u * 0.8]]]; return { n, z, ps: ps.map((p) => [caminho(p.map(v3)), el("path", { fill: "none", stroke: k, "stroke-width": f2(R * 0.2), "stroke-linecap": "round", "stroke-linejoin": "round" }, z)]) }; });
      return (s) => { const v = e.campos.tipo.vs[s.campos.tipo.i]; faz.forEach((x) => { poe(x.z, "opacity", x.n === v ? f2(s.campos.tipo.a) : 0); if (x.n === v) x.ps.forEach(([c, no], i) => { const k = limitar(s.traco * x.ps.length - i, 0, 1); poe(no, "d", k > 0.01 ? linhaD(c.entre(0, c.total * k)) : ""); }); }); };
    },
    contador(e, m, q, C) { const fmt = formato(e), y = e.o.rotulo ? -m.fr * 0.7 : 0, n = P.txt(q, 0, y + m.f * 0.35, "", { f: m.f, a: "middle", v: "machine", p: 700 }); if (e.o.rotulo) P.txt(q, 0, m.h / 2 - m.fr * 0.3, e.o.rotulo, { f: m.fr, a: "middle", cor: C.texto2 }); return (s) => { const v = fmt(s.valor); if (n.textContent !== v) n.textContent = v; poe(n, "fill", tom(s.cor, s.corRealce, s.realce)); }; },
    barra(e, m, q, C) {
      const fmt = formato(e), y = -m.h / 2, r = Math.min(m.h / 2, 10); el("rect", { x: -m.w / 2, y, width: m.w, height: m.h, rx: r, fill: C.elevado }, q); const b = el("rect", { x: -m.w / 2, y, width: 0, height: m.h, rx: r }, q);
      if (e.o.rotulo) P.txt(q, -m.w / 2, y - m.f * 0.45, e.o.rotulo, { f: m.f, cor: C.texto2 }); const n = e.o.numero === false ? null : P.txt(q, m.w / 2, y - m.f * 0.45, "", { f: m.f, a: "end", v: "machine", p: 700 });
      return (s) => { poe(b, "width", f2((m.w * limitar(s.valor, 0, e.o.max)) / e.o.max)); poe(b, "fill", tom(s.cor, s.corRealce, s.realce)); if (n) { const v = fmt(s.valor); if (n.textContent !== v) n.textContent = v; } };
    },
    terminal(e, m, q, C) {
      const x = -m.w / 2, y = -m.h / 2, r = el("rect", { x, y, width: m.w, height: m.h, rx: 12, fill: C.painel }, q); el("line", { x1: x, x2: x + m.w, y1: y + m.barra, y2: y + m.barra, stroke: C.borda, "stroke-width": 2 }, q); P.txt(q, x + 28, y + m.barra / 2 + T0.type.floor * 0.35, e.o.nome || "terminal", { f: T0.type.floor, v: "machine", cor: C.texto2 });
      const ls = e.linhas.map((l, i) => { const c = CORES_DO_TERMINAL(l.tipo, C), no = P.txt(q, x + 28, y + m.barra + 14 + m.f + i * m.passo, undefined, { f: m.f, v: "machine", cor: c }); el("tspan", { fill: l.tipo === "$" ? C.escolha : c }, no, l.texto[0] || ""); el("tspan", {}, no, l.texto.slice(1)); return no; });
      return (s) => { const b = moldura(s); poe(r, "stroke", b.cor); poe(r, "stroke-width", b.l); ls.forEach((no, i) => poe(no, "opacity", f2(s.linhas[i]))); };
    },
    seta(e, m, q, C) {
      const fio = el("path", { fill: "none", "stroke-width": 5, "stroke-linecap": e.tracejado ? "butt" : "round", "stroke-linejoin": "round", ...(e.tracejado ? { "stroke-dasharray": e.tracejado.join(" ") } : {}) }, q), ponta = el("path", { "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, q);
      const vs = e.campos.texto.vs, tem = vs.some(Boolean), et = tem ? el("g", {}, q) : null, w = tem ? Math.max(...vs.map((s) => largura(s, m.f))) + 20 : 0, te = tem ? (el("rect", { x: -w / 2, y: -m.f * 0.7, width: w, height: m.f * 1.4, rx: 6, fill: C.fundo }, et), versoes(et, { f: m.f, y: -m.f * 0.625, alto: m.f * 1.25, vs: vs.map((s) => [s]) }, { cor: C.texto2 })) : null;
      return (s) => {
        const c = s.percurso, d = c.total * s.traco, k = tom(s.cor, s.corRealce, s.realce), p = pontaDaSeta(e, c, s.traco); poe(fio, "stroke", k); poe(ponta, "stroke", k); poe(ponta, "fill", e.o.tipo === "poder" ? k : "none");
        poe(fio, "d", d > 1 ? linhaD(c.entre(0, Math.max(0.5, d - p.recuo))) : ""); poe(ponta, "d", p.tracos.map((t) => linhaD(t) + (e.o.tipo === "poder" ? "Z" : "")).join(""));
        if (te) { const q2 = c.em(c.total / 2), lado = ladoDoTexto(e, q2); poe(et, "transform", `translate(${f2(q2.p[0] + lado[0] * (w / 2 + 8))} ${f2(q2.p[1] + lado[1] * m.f * 1.1)})`); poe(et, "opacity", f2(limitar((s.traco - 0.45) / 0.3, 0, 1))); te(s.campos.texto); }
      };
    },
  };
  const CORES_DO_TERMINAL = (t, C) => (t === "$" ? C.texto : t === "+" ? C.ok : t === "!" ? C.perigo : C.texto2);
  /** Para que lado do fio vai o texto: acima do horizontal, à direita do vertical. ladoDoTexto: "baixo", "esquerda"… muda. */
  const ladoDoTexto = (e, q) => LADOS[e.o.ladoDoTexto] || (Math.abs(q.dir[0]) >= Math.abs(q.dir[1]) ? LADOS.cima : LADOS.direita);
  /** Ponta: triângulo cheio (poder), aberta (pedido) ou X (recusa), que só fecha no fim do desenho. A forma diz o tipo sem depender da cor. */
  function pontaDaSeta(e, c, traco) {
    const d = c.total * traco; if (d < 2) return { recuo: 0, tracos: [] };
    const { p, dir } = c.em(d), a = Math.atan2(dir[1], dir[0]), em = (r, g1) => [p[0] + r * Math.cos(a + g1), p[1] + r * Math.sin(a + g1), p[2]];
    if (e.o.tipo === "recusa") { const k = 17 * limitar((traco - 0.8) / 0.2, 0, 1); return { recuo: 0, tracos: k > 1 ? [[em(k, Math.PI / 4), em(-k, Math.PI / 4)], [em(k, -Math.PI / 4), em(-k, -Math.PI / 4)]] : [] }; }
    const t = Math.min(24, d); return { recuo: e.o.tipo === "poder" ? t * 0.7 : 2, tracos: [[em(-t, 0.46), p, em(-t, -0.46)]] };
  }
  const ordenados = (r, fixo) => [...r.elementos.values()].filter((e) => fixo === undefined || e.fixo === fixo);

  function criarNo(e, r, camada) {
    const m = r.medida(e), seta = e.tipo === "seta", C = P.cores(), topo = m.topo || 0, w = seta ? r.largura : m.w, h = seta ? r.altura : m.h + topo;
    const no = P.caixa({ position: "absolute", left: seta ? "0" : `${-w / 2}px`, top: seta ? "0" : `${-m.h / 2 - topo}px`, width: `${w}px`, height: `${h}px`, transformOrigin: `50% ${topo + m.h / 2}px`, zIndex: String(e.camada), opacity: "0" }, camada); no.setAttribute("data-in-elemento", e.id);
    if (e.tipo === "objeto") return { no, pinta: pintorDeObjeto(e, r, no) };
    const svg = el("svg", { viewBox: seta ? `0 0 ${w} ${h}` : `${-w / 2} ${-m.h / 2 - topo} ${w} ${h}`, width: w, height: h }, no); Object.assign(svg.style, { position: "absolute", left: "0", top: "0", overflow: "visible" });
    return { no, pinta: DESENHO[e.tipo](e, m, svg, C) };
  }
  /** Objeto do catálogo num nó próprio, pintado pelo relógio dele. Serve ao palco 2D e à frente do 3D. */
  function pintorDeObjeto(e, r, no) {
    const m = r.medida(e); let ult = null, alvo;
    if (e.plano) alvo = P.caixa({ position: "absolute", inset: "0" }, no);
    else { const maior = Math.max(1, e.escala.v0, ...e.escala.segs.map((s) => valor(e.escala, s.at + s.dur))), k = Math.min(3, maior * (e.fixo ? 1 : r.zoomMaximo())); alvo = document.createElement("canvas"); alvo.width = Math.round(m.w * k); alvo.height = Math.round(m.h * k); alvo.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; no.appendChild(alvo); }
    const pinta = (t) => { ult = t; e.motor.pintar(alvo, e.x3, t); }, repinta = () => { if (ult !== null) pinta(ult); };
    // Fonte e imagens chegam depois do primeiro quadro; no 2D, as larguras dependem da fonte.
    if (e.plano) e.motor.fontes.then(() => { e.montar(); repinta(); }); else e.x3.pronto.then(repinta);
    return (s) => { const t = Math.round(s.tempo * 1e4) / 1e4; if (t !== ult) pinta(t); };
  }
  function pintarNo(x, e, s) {
    const visivel = s.opacidade > 0.001; estilo(x.no, "opacity", String(f2(s.opacidade))); estilo(x.no, "visibility", visivel ? "visible" : "hidden"); if (!visivel) return;
    if (e.tipo !== "seta") estilo(x.no, "transform", `translate(${f2(s.x)}px, ${f2(s.y)}px)${s.giro ? ` rotate(${f2(s.giro)}deg)` : ""}${s.escala !== 1 ? ` scale(${Math.round(s.escala * 1e4) / 1e4})` : ""}`);
    x.pinta(s);
  }
  function palco2d(r, raiz) {
    const mundo = camadaDe(raiz, 0), W = r.largura, H = r.altura, nos = ordenados(r, false).map((e) => [e, criarNo(e, r, mundo)]);
    return (t) => { const c = r.estadoDaCamera(t); estilo(mundo, "transform", `translate(${f2(W / 2 - c.x * c.zoom)}px, ${f2(H / 2 - c.y * c.zoom)}px) scale(${Math.round(c.zoom * 1e5) / 1e5})`); nos.forEach(([e, x]) => pintarNo(x, e, r.estado(e, t))); };
  }
  /** O que não segue a câmera: elementos fixos e a legenda. Igual nos dois palcos. */
  function frente(r, raiz) {
    const camada = camadaDe(raiz, 10), nos = ordenados(r, true).map((e) => [e, criarNo(e, r, camada)]), L = r.legendas, C = P.cores();
    const faixas = !L ? [] : L.blocos.map((b) => {
      const no = P.caixa({ position: "absolute", left: "50%", bottom: `${L.base}px`, transform: "translateX(-50%)", width: "max-content", maxWidth: `${L.w}px`, padding: "12px 28px 14px", borderRadius: "8px", boxSizing: "border-box", textAlign: "center", background: "color-mix(in srgb, var(--in-color-background-canvas) 84%, transparent)", fontFamily: "var(--in-font-family-sans)", fontSize: `${L.f}px`, lineHeight: "1.3", fontWeight: "500", whiteSpace: "nowrap", visibility: "hidden" }, camada); ["caption", "safe"].forEach((z) => no.setAttribute(`data-layout-allow-${z}-zone`, "")); // no vertical, a faixa da legenda fica abaixo da área das peças de propósito
      const ps = []; b.linhas.forEach((l) => { const d = P.caixa({}, no); l.forEach((p, i) => { if (i) d.appendChild(document.createTextNode(" ")); const s = document.createElement("span"); s.textContent = p.texto; d.appendChild(s); ps.push([s, p.ini]); }); }); return { no, b, ps };
    });
    return (t) => { nos.forEach(([e, x]) => pintarNo(x, e, r.estado(e, t))); faixas.forEach(({ no, b, ps }) => { const on = t >= b.ini && t < b.fim; estilo(no, "visibility", on ? "visible" : "hidden"); if (on) ps.forEach(([s, ini]) => estilo(s, "color", tom(C.texto2, C.texto, E.standard(limitar((t - ini) / D.snap, 0, 1))))); }); };
  }

  const palcos = { "2d": palco2d };
  /** Cria a cena dentro de um elemento da página. o: dimensao ("2d" ou "3d"), segundos, fala, fundo, cores (dos objetos) e, no 3D, giro e inclinacao da câmera. */
  function criar(alvo, o) {
    o = { ...o }; const no = typeof alvo === "string" ? document.querySelector(alvo) : alvo; if (!no) throw erro(`o contêiner ${alvo} não existe.`);
    const largura = o.largura || no.clientWidth, altura = o.altura || no.clientHeight; if (!largura || !altura) throw erro("o contêiner não tem tamanho. Dê largura e altura antes de criar a cena.");
    const dim = o.dimensao || "2d"; if (!palcos[dim]) throw erro(dim === "3d" ? "carregue assets/inteiro-cena-3d.js, depois dos arquivos do catálogo 3D, para usar o palco 3D." : `a dimensão "${dim}" não existe. Use 2d ou 3d.`);
    const r = roteiro({ ...o, largura, altura }); let mundo = null, topo = null, agora = 0;
    const cena = Object.create(r, {
      no: { value: no },
      /** Pinta o quadro do instante t, em segundos. O mesmo t dá sempre o mesmo quadro. */
      pintar: { value: (t) => {
        agora = t;
        if (!mundo) { // o palco nasce no primeiro quadro, quando a cena inteira já foi escrita
          const raiz = P.caixa({ position: "absolute", left: "0", top: "0", width: `${largura}px`, height: `${altura}px`, overflow: "hidden", ...(o.fundo === false ? {} : { background: "var(--in-color-background-canvas)" }) }, no); if (getComputedStyle(no).position === "static") no.style.position = "relative";
          mundo = palcos[dim](r, raiz, () => mundo(agora)); topo = frente(r, raiz);
        }
        mundo(t); topo(t);
      } },
      /** Linha do tempo GSAP, parada, para registrar em window.__timelines. */
      timeline: { value: () => { const tl = g.gsap.timeline({ paused: true }); P.quadro(tl, 0, o.segundos || r.fim + 1, cena.pintar); return tl; } },
    });
    return cena;
  }
  /** Para composições: usa o tamanho e a duração do host, monta a cena com fn(cena, valores) e devolve a timeline. Um erro aparece escrito no quadro. */
  function compor(alvo, o, fn) {
    const no = typeof alvo === "string" ? document.querySelector(alvo) : alvo, raiz = no.closest("[data-composition-variables]") || no.parentElement, host = P.hospedar(raiz) || no.closest("[data-composition-id]");
    try { const cena = criar(no, { ...o, segundos: (o && o.segundos) || Number(host && host.getAttribute("data-duration")) || undefined }); fn(cena); return cena.timeline(); }
    catch (e) { P.mostrarErro(no, e); return g.gsap.timeline({ paused: true }); }
  }

  g.InteiroCena = Object.freeze({
    criar, compor, roteiro,
    /** Usado por inteiro-cena-3d.js: acrescenta um palco e reaproveita o que é igual nos dois. */
    palco: (nome, fabrica) => { palcos[nome] = fabrica; }, util: Object.freeze({ erro, cor, tom, rgb, caminho, pontaDaSeta, ladoDoTexto, moldura, SINAIS, CORES_DO_TERMINAL, valor, zoomDe: (e) => Math.max(1, e.escala.v0, ...e.escala.segs.map((s) => valor(e.escala, s.at + s.dur))) }),
  });
})(typeof window === "undefined" ? globalThis : window);
