// INTEIRO Motion — mecanismos da cena contínua: peças que recebem dados e sabem se comportar em qualquer assunto.
// Carregue depois de inteiro-cena.js. Cada um é montado só com as peças da cena, então vale nos palcos 2D e 3D sem código próprio.
//
//   cena.registro("token", { x: 600, y: 500, titulo: "Token", campos: { quem: "ana", "válido até": "10:05" } });
//   cena.porta("api", { x: 1400, y: 500, nome: "API", exige: ["assinatura", "prazo"] });
//   cena.fazer("token", "lacrar", "f1:assina");
//   cena.fazer("api", "conferir", "f2:prazo", { item: "prazo", ok: false });
//   cena.realcar("token.valido-ate", "f2:prazo");       // cada parte tem endereço: serve de ponta de seta, de alvo da câmera…
//
// x e y são o centro do mecanismo. Verbos que recebem "o próximo" (mensagem, elo, camada) seguem a ordem em que foram escritos.
(function (g) {
  "use strict";
  const Cena = g.InteiroCena;
  if (!Cena) throw new Error("INTEIRO Mecanismos: carregue assets/inteiro-cena.js antes de assets/inteiro-mecanismos.js");
  const { erro } = Cena.util, novo = Cena.mecanismo, lista = (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
  /** Nome de parte a partir de um texto: "válido até" → "valido-ate". */
  const nomeDe = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const exige = (c, nomes) => nomes.forEach((n) => { if (c.o[n] === undefined) throw erro(`"${c.id}" precisa de ${n}.`); });
  const cabe = (c, s, f, w, mono) => { if (c.largura(String(s), f, mono) > w + 0.5) throw erro(`"${s}" não cabe em "${c.id}": pede ${Math.ceil(c.largura(String(s), f, mono))} px e há ${Math.floor(w)}. Corte palavras ou aumente w.`); return s; };
  const entre = (c, n, max, o) => { if (!(Number.isInteger(n) && n >= 1 && n <= max)) throw erro(`"${c.id}" tem ${max} ${o}; "${n}" não existe.`); return n; };
  /** Índice (a partir de 1) por número ou pelo texto do item. */
  const qual = (c, itens, v, o) => (typeof v === "number" ? entre(c, v, itens.length, o) : entre(c, itens.findIndex((i) => nomeDe(i) === nomeDe(v)) + 1 || String(v), itens.length, o));
  const PARADO = { distancia: 0 };
  const ajudantes = Cena.ajudantes; Object.assign(ajudantes, { nomeDe, exige, cabe, entre, qual, lista, PARADO });

  // ---------- Registro: um cartão com campos, que se abre, se preenche, é lacrado e adulterado ----------
  novo("registro", {
    principal: ["placa"], texto: "titulo",
    montar(c, o) {
      exige(c, ["campos"]); const f = o.f || c.tipo.label, w = o.w || 520, passo = Math.round(f * 1.75), topo = o.titulo ? Math.round(c.tipo.caption * 1.9) : 14, pe = o.selo === false ? 14 : Math.round(f * 2.2);
      c.d.campos = Array.isArray(o.campos) ? o.campos.map((q) => (Array.isArray(q) ? { rotulo: q[0], valor: q[1] } : q)) : Object.entries(o.campos).map(([rotulo, valor]) => ({ rotulo, valor })); if (!c.d.campos.length) throw erro(`"${c.id}" está sem campos.`);
      const h = topo + c.d.campos.length * passo + pe, y0 = -h / 2; c.d.w = w; c.d.f = f;
      c.bloco("placa", { x: 0, y: 0, w, h, r: 14, camada: 0, prof: 28, cor: o.cor || "neutro" });
      if (o.titulo) { c.rotulo("titulo", { x: -w / 2 + 26, y: y0 + topo / 2 + 2, texto: cabe(c, o.titulo, c.tipo.caption, w - 52), f: c.tipo.caption, peso: 700, alinha: "esquerda" }); c.tracado("fio", { x: 0, y: y0 + topo, pontos: [[-w / 2 + 2, 0], [w / 2 - 2, 0]], cor: "borda", largura: 2 }); }
      c.d.campos.forEach((q, i) => {
        q.id = q.id || nomeDe(q.rotulo); const y = y0 + topo + passo * (i + 0.5); q.y = y; q.livre = w - 72 - c.largura(q.rotulo, f); cabe(c, q.valor === undefined ? "" : q.valor, f, q.livre, true);
        c.rotulo(`${q.id}-nome`, { x: -w / 2 + 26, y, texto: q.rotulo, f, cor: "texto2", alinha: "esquerda", visivel: !o.fechado });
        c.rotulo(q.id, { x: w / 2 - 26, y, texto: q.valor === undefined ? "" : q.valor, f, voz: "machine", peso: 600, alinha: "direita", visivel: !o.fechado });
      });
      c.d.selo = { x: w / 2 - 24 - f * 0.7, y: h / 2 - pe / 2 }; c.d.carimbo = { y: y0 }; return { w, h };
    },
    verbos: {
      /** Mostra os campos, um a um. campos: só estes. */
      abrir(c, at, o) { const p = o.intervalo === undefined ? 0.15 : o.intervalo, ids = lista(o.campos).length ? lista(o.campos).map(nomeDe) : c.d.campos.map((q) => q.id); ids.forEach((id, i) => c.mostrar([`${id}-nome`, id], at + i * p, { intervalo: 0, distancia: 10 })); return at + ids.length * p + c.D.normal; },
      fechar(c, at) { c.esconder(c.d.campos.flatMap((q) => [q.id, `${q.id}-nome`]), at, { intervalo: 0 }); return at + c.D.normal; },
      /** Escreve o valor de um campo. */
      preencher(c, at, o) { const q = campoDe(c, o.campo); cabe(c, o.valor, c.d.f, q.livre, true); c.escrever(q.id, String(o.valor), at); c.realcar(q.id, at, { por: 0.8 }); return at + c.D.normal; },
      /** Troca um valor sem autorização: o campo fica marcado e, se havia selo, ele deixa de conferir. */
      adulterar(c, at, o) { const q = campoDe(c, o.campo); cabe(c, o.valor, c.d.f, q.livre, true); c.escrever(q.id, String(o.valor), at); c.mover(q.id, { cor: "perigo" }, at, { dur: c.D.fast }); const n = `risco-${q.id}`; if (!c.tem(n)) c.tracado(n, { x: 0, y: q.y + c.d.f * 0.72, pontos: [[c.d.w / 2 - 26 - c.largura(String(o.valor), c.d.f, true), 0], [c.d.w / 2 - 26, 0]], cor: "perigo", largura: 4, visivel: false }); c.mostrar(n, at + c.D.snap, { dur: c.D.fast }); return c.d.lacrado ? romper(c, at + c.D.normal, {}) : at + c.D.normal; },
      /** Põe o selo no pé do cartão. texto: "assinado". */
      lacrar(c, at, o) { if (c.o.selo === false) throw erro(`"${c.id}" foi criado com selo: false.`); const s = c.d.selo, t = o.texto || "assinado"; c.d.lacrado = true; if (!c.tem("selo")) { c.sinal("selo", { x: s.x, y: s.y, tam: Math.round(c.d.f * 1.35), camada: 2, visivel: false }); c.rotulo("selo-texto", { x: s.x - c.d.f, y: s.y, texto: t, f: c.d.f, cor: "ok", peso: 600, alinha: "direita", visivel: false }); } c.mostrar("selo", at); c.mostrar("selo-texto", at, PARADO); return at + c.D.deliberate; },
      romper: (c, at, o) => romper(c, at, o),
      /** Carimbo atravessado na borda de cima: "usado", "revogado"… cor: perigo. */
      carimbar(c, at, o) { const n = "carimbo", t = o.texto || "usado"; if (!c.tem(n)) c.ficha(n, { x: c.d.w / 2 - 40 - c.largura(t, c.tipo.label) / 2, y: c.d.carimbo.y, texto: t, f: c.tipo.label, cor: o.cor || "perigo", camada: 3, rotacao: -6, escala: 1.25, visivel: false }); else c.escrever(n, t, at); c.mostrar(n, at, { distancia: 0, dur: c.D.snap }); c.mover(n, { escala: 1 }, at, { dur: c.D.fast }); return at + c.D.normal; },
    },
  });
  const campoDe = (c, v) => { const q = c.d.campos.find((k) => k.id === nomeDe(v)); if (!q) throw erro(`"${c.id}" não tem o campo "${v}". Campos: ${c.d.campos.map((k) => k.rotulo).join(", ")}.`); return q; };
  const romper = (c, at, o) => { if (!c.tem("selo")) throw erro(`"${c.id}" ainda não tem selo: escreva lacrar antes de romper.`); c.escrever("selo", "errado", at); c.escrever("selo-texto", o.texto || "não confere", at); c.mover("selo-texto", { cor: "perigo" }, at, { dur: c.D.fast }); c.d.lacrado = false; return at + c.D.normal; };

  // ---------- Fita: uma sequência de blocos (bytes, letras, trechos) ----------
  novo("fita", {
    montar(c, o) {
      exige(c, ["blocos"]); const bs = Array.isArray(o.blocos) ? o.blocos : Array.from({ length: o.blocos }, () => ""), n = bs.length, cols = o.cols || n, lins = Math.ceil(n / cols), lado = o.lado || 64, g2 = o.folga === undefined ? 6 : o.folga, f = c.tipo.label;
      const mw = cols * (lado + g2) - g2, mh = lins * (lado + g2) - g2, topo = o.nome ? f * 1.7 : 0, pe = o.marcas ? f * 2.6 : 0, h = topo + mh + pe, w = Math.max(mw, o.nome ? c.largura(o.nome, f) : 0); Object.assign(c.d, { n, cols, lado, g2, mw, mh, y: -h / 2 + topo + mh / 2, f, marcas: 0 });
      if (o.nome) c.rotulo("nome", { x: -mw / 2, y: -h / 2 + f * 0.65, texto: o.nome, f, cor: "texto2", alinha: "esquerda" });
      c.malha("blocos", { x: 0, y: c.d.y, cols, lins, lado, folga: g2, textos: bs, mono: o.mono !== false, cor: o.cor || "escolha", nivel: o.nivel || 0, opacidade: Array.from({ length: cols * lins }, (_, i) => (i < (o.visiveis === undefined ? n : o.visiveis) ? 1 : 0)) }); return { w, h };
    },
    parte(c, s) { const i = Number(s) - 1; return Number.isInteger(i) && i >= 0 && i < c.d.n ? { ...lugar(c, i), w: c.d.lado, h: c.d.lado } : null; },
    verbos: {
      /** Acende blocos. de, ate (a partir de 1) ou quais: [1, 4]; cor, intervalo. */
      acender(c, at, o) { return naFita(c, at, o, { nivel: o.nivel === undefined ? 0.85 : o.nivel, cor: o.cor || "escolha" }); },
      apagar(c, at, o) { return naFita(c, at, o, { nivel: 0 }); },
      /** Revela blocos até o de número "ate", um a um. */
      crescer(c, at, o) { const q = indices(c, { de: o.de || (c.o.visiveis || 0) + 1, ate: o.ate || c.d.n }); return c.celula("blocos", q, { opacidade: 1 }, at, { indices: true, dur: c.D.fast, intervalo: o.intervalo === undefined ? 0.05 : o.intervalo }); },
      /** Tira blocos da fita; o lugar deles continua lá. */
      cortar(c, at, o) { return naFita(c, at, o, { opacidade: 0 }); },
      /** Muda o que está escrito num bloco e o destaca. n, texto, cor. */
      trocar(c, at, o) { entre(c, o.n, c.d.n, "blocos"); return c.celula("blocos", [o.n - 1], { texto: o.texto, nivel: 0.85, cor: o.cor || "perigo" }, at, { indices: true }); },
      /** Chave embaixo de um trecho, com um nome. Só numa fita de uma linha criada com marcas: true. */
      marcar(c, at, o) { if (!c.o.marcas || c.d.n > c.d.cols) throw erro(`"${c.id}": marcar pede uma fita de uma linha, criada com marcas: true.`); const a = lugar(c, entre(c, o.de, c.d.n, "blocos") - 1).x - c.d.lado / 2 + 4, b = lugar(c, entre(c, o.ate || o.de, c.d.n, "blocos") - 1).x + c.d.lado / 2 - 4, y = c.d.y + c.d.mh / 2 + 10, k = ++c.d.marcas; c.tracado(`marca-${k}`, { x: 0, y, pontos: [[a, 0], [a, 12], [b, 12], [b, 0]], cor: o.cor || "texto2", largura: 4, visivel: false }); c.rotulo(`marca-${k}-texto`, { x: (a + b) / 2, y: y + 14 + c.d.f * 0.8, texto: o.texto || "", f: c.d.f, cor: o.cor || "texto2", visivel: false }); c.mostrar(`marca-${k}`, at); c.mostrar(`marca-${k}-texto`, at + 0.2, PARADO); return at + c.D.deliberate; },
    },
  });
  const lugar = (c, i) => ({ x: -c.d.mw / 2 + c.d.lado / 2 + (i % c.d.cols) * (c.d.lado + c.d.g2), y: c.d.y - c.d.mh / 2 + c.d.lado / 2 + Math.floor(i / c.d.cols) * (c.d.lado + c.d.g2) });
  const indices = (c, o) => { if (o.quais) return lista(o.quais).map((n) => entre(c, n, c.d.n, "blocos") - 1); const a = entre(c, o.de || 1, c.d.n, "blocos"), b = entre(c, o.ate || (o.de && !o.todos ? o.de : c.d.n), c.d.n, "blocos"); return Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a - 1 + i); };
  const naFita = (c, at, o, p) => c.celula("blocos", indices(c, o), p, at, { indices: true, intervalo: o.intervalo || 0 });

  // ---------- Cadeia: elos ligados, em que cada um depende do anterior ----------
  novo("cadeia", {
    montar(c, o) {
      exige(c, ["elos"]); const es = o.elos.map((e) => (typeof e === "string" ? { titulo: e } : e)), col = o.direcao === "coluna", w = o.lw || 250, h = o.lh || (es.some((e) => e.texto) ? 130 : 96), vao = o.vao || (col ? 64 : 76), n = es.length, W = col ? w : n * w + (n - 1) * vao, H = col ? n * h + (n - 1) * vao : h, vis = o.visiveis === undefined ? n : o.visiveis; Object.assign(c.d, { n, w, h, vis, col });
      es.forEach((e, i) => { const x = col ? 0 : -W / 2 + w / 2 + i * (w + vao), y = col ? -H / 2 + h / 2 + i * (h + vao) : 0; c.caixa(String(i + 1), { x, y, w, h, titulo: e.titulo, texto: e.texto, cor: e.cor || "neutro", camada: 1, z: 0, prof: 30, visivel: i < vis }); });
      es.slice(1).forEach((_, i) => c.seta(`liga-${i + 1}`, { de: String(i + 1), ate: String(i + 2), tipo: "poder", folga: 8, camada: 0, visivel: i + 1 < vis })); return { w: W, h: H };
    },
    verbos: {
      /** Acrescenta o próximo elo, já ligado ao anterior. n: um elo certo. */
      ligar(c, at, o) { const n = entre(c, o.n || c.d.vis + 1, c.d.n, "elos"); c.d.vis = Math.max(c.d.vis, n); if (n > 1) c.mostrar(`liga-${n - 1}`, at, { dur: c.D.normal }); c.mostrar(String(n), at + (n > 1 ? 0.25 : 0)); return at + 0.25 + c.D.normal; },
      /** Rompe a ligação depois do elo n. */
      quebrar(c, at, o) { const n = entre(c, o.n, c.d.n - 1, "ligações"), a = c.cena.achar(`${c.id}.${n}`).o, b = c.cena.achar(`${c.id}.${n + 1}`).o; c.mover(`liga-${n}`, { cor: "perigo", opacidade: 0.35 }, at, { dur: c.D.fast }); marcaDe(c, `quebra-${n}`, (a.x + b.x) / 2, (a.y + b.y) / 2, "errado", at, 50); return at + c.D.normal; },
      /** Marca o elo n como inválido e, com ele, todos os que vêm depois. cascata: false marca só ele. */
      revogar(c, at, o) { const n = entre(c, o.n, c.d.n, "elos"), ate = o.cascata === false ? n : c.d.n, p = 0.3; for (let i = n; i <= ate; i++) { const t = at + (i - n) * p, a = c.cena.achar(`${c.id}.${i}`).o; c.mover(String(i), { cor: "perigo" }, t, { dur: c.D.fast }); if (i > n) c.mover(`liga-${i - 1}`, { cor: "perigo" }, t - 0.1, { dur: c.D.fast }); canto(c, i, a, "errado", t); } return at + (ate - n) * p + c.D.normal; },
      /** Confere elo por elo, na ordem. ate: para neste; falha: true reprova o último. volta: do fim para o começo. */
      conferir(c, at, o) { const ate = entre(c, o.ate || c.d.n, c.d.n, "elos"), p = o.intervalo || 0.5, ns = Array.from({ length: ate }, (_, i) => (o.volta ? c.d.n - i : i + 1)); ns.forEach((n, i) => { const a = c.cena.achar(`${c.id}.${n}`).o, t = at + i * p; c.realcar(String(n), t, { por: p }); canto(c, n, a, o.falha && i === ns.length - 1 ? "errado" : "certo", t + 0.15); }); return at + ns.length * p; },
    },
  });
  const marcaDe = (c, n, x, y, tipo, at, tam) => { if (!c.tem(n)) { c.sinal(n, { x, y, z: 24, tipo, tam, camada: 4, visivel: false }); c.mostrar(n, at, { dur: c.D.normal }); } else { c.escrever(n, tipo, at); c.mostrar(n, at, { dur: c.D.normal }); } };
  const canto = (c, n, a, tipo, at) => marcaDe(c, `sinal-${n}`, a.x + a.w / 2 - 6, a.y - a.h / 2 + 6, tipo, at, 52);

  // ---------- Conversa: quem fala com quem, na ordem ----------
  novo("conversa", {
    montar(c, o) {
      exige(c, ["lados"]); const ls = o.lados, n = ls.length, w = o.w || (c.vertical ? 760 : 1200), passos = o.passos || 4, f = c.tipo.label, passo = o.passo || Math.round(f * 3), lw = Math.min(o.lw || 280, (w - (n - 1) * 24) / n), lh = Math.round(c.tipo.caption * 1.375 + 34), h = lh + 20 + passos * passo + 20; if (n < 2 || n > 4) throw erro(`"${c.id}" aceita de 2 a 4 lados.`);
      Object.assign(c.d, { ls, n, passos, passo, feitas: 0, y0: -h / 2 + lh + 20, x: ls.map((_, i) => -w / 2 + lw / 2 + (i * (w - lw)) / (n - 1)) });
      ls.forEach((l, i) => { c.tracado(`vida-${i + 1}`, { x: c.d.x[i], y: 0, pontos: [[0, -h / 2 + lh], [0, h / 2]], cor: "borda", largura: 3, camada: 0 }); c.caixa(nomeDe(l), { x: c.d.x[i], y: -h / 2 + lh / 2, w: lw, h: lh, titulo: l, r: 12 }); }); return { w, h };
    },
    verbos: {
      /** A próxima mensagem. de, ate (nomes dos lados), texto, tipo ("poder", "pedido" ou "recusa"). Uma recusa não chega. */
      enviar(c, at, o) {
        const a = qual(c, c.d.ls, o.de, "lados") - 1, b = qual(c, c.d.ls, o.ate, "lados") - 1, k = ++c.d.feitas; if (a === b) throw erro(`"${c.id}": a mensagem precisa ir de um lado a outro.`); if (k > c.d.passos) throw erro(`"${c.id}" tem lugar para ${c.d.passos} mensagens. Aumente passos.`);
        const y = c.d.y0 + (k - 0.35) * c.d.passo, s = Math.sign(c.d.x[b] - c.d.x[a]), L = Math.abs(c.d.x[b] - c.d.x[a]), tipo = o.tipo || "poder"; if (o.texto) cabe(c, o.texto, c.tipo.label, L - 70);
        c.seta(`mensagem-${k}`, { de: [c.d.x[a] + 6 * s, y, 22], ate: [c.d.x[b] - 6 * s, y, 22], tipo, texto: o.texto, f: c.tipo.label, folga: 0, cor: o.cor, visivel: false, camada: 2 }); c.realcar(nomeDe(c.d.ls[a]), at, { por: 0.6 }); c.mostrar(`mensagem-${k}`, at, { dur: o.dur || c.D.deliberate }); if (tipo !== "recusa") c.realcar(nomeDe(c.d.ls[b]), at + c.D.deliberate * 0.8, { por: 0.6 }); return at + c.D.deliberate;
      },
      /** Alguém no caminho lê a mensagem n: uma marca sobre a seta, perto de quem recebe. */
      escutar(c, at, o) { const n = entre(c, o.n || c.d.feitas, c.d.feitas, "mensagens"), q = c.cena.achar(`${c.id}.mensagem-${n}`).o, s = Math.sign(q.ate[0] - q.de[0]), t = o.texto || "copiada", f = c.tipo.label, w = c.largura(t, f) + f * 1.3, L = Math.abs(q.ate[0] - q.de[0]), x = q.ate[0] - s * (34 + w / 2); if (w + 44 + c.largura(q.texto || "", f) / 2 > L / 2) throw erro(`"${c.id}": "${t}" não cabe ao lado do texto da mensagem. Encurte um dos dois.`); c.ficha(`escuta-${n}`, { x, y: q.de[1], texto: t, f: c.tipo.label, cor: "perigo", camada: 3, visivel: false }); c.mostrar(`escuta-${n}`, at); return at + c.D.normal; },
    },
  });

  // ---------- Grade: linhas por colunas, lida por célula, por linha ou por coluna ----------
  novo("grade", {
    montar(c, o) {
      exige(c, ["linhas", "colunas"]); const L = Array.isArray(o.linhas) ? o.linhas : Array(o.linhas).fill(""), K = Array.isArray(o.colunas) ? o.colunas : Array(o.colunas).fill(""), f = c.tipo.label, temL = L.some(Boolean), temK = K.some(Boolean), g2 = o.folga === undefined ? 8 : o.folga;
      const cw = o.cw || o.lado || Math.max(84, ...K.map((s) => c.largura(s, f) + 20)), ch = o.ch || o.lado || 72, esq = temL ? Math.max(...L.map((s) => c.largura(s, f))) + 24 : 0, topo = temK ? f * 1.6 : 0, mw = K.length * (cw + g2) - g2, mh = L.length * (ch + g2) - g2, w = esq + mw, h = topo + mh; K.forEach((s) => cabe(c, s, f, cw + g2));
      Object.assign(c.d, { L, K, cw, ch, g2, x: w / 2 - mw / 2, y: h / 2 - mh / 2, mw, mh }); c.malha("celulas", { x: c.d.x, y: c.d.y, cols: K.length, lins: L.length, cw, ch, folga: g2, textos: o.textos ? o.textos.flat() : undefined, mono: o.mono, nivel: 0 });
      if (temL) L.forEach((s, i) => c.rotulo(`linha-${i + 1}`, { x: -w / 2 + esq - 20, y: cel(c, i, 0).y, texto: s, f, cor: "texto2", alinha: "direita" })); if (temK) K.forEach((s, i) => c.rotulo(`coluna-${i + 1}`, { x: cel(c, 0, i).x, y: -h / 2 + f * 0.65, texto: s, f, cor: "texto2" })); return { w, h };
    },
    parte(c, s) { const m = /^(\d+)\.(\d+)$/.exec(s); if (!m || m[1] < 1 || m[2] < 1 || m[1] > c.d.L.length || m[2] > c.d.K.length) return null; return { ...cel(c, m[1] - 1, m[2] - 1), w: c.d.cw, h: c.d.ch }; },
    verbos: {
      /** Acende células: [[linha, coluna], …]. texto escreve nelas ("✓", um número); cor, nivel (0 a 1), intervalo. */
      acender(c, at, o) { const q = Array.isArray((o.celulas || [])[0]) ? o.celulas : [o.celulas || [1, 1]]; return c.celula("celulas", q, { nivel: o.nivel === undefined ? 0.85 : o.nivel, cor: o.cor || "escolha", ...(o.texto === undefined ? {} : { texto: o.texto }) }, at, { intervalo: o.intervalo === undefined ? 0.12 : o.intervalo }); },
      apagar(c, at, o) { return c.celula("celulas", o.celulas ? (Array.isArray(o.celulas[0]) ? o.celulas : [o.celulas]) : "todas", { nivel: 0, ...(o.texto === undefined ? {} : { texto: o.texto }) }, at); },
      /** Lê uma linha inteira: contorno em volta dela, e o nome aceso. n: número ou nome. */
      linha(c, at, o) { const n = qual(c, c.d.L, o.n, "linhas"), nome = `lida-linha-${n}`; if (!c.tem(nome)) c.vazio(nome, { x: c.d.x, y: cel(c, n - 1, 0).y, w: c.d.mw, h: c.d.ch, z: 24, camada: 3 }); c.realcar(nome, at, { por: o.por, cor: o.cor }); if (c.tem(`linha-${n}`)) c.realcar(`linha-${n}`, at, { por: o.por, cor: o.cor }); return at + (o.por || c.D.normal); },
      coluna(c, at, o) { const n = qual(c, c.d.K, o.n, "colunas"), nome = `lida-coluna-${n}`; if (!c.tem(nome)) c.vazio(nome, { x: cel(c, 0, n - 1).x, y: c.d.y, w: c.d.cw, h: c.d.mh, z: 24, camada: 3 }); c.realcar(nome, at, { por: o.por, cor: o.cor }); if (c.tem(`coluna-${n}`)) c.realcar(`coluna-${n}`, at, { por: o.por, cor: o.cor }); return at + (o.por || c.D.normal); },
      /** Escreve todas as células de uma vez, linha por linha. valores: [[…], …]; niveis: a intensidade de cada uma. */
      preencher(c, at, o) { const p = o.intervalo === undefined ? 0.05 : o.intervalo; let k = 0; (o.valores || o.niveis).forEach((l, i) => l.forEach((v, j) => c.celula("celulas", [i + 1, j + 1], { ...(o.valores ? { texto: v } : {}), ...(o.niveis ? { nivel: o.niveis[i][j] } : {}) }, at + k++ * p))); return at + k * p + c.D.fast; },
    },
  });
  const cel = (c, i, j) => ({ x: c.d.x - c.d.mw / 2 + c.d.cw / 2 + j * (c.d.cw + c.d.g2), y: c.d.y - c.d.mh / 2 + c.d.ch / 2 + i * (c.d.ch + c.d.g2) });

  // ---------- Máquina: algo entra, algo sai ----------
  novo("maquina", {
    principal: ["corpo"], texto: "nome",
    montar(c, o) {
      exige(c, ["nome"]); const cw = o.corpo || Math.max(260, c.largura(o.nome, c.tipo.caption) * 1.1 + 60), h = o.h || 230, pista = o.pista === undefined ? 250 : o.pista, w = cw + 2 * pista; Object.assign(c.d, { cw, h, pista, vez: 0, giro: 0 });
      c.bloco("boca-entrada", { x: -cw / 2, y: 20, w: 26, h: 84, r: 6, camada: 0, prof: 50, nivel: 0.25, cor: "neutro" }); c.bloco("boca-saida", { x: cw / 2, y: 20, w: 26, h: 84, r: 6, camada: 0, prof: 50, nivel: 0.25, cor: "neutro" });
      c.bloco("corpo", { x: 0, y: 0, w: cw, h, r: 18, camada: 1, z: 0, prof: 60, cor: o.cor || "escolha" }); c.rotulo("nome", { x: 0, y: -h / 2 + c.tipo.caption, texto: cabe(c, o.nome, c.tipo.caption, cw - 30), f: c.tipo.caption, peso: 700, camada: 2, z: 36 });
      c.setor("engrenagem", { x: 0, y: 26, r: 46, r0: 32, de: 20, ate: 320, cor: o.cor || "escolha", camada: 2, z: 38, prof: 10 }); return { w, h };
    },
    verbos: {
      /** Uma volta da máquina. entra e sai: textos (um pode faltar); dur: segundos lá dentro. O que saiu antes dá lugar ao novo. */
      processar(c, at, o) {
        const k = ++c.d.vez, dentro = o.dur === undefined ? c.D.slow : o.dur, y = 20, meio = c.d.cw / 2 + c.d.pista / 2, f = c.tipo.label; let t = at;
        const peca = (n, s, x) => { cabe(c, s, f, c.d.pista - 24 - f * 1.3, true); c.ficha(n, { x, y, texto: String(s), mono: true, f, camada: 0, z: 0, prof: 18, visivel: false }); };
        if (o.entra !== undefined) { peca(`entra-${k}`, o.entra, -meio); c.mostrar(`entra-${k}`, at); c.mover(`entra-${k}`, { x: 0, escala: 0.6 }, at + c.D.normal, { dur: c.D.deliberate }); c.esconder(`entra-${k}`, at + c.D.normal + c.D.deliberate * 0.6, { dur: 0.2 }); t = at + c.D.normal + c.D.deliberate; }
        c.d.giro += 360; c.mover("engrenagem", { giro: c.d.giro }, t - 0.2, { dur: dentro + 0.2 }); c.realcar("corpo", t - 0.2, { por: dentro }); if (c.d.saiu) c.esconder(c.d.saiu, t);
        if (o.sai !== undefined) { const n = (c.d.saiu = `sai-${k}`); peca(n, o.sai, 0); c.mover(n, { escala: 0.6 }, 0, { dur: 0 }); c.mostrar(n, t + dentro, { dur: 0.2, distancia: 0 }); c.mover(n, { x: meio, escala: 1 }, t + dentro, { dur: c.D.deliberate }); return t + dentro + c.D.deliberate; } return t + dentro;
      },
      /** Troca a máquina por outra, no mesmo lugar. */
      trocar(c, at, o) { cabe(c, o.nome, c.tipo.caption, c.d.cw - 30); c.escrever("nome", o.nome, at); c.realcar("corpo", at, { por: 0.8 }); return at + c.D.normal; },
      /** Encaixa algo em cima: a chave, o sal, um parâmetro. texto. */
      encaixar(c, at, o) { const n = "encaixe", y = -c.d.h / 2; if (c.tem(n)) return c.escrever(n, String(o.texto), at); c.ficha(n, { x: 0, y: y - 70, texto: String(o.texto), mono: o.mono, f: c.tipo.label, cor: o.cor || "escolha", camada: 3, visivel: false }); c.mostrar(n, at, PARADO); c.mover(n, { y: y - 20 }, at + 0.2, { dur: c.D.normal }); return at + c.D.deliberate; },
    },
  });

  // ---------- Prazo: uma linha do tempo em que as coisas valem, vencem e deixam janelas ----------
  novo("prazo", {
    montar(c, o) {
      exige(c, ["ate"]); const w = o.w || (c.vertical ? 760 : 1300), f = c.tipo.label, faixas = o.faixas || 1, fh = o.fh || Math.round(f * 1.9), topo = f * 2, h = topo + faixas * (fh + 14) + 20 + f * 1.6, y0 = -h / 2 + topo, eixo = y0 + faixas * (fh + 14) + 8, de = o.de || 0, fmt = o.formato || ((v) => `${o.prefixo || ""}${v}${o.sufixo || ""}`); Object.assign(c.d, { w, de, ate: o.ate, fh, y0, eixo, topo: -h / 2, faixas, f, k: 0, fmt, xs: (v) => { if (v < de || v > o.ate) throw erro(`"${c.id}" vai de ${de} a ${o.ate}; ${v} fica fora.`); return -w / 2 + ((v - de) / (o.ate - de)) * w; } });
      c.tracado("eixo", { x: 0, y: eixo, pontos: [[-w / 2, 0], [w / 2, 0]], cor: "neutro", largura: 4, camada: 0 }); const ms = o.marcas || [de, o.ate]; let fim = -Infinity; ms.forEach((v, i) => { const x = c.d.xs(v), s = fmt(v), l = c.largura(s, f), a = x - l / 2; if (a < fim + 10) throw erro(`"${c.id}": as marcas ${fmt(ms[i - 1])} e ${s} se encostam. Tire uma.`); fim = x + l / 2; c.tracado(`risco-${i + 1}`, { x, y: eixo, pontos: [[0, -8], [0, 8]], cor: "neutro", largura: 4, camada: 0 }); c.rotulo(`marca-${i + 1}`, { x, y: eixo + 18 + f * 0.6, texto: s, f, cor: "texto2" }); });
      c.tracado("ponteiro", { x: c.d.xs(o.agora === undefined ? de : o.agora), y: 0, pontos: [[0, -h / 2 + f * 1.5], [0, eixo + 10]], cor: "texto", largura: 4, camada: 4, z: 14, visivel: o.agora !== undefined }); c.rotulo("agora", { x: c.d.xs(o.agora === undefined ? de : o.agora), y: -h / 2 + f * 0.65, texto: o.nomeDoPonteiro || "agora", f, peso: 700, camada: 4, z: 14, visivel: o.agora !== undefined }); return { w: w + f * 3, h };
    },
    verbos: {
      /** Faixa em que algo vale: cresce de "de" até "ate". texto, faixa (1 é a de cima), cor. */
      valer(c, at, o) { return faixaDe(c, at, o, o.cor || "ok", `vale-${++c.d.k}`); },
      /** Janela de risco: o que acontece entre dois instantes, em vermelho. */
      risco(c, at, o) { return faixaDe(c, at, o, "perigo", `risco-aberto-${++c.d.k}`); },
      /** Leva o ponteiro "agora" até um instante. */
      agora(c, at, o) { const x = c.d.xs(o.em), dur = o.dur === undefined ? c.D.slow : o.dur; c.mostrar(["ponteiro"], at, { dur: 0 }); c.mostrar("agora", at, { distancia: 0, dur: 0.1 }); c.mover(["ponteiro", "agora"], { x }, at, { dur }); return at + dur; },
      /** Apaga a faixa n: o que valia deixou de valer. */
      vencer(c, at, o) { const n = o.n || 1, id = [`vale-${n}`, `risco-aberto-${n}`].find(c.tem); if (!id) throw erro(`"${c.id}" não tem a faixa ${n}.`); c.mover(id, { cor: "neutro", nivel: 0.1 }, at, { dur: c.D.fast }); if (o.texto) c.escrever(id, cabe(c, o.texto, c.d.f, c.cena.achar(`${c.id}.${id}`).o.larguraDoTexto - 14), at); return at + c.D.normal; },
    },
  });
  const faixaDe = (c, at, o, cor, n) => { const a = c.d.xs(o.de === undefined ? c.d.de : o.de), b = c.d.xs(o.ate === undefined ? c.d.ate : o.ate), k = entre(c, o.faixa || 1, c.d.faixas, "faixas"), dur = o.dur === undefined ? c.D.slow : o.dur; if (b <= a) throw erro(`"${c.id}": a faixa precisa terminar depois de começar.`); c.bloco(n, { x: a, y: c.d.y0 + (k - 0.5) * (c.d.fh + 14), w: 0, h: c.d.fh, origem: [-1, 0], cor, nivel: 0.3, texto: o.texto || "", f: c.d.f, larguraDoTexto: b - a, alturaDoTexto: c.d.fh, linhas: 1, camada: 1, z: 0, visivel: false }); c.mostrar(n, at, { distancia: 0, dur: dur * 0.6 }); c.mover(n, { w: b - a }, at, { dur }); return at + dur; };

  // ---------- Porta: confere, abre ou recusa ----------
  novo("porta", {
    principal: ["batente"], texto: "nome",
    montar(c, o) {
      const its = lista(o.exige), f = c.tipo.label, vw = o.vw || 190, vh = o.vh || 260, topo = o.nome ? c.tipo.caption * 1.6 : 0, passo = Math.round(f * 1.7), w = Math.max(vw + 40, o.nome ? c.largura(o.nome, c.tipo.caption) * 1.1 : 0, ...its.map((s) => c.largura(s, f) + 64)), h = topo + vh + (its.length ? 24 + its.length * passo : 0), y = -h / 2 + topo + vh / 2; Object.assign(c.d, { its, vw, vh, y, passo, y1: -h / 2 + topo + vh + 24, w });
      if (o.nome) c.rotulo("nome", { x: 0, y: -h / 2 + c.tipo.caption * 0.65, texto: o.nome, f: c.tipo.caption, peso: 700 });
      c.tracado("batente", { x: 0, y, pontos: [[-vw / 2, vh / 2], [-vw / 2, -vh / 2], [vw / 2, -vh / 2], [vw / 2, vh / 2]], cor: "neutro", largura: 14, camada: 2, z: 0 }); c.bloco("folha", { x: -vw / 2 + 10, y: y + 4, w: vw - 20, h: vh - 8, origem: [-1, 0], cor: o.cor || "neutro", nivel: 0.35, camada: 1, z: 0, prof: 14, r: 4 }); c.ponto("macaneta", { x: vw / 2 - 34, y: y + 8, r: 8, cor: "texto2", camada: 3, z: 12 });
      its.forEach((s, i) => { const Y = c.d.y1 + passo * (i + 0.5); c.rotulo(`exige-${nomeDe(s)}`, { x: -w / 2 + 56, y: Y, texto: s, f, cor: "texto2", alinha: "esquerda" }); c.tracado(`vaga-${i + 1}`, { x: -w / 2 + 24, y: Y, pontos: [[-14, -14], [14, -14], [14, 14], [-14, 14]], fecha: true, nivel: 0, cor: "neutro", largura: 3 }); }); return { w, h };
    },
    parte: (c, s) => (s === "vao" ? { x: 0, y: c.d.y, w: c.d.vw, h: c.d.vh } : null),
    verbos: {
      /** Confere um dos itens exigidos. item: nome ou número; ok: false reprova. */
      conferir(c, at, o) { const i = qual(c, c.d.its, o.item === undefined ? 1 : o.item, "exigências"), s = c.d.its[i - 1], n = `exige-${nomeDe(s)}`; marcaDe(c, `sinal-${i}`, -c.d.w / 2 + 24, c.d.y1 + c.d.passo * (i - 0.5), o.ok === false ? "errado" : "certo", at, 40); c.mover(n, { cor: o.ok === false ? "perigo" : "texto" }, at, { dur: c.D.fast }); return at + c.D.normal; },
      abrir(c, at, o) { const dur = o.dur || c.D.deliberate; c.mover("folha", { w: 22, cor: "ok" }, at, { dur }); c.esconder("macaneta", at, { dur: 0.15 }); c.realcar("batente", at, { cor: "ok", por: 1 }); return at + dur; },
      fechar(c, at, o) { const dur = o.dur || c.D.normal; c.mover("folha", { w: c.d.vw - 20, cor: "neutro" }, at, { dur }); c.mostrar("macaneta", at + dur, { distancia: 0, dur: 0.1 }); return at + dur; },
      /** Fecha a passagem com um X: o pedido não entra. quem: elemento que chega até a porta e volta. */
      recusar(c, at, o) { let t = at; if (o.quem) { const q = c.cena.achar(o.quem), m = c.cena.medida(q), x = c.e.x.v0 + c.d.vw / 2 * -1 - m.w / 2 - 24; c.cena.mover(o.quem, { x, y: c.e.y.v0 + c.d.y }, at, { dur: c.D.deliberate }); t = at + c.D.deliberate; c.cena.mover(o.quem, { dx: -60 }, t, { dur: c.D.normal }); } marcaDe(c, "recusa", 0, c.d.y, "errado", t, 110); c.realcar("batente", t, { cor: "perigo", por: 1.2 }); return t + c.D.deliberate; },
      /** Alguém atravessa a porta aberta. quem: elemento; ate: [x, y] do outro lado. */
      passar(c, at, o) { exigeDado(c, o, "quem"); const q = c.cena.achar(o.quem), m = c.cena.medida(q), X = c.e.x.v0, Y = c.e.y.v0 + c.d.y, ate = o.ate || [X + c.d.vw / 2 + m.w / 2 + 60, Y], dur = o.dur || c.D.ambient; c.cena.viajar(o.quem, [[X - c.d.vw / 2 - m.w / 2 - 20, Y], [X, Y], ate], at + c.D.normal, { dur }); c.cena.mover(o.quem, { x: X - c.d.vw / 2 - m.w / 2 - 20, y: Y }, at, { dur: c.D.normal }); return at + c.D.normal + dur; },
    },
  });
  const exigeDado = (c, o, n) => { if (o[n] === undefined) throw erro(`"${c.id}": este verbo precisa de ${n}.`); };
  Object.assign(ajudantes, { marcaDe, exigeDado });
})(typeof window === "undefined" ? globalThis : window);
