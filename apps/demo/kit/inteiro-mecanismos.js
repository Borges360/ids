// INTEIRO Motion — mecanismos da cena contínua: peças que recebem dados e sabem se comportar em qualquer assunto.
// Carregue depois de inteiro-cena.js. Cada um é montado só com as peças da cena, então vale nos palcos 2D e 3D sem código próprio.
//
//   cena.registro("token", { x: 600, y: 500, titulo: "Token", campos: { quem: "ana", "válido até": "10:05" } });
//   cena.porta("api", { x: 1400, y: 500, nome: "API", exige: ["assinatura", "prazo"] });
//   cena.fazer("token", "lacrar", "f1:assina");
//   cena.fazer("api", "conferir", "f2:prazo", { item: "prazo", ok: false });
//   cena.realcar("token.valido-ate", "f2:prazo");       // cada parte tem endereço: serve de ponta de seta, de alvo da câmera…
//
// objetos: { "nome do item": "geral-cadeado" } põe um objeto do catálogo em cada item, nos mecanismos com figuras: true. Vira a parte "<item>.objeto".
// x e y são o centro do mecanismo. Verbos que recebem "o próximo" (mensagem, elo, camada) seguem a ordem em que foram escritos.
(function (g) {
  "use strict";
  const Cena = g.InteiroCena;
  if (!Cena) throw new Error("INTEIRO Mecanismos: carregue assets/inteiro-cena.js antes de assets/inteiro-mecanismos.js");
  const { erro } = Cena.util, novo = Cena.mecanismo, lista = (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
  /** Nome de parte a partir de um texto: "válido até" → "valido-ate". */
  const { nomeDe } = Cena.ajudantes;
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
      c.d.campos = Array.isArray(o.campos) ? o.campos.map((q) => (Array.isArray(q) ? { rotulo: q[0], valor: q[1] } : q)) : Object.entries(o.campos).map(([rotulo, valor]) => ({ rotulo, valor })); if (!c.d.campos.length) throw erro(`"${c.id}" está sem campos.`); if (c.vertical && c.d.campos.length > 3) throw erro(`"${c.id}" tem ${c.d.campos.length} campos e, no vertical, a ficha mostra até 3. Divida em duas.`);
      const h = topo + c.d.campos.length * passo + pe, y0 = -h / 2; c.d.w = w; c.d.f = f;
      c.bloco("placa", { x: 0, y: 0, w, h, r: 14, camada: 0, prof: 28, cor: o.cor || "neutro" });
      if (o.titulo) { c.rotulo("titulo", { x: -w / 2 + 26, y: y0 + topo / 2 + 2, texto: cabe(c, o.titulo, c.tipo.caption, w - 52), f: c.tipo.caption, peso: 600, alinha: "esquerda" }); c.tracado("fio", { x: 0, y: y0 + topo, pontos: [[-w / 2 + 2, 0], [w / 2 - 2, 0]], cor: "borda", largura: 2 }); }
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
    figuras: true,
    montar(c, o) {
      exige(c, ["elos"]); const es = o.elos.map((e) => (typeof e === "string" ? { titulo: e } : e)), col = o.direcao === "coluna", w = o.lw || (c.figuras && col ? 420 : Math.max(250, Math.ceil(Math.max(...es.map((e) => c.largura(e.titulo || "", c.tipo.floor))) * 1.04) + 46)), h = o.lh || (es.some((e) => e.texto) ? 130 : 96) + (c.figuras ? (col ? 14 : 110) : 0), vao = o.vao || (col ? 64 : 76), n = es.length, W = col ? w : n * w + (n - 1) * vao, H = col ? n * h + (n - 1) * vao : h, vis = o.visiveis === undefined ? n : o.visiveis; Object.assign(c.d, { n, w, h, vis, col });
      es.forEach((e, i) => { const x = col ? 0 : -W / 2 + w / 2 + i * (w + vao), y = col ? -H / 2 + h / 2 + i * (h + vao) : 0; c.caixa(String(i + 1), { x, y, w, h, titulo: e.titulo, texto: e.texto, objeto: c.figura(e.titulo), cor: e.cor || "neutro", camada: 1, z: 0, prof: 30, visivel: i < vis }); });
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
    figuras: true,
    montar(c, o) {
      exige(c, ["lados"]); const ls = o.lados, n = ls.length, w = o.w || (c.vertical ? 760 : 1200), passos = o.passos || 4, f = c.tipo.label, passo = o.passo || Math.round(f * 3), lw = Math.min(o.lw || 280, (w - (n - 1) * 24) / n), lh = Math.round(c.tipo.caption * 1.375 + 34) + (c.figuras ? 120 : 0), h = lh + 20 + passos * passo + 20; if (n < 2 || n > 4) throw erro(`"${c.id}" aceita de 2 a 4 lados.`);
      Object.assign(c.d, { ls, n, passos, passo, feitas: 0, y0: -h / 2 + lh + 20, x: ls.map((_, i) => -w / 2 + lw / 2 + (i * (w - lw)) / (n - 1)) });
      ls.forEach((l, i) => { c.tracado(`vida-${i + 1}`, { x: c.d.x[i], y: 0, pontos: [[0, -h / 2 + lh], [0, h / 2]], cor: "borda", largura: 3, camada: 0 }); c.caixa(nomeDe(l), { x: c.d.x[i], y: -h / 2 + lh / 2, w: lw, h: lh, titulo: l, objeto: c.figura(l), r: 12 }); }); return { w, h };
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
    figuras: true, principal: ["corpo"], texto: "nome",
    montar(c, o) {
      exige(c, ["nome"]); const cw = o.corpo || Math.max(260, c.largura(o.nome, c.tipo.caption) * 1.1 + 60), h = o.h || 230, pista = o.pista === undefined ? 290 : o.pista, w = cw + 2 * pista; Object.assign(c.d, { cw, h, pista, vez: 0, giro: 0 });
      c.bloco("boca-entrada", { x: -cw / 2, y: 20, w: 26, h: 84, r: 6, camada: 0, prof: 50, nivel: 0.25, cor: "neutro" }); c.bloco("boca-saida", { x: cw / 2, y: 20, w: 26, h: 84, r: 6, camada: 0, prof: 50, nivel: 0.25, cor: "neutro" });
      c.bloco("corpo", { x: 0, y: 0, w: cw, h, r: 18, camada: 1, z: 0, prof: 60, cor: o.cor || "neutro" }); c.rotulo("nome", { x: 0, y: -h / 2 + c.tipo.caption, texto: cabe(c, o.nome, c.tipo.caption, cw - 30), f: c.tipo.caption, peso: 600, camada: 2, z: 36 });
      const fig = c.figura(o.nome); if (fig) c.objeto("figura", { ...fig, x: 0, y: c.tipo.caption * 0.8, w: cw - 60, h: h - c.tipo.caption * 2 - 26, camada: 2, z: 90, parado: true }); else c.setor("engrenagem", { x: 0, y: 26, r: 46, r0: 32, de: 20, ate: 320, cor: o.cor || "escolha", camada: 2, z: 38, prof: 10 }); return { w, h };
    },
    verbos: {
      /** Uma volta da máquina. entra e sai: textos (um pode faltar); dur: segundos lá dentro. O que saiu antes dá lugar ao novo. */
      processar(c, at, o) {
        const k = ++c.d.vez, dentro = o.dur === undefined ? c.D.slow : o.dur, y = 20, meio = c.d.cw / 2 + c.d.pista / 2, f = c.tipo.label; let t = at;
        const peca = (n, s, x) => { cabe(c, s, f, c.d.pista - 24 - f * 1.3, true); c.ficha(n, { x, y, texto: String(s), mono: true, f, camada: 0, z: 0, prof: 18, visivel: false }); };
        if (o.entra !== undefined) { peca(`entra-${k}`, o.entra, -meio); c.mostrar(`entra-${k}`, at); c.mover(`entra-${k}`, { x: 0, escala: 0.6 }, at + c.D.normal, { dur: c.D.deliberate }); c.esconder(`entra-${k}`, at + c.D.normal + c.D.deliberate * 0.6, { dur: 0.2 }); t = at + c.D.normal + c.D.deliberate; }
        c.d.giro += 360; if (c.tem("figura")) c.tocar("figura", t - 0.2, { de: 0 }); else c.mover("engrenagem", { giro: c.d.giro }, t - 0.2, { dur: dentro + 0.2 }); c.realcar("corpo", t - 0.2, { por: dentro }); if (c.d.saiu) c.esconder(c.d.saiu, t);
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
      c.tracado("ponteiro", { x: c.d.xs(o.agora === undefined ? de : o.agora), y: 0, pontos: [[0, -h / 2 + f * 1.5], [0, eixo + 10]], cor: "texto", largura: 4, camada: 4, z: 14, visivel: o.agora !== undefined }); c.rotulo("agora", { x: c.d.xs(o.agora === undefined ? de : o.agora), y: -h / 2 + f * 0.65, texto: o.nomeDoPonteiro || "agora", f, peso: 600, camada: 4, z: 14, visivel: o.agora !== undefined }); return { w: w + f * 3, h };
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
  const faixaDe = (c, at, o, cor, n) => { const a = c.d.xs(o.de === undefined ? c.d.de : o.de), b = c.d.xs(o.ate === undefined ? c.d.ate : o.ate), k = entre(c, o.faixa || 1, c.d.faixas, "faixas"), dur = o.dur === undefined ? c.D.slow : o.dur; if (b <= a) throw erro(`"${c.id}": a faixa precisa terminar depois de começar.`); c.bloco(n, { chapado: false, x: a, y: c.d.y0 + (k - 0.5) * (c.d.fh + 14), w: 0, h: c.d.fh, origem: [-1, 0], cor, nivel: 0.3, texto: o.texto || "", f: c.d.f, larguraDoTexto: b - a, alturaDoTexto: c.d.fh, linhas: 1, camada: 1, z: 0, visivel: false }); c.mostrar(n, at, { distancia: 0, dur: dur * 0.6 }); c.mover(n, { w: b - a }, at, { dur }); return at + dur; };

  // ---------- Porta: confere, abre ou recusa ----------
  novo("porta", {
    figuras: true, principal: ["batente"], texto: "nome",
    montar(c, o) {
      const its = lista(o.exige), f = c.tipo.label, vw = o.vw || 190, vh = o.vh || 260, topo = o.nome ? c.tipo.caption * 1.6 : 0, passo = Math.round(f * 1.7), w = Math.max(vw + 40, o.nome ? c.largura(o.nome, c.tipo.caption) * 1.1 : 0, ...its.map((s) => c.largura(s, f) + 64)), h = topo + vh + (its.length ? 24 + its.length * passo : 0), y = -h / 2 + topo + vh / 2; Object.assign(c.d, { its, vw, vh, y, passo, y1: -h / 2 + topo + vh + 24, w });
      if (o.nome) c.rotulo("nome", { x: 0, y: -h / 2 + c.tipo.caption * 0.65, texto: o.nome, f: c.tipo.caption, peso: 600 });
      const fig = c.figura(o.nome || "vao"); if (fig) c.objeto("dentro", { ...fig, x: 0, y: y + 14, w: vw - 36, h: vh - 60, camada: 0, z: -90 }); // atrás da folha: aparece quando a porta abre
      c.tracado("batente", { x: 0, y, pontos: [[-vw / 2, vh / 2], [-vw / 2, -vh / 2], [vw / 2, -vh / 2], [vw / 2, vh / 2]], cor: "forte", largura: 6, camada: 2, z: 0 }); c.bloco("folha", { x: -vw / 2 + 10, y: y + 4, w: vw - 20, h: vh - 8, origem: [-1, 0], cor: o.cor || "neutro", nivel: 0.35, camada: 1, z: 0, prof: 14, r: 4 }); c.ponto("macaneta", { x: vw / 2 - 32, y: y + 8, r: 7, cor: "texto2", camada: 3, z: 12 });
      its.forEach((s, i) => { const Y = c.d.y1 + passo * (i + 0.5); c.rotulo(`exige-${nomeDe(s)}`, { x: -w / 2 + 56, y: Y, texto: s, f, cor: "texto2", alinha: "esquerda" }); c.tracado(`vaga-${i + 1}`, { x: -w / 2 + 24, y: Y, pontos: [[-14, -14], [14, -14], [14, 14], [-14, 14]], fecha: true, nivel: 0, cor: "neutro", largura: 3 }); }); return { w, h };
    },
    /** "vao" é a passagem; o nome de uma exigência é a linha inteira dela, com a caixinha. */
    parte(c, s) { if (s === "vao") return { x: 0, y: c.d.y, w: c.d.vw, h: c.d.vh }; const i = c.d.its.findIndex((q) => nomeDe(q) === s); return i < 0 ? null : { x: 0, y: c.d.y1 + c.d.passo * (i + 0.5), w: c.d.w, h: c.d.passo - 6 }; },
    verbos: {
      /** Confere um dos itens exigidos. item: nome ou número; ok: false reprova. */
      conferir(c, at, o) { const i = qual(c, c.d.its, o.item === undefined ? 1 : o.item, "exigências"), s = c.d.its[i - 1], n = `exige-${nomeDe(s)}`; marcaDe(c, `sinal-${i}`, -c.d.w / 2 + 24, c.d.y1 + c.d.passo * (i - 0.5), o.ok === false ? "errado" : "certo", at, 40); c.mover(n, { cor: o.ok === false ? "perigo" : "texto" }, at, { dur: c.D.fast }); return at + c.D.normal; },
      abrir(c, at, o) { const dur = o.dur || c.D.deliberate; c.mover("folha", { w: 22, cor: "ok" }, at, { dur }); c.esconder("macaneta", at, { dur: 0.15 }); c.realcar("batente", at, { cor: "ok", por: 1 }); return at + dur; },
      fechar(c, at, o) { const dur = o.dur || c.D.normal; c.mover("folha", { w: c.d.vw - 20, cor: "neutro" }, at, { dur }); c.mostrar("macaneta", at + dur, { distancia: 0, dur: 0.1 }); return at + dur; },
      /** Fecha a passagem com um X: o pedido não entra. quem: elemento que chega até a porta e volta. */
      recusar(c, at, o) { let t = at; if (o.quem) { const q = c.cena.achar(o.quem), m = c.cena.medida(q), k = c.e.escala.v0, x = c.e.x.v0 - (c.d.vw / 2) * k - m.w / 2 - 24; c.cena.mover(o.quem, { x, y: c.e.y.v0 + c.d.y * k }, at, { dur: c.D.deliberate }); t = at + c.D.deliberate; c.cena.mover(o.quem, { dx: -60 }, t, { dur: c.D.normal }); } marcaDe(c, "recusa", 0, c.d.y, "errado", t, 110); c.realcar("batente", t, { cor: "perigo", por: 1.2 }); return t + c.D.deliberate; },
      /** Alguém atravessa a porta aberta. quem: elemento; ate: [x, y] do outro lado. */
      passar(c, at, o) { exigeDado(c, o, "quem"); const q = c.cena.achar(o.quem), m = c.cena.medida(q), k = c.e.escala.v0, X = c.e.x.v0, Y = c.e.y.v0 + c.d.y * k, meia = (c.d.vw / 2) * k, ate = o.ate || [X + meia + m.w / 2 + 60, Y], dur = o.dur || c.D.ambient; c.cena.viajar(o.quem, [[X - meia - m.w / 2 - 20, Y], [X, Y], ate], at + c.D.normal, { dur }); c.cena.mover(o.quem, { x: X - meia - m.w / 2 - 20, y: Y }, at, { dur: c.D.normal }); return at + c.D.normal + dur; },
    },
  });
  const exigeDado = (c, o, n) => { if (o[n] === undefined) throw erro(`"${c.id}": este verbo precisa de ${n}.`); };
  Object.assign(ajudantes, { marcaDe, exigeDado });

  // ---------- Cofre: gavetas que se abrem, guardam e são trancadas ----------
  novo("cofre", {
    principal: ["corpo"], texto: "nome",
    montar(c, o) {
      exige(c, ["gavetas"]); const gs = o.gavetas, w = o.w || 340, gh = o.gh || 74, f = c.tipo.label, topo = o.nome ? c.tipo.caption * 1.9 : 18, h = topo + gs.length * (gh + 12) + 8; Object.assign(c.d, { gs, w, h, gh, f, y: gs.map((_, i) => -h / 2 + topo + gh / 2 + i * (gh + 12)) });
      c.bloco("corpo", { x: 0, y: 0, w, h, r: 16, camada: 0, prof: 60, z: -20, cor: o.cor || "neutro" }); if (o.nome) c.rotulo("nome", { x: 0, y: -h / 2 + topo / 2 + 2, texto: cabe(c, o.nome, c.tipo.caption, w - 30), f: c.tipo.caption, peso: 600, z: 14 });
      gs.forEach((s, i) => { c.bloco(String(i + 1), { x: 0, y: c.d.y[i], w: w - 36, h: gh, r: 8, texto: s, f, cor: "neutro", nivel: 0.18, z: 14, camada: 1 }); }); c.bloco("tranca", { x: -w / 2 + 34, y: -h / 2 + topo - 6, w: 14, h: 0, origem: [0, -1], cor: "alerta", nivel: 1, camada: 3, z: 26, borda: false }); return { w, h };
    },
    verbos: {
      /** Puxa a gaveta n (número ou nome). */
      abrir(c, at, o) { const n = qual(c, c.d.gs, o.n || 1, "gavetas"); c.mover(String(n), { x: 40, z: 64 }, at, { dur: c.D.normal }); c.realcar(String(n), at); return at + c.D.normal; },
      fechar(c, at, o) { const n = qual(c, c.d.gs, o.n || 1, "gavetas"); c.mover(String(n), { x: 0, z: 14 }, at, { dur: c.D.normal }); c.realcar(String(n), at, { ligado: false }); return at + c.D.normal; },
      /** Um elemento da cena entra na gaveta e some lá dentro. quem, n. */
      guardar(c, at, o) { exigeDado(c, o, "quem"); const n = qual(c, c.d.gs, o.n || 1, "gavetas"); c.mover(String(n), { x: 40, z: 64 }, at, { dur: c.D.fast }); c.realcar(String(n), at, { por: 1.6 }); c.cena.prender(o.quem, `${c.id}.${n}`, at + 0.2, { dur: c.D.deliberate, escala: 0.7, dz: 30 }); c.cena.esconder(o.quem, at + 0.9, { dur: 0.25 }); c.mover(String(n), { x: 0, z: 14 }, at + 1.1, { dur: c.D.fast }); return at + 1.1 + c.D.fast; },
      /** Um elemento sai da gaveta e vai até um ponto. quem, n, ate: [x, y]. */
      tirar(c, at, o) { exigeDado(c, o, "quem"); exigeDado(c, o, "ate"); const n = qual(c, c.d.gs, o.n || 1, "gavetas"); c.mover(String(n), { x: 40, z: 64 }, at, { dur: c.D.fast }); c.cena.prender(o.quem, `${c.id}.${n}`, at, { dur: 0, escala: 0.7, dz: 30 }); c.cena.mostrar(o.quem, at + 0.25, { distancia: 0, dur: 0.2 }); c.cena.mover(o.quem, { x: o.ate[0], y: o.ate[1], z: o.ate[2] || 0, escala: 1 }, at + 0.4, { dur: c.D.deliberate }); c.mover(String(n), { x: 0, z: 14 }, at + 0.9, { dur: c.D.fast }); return at + 0.4 + c.D.deliberate; },
      /** Uma barra desce por cima das gavetas. */
      trancar(c, at) { c.mover("tranca", { h: c.d.h - (c.d.y[0] + c.d.h / 2) + c.d.gh / 2 - 2 }, at, { dur: c.D.normal }); c.realcar("corpo", at, { cor: "alerta", por: 1 }); return at + c.D.normal; },
      destrancar(c, at) { c.mover("tranca", { h: 0 }, at, { dur: c.D.normal }); return at + c.D.normal; },
      /** Muda o que está escrito na gaveta. n, texto. */
      trocar(c, at, o) { const n = qual(c, c.d.gs, o.n || 1, "gavetas"); c.escrever(String(n), String(o.texto), at); c.realcar(String(n), at, { por: 0.8, cor: o.cor }); return at + c.D.normal; },
    },
  });

  // ---------- Equação: termos que se montam e se explicam um a um ----------
  novo("equacao", {
    montar(c, o) {
      exige(c, ["termos"]); const f = o.f || c.tipo.heading, vao = o.vao === undefined ? f * 0.28 : o.vao, fn = c.tipo.label, ts = o.termos.map((t, i) => { const q = typeof t === "string" ? { texto: t } : { ...t }; q.id = q.id || nomeDe(q.texto) || `termo-${i + 1}`; q.f = q.expoente ? Math.max(c.tipo.label, Math.round(f * 0.58)) : f; q.w = Math.max(...[q.texto, ...lista(q.ou)].map((s) => c.largura(String(s), q.f))); return q; });
      const w = ts.reduce((a, t) => a + t.w, 0) + vao * (ts.length - 1), h = f * 1.3 + (o.notas ? 2 * fn * 2.6 : 0); let x = -w / 2; if (o.w && w > o.w) throw erro(`a equação "${c.id}" pede ${Math.ceil(w)} px e há ${o.w}. Diminua f ou divida em duas.`);
      ts.forEach((t, i) => { if (c.tem(t.id)) t.id = `${t.id}-${i + 1}`; t.x = x + t.w / 2; x += t.w + vao; t.y = t.expoente ? -f * 0.42 : 0; c.rotulo(t.id, { x: t.x, y: t.y, texto: t.texto, f: t.f, peso: LIGA.test(t.texto) ? 400 : 650, cor: t.cor || (LIGA.test(t.texto) ? "texto2" : "texto"), visivel: !o.fechada }); }); Object.assign(c.d, { ts, f, fn }); return { w, h };
    },
    verbos: {
      /** Os termos entram na ordem de leitura. */
      montar(c, at, o) { const p = o.intervalo || 0.25; c.d.ts.forEach((t, i) => c.mostrar(t.id, at + i * p, { distancia: 12 })); return at + c.d.ts.length * p + c.D.normal; },
      /** Nota ligada a um termo. termo, texto, acima. A equação precisa nascer com notas: true, que reserva o lugar. */
      explicar(c, at, o) { if (!c.o.notas) throw erro(`"${c.id}": explicar pede uma equação criada com notas: true.`); const t = termoDe(c, o.termo), n = `nota-${t.id}`, s = o.acima ? -1 : 1, y0 = t.y + s * t.f * 0.62, y1 = y0 + s * 26; c.realcar(t.id, at); c.tracado(`fio-${t.id}`, { x: t.x, y: 0, pontos: [[0, y0], [0, y1]], cor: "escolha", largura: 4, visivel: false }); c.rotulo(n, { x: t.x, y: y1 + s * c.d.fn * 0.75, texto: o.texto, f: c.d.fn, cor: "texto2", visivel: false }); c.mostrar(`fio-${t.id}`, at, { dur: c.D.fast }); c.mostrar(n, at + 0.2, PARADO); return at + c.D.deliberate; },
      /** Troca um termo pelo valor dele. termo, texto. Textos mais largos se declaram antes, em ou: [...]. */
      trocar(c, at, o) { const t = termoDe(c, o.termo); if (c.largura(String(o.texto), t.f) > t.w + 1) throw erro(`"${o.texto}" é mais largo que o lugar de "${t.texto}" em "${c.id}". Declare o termo com ou: ["${o.texto}"].`); c.escrever(t.id, String(o.texto), at); c.realcar(t.id, at, { por: 0.9 }); return at + c.D.normal; },
    },
  });
  const LIGA = /^([\s=+\-−×·÷(),|≤≥<>]+|e|ou|E|OU)$/; // o que liga termos aparece mais leve
  const termoDe = (c, v) => { const t = typeof v === "number" ? c.d.ts[v - 1] : c.d.ts.find((q) => q.id === v || q.texto === v || q.id === nomeDe(v)); if (!t) throw erro(`"${c.id}" não tem o termo "${v}". Termos: ${c.d.ts.map((q) => q.texto).join(" ")}.`); return t; };

  // ---------- Anel: contar em círculo ----------
  novo("anel", {
    montar(c, o) {
      exige(c, ["casas"]); const ls = Array.isArray(o.casas) ? o.casas : Array.from({ length: o.casas }, (_, i) => String(i)), n = ls.length, r = o.r || 230, f = o.f || c.tipo.label, a = 360 / n; if (n < 3 || n > 24) throw erro(`"${c.id}" aceita de 3 a 24 casas.`); const grosso = Math.max(...ls.map((s) => c.largura(s, f))) + 20, r0 = r - Math.max(58, grosso); if (r0 < 54) throw erro(`os nomes de "${c.id}" tomam o anel todo: o maior pede ${Math.ceil(grosso)} px num raio de ${Math.round(r)}. Aumente r ou encurte.`); if ((2 * Math.PI * r) / n < f * 1.1) throw erro(`"${c.id}": ${n} casas não cabem num raio de ${r} px. Aumente r.`);
      ls.forEach((s, i) => { c.setor(`casa-${i}`, { x: 0, y: 0, r, r0, de: (i - 0.5) * a, ate: (i + 0.5) * a, cor: o.cor || "escolha", nivel: 0.08, camada: 0, z: 0, prof: 24 }); const q = pos(i * a, (r + r0) / 2); c.rotulo(`nome-${i}`, { ...q, texto: s, f, peso: 600, camada: 1, z: 16 }); });
      c.numero("em", o.inicio || 0); Object.assign(c.d, { n, ls, r, r0, a, em: o.inicio || 0 }); c.tracado("ponteiro", { x: 0, y: 0, pontos: (t) => { const q = pos(c.ler("em", t) * a, r0 - 16), z = Math.atan2(q.y, q.x), L = 22, b = (g2) => [q.x - L * Math.cos(z + g2), q.y - L * Math.sin(z + g2)]; return [[0, 0], [q.x, q.y], b(0.5), [q.x, q.y], b(-0.5)]; }, cor: "texto", largura: 6, camada: 2, z: 20, w: 2 * r, h: 2 * r });
      if (o.centro) { c.ponto("eixo", { x: 0, y: 0, r: 10, cor: "texto", camada: 3 }); } return { w: 2 * r, h: 2 * r };
    },
    parte: (c, s) => { const i = c.d.ls.findIndex((q) => nomeDe(q) === s); return i < 0 ? null : `${c.id}.casa-${i}`; },
    verbos: {
      /** Anda casas a partir de onde está; negativo volta. Acende onde para. passos, dur. */
      andar(c, at, o) { exigeDado(c, o, "passos"); c.d.em += o.passos; const dur = o.dur === undefined ? Math.min(3, 0.5 + Math.abs(o.passos) * 0.16) : o.dur, k = ((c.d.em % c.d.n) + c.d.n) % c.d.n; c.levar("em", c.d.em, at, dur); c.mover(`casa-${k}`, { nivel: 0.38, ...(o.cor ? { cor: o.cor } : {}) }, at + dur * 0.85, { dur: c.D.fast }); return at + dur; },
      /** Acende uma casa. casa: número ou nome; cor. */
      marcar(c, at, o) { const i = typeof o.casa === "number" ? o.casa : c.d.ls.findIndex((q) => nomeDe(q) === nomeDe(o.casa)); if (!c.tem(`casa-${i}`)) throw erro(`"${c.id}" não tem a casa "${o.casa}".`); c.mover(`casa-${i}`, { nivel: 0.38, ...(o.cor ? { cor: o.cor } : {}) }, at, { dur: c.D.fast }); return at + c.D.fast; },
      apagar(c, at) { c.d.ls.forEach((_, i) => c.mover(`casa-${i}`, { nivel: 0.08 }, at, { dur: c.D.fast })); return at + c.D.fast; },
    },
  });
  const pos = (g2, r) => ({ x: r * Math.sin((g2 * Math.PI) / 180), y: -r * Math.cos((g2 * Math.PI) / 180) });

  // ---------- Curva: uma função que se desenha, muda e tem um ponto que anda por ela ----------
  novo("curva", {
    montar(c, o) {
      exige(c, ["fn"]); const w = o.w || 760, h = o.h || 400, de = o.de || 0, ate = o.ate === undefined ? 1 : o.ate, fns = [o.fn, ...lista(o.depois)], N = 96, xs = Array.from({ length: N + 1 }, (_, i) => de + ((ate - de) * i) / N), ys = fns.flatMap((q) => xs.map(q)).filter(Number.isFinite), min = o.min === undefined ? Math.min(0, ...ys) : o.min, max = o.max === undefined ? Math.max(...ys) : o.max, f = c.tipo.label; if (!(max > min)) throw erro(`"${c.id}": a função não varia entre ${de} e ${ate}.`);
      const px = (x) => -w / 2 + ((x - de) / (ate - de)) * w, py = (y) => h / 2 - ((c.limitar(y, min, max) - min) / (max - min)) * h, fEm = (x, t) => fns.slice(1).reduce((v, q, i) => c.mistura(v, q(x), c.ler(`troca-${i + 1}`, t)), fns[0](x)); fns.slice(1).forEach((_, i) => c.numero(`troca-${i + 1}`, 0)); Object.assign(c.d, { px, py, fEm, de, ate, h, w, f, trocas: 0, areas: 0, marcas: 0, n: fns.length - 1 });
      c.tracado("eixos", { x: 0, y: 0, pontos: [[-w / 2, -h / 2 - 10], [-w / 2, h / 2], [w / 2 + 10, h / 2]], cor: "neutro", largura: 3, camada: 0 }); if (o.eixoX) c.rotulo("eixo-x", { x: w / 2, y: h / 2 + f * 0.95, texto: o.eixoX, f, cor: "texto2", alinha: "direita" }); if (o.eixoY) c.rotulo("eixo-y", { x: -w / 2, y: -h / 2 - f * 1.1, texto: o.eixoY, f, cor: "texto2", alinha: "esquerda" });
      c.tracado("linha", { x: 0, y: 0, w, h, pontos: (t) => xs.map((x) => [px(x), py(fEm(x, t))]), cor: o.cor || "escolha", largura: 7, camada: 2, visivel: o.desenhada !== false }); if (o.desenhada === false) c.cena.achar(`${c.id}.linha`).traco.v0 = 0;
      c.numero("x", o.em === undefined ? de : o.em); c.ponto("ponto", { x: 0, y: 0, r: 13, cor: "texto", camada: 4, z: 26, visivel: o.em !== undefined }); c.calcular("ponto", { x: (t) => px(c.ler("x", t)), y: (t) => py(fEm(c.ler("x", t), t)) }); return { w: w + 20, h: h + 2 * f * 1.7 };
    },
    entrar: (c, at) => (c.o.desenhada === false ? at : (c.cena.achar(`${c.id}.linha`).traco.v0 = 0, c.mostrar("linha", at + 0.2, { dur: c.D.slow }), at + 0.2 + c.D.slow)),
    verbos: {
      desenhar(c, at, o) { c.mostrar("linha", at, { dur: o.dur || c.D.slow }); return at + (o.dur || c.D.slow); },
      /** O ponto anda pela curva até x. */
      andar(c, at, o) { const x = o.x, dur = o.dur === undefined ? c.D.slow : o.dur; if (x < c.d.de || x > c.d.ate) throw erro(`"${c.id}" vai de ${c.d.de} a ${c.d.ate}; ${x} fica fora.`); c.mostrar("ponto", at, { dur: 0.2, distancia: 0 }); c.levar("x", x, at, dur); return at + dur; },
      /** Pinta a área debaixo da curva entre dois x. de, ate, cor. */
      area(c, at, o) { const k = ++c.d.areas, a = o.de === undefined ? c.d.de : o.de, b = o.ate === undefined ? c.d.ate : o.ate, n = 48; c.tracado(`area-${k}`, { x: 0, y: 0, w: c.d.w, h: c.d.h, base: c.d.h / 2, largura: 0, cor: o.cor || "escolha", pontos: (t) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [c.d.px(x), c.d.py(c.d.fEm(x, t))]; }), camada: 1, z: 4, visivel: false }); c.mostrar(`area-${k}`, at, { dur: o.dur || c.D.slow }); return at + (o.dur || c.D.slow); },
      /** A curva vira a próxima de "depois". */
      trocar(c, at, o) { const k = ++c.d.trocas, dur = o.dur || c.D.slow; if (k > c.d.n) throw erro(`"${c.id}" não tem outra curva: declare em depois: [fn].`); c.levar(`troca-${k}`, 1, at, dur); return at + dur; },
      /** Linha de prumo num x, com um nome em cima. x, texto. */
      marcar(c, at, o) { const k = ++c.d.marcas, x = c.d.px(o.x); c.tracado(`marca-${k}`, { x, y: 0, pontos: [[0, c.d.h / 2], [0, -c.d.h / 2 + 8]], cor: o.cor || "texto2", largura: 3, tracejado: [10, 9], camada: 1, visivel: false }); c.rotulo(`marca-${k}-texto`, { x, y: -c.d.h / 2 - c.d.f * 0.4, texto: o.texto || "", f: c.d.f, cor: o.cor || "texto2", visivel: false }); c.mostrar(`marca-${k}`, at, { dur: c.D.normal }); c.mostrar(`marca-${k}-texto`, at + 0.2, PARADO); return at + c.D.normal; },
    },
  });

  // ---------- Área: duas medidas que se multiplicam ----------
  novo("area", {
    principal: ["ret"],
    montar(c, o) {
      exige(c, ["maxX", "maxY"]); const w = o.w || 620, h = o.h || 380, f = c.tipo.label, x0 = -w / 2, y0 = h / 2; c.numero("x", o.vx === undefined ? 1 : o.vx); c.numero("y", o.vy === undefined ? 1 : o.vy); const px = (v) => (v / o.maxX) * w, py = (v) => (v / o.maxY) * h; Object.assign(c.d, { px, py });
      c.tracado("eixos", { x: 0, y: 0, pontos: [[x0, -h / 2 - 8], [x0, y0], [w / 2 + 8, y0]], cor: "neutro", largura: 3, camada: 0 }); c.bloco("ret", { x: x0 + 3, y: y0 - 3, w: px(o.vx === undefined ? 1 : o.vx), h: py(o.vy === undefined ? 1 : o.vy), origem: [-1, 1], cor: o.cor || "escolha", nivel: 0.35, r: 4, camada: 1, z: 8 }); c.calcular("ret", { w: (t) => px(c.ler("x", t)), h: (t) => py(c.ler("y", t)) });
      if (o.eixoX) c.rotulo("eixo-x", { x: w / 2, y: y0 + f * 0.95, texto: o.eixoX, f, cor: "texto2", alinha: "direita" }); if (o.eixoY) c.rotulo("eixo-y", { x: x0, y: -h / 2 - f * 1.05, texto: o.eixoY, f, cor: "texto2", alinha: "esquerda" });
      if (o.total !== false) { c.contador("total", { x: w / 2 - 130, y: -h / 2 - c.tipo.heading * 0.8, w: 260, valor: o.maxX * o.maxY, f: c.tipo.heading, casas: o.casas || 0, prefixo: o.prefixo, sufixo: o.sufixo, camada: 3, z: 14 }); c.calcular("total", { valor: (t) => c.ler("x", t) * c.ler("y", t) }); } return { w: w + 16, h: h + 2 * Math.max(f * 1.7, o.total === false ? 0 : c.tipo.heading * 1.5) };
    },
    verbos: {
      /** Leva uma ou as duas medidas ao novo valor. x, y, dur. */
      crescer(c, at, o) { const dur = o.dur || c.D.slow; ["x", "y"].forEach((n) => { if (o[n] === undefined) return; if (o[n] < 0 || o[n] > c.o[n === "x" ? "maxX" : "maxY"]) throw erro(`"${c.id}": ${n} vai de 0 a ${c.o[n === "x" ? "maxX" : "maxY"]} e recebeu ${o[n]}.`); c.levar(n, o[n], at, dur); }); return at + dur; },
    },
  });

  // ---------- Cópias: o mesmo dado em vários lugares ----------
  novo("copias", {
    figuras: true, texto: "original",
    montar(c, o) {
      exige(c, ["original", "lugares"]); const ls = o.lugares, f = c.tipo.label, cw = o.cw || Math.max(170, c.largura(o.original, f, true) + 44), ch = c.figuras ? 92 : 66, fw = c.figuras ? 116 : 0, passo = ch + 26, lw = Math.max(...ls.map((s) => c.largura(s, f))) + (fw ? fw + 16 : 0), vao = o.vao || 200, w = cw + vao + cw + 24 + lw, h = Math.max(ls.length * passo - 26, ch + 50), x0 = -w / 2 + cw / 2, x1 = x0 + cw + vao; Object.assign(c.d, { ls, cw, ch, x0, x1, y: ls.map((_, i) => (i - (ls.length - 1) / 2) * passo) });
      c.bloco("original", { x: x0, y: 0, w: cw, h: ch, r: 12, texto: o.original, mono: true, f, cor: o.cor || "neutro", nivel: 0.25, camada: 3, z: 30 }); if (o.nome) c.rotulo("nome", { x: x0, y: -ch / 2 - f * 0.9, texto: o.nome, f, cor: "texto2" });
      ls.forEach((s, i) => { const Y = c.d.y[i], fig = c.figura(s); if (fig) c.objeto(`lugar-${i + 1}-figura`, { ...fig, x: x1 + cw / 2 + 24 + fw / 2, y: Y, w: fw, h: ch + 12 }); c.tracado(`vaga-${i + 1}`, { x: x1, y: Y, pontos: [[-cw / 2, -ch / 2], [cw / 2, -ch / 2], [cw / 2, ch / 2], [-cw / 2, ch / 2]], fecha: true, nivel: 0, tracejado: [10, 9], cor: "neutro", largura: 3, camada: 0 }); c.rotulo(`lugar-${i + 1}`, { x: x1 + cw / 2 + 24 + (fw ? fw + 16 : 0), y: Y, texto: s, f, cor: "texto2", alinha: "esquerda" }); }); return { w, h: o.nome ? Math.max(h, ch + 2 * f * 1.6) : h };
    },
    verbos: {
      /** Uma cópia sai do original e fica no lugar n. n: número, nome ou "todas"; texto: quando a cópia sai diferente. */
      copiar(c, at, o) { const ns = o.n === "todas" || o.n === undefined ? c.d.ls.map((_, i) => i + 1) : [qual(c, c.d.ls, o.n, "lugares")], p = o.intervalo === undefined ? 0.35 : o.intervalo; ns.forEach((n, i) => { const t = at + i * p, id = `copia-${n}`; if (!c.tem(id)) c.bloco(id, { x: c.d.x0, y: 0, w: c.d.cw, h: c.d.ch, r: 12, texto: o.texto || c.o.original, mono: true, f: c.tipo.label, cor: c.o.cor || "neutro", nivel: 0.25, camada: 2, z: 12, visivel: false }); c.mostrar(id, t, { distancia: 0, dur: 0.1 }); c.mover(id, { x: c.d.x1, y: c.d.y[n - 1] }, t, { dur: c.D.deliberate }); c.esconder(`vaga-${n}`, t + c.D.deliberate - 0.1, { dur: 0.1 }); }); return at + (ns.length - 1) * p + c.D.deliberate; },
      /** Risca a cópia n: ela continua lá, mas não vale mais. */
      anular(c, at, o) { const n = qual(c, c.d.ls, o.n, "lugares"), id = `copia-${n}`; if (!c.tem(id)) throw erro(`"${c.id}" ainda não tem a cópia ${n}.`); c.mover(id, { cor: "perigo", nivel: 0.1 }, at, { dur: c.D.fast }); marcaDe(c, `sinal-${n}`, c.d.x1 + c.d.cw / 2 - 4, c.d.y[n - 1] - c.d.ch / 2 + 4, "errado", at, 46); return at + c.D.normal; },
      /** Muda o texto da cópia n: ela deixa de ser igual ao original. */
      trocar(c, at, o) { const n = qual(c, c.d.ls, o.n, "lugares"), id = `copia-${n}`; if (!c.tem(id)) throw erro(`"${c.id}" ainda não tem a cópia ${n}.`); c.escrever(id, String(o.texto), at); c.mover(id, { cor: o.cor || "alerta" }, at, { dur: c.D.fast }); return at + c.D.normal; },
      /** O original muda; as cópias que já saíram não. */
      mudarOriginal(c, at, o) { c.escrever("original", String(o.texto), at); c.realcar("original", at, { por: 0.8 }); return at + c.D.normal; },
    },
  });

  // ---------- Comparação: dois lados, linha a linha ----------
  novo("comparacao", {
    figuras: true,
    montar(c, o) {
      exige(c, ["a", "b"]); const f = c.tipo.label, w = o.w || 900, meio = 110, cw = (w - meio) / 2, n = Math.max(o.a.itens.length, o.b.itens.length), longo = !o.mono && [...o.a.itens, ...o.b.itens].some((t) => c.largura(String(t), f) > cw - 14), passo = o.passo || Math.round(f * (longo ? 3.3 : 2.3)), fg = c.figuras ? 170 : 0, topo = c.tipo.caption * 2 + fg, h = topo + n * passo; if (o.a.itens.length !== o.b.itens.length) throw erro(`"${c.id}": os dois lados precisam do mesmo número de itens.`); Object.assign(c.d, { n, passo, y0: -h / 2 + topo, a: [...o.a.itens], b: [...o.b.itens], f, cw });
      [["a", -1], ["b", 1]].forEach(([l, s]) => { const x = s * (w / 2 - cw / 2); c.rotulo(`${l}-titulo`, { x, y: -h / 2 + fg + (topo - fg) / 2 - 4, texto: cabe(c, o[l].titulo, c.tipo.caption, cw), f: c.tipo.caption, peso: 600 }); const fig = c.figura(o[l].titulo); if (fig) c.objeto(`${l}-figura`, { ...fig, x, y: -h / 2 + fg / 2, w: Math.min(cw, 240), h: fg - 10 }); o[l].itens.forEach((t, i) => c.bloco(`${l}-${i + 1}`, { x, y: -h / 2 + topo + passo * (i + 0.5), w: cw, h: passo - 12, r: 8, texto: String(t), mono: o.mono, f, linhas: longo ? 2 : 1, cor: "neutro", visivel: !o.fechada })); }); return { w, h };
    },
    verbos: {
      /** Mostra a linha n nos dois lados. */
      abrir(c, at, o) { const ns = o.n ? [entre(c, o.n, c.d.n, "linhas")] : Array.from({ length: c.d.n }, (_, i) => i + 1), p = o.intervalo || 0.3; ns.forEach((n, i) => c.mostrar([`a-${n}`, `b-${n}`], at + i * p, { intervalo: 0 })); return at + ns.length * p + c.D.normal; },
      /** Compara: igual ou diferente, com um sinal no meio. n (sem n, todas), igual: para decidir você mesmo. */
      conferir(c, at, o) { const ns = o.n ? [entre(c, o.n, c.d.n, "linhas")] : Array.from({ length: c.d.n }, (_, i) => i + 1), p = o.intervalo || 0.5; ns.forEach((n, i) => { const t = at + i * p, ok = o.igual === undefined ? String(c.d.a[n - 1]) === String(c.d.b[n - 1]) : o.igual; marcaDe(c, `sinal-${n}`, 0, c.d.y0 + c.d.passo * (n - 0.5), ok ? "certo" : "errado", t, 50); c.realcar([`a-${n}`, `b-${n}`], t, { intervalo: 0, cor: ok ? "ok" : "perigo", por: ok ? 0.6 : undefined }); }); return at + ns.length * p; },
      /** Muda um item. lado ("a" ou "b"), n, texto. */
      trocar(c, at, o) { if (o.lado !== "a" && o.lado !== "b") throw erro(`"${c.id}": lado é "a" ou "b".`); entre(c, o.n, c.d.n, "linhas"); c.d[o.lado][o.n - 1] = o.texto; c.escrever(`${o.lado}-${o.n}`, String(o.texto), at); c.realcar(`${o.lado}-${o.n}`, at, { por: 0.8 }); return at + c.D.normal; },
    },
  });

  // ---------- Fila: quem chega espera, quem é atendido abre lugar ----------
  novo("fila", {
    figuras: "depois",
    montar(c, o) {
      const n = o.lugares || 5, v = o.vagas || 1, lado = Math.max(o.lado || (c.figuras ? 140 : 104), Math.min(Math.round(c.tipo.label * 4.9), Math.floor((Math.min(o.x, c.cena.largura - o.x) * 2 - 130 - 70 - (o.vw || 190)) / n) - 12)), h1 = c.figuras ? 150 : 66, f = c.tipo.label, vw = o.vw || 190, vh = h1 + 38, vao = 70, w = n * (lado + 12) - 12 + vao + vw, h = Math.max(h1 + 60, v * (vh + 20) - 20) + f * 1.8, xs = Array.from({ length: n }, (_, i) => -w / 2 + n * (lado + 12) - 12 - lado / 2 - i * (lado + 12)), y = f * 0.9; Object.assign(c.d, { n, v, lado, h1, xs, y, fila: [], ocupadas: Array(v).fill(null), ultimo: 0, k: 0, xv: w / 2 - vw / 2, yv: Array.from({ length: v }, (_, i) => y + (i - (v - 1) / 2) * (vh + 20)), w });
      xs.forEach((x, i) => c.tracado(`lugar-${i + 1}`, { x, y, pontos: [[-lado / 2, h1 / 2 + 8], [lado / 2, h1 / 2 + 8]], cor: "neutro", largura: 4, camada: 0 })); c.d.yv.forEach((Y, i) => c.bloco(`vaga-${i + 1}`, { x: c.d.xv, y: Y, w: vw, h: vh, r: 14, cor: "escolha", nivel: 0.08, camada: 0, z: 0 }));
      c.rotulo("nome", { x: xs[n - 1] - lado / 2, y: y - h1 / 2 - f * 1.1, texto: o.nome || "fila", f, cor: "texto2", alinha: "esquerda" }); c.rotulo("nome-da-vaga", { x: c.d.xv, y: c.d.yv[0] - vh / 2 - f * 0.8, texto: o.nomeDaVaga || "atendimento", f, cor: "texto2" }); return { w, h };
    },
    verbos: {
      /** Alguém entra no fim da fila. quem: texto curto. */
      chegar(c, at, o) { ordem(c, at); if (c.d.fila.length >= c.d.n) throw erro(`"${c.id}" tem ${c.d.n} lugares e está cheia. Atenda alguém antes ou aumente lugares.`); const id = `pessoa-${++c.d.k}`, x = c.d.xs[c.d.fila.length]; c.bloco(id, { x: -c.d.w / 2 - 40, y: c.d.y, w: c.d.lado - 10, h: c.d.h1, r: c.figuras ? 18 : 33, texto: String(o.quem || c.d.k), objeto: c.figura(o.quem || c.d.k), f: c.tipo.label, linhas: 1, cor: o.cor || "neutro", nivel: 0.3, camada: 2, z: 14, visivel: false }); c.mostrar(id, at, { distancia: 0, dur: 0.2 }); c.mover(id, { x }, at, { dur: c.D.normal }); c.d.fila.push(id); return at + c.D.normal; },
      /** O primeiro da fila vai para a vaga livre e todos andam um lugar. */
      atender(c, at) { ordem(c, at); const v = c.d.ocupadas.indexOf(null), id = c.d.fila.shift(); if (!id) throw erro(`"${c.id}": não há ninguém na fila em ${at.toFixed(2)} s.`); if (v < 0) throw erro(`"${c.id}": as ${c.d.v} vagas estão ocupadas em ${at.toFixed(2)} s. Use sair antes.`); c.d.ocupadas[v] = id; c.mover(id, { x: c.d.xv, y: c.d.yv[v] }, at, { dur: c.D.normal }); c.realcar(`vaga-${v + 1}`, at + 0.3); c.d.fila.forEach((q, i) => c.mover(q, { x: c.d.xs[i] }, at + 0.15 + i * 0.06, { dur: c.D.normal })); return at + c.D.deliberate; },
      /** Quem estava na vaga vai embora. vaga: número (1). */
      sair(c, at, o) { ordem(c, at); const v = o.vaga || c.d.ocupadas.findIndex(Boolean) + 1, id = c.d.ocupadas[v - 1]; if (!id) throw erro(`"${c.id}": a vaga ${v} está livre em ${at.toFixed(2)} s.`); c.d.ocupadas[v - 1] = null; c.mover(id, { dx: 90 }, at, { dur: c.D.normal }); c.esconder(id, at + 0.1); c.realcar(`vaga-${v}`, at, { ligado: false }); return at + c.D.normal; },
    },
  });
  const ordem = (c, at) => { if (at < c.d.ultimo - 1e-6) throw erro(`"${c.id}": escreva os verbos da fila na ordem em que acontecem (${at.toFixed(2)} s veio depois de ${c.d.ultimo.toFixed(2)} s).`); c.d.ultimo = at; };

  // ---------- Grafo: quem depende de quem ----------
  novo("grafo", {
    figuras: true,
    montar(c, o) {
      exige(c, ["nos"]); const nomes = Object.keys(o.nos), id = Object.fromEntries(nomes.map((n) => [n, nomeDe(n)])), f = c.tipo.label, prof = {}, fundo = (n, pilha) => { if (!(n in o.nos)) throw erro(`"${c.id}": "${n}" é citado mas não está em nos.`); if (pilha.includes(n)) throw erro(`"${c.id}": ${[...pilha, n].join(" → ")} dá uma volta. Um grafo de dependências não tem ciclo.`); if (prof[n] === undefined) prof[n] = Math.max(-1, ...lista(o.nos[n]).map((d) => fundo(d, [...pilha, n]))) + 1; return prof[n]; }; nomes.forEach((n) => fundo(n, []));
      const niveis = Math.max(...Object.values(prof)) + 1, bw = o.bw || Math.max(c.figuras ? 180 : 150, ...nomes.map((n) => c.largura(n, f) + 40)), bh = o.bh || (c.figuras ? 164 : 68), cols = Array.from({ length: niveis }, (_, i) => nomes.filter((n) => prof[n] === i)), alto = Math.max(...cols.map((q) => q.length)), col = o.direcao === "coluna", w = o.w || (col ? alto * (bw + 40) - 40 : niveis * bw + (niveis - 1) * 100), h = o.h || (col ? niveis * bh + (niveis - 1) * 76 : alto * (bh + 34) - 34);
      const lugar = {}, minimo = 1 / alto; cols.forEach((q) => { // cada nó fica na altura média daquilo de que depende, sem encostar no vizinho
        const quer = (n, j) => { const ds = lista(o.nos[n]); return ds.length ? ds.reduce((a, d) => a + lugar[d], 0) / ds.length : (j + 0.5) / q.length; }, v = q.map((n, j) => [n, quer(n, j)]).sort((a, b2) => a[1] - b2[1]); v.forEach((k, j) => { k[1] = Math.max(k[1], j ? v[j - 1][1] + minimo : minimo / 2); }); for (let j = v.length - 1, teto = 1 - minimo / 2; j >= 0; j--, teto -= minimo) v[j][1] = Math.min(v[j][1], teto); v.forEach(([n, y]) => (lugar[n] = y)); });
      cols.forEach((q, i) => q.forEach((n) => { const a = niveis > 1 ? i / (niveis - 1) : 0.5, m = lugar[n]; c.bloco(id[n], { x: col ? -w / 2 + w * m : -w / 2 + bw / 2 + a * (w - bw), y: col ? -h / 2 + bh / 2 + a * (h - bh) : -h / 2 + h * m, w: bw, h: bh, r: 12, texto: n, objeto: c.figura(n), f, linhas: 1, cor: "neutro", camada: 2, z: 0, prof: 26 }); }));
      const setas = []; nomes.forEach((n) => lista(o.nos[n]).forEach((d) => { const s = `${id[d]}-${id[n]}`; setas.push([d, n, s]); c.seta(s, { de: id[d], ate: id[n], tipo: "poder", cor: "neutro", folga: 8, camada: 1, z: 0, saiPor: col ? "baixo" : "direita", chegaPor: col ? "cima" : "esquerda" }); })); Object.assign(c.d, { nomes, id, prof, setas, niveis, bw, bh }); return { w, h };
    },
    verbos: {
      /** Liga os nós: cada um só depois de tudo de que depende. no: só este (e as setas que chegam nele). */
      acender(c, at, o) { const p = o.intervalo || 0.7, ns = o.no ? [noDe(c, o.no)] : c.d.nomes; ns.forEach((n) => { const t = at + (o.no ? 0 : c.d.prof[n] * p); c.mover(c.d.id[n], { cor: o.cor || "ok", nivel: 0.3 }, t, { dur: c.D.fast }); if (c.tem(`sinal-${c.d.id[n]}`)) c.esconder(`sinal-${c.d.id[n]}`, t); c.d.setas.filter((s) => s[1] === n).forEach((s) => c.mover(s[2], { cor: o.cor || "ok" }, Math.max(0, t - 0.25), { dur: c.D.fast })); }); return at + (o.no ? 0 : (c.d.niveis - 1) * p) + c.D.fast; },
      /** Um nó cai e leva quem depende dele, nível por nível. cascata: false derruba só ele. */
      falhar(c, at, o) { const n0 = noDe(c, o.no), p = 0.45, visto = new Map([[n0, 0]]), anda = [n0]; while (o.cascata !== false && anda.length) { const n = anda.shift(); c.d.setas.filter((s) => s[0] === n).forEach(([, b]) => { if (!visto.has(b)) { visto.set(b, visto.get(n) + 1); anda.push(b); } }); } visto.forEach((k, n) => { const t = at + k * p, q = c.cena.achar(`${c.id}.${c.d.id[n]}`).o; c.mover(c.d.id[n], { cor: "perigo", nivel: 0.2 }, t, { dur: c.D.fast }); marcaDe(c, `sinal-${c.d.id[n]}`, q.x + c.d.bw / 2 - 6, q.y - c.d.bh / 2 + 4, "errado", t, 44); c.d.setas.filter((s) => s[1] === n && visto.has(s[0])).forEach((s) => c.mover(s[2], { cor: "perigo" }, t - 0.15, { dur: c.D.fast })); }); return at + Math.max(...visto.values()) * p + c.D.normal; },
      apagar(c, at) { c.d.nomes.forEach((n) => { if (c.tem(`sinal-${c.d.id[n]}`)) c.esconder(`sinal-${c.d.id[n]}`, at); }); c.mover([...c.d.nomes.map((n) => c.d.id[n])], { cor: "neutro", nivel: 0 }, at, { dur: c.D.fast }); c.mover(c.d.setas.map((s) => s[2]), { cor: "neutro" }, at, { dur: c.D.fast }); return at + c.D.fast; },
    },
  });
  const noDe = (c, v) => { const n = c.d.nomes.find((q) => nomeDe(q) === nomeDe(v)); if (!n) throw erro(`"${c.id}" não tem o nó "${v}". Nós: ${c.d.nomes.join(", ")}.`); return n; };

  // ---------- Estados: em que situação algo está, e o que o faz mudar ----------
  novo("estados", {
    figuras: true,
    montar(c, o) {
      exige(c, ["estados", "passagens"]); const es = o.estados, n = es.length, f = c.tipo.label, bw = o.bw || Math.max(170, ...es.map((s) => c.largura(s, f) + 44)), bh = c.figuras ? 170 : 74, linha = o.forma ? o.forma === "linha" : n <= 3, textos = o.passagens.map((p) => (p[2] ? c.largura(p[2], f) : 0)), vao = Math.max(110, Math.max(0, ...textos) + 50), w = o.w || (linha ? n * bw + (n - 1) * vao : Math.max(2 * bw + vao, 700)), h = o.h || (linha ? bh + 200 : 440), ids = es.map(nomeDe); if (n < 2 || n > 6) throw erro(`"${c.id}" aceita de 2 a 6 estados.`);
      es.forEach((s, i) => { const a = (i / n) * 2 * Math.PI - (n === 4 ? (3 * Math.PI) / 4 : Math.PI / 2), k = n === 4 ? Math.SQRT2 : 1, x = linha ? -w / 2 + bw / 2 + (i * (w - bw)) / (n - 1) : Math.cos(a) * k * (w / 2 - bw / 2), y = linha ? 0 : Math.sin(a) * k * (h / 2 - bh / 2); c.bloco(ids[i], { x, y, w: bw, h: bh, r: c.figuras ? 18 : 37, texto: s, objeto: c.figura(s), f, linhas: 1, cor: "neutro", camada: 2, z: 0, prof: 26 }); });
      const tem = (a, b) => o.passagens.some((p) => p[0] === a && p[1] === b); c.d.ps = o.passagens.map(([a, b, texto, curva]) => { const i = qual(c, es, a, "estados") - 1, j = qual(c, es, b, "estados") - 1, id = `${ids[i]}-${ids[j]}`, longe = linha && Math.abs(i - j) > 1, k = curva !== undefined ? curva : longe ? 90 : tem(b, a) ? 34 : 0, perto = longe ? { saiPor: i < j ? "cima" : "baixo", chegaPor: i < j ? "cima" : "baixo" } : {}; c.seta(id, { de: ids[i], ate: ids[j], tipo: "poder", cor: "neutro", texto, f, curva: k, folga: 10, camada: 1, ...(linha ? { ladoDoTexto: i < j ? "cima" : "baixo" } : {}), ...perto }); return { a: ids[i], b: ids[j], id }; }); Object.assign(c.d, { ids, es, em: ids[qual(c, es, o.inicial === undefined ? 1 : o.inicial, "estados") - 1] });
      const e0 = c.cena.achar(`${c.id}.${c.d.em}`); e0.cor.v0 = c.cor("escolha"); e0.nivel.v0 = 0.35; return { w, h };
    },
    verbos: {
      /** Muda de estado, pela passagem que existe entre os dois. para; cor do novo estado. */
      ir(c, at, o) { const b = c.d.ids[qual(c, c.d.es, o.para, "estados") - 1], p = c.d.ps.find((q) => q.a === c.d.em && q.b === b); if (!p) throw erro(`"${c.id}": não há passagem de "${c.d.em}" para "${b}".`); c.mover(c.d.em, { cor: "neutro", nivel: 0 }, at + 0.2, { dur: c.D.fast }); c.mover(p.id, { cor: "escolha" }, at, { dur: c.D.fast }); c.mover(p.id, { cor: "neutro" }, at + 1.2, { dur: c.D.fast }); c.mover(b, { cor: o.cor || "escolha", nivel: 0.35 }, at + 0.4, { dur: c.D.fast }); c.d.em = b; return at + 0.4 + c.D.fast; },
      /** Tenta uma passagem que não existe: o estado treme no lugar e continua o mesmo. */
      negar(c, at) { const e = c.d.em; [-10, 10, -6, 6, 0].reduce((x, v, i) => { c.mover(e, { dx: v - x }, at + i * 0.08, { dur: 0.08 }); return v; }, 0); c.realcar(e, at, { cor: "perigo", por: 0.7 }); return at + c.D.deliberate; },
    },
  });

  // ---------- Camadas: uma pilha que cresce, se abre e perde partes ----------
  novo("camadas", {
    figuras: true,
    montar(c, o) {
      exige(c, ["itens"]); const n = o.itens.length, w = o.w || 520, ch = o.ch || (c.figuras ? 104 : 70), vao = o.vao === undefined ? 10 : o.vao, folga = o.folga === undefined ? 26 : o.folga, h = n * (ch + vao) - vao + (n - 1) * folga; Object.assign(c.d, { n, w, ch, folga, its: o.itens.map((s) => (typeof s === "string" ? s : s.texto)), vis: o.visiveis === undefined ? n : o.visiveis, y: o.itens.map((_, i) => ((n - 1) * (ch + vao)) / 2 - i * (ch + vao)) });
      o.itens.forEach((s, i) => { const q = typeof s === "string" ? { texto: s } : s; c.bloco(String(i + 1), { x: 0, y: c.d.y[i], w, h: ch, r: 10, texto: q.texto, objeto: c.figura(q.texto), f: c.tipo.label, linhas: 1, cor: q.cor || "neutro", nivel: q.cor ? 0.3 : 0.12, camada: 1, z: 0, prof: 90, visivel: i < c.d.vis }); }); return { w, h };
    },
    verbos: {
      /** Põe a próxima camada em cima. */
      empilhar(c, at, o) { const n = entre(c, o.n || c.d.vis + 1, c.d.n, "camadas"); c.d.vis = Math.max(c.d.vis, n); c.mostrar(String(n), at, { distancia: -60, dur: c.D.normal }); return at + c.D.normal; },
      /** Puxa uma camada para fora e deixa o vão. n: número ou texto. */
      tirar(c, at, o) { const n = qual(c, c.d.its, o.n, "camadas"); c.mover(String(n), { dx: c.d.w * 0.35 }, at, { dur: c.D.deliberate }); c.esconder(String(n), at + 0.35, { dur: 0.4 }); return at + c.D.deliberate; },
      /** Afasta as camadas para ver o que há em cada uma; fechar junta de novo. */
      abrir(c, at) { c.d.y.forEach((y, i) => c.mover(String(i + 1), { y: y + (c.d.n - 1) * c.d.folga / 2 - i * c.d.folga }, at, { dur: c.D.deliberate })); return at + c.D.deliberate; },
      fechar(c, at) { c.d.y.forEach((y, i) => c.mover(String(i + 1), { y }, at, { dur: c.D.deliberate })); return at + c.D.deliberate; },
    },
  });

  // ---------- Árvore: um todo que se abre em ramos ----------
  novo("arvore", {
    figuras: true,
    montar(c, o) {
      exige(c, ["raiz", "ramos"]); const f = c.tipo.label, nos = [], le = (t, pai, nivel) => { const q = typeof t === "string" ? { texto: t } : t, no = { texto: q.texto, id: q.id || nomeDe(q.texto), pai, nivel, filhos: [] }; if (nos.some((k) => k.id === no.id)) throw erro(`"${c.id}" tem dois nós "${no.id}". Dê um id a um deles.`); nos.push(no); no.filhos = lista(q.ramos).map((r2) => le(r2, no, nivel + 1)); return no; }, raiz = le({ texto: o.raiz, ramos: o.ramos }, null, 0), niveis = Math.max(...nos.map((q) => q.nivel)) + 1, bh = o.bh || (c.figuras ? 150 : 66), vy = o.vao || 74, vx = 18, h = niveis * bh + (niveis - 1) * vy, larg = Array.from({ length: niveis }, (_, i) => o.bw || Math.max(c.figuras ? 160 : 130, ...nos.filter((q) => q.nivel === i).map((q) => c.largura(q.texto, f) + 26)));
      const mede = (q) => (q.lw = Math.max(larg[q.nivel], q.filhos.reduce((a, k) => a + mede(k) + vx, -vx))), w = mede(raiz), poe = (q, x) => { q.x = x + q.lw / 2; let a = x + (q.lw - q.filhos.reduce((s2, k) => s2 + k.lw + vx, -vx)) / 2; q.filhos.forEach((k) => { poe(k, a); a += k.lw + vx; }); }; poe(raiz, -w / 2);
      nos.forEach((q) => { const y = -h / 2 + bh / 2 + q.nivel * (bh + vy), vis = o.niveis === undefined || q.nivel < o.niveis; q.y = y; c.bloco(q.id, { x: q.x, y, w: larg[q.nivel], h: bh, r: 12, texto: q.texto, objeto: c.figura(q.texto), f, linhas: 1, cor: q.nivel ? "neutro" : "escolha", nivel: q.nivel ? 0.08 : 0.25, camada: 2, z: 0, prof: 26, visivel: vis }); }); nos.filter((q) => q.pai).forEach((q) => c.seta(`${q.pai.id}-${q.id}`, { de: q.pai.id, ate: q.id, tipo: "poder", cor: "neutro", folga: 6, saiPor: "baixo", chegaPor: "cima", camada: 1, z: 0, visivel: o.niveis === undefined || q.nivel < o.niveis })); Object.assign(c.d, { nos, niveis, vis: o.niveis === undefined ? niveis : o.niveis }); return { w, h };
    },
    verbos: {
      /** Abre o próximo nível. nivel: um certo (2 é o primeiro abaixo da raiz). */
      abrir(c, at, o) { const k = entre(c, o.nivel || c.d.vis + 1, c.d.niveis, "níveis"); c.d.vis = Math.max(c.d.vis, k); c.d.nos.filter((q) => q.nivel === k - 1).forEach((q, i) => { c.mostrar(`${q.pai.id}-${q.id}`, at + i * 0.08, { dur: c.D.normal }); c.mostrar(q.id, at + 0.25 + i * 0.08); }); return at + c.D.slow; },
      /** Acende o caminho da raiz até um nó. ate, cor. */
      caminho(c, at, o) { const cam = []; let q = ramoDe(c, o.ate); while (q) { cam.unshift(q); q = q.pai; } cam.forEach((k, i) => { if (i) c.mover(`${k.pai.id}-${k.id}`, { cor: o.cor || "ok" }, at + i * 0.4 - 0.2, { dur: c.D.fast }); c.mover(k.id, { cor: o.cor || "ok", nivel: 0.35 }, at + i * 0.4, { dur: c.D.fast }); }); return at + cam.length * 0.4; },
      /** Descarta um ramo inteiro. no. */
      podar(c, at, o) { const ids = [], anda = (q) => { ids.push(q.id); if (q.pai) ids.push(`${q.pai.id}-${q.id}`); q.filhos.forEach(anda); }; anda(ramoDe(c, o.no)); c.mover(ids, { opacidade: 0.18 }, at, { dur: c.D.normal }); return at + c.D.normal; },
    },
  });
  const ramoDe = (c, v) => { const q = c.d.nos.find((k) => k.id === nomeDe(v) || k.texto === v); if (!q) throw erro(`"${c.id}" não tem o nó "${v}". Nós: ${c.d.nos.map((k) => k.texto).join(", ")}.`); return q; };
})(typeof window === "undefined" ? globalThis : window);
