// INTEIRO Motion — base das peças prontas (gráficos, diagramas, personagens, efeitos, 3D).
// Carregue depois de inteiro-motion.js. Cada arquivo inteiro-<categoria>.js registra as suas peças aqui.
//
//   InteiroPecas.criar("grafico-barras", tl, "#palco", 0.2, { titulo: "…", dados: "Jan:12; Fev:18" })
//
// Regras que evitam vídeo quebrado:
//   - a peça se mede pelo contêiner: serve em 16:9, 9:16, 1:1 e 4:5 sem mudar o código;
//   - todo quadro é função do tempo da timeline: sem Math.random, relógio ou requestAnimationFrame;
//   - dado inválido ou acima do limite lança erro com o conserto, em vez de desenhar torto.
(function () {
  "use strict";
  const M = window.InteiroMotion;
  if (!M) throw new Error("INTEIRO Peças: carregue assets/inteiro-motion.js antes de assets/inteiro-pecas.js");
  const NS = "http://www.w3.org/2000/svg";
  const registro = {};

  function erro(peca, mensagem) {
    return new Error(`INTEIRO ${peca}: ${mensagem}`);
  }

  // ---------- Desenho ----------
  function el(tag, atributos, pai, texto) {
    const no = document.createElementNS(NS, tag);
    for (const chave in atributos) if (atributos[chave] !== undefined && atributos[chave] !== null) no.setAttribute(chave, atributos[chave]);
    if (texto !== undefined) no.textContent = texto;
    if (pai) pai.appendChild(no);
    return no;
  }
  function caixa(estilo, pai, texto) {
    const no = document.createElement("div");
    Object.assign(no.style, estilo);
    if (texto !== undefined) no.textContent = texto;
    if (pai) pai.appendChild(no);
    return no;
  }

  const VOZ = {
    rational: "var(--in-font-voice-rational)",
    human: "var(--in-font-voice-human)",
    signal: "var(--in-font-voice-signal)",
    machine: "var(--in-font-voice-machine)",
  };
  /** Texto em SVG. `f` tamanho, `a` âncora, `v` voz, `p` peso. */
  function txt(pai, x, y, texto, o) {
    o = o || {};
    const no = el("text", { x, y, fill: o.cor || cores().texto, "text-anchor": o.a || "start", "font-size": o.f || 32, "font-weight": o.p || 400, opacity: o.o }, pai, texto);
    no.style.fontFamily = "var(--in-font-family-sans)";
    no.style.fontVariationSettings = VOZ[o.v || "rational"];
    if (o.v === "machine") { no.style.fontVariantNumeric = "tabular-nums"; no.style.whiteSpace = "pre"; }
    return no;
  }
  /** Traço que se desenha: nasce escondido; use desenhar() para revelar. */
  function traco(pai, d, o) {
    o = o || {};
    return el("path", { d, fill: "none", stroke: o.cor || cores().neutro, "stroke-width": o.l || 4, "stroke-linecap": o.ponta || "round", "stroke-linejoin": "round", pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1, opacity: 0 }, pai);
  }
  function desenhar(tl, alvo, at, d, ease) {
    d = d || M.dur.deliberate;
    // A ponta redonda de um traço com comprimento zero ainda pinta um ponto: a opacidade o esconde até começar.
    tl.fromTo(alvo, { opacity: 0 }, { opacity: 1, duration: 0.03, ease: "none" }, at);
    tl.fromTo(alvo, { attr: { "stroke-dashoffset": 1 } }, { attr: { "stroke-dashoffset": 0 }, duration: d, ease: ease || M.ease.standard }, at);
    return at + d;
  }
  function aparecer(tl, alvo, at, d, ate) {
    d = d || M.dur.normal;
    tl.fromTo(alvo, { opacity: 0 }, { opacity: ate === undefined ? 1 : ate, duration: d, ease: M.ease.enter }, at);
    return at + d;
  }
  let placas = 0;
  /** Superfície cheia, sem moldura: luz em cima, base escura embaixo e sombra macia. Devolve o grupo. */
  function placa(pai, x, y, w, h, o) {
    o = o || {}; const C = cores(), c = o.cor || C.superficie, t = tons(c), id = `in-placa-${++placas}`, g = el("g", {}, pai), d = el("defs", {}, g), e = o.fina ? 0 : Math.round(Math.min(12, Math.max(5, h * 0.06))), r = o.r === undefined ? 14 : o.r, G = el("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 }, d); [[0, mescla(c, t.luz, 0.3)], [0.5, c], [1, mescla(c, t.sombra, 0.28)]].forEach(([k, v]) => el("stop", { offset: k, "stop-color": v }, G));
    if (!o.fina) { const S = el("radialGradient", { id: `${id}-s` }, d); el("stop", { offset: 0.55, "stop-color": C.tinta, "stop-opacity": 0.5 }, S); el("stop", { offset: 1, "stop-color": C.tinta, "stop-opacity": 0 }, S); el("rect", { x: x - 18, y: y + h * 0.35, width: w + 36, height: h * 0.65 + e + 26, rx: 30, fill: `url(#${id}-s)` }, g); el("rect", { x, y: y + e, width: w, height: h, rx: r, fill: t.sombra }, g); }
    el("rect", { x, y, width: w, height: h, rx: r, fill: `url(#${id})` }, g); if (!o.fina) el("path", { d: `M${x + r} ${y + 1.5} H${x + w - r}`, fill: "none", stroke: t.luz, "stroke-width": 3, "stroke-linecap": "round", opacity: 0.7 }, g); return g;
  }
  function seta(pai, x0, y0, x1, y1, o) {
    o = { l: 11, t: 26, ...o };
    const a = Math.atan2(y1 - y0, x1 - x0), t = o.t, q = (r) => `${(x1 - t * Math.cos(a + r)).toFixed(1)} ${(y1 - t * Math.sin(a + r)).toFixed(1)}`;
    return [traco(pai, `M${x0} ${y0} L${x1} ${y1}`, o), traco(pai, `M${q(0.5)} L${x1} ${y1} L${q(-0.5)}`, o)];
  }

  // ---------- Cores: sempre do catálogo ----------
  // Duas versões: a do fundo escuro e a do cenário claro ("papel"), com texto em tinta e as cores na sombra, para continuarem legíveis.
  const paletas = {}; let claroAgora = false;
  const mescla = (a, b, k) => { const n = (h) => parseInt(h.slice(1, 7), 16), A = n(a), B = n(b); return `#${[16, 8, 0].map((d) => Math.round(((A >> d) & 255) * (1 - k) + ((B >> d) & 255) * k).toString(16).padStart(2, "0")).join("")}`; };
  const lumin = (h) => { const n = parseInt(h.slice(1, 7), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  /** Contraste entre duas cores, de 1 a 21. */
  const contraste = (a, b) => { const x = lumin(a), y = lumin(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /** Cor de texto que se lê em cima de c: tinta ou claro, a de maior contraste. */
  const sobre = (c) => { const E = cores(false); return contraste(c, E.tinta) > contraste(c, E.claro) ? E.tinta : E.claro; };
  /** Os três tons de uma cor: a mesma receita da paleta dos objetos. */
  const tons = (c) => ({ luz: mescla(c, cores(false).claro, 0.45), base: c, sombra: mescla(c, cores(false).tinta, 0.42) });
  /** Roda fn com as cores do cenário claro ou do escuro. Tudo o que uma peça cria ali dentro já nasce legível. */
  function comTema(claro, fn) { const antes = claroAgora; claroAgora = Boolean(claro); try { return fn(); } finally { claroAgora = antes; } }
  function cores(claro) {
    if (claro === undefined) claro = claroAgora; if (paletas[claro]) return paletas[claro];
    const c = (nome) => M.cor(`color-${nome}`);
    if (claro) {
      const E = cores(false), t = E.tinta, f = c("neutral-100"), q = (v) => { let k = 0.1; while (k < 0.9 && contraste(mescla(v, t, k), f) < 4.6) k += 0.02; return mescla(v, t, k); };
      return (paletas.true = Object.freeze({ claro: E.claro, tinta: t, superficie: mescla(E.escolha, t, 0.5), fundo: f, painel: E.claro, elevado: c("neutral-200"), rebaixado: c("neutral-300"), texto: t, texto2: mescla(t, f, 0.22), texto3: mescla(t, f, 0.36), inverso: E.claro, borda: c("neutral-300"), neutro: mescla(t, f, 0.45), forte: mescla(t, f, 0.3), escolha: q(E.escolha), escolhaSutil: mescla(E.escolha, f, 0.7), real: q(E.real), ok: q(E.ok), alerta: q(E.alerta), perigo: q(E.perigo), info: q(E.info), series: Object.freeze(E.series.map(q)) }));
    }
    return (paletas.false = Object.freeze({
      claro: c("neutral-050"), tinta: c("text-inverse"), /** Cor das peças sem cor própria: violeta fechado, nunca cinza. */ superficie: mescla(c("background-canvas"), c("identity-primary"), 0.42),
      fundo: c("background-canvas"), painel: c("background-surface"), elevado: c("background-raised"), rebaixado: c("background-sunken"),
      texto: c("text-primary"), texto2: c("text-secondary"), texto3: c("text-tertiary"), inverso: c("text-inverse"),
      borda: c("border-subtle"), neutro: c("border-interactive"), forte: c("border-strong"),
      escolha: c("identity-primary"), escolhaSutil: c("identity-subtle"), real: c("identity-commit"),
      ok: c("status-success"), alerta: c("status-warning"), perigo: c("status-danger"), info: c("status-info"),
      // Ordem medida: pior par vizinho com ΔE 14,9 para daltonismo no Obsidian. O 02 é o laranja do compromisso e fica fora.
      series: Object.freeze(["01", "04", "03", "06", "08"].map((n) => c(`dataviz-categorical-${n}`))),
    }));
  }

  // ---------- Tempo ----------
  /** Desenho contínuo: chama pintar(t) com o tempo local, em segundos. Nunca use relógio. */
  function quadro(tl, at, duracao, pintar) {
    const estado = { t: 0 };
    tl.fromTo(estado, { t: 0 }, { t: duracao, duration: duracao, ease: "none", onUpdate: () => pintar(estado.t) }, at);
    pintar(0);
    return at + duracao;
  }
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  /** Progresso 0–1 de um trecho [a, a+d] com a curva pedida. */
  const trecho = (t, a, d, curva) => (curva || M.ease.standard)(limitar((t - a) / d, 0, 1));
  const mistura = (a, b, k) => a + (b - a) * k;
  /** Acaso com semente: o mesmo índice e a mesma semente dão sempre o mesmo número em [0, 1). */
  function acaso(i, semente) {
    let a = (Math.imul(i + 1, 374761393) + Math.imul((semente || 0) + 1, 668265263)) | 0;
    a = Math.imul(a ^ (a >>> 13), 1274126177);
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  }

  // ---------- Dados ----------
  /** Número em pt-BR: 1.200 é mil e duzentos; 12,5 e 12.5 são doze e meio. */
  function numero(texto, peca) {
    const s = String(texto).trim().replace("−", "-");
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return Number(s.replace(/\./g, "").replace(",", "."));
    if (/^-?\d+([.,]\d+)?$/.test(s)) return Number(s.replace(",", "."));
    throw erro(peca, `"${texto}" não é número. Use 1200, 1.200 ou 12,5, sem unidade (a unidade vai em prefixo/sufixo).`);
  }
  /** "a; b; c" em lista de textos, com limites de quantidade e de tamanho. */
  function lista(texto, o) {
    const itens = String(texto || "").split(";").map((s) => s.trim()).filter(Boolean);
    if (itens.length < (o.min || 1) || itens.length > o.max) throw erro(o.peca, `${o.nome || "itens"} pede de ${o.min || 1} a ${o.max} itens separados por ";" e recebeu ${itens.length}.`);
    if (o.letras) itens.forEach((s) => { if (s.length > o.letras) throw erro(o.peca, `"${s}" tem ${s.length} letras; o limite é ${o.letras}. Corte palavras.`); });
    return itens;
  }
  /** "Jan:12; Fev:18" ou, com vários valores, "Jan:12/8; Fev:18/9". */
  function pares(texto, o) {
    const linhas = lista(texto, { ...o, letras: undefined, nome: o.nome || "dados" }).map((item) => {
      const corte = item.lastIndexOf(":");
      if (corte < 1) throw erro(o.peca, `"${item}" está sem valor. Escreva rótulo:valor.`);
      const rotulo = item.slice(0, corte).trim();
      if (o.letras && rotulo.length > o.letras) throw erro(o.peca, `o rótulo "${rotulo}" tem ${rotulo.length} letras; o limite é ${o.letras}.`);
      const valores = item.slice(corte + 1).split("/").map((v) => numero(v, o.peca));
      return { rotulo, valores, valor: valores[0] };
    });
    const n = o.campos || linhas[0].valores.length;
    linhas.forEach((l) => { if (l.valores.length !== n) throw erro(o.peca, `"${l.rotulo}" tem ${l.valores.length} valor(es) e deveria ter ${n}.`); });
    return linhas;
  }
  /** Formatador pt-BR com as casas decimais que os próprios dados usam (até 2). */
  function formatador(valores, o) {
    const casas = o.casas !== undefined ? o.casas : Math.max(0, ...valores.map((v) => (Number.isInteger(v) ? 0 : Math.min(2, (String(v).split(".")[1] || "").length))));
    const f = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
    const fn = (v) => `${v < 0 ? "−" : ""}${o.prefixo || ""}${f.format(Math.abs(v))}${o.sufixo || ""}`;
    fn.casas = casas;
    return fn;
  }
  /** Marcas redondas do eixo, cobrindo [min, max]. */
  function escala(min, max, n) {
    if (min === max) { max += Math.abs(max) || 1; }
    const bruto = (max - min) / (n || 4), mag = Math.pow(10, Math.floor(Math.log10(bruto)));
    const passo = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((p) => p >= bruto * 0.999);
    const de = Math.floor(min / passo + 1e-9) * passo, ate = Math.ceil(max / passo - 1e-9) * passo, marcas = [];
    for (let v = de; v <= ate + passo / 1e6; v += passo) marcas.push(Number(v.toPrecision(12)));
    return { min: de, max: ate, marcas };
  }
  function achar(rotulos, alvo, peca) {
    if (!alvo) return -1;
    const i = rotulos.findIndex((r) => r.toLowerCase() === String(alvo).trim().toLowerCase());
    if (i < 0) throw erro(peca, `destaque "${alvo}" não está nos dados (${rotulos.join(", ")}).`);
    return i;
  }

  // ---------- Medida de texto ----------
  // Estimativa pela Recursive, por excesso: não depende de a fonte já ter carregado, então o layout é igual em todo render.
  const largura = (s, f, mono) => {
    if (mono) return s.length * f * 0.6;
    let soma = 0;
    for (const ch of s) soma += /[il.,:;'|! ]/.test(ch) ? 0.32 : /[mwMW%@]/.test(ch) ? 0.88 : /[A-Z0-9]/.test(ch) ? 0.66 : 0.56;
    return soma * f;
  };
  /** Quebra em linhas que cabem em `max` px. */
  function quebrar(s, f, max, mono) {
    const linhas = [];
    String(s).split(/\s+/).filter(Boolean).forEach((palavra) => {
      const atual = linhas[linhas.length - 1];
      if (atual !== undefined && largura(`${atual} ${palavra}`, f, mono) <= max) linhas[linhas.length - 1] = `${atual} ${palavra}`;
      else linhas.push(palavra);
    });
    return linhas;
  }
  let pisoAgora = M.tokens.type.landscape.floor;
  /** Maior tamanho entre `f` e o piso do formato (34 px deitado, 40 em pé) em que o texto cabe em `linhas` linhas; se não couber, erro. */
  function caber(s, f, max, linhas, peca, pisoDe) {
    const piso = pisoDe || pisoAgora; f = Math.max(f, piso);
    for (let tam = f; tam >= piso; tam -= 2) {
      const q = quebrar(s, tam, max);
      if (q.length <= linhas && q.every((l) => largura(l, tam) <= max)) return { f: tam, linhas: q };
    }
    throw erro(peca, `"${s}" não cabe em ${linhas} linha(s) de ${Math.round(max)} px a ${piso} px. Corte palavras.`);
  }
  /** Peso alto é mais largo: quanto a estimativa de largura cresce. */
  const folgaDoPeso = (p) => (p >= 1000 ? 1.13 : p >= 900 ? 1.08 : p >= 800 ? 1.04 : 1);
  /**
   * Ajusta o texto a um dos níveis de vídeo (impacto, titulo, legenda, rotulo, nota), dentro da faixa dele. Nunca encolhe abaixo da faixa:
   * se nem o menor tamanho couber, o erro pede um texto mais curto. Devolve { f, linhas, peso, entrelinha, letra, alto, largura }.
   */
  function ajustar(s, nivel, tipo, max, linhas, peca) {
    const n = tipo.niveis[nivel]; if (!n) throw erro(peca, `o nível "${nivel}" não existe neste formato. Use ${Object.keys(tipo.niveis).join(", ")}.`);
    const ps = String(s).trim().split(/\s+/).filter(Boolean); if (ps.length > n.palavras && !(nivel === "impacto" && /\d/.test(s) && ps.length <= 4)) throw erro(peca, `"${s}" tem ${ps.length} palavras e o nível ${nivel} aceita ${n.palavras}. Encurte ou divida.`);
    const mede = (l, f) => largura(l, f) * folgaDoPeso(n.peso) + l.length * n.letra * f;
    for (let f = n.max; f >= n.min; f -= 2) {
      const q = []; String(s).split("\n").forEach((par) => { let a = ""; par.split(/\s+/).filter(Boolean).forEach((p) => { const j = a ? `${a} ${p}` : p; if (a && mede(j, f) > max) { q.push(a); a = p; } else a = j; }); if (a) q.push(a); });
      if (q.length <= (linhas || 1) && q.every((l) => mede(l, f) <= max)) return { f, linhas: q, peso: n.peso, entrelinha: n.entrelinha, letra: n.letra, alto: q.length * f * n.entrelinha, largura: Math.max(0, ...q.map((l) => mede(l, f))) };
    }
    throw erro(peca, `"${s}" não cabe em ${linhas || 1} linha(s) de ${Math.round(max)} px no nível ${nivel}, que vai até ${n.min} px. Encurte o texto.`);
  }
  /** Texto de várias linhas em SVG; `y` é a base da primeira linha. Devolve o grupo. */
  function bloco(pai, x, y, medido, o) {
    const g = el("g", { opacity: o && o.o }, pai);
    medido.linhas.forEach((l, i) => txt(g, x, y + i * medido.f * 1.25, l, { ...o, o: undefined, f: medido.f }));
    return g;
  }

  // ---------- Palco ----------
  function palco(alvo, o, peca) {
    const no = typeof alvo === "string" ? document.querySelector(alvo) : alvo;
    if (!no) throw erro(peca, `contêiner ${alvo} não existe.`);
    const w = no.clientWidth, h = no.clientHeight;
    if (!w || !h) throw erro(peca, "o contêiner não tem tamanho. Dê largura e altura antes de criar a peça.");
    const vertical = h > w * 1.05;
    const T = M.tokens.type, livre = M.tokens.safeBox;
    const inteiro = no.hasAttribute("data-in-quadro-inteiro");
    // Quadro inteiro respeita a área segura; dentro de um cartão, só a margem interna.
    const area = !inteiro ? { x: 24, y: 24, w: w - 48, h: h - 48 }
      : h > w * 1.5 ? { x: livre.portrait.left * w, y: livre.portrait.top * h, w: (livre.portrait.right - livre.portrait.left) * w, h: (livre.portrait.bottom - livre.portrait.top) * h }
      : { x: w * 0.0833, y: h * 0.0926, w: w * 0.8334, h: h * 0.8148 };
    if (getComputedStyle(no).position === "static") no.style.position = "relative";
    // Quem tem fundo ganha um cenário, com luz. Fundo de uma cor só é pedido: cenario "chapado".
    const fundo = o.fundo ? (window.InteiroCenarios ? window.InteiroCenarios.criar(no, { nome: o.cenario || "estudio", largura: w, altura: h }) : caixa({ position: "absolute", inset: "0", background: "var(--in-color-background-canvas)" }, no)) : null;
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, width: w, height: h }, no);
    Object.assign(svg.style, { position: "absolute", inset: "0", overflow: "visible" });
    return { no, svg, fundo, w, h, vertical, area, tipo: vertical ? T.portrait : T.landscape };
  }
  /** Título, subtítulo e fonte. Devolve a área que sobra para a peça e o instante em que o título assentou. */
  function cabecalho(k, o) {
    const { p, tl, at, peca } = k, a = p.area, C = cores();
    let y = a.y, fim = at;
    if (o.titulo) {
      const t = caber(o.titulo, p.tipo.heading, a.w - 28, 2, peca);
      const alto = t.linhas.length * t.f * 1.2;
      const costura = el("rect", { x: a.x, y, width: 2, height: alto + (o.subtitulo ? p.tipo.caption * 1.5 : 0), fill: C.escolha }, p.svg);
      M.costurar(tl, costura, at);
      const g = bloco(p.svg, a.x + 28, y + t.f * 0.92, t, { p: 800, v: "signal" });
      fim = M.assentar(tl, g, at + 0.15);
      y += alto;
      if (o.subtitulo) {
        const s = caber(o.subtitulo, Math.max(p.tipo.floor, Math.min(p.tipo.caption, Math.floor(t.f / M.tokens.typeContrast))), a.w - 28, 1, peca);
        M.assentar(tl, txt(p.svg, a.x + 28, y + s.f * 1.05, o.subtitulo, { f: s.f, cor: C.texto2 }), at + 0.3);
        y += p.tipo.caption * 1.5;
      }
      y += p.vertical ? 48 : 40;
    }
    let base = a.y + a.h;
    if (o.fonte) {
      const s = caber(o.fonte, p.tipo.floor, a.w, 1, peca);
      aparecer(tl, txt(p.svg, a.x, base - 4, o.fonte, { f: s.f, cor: C.texto3 }), at + 0.6);
      base -= s.f + 28;
    }
    return { x: a.x, y, w: a.w, h: base - y, fim };
  }

  /** Luz do impacto: sobe em dois quadros e apaga em pouco mais de meio segundo. t conta a partir do impacto. */
  const pulsoEm = (t) => (t < 0 || t > 0.8 ? 0 : t < 0.07 ? t / 0.07 : Math.pow(1 - (t - 0.07) / 0.73, 2));

  // ---------- Registro ----------
  function registrar(id, fabrica) {
    if (registro[id]) throw erro(id, "peça registrada duas vezes.");
    registro[id] = fabrica;
  }
  /** Cria a peça dentro de `alvo`. Devolve o instante em que a entrada termina. */
  function criar(id, tl, alvo, at, opcoes) {
    const fabrica = registro[id];
    if (!fabrica) throw erro(id, `peça desconhecida. Existem: ${Object.keys(registro).sort().join(", ")}.`);
    const o = { ...opcoes }, claro = Boolean(o.fundo && window.InteiroCenarios && window.InteiroCenarios.claro(o.cenario));
    return comTema(claro, () => {
      const p = palco(alvo, o, id), dur = Number(o.segundos) || 8, antes = pisoAgora; pisoAgora = p.tipo.floor;
      try { const fim = fabrica({ tl, at: at || 0, p, C: cores(), peca: id, dur }, o); if (p.fundo && p.fundo.pintar) quadro(tl, 0, Math.max(dur, (at || 0) + 0.1), (t) => p.fundo.pintar({ t, pulso: pulsoEm(t - (at || 0)) })); return fim; } finally { pisoAgora = antes; }
    });
  }
  /** A cena assume o tamanho e a duração de quem a monta: a mesma composição serve em qualquer formato. Devolve o host. */
  function hospedar(raiz) {
    // Em execução a raiz perde o data-composition-id; o host é o primeiro ancestral que ainda o tem.
    const host = raiz && raiz.parentElement && raiz.parentElement.closest("[data-composition-id]");
    if (host && Number(host.getAttribute("data-width"))) {
      raiz.style.width = `${host.getAttribute("data-width")}px`;
      raiz.style.height = `${host.getAttribute("data-height")}px`;
    }
    return host;
  }
  /** Falha visível: o motivo aparece no quadro e no `hyperframes check`, em vez de uma cena vazia. */
  function mostrarErro(no, e) {
    console.error(e.message);
    no.replaceChildren();
    caixa({ position: "absolute", inset: "0", display: "flex", alignItems: "center", padding: "14%", boxSizing: "border-box", background: "var(--in-color-background-canvas)", color: "var(--in-color-status-danger)", fontFamily: "var(--in-font-family-sans)", fontSize: "40px", lineHeight: "1.4" }, no, e.message);
  }
  /** Motor do catálogo (3D ou 2D) que desenha o objeto, ou um erro que diz o que falta carregar. */
  function motorDoObjeto(id, peca) {
    const d = /^(3d|2d)-/.exec(String(id)); if (!d) throw erro(peca, `"${id}" não é um id do catálogo. O formato é 3d-<tema>-<nome> ou 2d-<tema>-<nome>.`);
    const m = window[d[1] === "3d" ? "InteiroObjetos3D" : "InteiroObjetos2D"];
    if (!m) throw erro(peca, `faltam os arquivos do catálogo ${d[1].toUpperCase()} no index.html (assets/objetos).`);
    if (!m.registro[id]) throw erro(peca, `o objeto "${id}" não está carregado. Confira o id e o arquivo do tema em assets/objetos.`);
    return m;
  }
  /** Usado pelas composições geradas: lê as variáveis da cena e devolve a timeline pronta. */
  function montar(id, alvo, valores) {
    const no = document.querySelector(alvo);
    const raiz = no.closest("[data-composition-variables]");
    const declaradas = raiz ? JSON.parse(raiz.getAttribute("data-composition-variables")) : [];
    const o = Object.fromEntries(declaradas.map((v) => [v.id, v.default]));
    const host = hospedar(raiz);
    // Os valores do host só são visíveis dentro do script da composição; por isso chegam como argumento.
    Object.assign(o, valores || {});
    const tl = window.gsap.timeline({ paused: true });
    try {
    declaradas.forEach((v) => {
      if (v.type === "number") o[v.id] = limitar(Number(o[v.id]), v.min === undefined ? -Infinity : v.min, v.max === undefined ? Infinity : v.max);
      if (v.type === "boolean") o[v.id] = o[v.id] === true || o[v.id] === "true";
      if (v.type === "enum" && !v.options.some((x) => x.value === o[v.id])) throw erro(id, `${v.id} = "${o[v.id]}" não existe. Opções: ${v.options.map((x) => x.value).join(", ")}.`);
      if (v.type === "string" && v.maxLength && String(o[v.id]).length > v.maxLength) throw erro(id, `${v.id} tem ${String(o[v.id]).length} letras; o limite é ${v.maxLength}.`);
    });
    o.segundos = Number(host && host.getAttribute("data-duration")) || 8;
    criar(id, tl, alvo, 0, o);
    } catch (e) {
      mostrarErro(no, e);
    }
    return tl;
  }

  window.InteiroPecas = Object.freeze({
    criar, montar, registrar, registro, erro, el, caixa, txt, traco, desenhar, aparecer, seta, placa, sobre, cores, quadro, limitar, trecho, mistura, acaso,
    numero, lista, pares, formatador, escala, achar, largura, quebrar, caber, ajustar, bloco, tons, mescla, contraste, comTema, pulsoEm, palco, cabecalho, hospedar, mostrarErro, motorDoObjeto,
  });
})();
