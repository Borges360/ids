// INTEIRO Motion — modelos: cenas prontas que recebem dados e se montam com os mecanismos.
// Carregue depois de inteiro-cena-graficos.js. Valem em 2D e 3D, na horizontal e na vertical.
//
//   cena.modelo("ataque-e-defesa", { alvo: "Cofre", ataque: "senha roubada", defesa: "código" },
//     { chega: "f1:roubada", defesa: "f2:código" });
//
// Os marcos dizem quando cada momento acontece: segundos ou uma palavra da narração. O que faltar se distribui pela duração da cena.
// objetos: { "Banco": "tecnologia-banco-de-dados" } põe um objeto do catálogo no item com esse nome, nos modelos que têm itens.
// quem: "castor-apontar" (ou { objeto, nome }) põe um personagem ao lado, em qualquer modelo; ele se chama "quem" na cena.
// Tudo o que o modelo cria fica na cena com nome próprio ("titulo", "conclusao" e as peças de cada um): dá para apontar setas,
// mover a câmera e acrescentar gestos depois.
(function (g) {
  "use strict";
  const Cena = g.InteiroCena;
  if (!Cena || !Cena.ajudantes.graficos) throw new Error("INTEIRO Modelos: carregue assets/inteiro-cena-graficos.js antes de assets/inteiro-modelos.js");
  const { erro } = Cena.util, { nomeDe, lista } = Cena.ajudantes, larguraDe = g.InteiroPecas.largura, D = g.InteiroMotion.dur;

  /** O que todo modelo usa: o quadro repartido em título, corpo e conclusão, e os instantes de cada momento. */
  function bancada(cena, nome, def, d, marcos) {
    const quer = (n) => { if (d[n] === undefined) throw erro(`o modelo ${nome} precisa de ${n}. Dados: ${def.dados}.`); return d[n]; };
    const todos = typeof def.marcos === "function" ? def.marcos(d, quer) : def.marcos, nomes = todos.filter((n) => n !== "conclusao" || d.conclusao), seg = cena.segundos; marcos = marcos || {};
    Object.keys(marcos).forEach((n) => { if (!todos.includes(n)) throw erro(`o modelo ${nome} não tem o momento "${n}". Momentos: ${todos.join(", ")}.`); });
    if (!seg && nomes.some((n) => marcos[n] === undefined)) throw erro(`o modelo ${nome} precisa da duração da cena (segundos) ou de todos os marcos: ${nomes.join(", ")}.`);
    // Os momentos sem marco ficam a distâncias iguais entre os vizinhos que têm. Depois do último marco, dividem o que resta da cena, sem encostar no fim.
    const t = nomes.map((n) => (marcos[n] === undefined ? null : cena.quando(marcos[n]))), leitura = d.conclusao ? Math.min(seg * 0.35, Math.max(2.5, 1 + 0.3 * String(d.conclusao).trim().split(/\s+/).length)) : Math.min(2.2, seg * 0.2), fim = seg ? Math.max(0.5, seg - leitura) : 0; // a conclusão fica na tela o tempo de ser lida
    t.forEach((v, i) => { if (v !== null) return; let b = i; while (b < t.length && t[b] === null) b++; const a = i ? t[i - 1] : null, ini = a === null ? 0.3 : a, n = b - i, ate = b < t.length ? t[b] : a === null || a + 0.8 * n <= fim ? fim : a + ((seg - a) * n) / (n + 1), passos = a === null ? Math.max(1, b - i - (b < t.length ? 0 : 1)) : b - i + (b < t.length ? 1 : 0); t[i] = a === null ? ini : ini + (ate - ini) / passos; });
    t.forEach((v, i) => { if (i && v < t[i - 1] - 0.01) throw erro(`no modelo ${nome}, "${nomes[i]}" (${v.toFixed(1)} s) vem antes de "${nomes[i - 1]}" (${t[i - 1].toFixed(1)} s).`); if (i && seg && v - t[i - 1] < 0.25) throw erro(`no modelo ${nome}, "${nomes[i]}" e "${nomes[i - 1]}" estão a menos de um quarto de segundo. A cena precisa de mais tempo.`); });
    const W = cena.areaSegura.w * (cena.vertical ? 1 : 0.86), H = cena.areaSegura.h * (cena.vertical ? 1 : 0.84), X = cena.areaSegura.x, Y = cena.areaSegura.y, tam = (s, f) => { const n = (q) => Math.max(1, Math.ceil((larguraDe(s, q) * 1.06) / W)); let q = f; while (q > f * 0.72 && n(q) >= n(f) && n(f) > 1) q -= 2; return n(q) < n(f) ? q : f; }, /* um pouco menor, se isso poupa uma linha */ fT = d.titulo ? tam(d.titulo, cena.tipo.heading) : cena.tipo.heading, fC = d.conclusao ? tam(d.conclusao, cena.tipo.body) : cena.tipo.body, corpo = { x: X, y: Y, w: W, h: H };
    // Objetos pedidos por nome de item, conferidos no fim: um nome que não é de nenhum item é erro.
    const figs = Object.entries(d.objetos || {}), vistos = [], figura = (n) => { const q = figs.find(([a]) => nomeDe(a) === nomeDe(n)); vistos.push(String(n)); return q && (typeof q[1] === "string" ? { objeto: q[1] } : { ...q[1] }); };
    if (figs.length && !def.figuras) throw erro(`o modelo ${nome} não tem itens para receber objetos. Use quem, que põe um personagem ao lado.`);
    const k = {
      figura, figuras: figs.length, /** Os objetos cujos nomes estão na lista, para passar a um mecanismo. */ objetosDe: (nomes) => { const o = {}; nomes.forEach((n) => { const q = figura(n); if (q) o[n] = q; }); return Object.keys(o).length ? { objetos: o } : {}; },
      conferir: () => figs.forEach(([a]) => { if (!vistos.some((n) => nomeDe(n) === nomeDe(a))) throw erro(`o modelo ${nome} não tem "${a}" para receber um objeto. Itens: ${[...new Set(vistos)].join(", ")}.`); }),
      cena, d, corpo, quer, W, H, vertical: cena.vertical, tipo: cena.tipo, em: (n) => { const i = nomes.indexOf(n); return i < 0 ? seg || t[t.length - 1] + 2 : t[i]; },
      /** Quanto dura o momento n, até o próximo ou o fim da cena. */
      vao: (n) => { const i = nomes.indexOf(n); return (i + 1 < t.length ? t[i + 1] : seg || t[i] + 2) - t[i]; },
      titulo(at) { if (!d.titulo) return; const id = "titulo", h = fT * 1.25 * linhas(d.titulo, fT) + fT * 0.7; cena.rotulo(id, { x: X - W / 2, y: corpo.y - corpo.h / 2 + (h - fT * 0.7) / 2, w: W, texto: d.titulo, f: fT, peso: 600, voz: "signal", alinha: "esquerda", fixo: true, visivel: !at }); if (at) cena.mostrar(id, at); corpo.y += h / 2; corpo.h -= h; },
      conclusao(at, cor) { if (d.conclusao) k.fecho(at, cor); if (d.quem) k.personagem(); },
      /** Quem conta a cena: à esquerda na horizontal, embaixo na vertical, com o corpo no espaço que sobra. */
      personagem() {
        const q = typeof d.quem === "string" ? { objeto: d.quem } : { ...d.quem }, pe = q.nome ? cena.tipo.caption * 1.5 : 0, lado = cena.vertical ? Math.min(280, corpo.h * 0.24) : Math.min(400, corpo.w * 0.23), w = cena.vertical ? lado * 1.1 : lado, h = Math.min(cena.vertical ? lado - pe : lado * 1.15, corpo.h - pe);
        cena.objeto("quem", { ...q, x: cena.vertical ? corpo.x : corpo.x - corpo.w / 2 + lado / 2, y: cena.vertical ? corpo.y + corpo.h / 2 - pe - h / 2 : corpo.y + Math.min(corpo.h / 2 - pe - h / 2, corpo.h * 0.12), w, h, fixo: true, visivel: true }); if (!q.parado) cena.tocar("quem", 0, { repetir: true });
        if (cena.vertical) { corpo.y -= (lado + 24) / 2; corpo.h -= lado + 24; } else { corpo.x += (lado + 40) / 2; corpo.w -= lado + 40; }
      },
      fecho(at, cor) { const h = fC * 1.25 * linhas(d.conclusao, fC) + fC * 1.3; /* A Costura: a linha que marca o que muda a leitura da cena. */ const yc = corpo.y + corpo.h / 2 - (h - fC * 1.3) / 2, hc = h - fC * 1.3; cena.tracado("costura", { x: X - W / 2 + 3, y: yc, pontos: [[0, -hc / 2], [0, hc / 2]], largura: 5, cor: cor || "escolha", fixo: true, visivel: false }); cena.rotulo("conclusao", { x: X - W / 2 + 30, y: yc, w: W - 30, texto: d.conclusao, f: fC, peso: 500, alinha: "esquerda", fixo: true, visivel: false }); cena.mostrar("costura", at); cena.mostrar("conclusao", at + 0.15); corpo.y -= h / 2; corpo.h -= h; },
      /** Aumenta o mecanismo até ocupar o lugar dele. Se nem no tamanho natural couber, avisa. */
      caber(id, r, teto) { const e = cena.achar(id), m = cena.medida(e), q = r || corpo, s = Math.min(q.w / m.w, q.h / m.h, teto || 1.7); if (s < (cena.vertical ? 0.8 : 0.9)) throw erro(`o modelo ${nome} não cabe neste quadro: "${id}" pede ${Math.ceil(m.w)} × ${Math.ceil(m.h)} px e há ${Math.floor(q.w)} × ${Math.floor(q.h)}. Use menos itens ou textos menores.`); e.escala.v0 = s; return s; },
    };
    const linhas = (s, f) => { const L = larguraDe(s, f); return Math.max(1, Math.ceil((L * 1.06) / W)); };
    return k;
  }

  const MODELOS = {
    "ataque-e-defesa": {
      figuras: true, dados: "alvo, ataque, defesa, titulo?, conclusao?", marcos: ["chega", "entra", "defesa", "barra", "conclusao"],
      montar(k) {
        const { cena, d } = k, alvo = k.quer("alvo"), ataque = String(k.quer("ataque")), defesa = String(k.quer("defesa")), n = nomeDe(defesa); k.titulo(0); k.conclusao(k.em("conclusao"), "ok"); const { x, y, w, h } = k.corpo;
        cena.porta("porta", { x: x + w * 0.2, y, nome: alvo, exige: [defesa], ...k.objetosDe([alvo]) }); const s = k.caber("porta", { w: w * 0.42, h }, 1.8); cena.esconder([`porta.exige-${n}`, "porta.vaga-1"], 0, { dur: 0, intervalo: 0 }); cena.mostrar("porta", 0.2);
        const yp = y + cena.achar("porta").mec.c.d.y * s; const fig = k.figura(ataque), lw = Math.min(w * 0.46, Math.max(250, larguraDe(ataque, k.tipo.caption * 1.1) + 60)); ["ataque", "ataque-2"].forEach((id) => (fig ? cena.caixa(id, { x: x - w * 0.33, y: yp, w: lw, h: Math.min(260, 230 * s), titulo: ataque, objeto: fig, cor: "perigo", visivel: false }) : cena.ficha(id, { x: x - w * 0.33, y: yp, texto: ataque, cor: "perigo", f: larguraDe(ataque, k.tipo.caption) > w * 0.3 ? k.tipo.floor : k.tipo.caption, visivel: false }))); const m = cena.medida(cena.achar("ataque")); ["ataque", "ataque-2"].forEach((id) => { const e = cena.achar(id); e.x.v0 = Math.max(e.x.v0, x - w / 2 + m.w / 2); }); if (m.w > w * 0.47) throw erro(`"${ataque}" é longo demais para o modelo. Use até ${Math.floor((w * 0.4) / (k.tipo.caption * 0.55))} letras.`);
        cena.mostrar("ataque", k.em("chega")); cena.fazer("porta", "abrir", k.em("entra")); const lado = Math.min(x + w / 2 - m.w / 2, x + w * 0.2 + 95 * s + m.w / 2 + 30); cena.fazer("porta", "passar", k.em("entra") + 0.35, { quem: "ataque", ate: [lado, yp], dur: Math.min(1.6, k.vao("entra") * 0.5) });
        const t = k.em("defesa"); cena.esconder("ataque", t - 0.05); cena.fazer("porta", "fechar", t); cena.mostrar([`porta.exige-${n}`, "porta.vaga-1"], t + 0.15, { intervalo: 0 }); cena.realcar(`porta.${n}`, t + 0.2, { por: 1.2 }); cena.mostrar("ataque-2", t + 0.5);
        cena.fazer("porta", "conferir", k.em("barra"), { item: defesa, ok: false }); cena.fazer("porta", "recusar", k.em("barra") + 0.3, { quem: "ataque-2" });
      },
    },
    "falha-e-recuperacao": {
      figuras: true, dados: "nos ({ nome: [de quem depende] }), falha, conserto, titulo?, conclusao?", marcos: ["aparece", "funciona", "falha", "conserto", "volta", "conclusao"],
      montar(k) {
        const { cena, d } = k, falha = k.quer("falha"), n = nomeDe(falha); k.titulo(0); k.conclusao(k.em("conclusao"), "ok"); const { x, y, w, h } = k.corpo, fh = k.tipo.caption * 2.6; cena.grafo("sistema", { x, y: y - fh / 2, nos: k.quer("nos"), ...k.objetosDe(Object.keys(k.quer("nos"))), direcao: k.vertical ? "coluna" : "linha" }); const s = k.caber("sistema", { w: k.vertical ? w - 80 : w, h: h - fh }, 2.2); cena.mostrar("sistema", k.em("aparece")); cena.fazer("sistema", "acender", k.em("funciona"), { intervalo: Math.min(0.6, k.vao("funciona") / 4) }); cena.fazer("sistema", "falhar", k.em("falha"), { no: falha });
        // A seta contorna os outros nós: sobe direto quando não há ninguém embaixo; senão, vai pelo vão entre colunas ou pela margem.
        const nos = cena.achar("sistema").mec.c.d.nomes.map((q) => cena.achar(`sistema.${nomeDe(q)}`).o), alvo = cena.achar(`sistema.${n}`).o, fx = x + alvo.x * s, fy = y - fh / 2 + alvo.y * s, cy = y + h / 2 - fh * 0.35, embaixo = nos.some((q) => q !== alvo && q.y > alvo.y + 1 && Math.abs(q.x - alvo.x) < (q.w + alvo.w) / 2), lado = k.vertical && fx > x + 1 ? 1 : -1, ponta = !nos.some((q) => q !== alvo && Math.abs(q.y - alvo.y) < 1 && (q.x - alvo.x) * lado > 0), mx = k.vertical ? x + lado * (Math.max(...nos.map((q) => Math.abs(q.x) + q.w / 2)) * s + 40) : fx - (alvo.w / 2 + 50) * s, yb = fy + (alvo.h / 2 + 30) * s;
        const rota = !embaixo ? { saiPor: "cima", chegaPor: "baixo" } : { saiPor: lado < 0 ? "esquerda" : "direita", ...(!k.vertical || ponta ? { chegaPor: lado < 0 ? "esquerda" : "direita", pontos: [[mx, cy], [mx, fy]] } : { chegaPor: "baixo", pontos: [[mx, cy], [mx, yb], [fx, yb]] }) };
        cena.ficha("conserto", { x: k.vertical && embaixo ? x : fx, y: cy, texto: k.quer("conserto"), cor: "ok", f: k.tipo.caption, visivel: false }); const t = k.em("conserto"); cena.mostrar("conserto", t); cena.seta("aplica", { de: "conserto", ate: `sistema.${n}`, tipo: "pedido", cor: "ok", ...rota }); cena.mostrar("aplica", t + 0.3); cena.fazer("sistema", "apagar", k.em("volta")); cena.esconder("aplica", k.em("volta")); cena.fazer("sistema", "acender", k.em("volta") + 0.3, { intervalo: 0.35 });
      },
    },
    "antes-e-depois": {
      figuras: true, dados: "antes ({ titulo, itens }), depois ({ titulo, itens }), titulo?, conclusao?", marcos: ["antes", "depois", "conclusao"],
      montar(k) {
        const { cena } = k, a = k.quer("antes"), b = k.quer("depois"); k.titulo(0); k.conclusao(k.em("conclusao")); const { x, y, w, h } = k.corpo; cena.comparacao("lados", { x, y, w: Math.min(w, k.vertical ? w : 1100), a, b, fechada: true, ...k.objetosDe([a.titulo, b.titulo]) }); k.caber("lados", null, 1.8); const partes = (l) => [`lados.${l}-titulo`, `lados.${l}-figura`].filter((n) => cena.elementos.has(n)); cena.esconder([...partes("a"), ...partes("b")], 0, { dur: 0, intervalo: 0 }); cena.mostrar("lados", 0);
        ["a", "b"].forEach((l) => { const at = k.em(l === "a" ? "antes" : "depois"), its = (l === "a" ? a : b).itens, p = Math.min(0.4, (k.vao(l === "a" ? "antes" : "depois") * 0.6) / its.length); cena.mostrar(partes(l), at, { intervalo: 0 }); its.forEach((_, i) => cena.mostrar(`lados.${l}-${i + 1}`, at + 0.3 + i * p)); if (l === "b") { a.itens.forEach((_, i) => cena.mover(`lados.a-${i + 1}`, { opacidade: 0.6 }, at, { dur: D.normal })); cena.mover(its.map((_, i) => `lados.b-${i + 1}`), { cor: "ok" }, at, { dur: 0 }); } });
      },
    },
    "causa-e-efeito": {
      figuras: true, dados: "elos (3 a 6 textos, ou até 4 { titulo, texto }, da causa ao efeito), corte (depois de qual elo se interrompe), titulo?, conclusao?", marcos: ["comeca", "corta", "conclusao"],
      montar(k) {
        const { cena, d } = k, elos = k.quer("elos"), n = elos.length, corte = d.corte || 1; if (n < 3 || n > 6) throw erro(`o modelo causa-e-efeito aceita de 3 a 6 elos e recebeu ${n}.`); k.titulo(0); k.conclusao(k.em("conclusao"), "ok"); const { x, y, w, h } = k.corpo, lw = Math.min(520, Math.max(230, ...elos.map((s) => Math.max(larguraDe(String(s.titulo || s), k.tipo.caption * 1.1), larguraDe(String(s.texto || ""), k.tipo.caption)) + 56))), cabeEmLinha = n * lw + (n - 1) * 70 <= w && !k.vertical, com = elos.some((s) => s.texto), alto = (com ? 160 : cabeEmLinha ? 140 : 88) + (k.figuras ? (cabeEmLinha ? 130 : 30) : 0), lh = cabeEmLinha ? alto : Math.min(alto, Math.max(k.figuras ? 96 : com ? 120 : 64, (h - (n - 1) * 44) / n));
        cena.cadeia("causas", { x, y, elos, ...k.objetosDe(elos.map((s) => s.titulo || s)), lw: k.figuras && !cabeEmLinha ? Math.min(w, lw + 150) : lw, lh, vao: cabeEmLinha ? 70 : Math.max(36, Math.min(64, (h - n * lh) / (n - 1))), direcao: cabeEmLinha ? "linha" : "coluna", visiveis: 1 }); k.caber("causas", null, 1.6); const t = k.em("comeca"), p = Math.min(1.2, (k.vao("comeca") * 0.8) / n); cena.mostrar("causas", t); for (let i = 2; i <= n; i++) cena.fazer("causas", "ligar", t + (i - 1) * p); cena.fazer("causas", "quebrar", k.em("corta"), { n: corte });
        for (let i = corte + 1; i <= n; i++) { cena.mover(`causas.${i}`, { opacidade: 0.25 }, k.em("corta") + 0.3 + (i - corte - 1) * 0.15, { dur: D.normal }); if (i < n) cena.mover(`causas.liga-${i}`, { opacidade: 0.2 }, k.em("corta") + 0.3 + (i - corte - 1) * 0.15, { dur: D.normal }); }
      },
    },
    "passo-a-passo": {
      figuras: true, dados: "passos (textos ou { titulo, texto }), titulo?, conclusao?", marcos: (d, quer) => [...quer("passos").map((_, i) => `passo-${i + 1}`), "conclusao"],
      montar(k) {
        const { cena } = k, ps = k.quer("passos"), n = ps.length; if (n < 2 || n > 6) throw erro(`o modelo passo-a-passo aceita de 2 a 6 passos e recebeu ${n}.`); k.titulo(0); k.conclusao(k.em("conclusao")); const { x, y, w, h } = k.corpo, cols = k.vertical ? (n > 4 ? 2 : 1) : n <= 3 ? n : Math.ceil(n / 2), lins = Math.ceil(n / cols), vao = 28, cw = Math.min(560, (w - (cols - 1) * vao) / cols), ch = Math.min(k.vertical ? 210 : k.figuras ? 360 : 250, (h - (lins - 1) * vao) / lins), r = 30; const com = ps.some((s) => s.texto), f = Math.max(28, Math.min(k.tipo.body, k.figuras ? k.tipo.caption : k.tipo.body, com ? (ch - 32) / 2.5 : k.tipo.body)); if (ch < 84) throw erro(`o modelo passo-a-passo não cabe com ${n} passos neste quadro.`);
        ps.forEach((s, i) => { const q = typeof s === "string" ? { titulo: s } : s, X = x + ((i % cols) - (cols - 1) / 2) * (cw + vao), Y = y + (Math.floor(i / cols) - (lins - 1) / 2) * (ch + vao), id = `passo-${i + 1}`, at = k.em(id); cena.caixa(id, { x: X + r / 2, y: Y, w: cw - r, h: ch, f, ...q, objeto: k.figura(q.titulo), visivel: false }); cena.bloco(`numero-${i + 1}`, { x: X - cw / 2 + r, y: Y, w: 2 * r, h: 2 * r, r, z: 30, texto: String(i + 1), cor: "escolha", nivel: 0.5, camada: 1, f: k.tipo.caption, visivel: false }); cena.mostrar([id, `numero-${i + 1}`], at, { intervalo: 0.1 }); cena.realcar(id, at + 0.2); cena.realcar(id, i + 1 < n ? k.em(`passo-${i + 2}`) : k.em("conclusao"), { ligado: false }); });
      },
    },
    "pergunta-e-resposta": {
      figuras: true, dados: "pergunta, opcoes (2 a 4), certa (número ou texto), conclusao?", marcos: ["pergunta", "opcoes", "resposta", "conclusao"],
      montar(k) {
        const { cena, d } = k, ops = k.quer("opcoes"), n = ops.length, c = typeof d.certa === "number" ? d.certa - 1 : ops.findIndex((s) => nomeDe(s) === nomeDe(k.quer("certa"))); if (n < 2 || n > 4) throw erro(`o modelo pergunta-e-resposta aceita de 2 a 4 opções e recebeu ${n}.`); if (!ops[c]) throw erro(`a resposta certa "${d.certa}" não está nas opções.`); d.titulo = k.quer("pergunta"); k.titulo(k.em("pergunta")); k.conclusao(k.em("conclusao"), "ok"); const { x, y, w, h } = k.corpo, cols = k.vertical ? 1 : 2, lins = Math.ceil(n / cols), vao = 30, cw = Math.min(780, (w - (cols - 1) * vao) / cols), ch = Math.min(k.figuras ? 260 : 210, (h - (lins - 1) * vao) / lins);
        ops.forEach((s, i) => { const id = `opcao-${i + 1}`, X = x + ((i % cols) - (cols - 1) / 2) * (cw + vao), Y = y + (Math.floor(i / cols) - (lins - 1) / 2) * (ch + vao), t = k.em("resposta"); cena.bloco(id, { x: X, y: Y, w: cw, h: ch, r: 16, texto: s, objeto: k.figura(s), f: k.tipo.body, nivel: 0.1, visivel: false }); cena.mostrar(id, k.em("opcoes") + i * Math.min(0.5, (k.vao("opcoes") * 0.6) / n)); cena.sinal(`marca-${i + 1}`, { x: X + cw / 2 - 14, y: Y - ch / 2 + 14, tipo: i === c ? "certo" : "errado", tam: 64, z: 30, camada: 2, visivel: false }); const at = i === c ? t + 0.5 : t; cena.mostrar(`marca-${i + 1}`, at); cena.mover(id, i === c ? { cor: "ok", nivel: 0.4 } : { opacidade: 0.55 }, at, { dur: D.normal }); });
      },
    },
    "conta-montada": {
      dados: "termos (como na equação), notas ([{ termo, texto }]), trocas ([{ termo, texto }]), titulo?, conclusao?", marcos: ["monta", "explica", "troca", "conclusao"],
      montar(k) {
        const { cena, d } = k, notas = lista(d.notas), trocas = lista(d.trocas); k.titulo(0); k.conclusao(k.em("conclusao"), "ok"); const termos = k.quer("termos").map((t) => { const q = typeof t === "string" ? { texto: t } : { ...t }, vs = trocas.filter((s) => nomeDe(s.termo) === nomeDe(q.texto) || s.termo === q.id).map((s) => String(s.texto)); return vs.length ? { ...q, ou: [...lista(q.ou), ...vs] } : q; }); let f = k.tipo.title; const largo = (v) => termos.reduce((a, t) => a + Math.max(...[t.texto, ...lista(t.ou)].map((s) => larguraDe(String(s), t.expoente ? Math.max(28, v * 0.58) : v))) + v * 0.28, 0); while (f > 34 && largo(f) > k.corpo.w * 0.95) f -= 2; cena.equacao("conta", { x: k.corpo.x, y: k.corpo.y, termos, f, notas: notas.length > 0, fechada: true }); k.caber("conta", { w: k.corpo.w * 0.96, h: k.corpo.h }, 1.2);
        cena.mostrar("conta", 0); cena.fazer("conta", "montar", k.em("monta"), { intervalo: Math.min(0.3, (k.vao("monta") * 0.7) / termos.length) }); notas.forEach((s, i) => cena.fazer("conta", "explicar", k.em("explica") + (i * k.vao("explica") * 0.8) / notas.length, { acima: i % 2 === 1, ...s })); trocas.forEach((s, i) => cena.fazer("conta", "trocar", k.em("troca") + (i * k.vao("troca") * 0.8) / trocas.length, s));
      },
    },
    ciclo: {
      dados: "etapas (3 a 8 textos), titulo?, conclusao?", marcos: (d, quer) => [...quer("etapas").map((_, i) => `etapa-${i + 1}`), "recomeca", "conclusao"],
      montar(k) {
        const { cena } = k, es = k.quer("etapas"), n = es.length; if (n < 3 || n > 8) throw erro(`o modelo ciclo aceita de 3 a 8 etapas e recebeu ${n}.`); k.titulo(0); k.conclusao(k.em("conclusao")); const { x, y, w, h } = k.corpo; const r = Math.min(w, h) / 2 - 4; let f = k.tipo.caption; while (f > 28 && r - Math.max(58, Math.max(...es.map((s) => larguraDe(String(s), f))) + 20) < 54) f -= 1; cena.anel("ciclo", { x, y, r, casas: es, f, centro: true }); cena.mostrar("ciclo", 0);
        es.forEach((_, i) => { const at = k.em(`etapa-${i + 1}`); if (i) { cena.fazer("ciclo", "apagar", at); cena.fazer("ciclo", "andar", at + 0.05, { passos: 1, dur: Math.min(0.9, k.vao(`etapa-${i + 1}`) * 0.6) }); } else cena.fazer("ciclo", "marcar", at, { casa: 0 }); }); cena.fazer("ciclo", "apagar", k.em("recomeca")); cena.fazer("ciclo", "andar", k.em("recomeca") + 0.05, { passos: 1, dur: 0.9, cor: "ok" });
      },
    },
    "mito-e-fato": {
      figuras: true, dados: "mito, fato, titulo?, conclusao?", marcos: ["mito", "nega", "fato", "conclusao"],
      montar(k) {
        const { cena, d } = k; k.quer("mito"); k.quer("fato"); k.titulo(0); k.conclusao(k.em("conclusao")); const { x, y, w, h } = k.corpo, cw = Math.min(w, 1300), ch = Math.min(k.vertical ? 340 : 270, (h - 40) / 2), y1 = y - ch / 2 - 20, y2 = y + ch / 2 + 20; if (ch < 110) throw erro("o modelo mito-e-fato não cabe neste quadro.");
        [["mito", d.mito, "Mito", y1, "errado", "neutro"], ["fato", d.fato, "Fato", y2, "certo", "ok"]].forEach(([id, texto, titulo, Y, tipo, cor]) => { cena.caixa(id, { x, y: Y, w: cw, h: ch, titulo, texto, cor, objeto: k.figura(titulo), f: k.tipo.body, visivel: false }); cena.sinal(`${id}-sinal`, { x: x + cw / 2 - 16, y: Y - ch / 2 + 16, tipo, tam: 92, z: 40, camada: 2, visivel: false }); }); cena.mostrar("mito", k.em("mito")); cena.mostrar("mito-sinal", k.em("nega")); cena.mover("mito", { opacidade: 0.6 }, k.em("nega") + 0.3); cena.mostrar("fato", k.em("fato")); cena.mostrar("fato-sinal", k.em("fato") + 0.6);
      },
    },
    "numero-em-contexto": {
      dados: "dados, destaque, tipo (\"ranking\", \"barras\", \"linha\", \"rosca\"…), prefixo?, sufixo?, titulo?, conclusao?", marcos: ["dados", "destaque", "conclusao"],
      montar(k) {
        const { cena, d } = k, { titulo, conclusao, destaque, tipo, quem, ...resto } = d; k.quer("dados"); k.quer("destaque"); k.titulo(0); k.conclusao(k.em("conclusao")); const { x, y, w, h } = k.corpo; cena.grafico("grafico", { f: k.tipo.caption + 4, ...resto, x, y, w: Math.min(w, 1500), h: Math.min(h, k.vertical ? 760 : 640), tipo: tipo || "ranking" }); cena.mostrar("grafico", k.em("dados")); cena.fazer("grafico", "destacar", k.em("destaque"), { item: destaque });
      },
    },
  };

  Object.entries(MODELOS).forEach(([nome, def]) => Cena.modelo(nome, { ...def, montar: (cena, dados, marcos) => { const k = bancada(cena, nome, def, { ...dados }, marcos); def.montar(k); k.conferir(); return k; } }));
})(typeof window === "undefined" ? globalThis : window);
