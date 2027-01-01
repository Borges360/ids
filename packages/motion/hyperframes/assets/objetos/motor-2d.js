// INTEIRO Elementos 2D — motor. Cada elemento é uma função do tempo que devolve SVG: sem biblioteca, sem estado, mesmo quadro para o mesmo t.
// Quadro de trabalho: 400 × 300. Fundos e transições ("cheio") acompanham a proporção pedida.
(function (g) {
  "use strict";
  const { paleta, tempo, mistura } = g.InteiroPaleta, { lim } = tempo, registro = {}, PI = Math.PI, semTela = typeof document === "undefined";
  const erro = (m) => new Error(`INTEIRO Elementos 2D: ${m}`), n = (v) => (typeof v === "number" ? (Number.isFinite(v) ? +v.toFixed(2) : 0) : v);
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const at = (o) => Object.entries(o).map(([a, b]) => (b === undefined || b === null || b === false ? "" : ` ${a}="${n(b)}"`)).join("");
  const ESCURAS = new Set(["base", "corpo", "tinta"]); let serie = 0;

  function contexto(op, est) {
    const C = paleta(op.tema, op.cores), usadas = new Set(), hex = (c) => (C[c] && usadas.add(String(c).replace(/-(luz|sombra)$/, "")), c ? C[c] || c : "none"), inst = ++serie; let ids = 0, quando = 0;
    // No estúdio, cada papel vira um degradê da luz à sombra e o fio em volta é a própria cor no escuro. Os degradês usados entram uma vez por quadro.
    const graus = new Map(), cheio = (c) => { const v = hex(c); if (!est || !C[`${c}-luz`]) return v; if (!graus.has(c)) graus.set(c, `in2d-${inst}-p-${c}`); return `url(#${graus.get(c)})`; }, fio = (c, o) => hex(o.bc || (est && C[`${c}-sombra`] ? `${c}-sombra` : "contorno"));
    const luzes = () => (graus.size ? `<defs>${[...graus].map(([c, id]) => `<linearGradient id="${id}" x1="0.15" y1="0" x2="0.55" y2="1"><stop offset="0" stop-color="${mistura(C[c], C[`${c}-luz`], 0.62)}"/><stop offset="0.48" stop-color="${C[c]}"/><stop offset="1" stop-color="${mistura(C[c], C[`${c}-sombra`], 0.5)}"/></linearGradient>`).join("")}</defs>` : "");
    const pinta = (c, o) => ({ fill: cheio(c), stroke: o.b === 0 ? undefined : fio(c, o), "stroke-width": o.b === 0 ? undefined : o.b || 3, "stroke-linejoin": "round", "stroke-linecap": "round", opacity: o.a === undefined || o.a >= 1 ? undefined : lim(o.a), "stroke-dasharray": o.tracejado });
    const suave = (p) => p.reduce((d, q, i) => { if (!i) return `M${n(q[0])} ${n(q[1])}`; const a = p[i - 2] || p[i - 1], b = p[i - 1], c = p[i + 1] || q; return `${d}C${n(b[0] + (q[0] - a[0]) / 6)} ${n(b[1] + (q[1] - a[1]) / 6)} ${n(q[0] - (c[0] - b[0]) / 6)} ${n(q[1] - (c[1] - b[1]) / 6)} ${n(q[0])} ${n(q[1])}`; }, "");
    const k = {
      C, op, usadas, luzes, serie: inst, ...tempo, hex, W: 400, H: 300, zera: (t) => { ids = 0; graus.clear(); quando = Math.round(t * 1000); },
      /** Retângulo. o: r (raio), b (contorno; 0 tira), bc (cor do contorno), a (opacidade). */ r: (x, y, w, h, c, o = {}) => (w <= 0 || h <= 0 ? "" : `<rect${at({ x, y, width: w, height: h, rx: o.r, ...pinta(c, o) })}/>`),
      c: (x, y, r, c, o = {}) => (r <= 0 ? "" : `<circle${at({ cx: x, cy: y, r, ...pinta(c, o) })}/>`),
      el: (x, y, a, b, c, o = {}) => (a <= 0 || b <= 0 ? "" : `<ellipse${at({ cx: x, cy: y, rx: a, ry: b, ...pinta(c, o) })}/>`),
      /** Caminho livre. */ d: (d, c, o = {}) => `<path${at({ d, ...pinta(c, o) })}/>`,
      pg: (p, c, o = {}) => `<path${at({ d: `M${p.map((q) => `${n(q[0])} ${n(q[1])}`).join("L")}Z`, ...pinta(c, o) })}/>`,
      /** Traço que se desenha até e (0 a 1). */ tr: (d, c, w, e = 1, o = {}) => (e <= 0.002 ? "" : `<path${at({ d, fill: "none", stroke: hex(c), "stroke-width": w, "stroke-linecap": o.reto ? "butt" : "round", "stroke-linejoin": "round", pathLength: e < 1 ? 1 : undefined, "stroke-dasharray": e < 1 ? `${n(Math.round(e * 1000) / 1000)} 2` : o.tracejado, opacity: o.a })}/>`),
      li: (p, c, w, e = 1, o = {}) => k.tr(o.s ? suave(p) : `M${p.map((q) => `${n(q[0])} ${n(q[1])}`).join("L")}`, c, w, e, o),
      suave,
      /** Ponto a uma fração do caminho: [x, y, ângulo]. */ em: (p, e) => { const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), T = L.reduce((a, b) => a + b, 0); let r = lim(e) * T; for (let i = 0; i < L.length; i++) { if (r <= L[i] || i === L.length - 1) { const u = L[i] ? Math.min(1, r / L[i]) : 0; return [p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u, (Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]) * 180) / PI]; } r -= L[i]; } return [...p[0], 0]; },
      /** Grupo: x, y (desloca), e (escala ou [ex, ey]), rot (graus), ox, oy (centro), a (opacidade). */
      g: (s, o = {}) => { const e = Array.isArray(o.e) ? o.e : [o.e === undefined ? 1 : o.e, o.e === undefined ? 1 : o.e], ox = o.ox || 0, oy = o.oy || 0; if (Math.abs(e[0]) < 0.004 || Math.abs(e[1]) < 0.004 || o.a <= 0) return ""; return `<g transform="translate(${n((o.x || 0) + ox)} ${n((o.y || 0) + oy)}) rotate(${n(o.rot || 0)}) scale(${n(Math.round(e[0] * 1000) / 1000)} ${n(Math.round(e[1] * 1000) / 1000)}) translate(${n(-ox)} ${n(-oy)})"${o.a !== undefined && o.a < 1 ? ` opacity="${n(lim(o.a))}"` : ""}>${s}</g>`; },
      /** Recorta s pela forma (SVG). */ clip: (s, f) => { const id = `in2d-${inst}-${quando}-${++ids}`; return `<clipPath id="${id}">${f || '<path d="M0 0"/>'}</clipPath><g clip-path="url(#${id})">${s}</g>`; },
      /** Degradê em linha reta, em coordenadas do desenho. passos: [posição, cor, opacidade]. Devolve [definição, cor para usar no preenchimento]. */
      degrade: (passos, x1, y1, x2, y2) => { const id = `in2d-${inst}-${quando}-${++ids}`; return [`<linearGradient id="${id}" gradientUnits="userSpaceOnUse"${at({ x1, y1, x2, y2 })}>${passos.map(([o, c, a]) => `<stop offset="${n(o)}" stop-color="${hex(c)}"${a === undefined ? "" : ` stop-opacity="${n(lim(a))}"`}/>`).join("")}</linearGradient>`, `url(#${id})`]; },
      /** Texto. o: cor, peso, a ("middle", "start", "end"), max (largura em que precisa caber), mono, op. */
      x: (s, x, y, t, o = {}) => { s = String(s); const L = k.larg(s, t, o.mono); if (o.max && L > o.max) t = (t * o.max) / L; return s.trim() ? `<text${at({ x, y: y + t * 0.35, "font-size": t, "font-weight": o.peso || 700, "text-anchor": o.a || "middle", fill: hex(o.cor || "contorno"), opacity: o.op })} style="font-family:Recursive,'INTEIRO Sans',system-ui,sans-serif${o.mono ? ";font-variation-settings:'MONO' 1" : ""}" xml:space="preserve">${esc(s)}</text>` : ""; },
      larg: (s, t, mono) => { let w = 0; for (const c of String(s)) w += mono ? 0.6 : /[mwMW@%—]/.test(c) ? 0.84 : /[iljtfrI.,;:!|'’ ]/.test(c) ? 0.38 : /[A-ZÀ-Ý0-9]/.test(c) ? 0.64 : 0.57; return w * t; },
      /** Cor de texto legível sobre um preenchimento da paleta. */ sobre: (c) => (ESCURAS.has(c) ? "branco" : "tinta"),
      /** Caixa com texto centrado. */ cart: (x, y, w, h, s, c = "branco", o = {}) => k.r(x, y, w, h, c, { r: 10, ...o }) + k.x(s, x + w / 2, y + h / 2, o.t || h * 0.42, { cor: k.sobre(c), max: w - 14, peso: o.peso, mono: o.mono }),
      padroes: {}, txt: (v) => (k.padroes.texto === undefined && (k.padroes.texto = v), op.texto === undefined || op.texto === "" ? v : String(op.texto)), val: (v) => (k.padroes.valor === undefined && (k.padroes.valor = v), op.valor === undefined || op.valor === null || op.valor === "" || !Number.isFinite(Number(op.valor)) ? v : Number(op.valor)),
    };
    return k;
  }

  /** Traço de cada item: o pedido ou o padrão. Todos nascem no estúdio; o castor cuida dos próprios traços. "liso" é o nome antigo de "contorno". */
  const qualTraco = (id, op) => { const v = op.traco === "liso" ? "contorno" : op.traco === "inteiro" ? "castor" : op.traco || "estudio"; if (v !== "estudio" && v !== "contorno" && !id.startsWith("2d-castor-") && !g.InteiroTraco2D.nomes.includes(v)) throw erro(`o traço "${v}" não existe. Opções: ${g.InteiroTraco2D.nomes.join(", ")}, estudio, contorno.`); return v; };
  /** Cria um elemento. opcoes: tema, traco, cores, texto, valor, proporcao, fundo, velocidade, imagemA, imagemB. */
  function criar(id, opcoes) {
    const def = registro[id]; if (!def) throw erro(`"${id}" não existe. Consulte InteiroObjetos2D.ids().`);
    const op = { ...(opcoes || {}) }, traco = qualTraco(id, op), est = traco === "estudio" && !id.startsWith("2d-castor-"), k = contexto(op, est);
    const solto = traco !== "estudio" && traco !== "contorno" && !id.startsWith("2d-castor-") ? g.InteiroTraco2D.ligar(k) : null; Object.assign(k, g.InteiroModelos2D ? g.InteiroModelos2D(k) : {});
    const asp = Number(op.proporcao) || 4 / 3; if (asp >= 4 / 3) k.W = 300 * asp; else k.H = 400 / asp;
    const quadro = def(k), v = Number(op.velocidade) || 1, dx = (k.W - 400) / 2, dy = (k.H - 300) / 2;
    return {
      id, k, traco, duracao: (k.duracao || 4) / v, /** Movimento sem emenda: o relógio pode correr além da duração. */ continuo: Boolean(k.continuo),
      /** SVG completo no instante t (segundos). */
      svg: (t) => { k.zera(t); if (solto) solto.zera(); let s = quadro(Math.max(0, t) * v); if (solto) s = solto.fecha(s); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(k.W)} ${n(k.H)}" width="100%" height="100%" style="display:block" aria-hidden="true">${est ? k.luzes() : ""}${op.fundo === false ? "" : `<rect width="${n(k.W)}" height="${n(k.H)}" fill="${k.C.fundo}"/>`}${k.cheio || (!dx && !dy) ? s : `<g transform="translate(${n(dx)} ${n(dy)})">${s}</g>`}</svg>`; },
      destruir: () => {},
    };
  }
  /** Pinta o elemento dentro de um nó da página. */
  const pintar = (el, o, t) => { el.innerHTML = o.svg(t); };
  const fontes = semTela || !document.fonts ? Promise.resolve() : Promise.all([600, 700, 800].map((p) => document.fonts.load(`${p} 40px Recursive`))).catch(() => {});
  const definir = (tema, mapa) => Object.entries(mapa).forEach(([nome, f]) => { registro[`2d-${tema}-${nome}`] = f; });

  g.InteiroModelos2D = (k) => {
    const cs = ["principal", "destaque", "apoio", "ouro", "azul", "perigo"], N = (q) => Array.from({ length: q }, (_, i) => i), rad = (a) => (a * PI) / 180;
    const m = {
      cs, N, PI, sin: Math.sin, cos: Math.cos,
      centro: (s, e, o = {}) => k.g(s, { ox: 200, oy: 150, e, ...o }),
      arco: (x, y, r, a, b) => { const g1 = Math.min(359.9, Math.abs(b - a)), e = a + Math.sign(b - a || 1) * g1, P = (v) => `${n(x + r * Math.cos(rad(v)))} ${n(y + r * Math.sin(rad(v)))}`; return `M${P(a)}A${n(r)} ${n(r)} 0 ${g1 > 180 ? 1 : 0} ${b >= a ? 1 : 0} ${P(e)}`; },
      fatia: (x, y, R, r, a, b, c, o) => { b = Math.min(b, a + 359.9); if (b - a < 0.3) return ""; const P = (v, q) => `${n(x + q * Math.cos(rad(v)))} ${n(y + q * Math.sin(rad(v)))}`, G = b - a > 180 ? 1 : 0; return k.d(`M${P(a, R)}A${R} ${R} 0 ${G} 1 ${P(b, R)}${r ? `L${P(b, r)}A${r} ${r} 0 ${G} 0 ${P(a, r)}` : `L${x} ${y}`}Z`, c, o); },
      linhas: (q, x, y, w, passo, c = "metal", e = 1, h = 7) => N(q).map((i) => { const v = lim(e * q - i); return k.r(x, y + i * passo, w * (i === q - 1 ? 0.55 : 0.86 + 0.14 * tempo.ac(i, 4)) * v, h, c, { b: 0, r: h / 2 }); }).join(""),
      folha: (x, y, w, h, q = 7, e = 1, c = "branco") => k.r(x, y, w, h, c, { r: 4 }) + m.linhas(q, x + w * 0.12, y + h * 0.13, w * 0.76, (h * 0.78) / q, "metal", e),
      janela: (x, y, w, h, c = "branco", s = "") => k.r(x, y, w, h, c, { r: 10 }) + k.d(`M${x} ${y + 24}V${y + 10}Q${x} ${y} ${x + 10} ${y}H${x + w - 10}Q${x + w} ${y} ${x + w} ${y + 10}V${y + 24}Z`, "corpo") + ["perigo", "ouro", "apoio"].map((v, i) => k.c(x + 14 + i * 14, y + 12, 4, v, { b: 0 })).join("") + s,
      balao: (x, y, w, h, s, c = "branco", o = {}) => k.d(`M${x + 14} ${y}H${x + w - 14}Q${x + w} ${y} ${x + w} ${y + 14}V${y + h - 14}Q${x + w} ${y + h} ${x + w - 14} ${y + h}${o.lado === 1 ? `H${x + w - 24}L${x + w - 18} ${y + h + 20}L${x + w - 52} ${y + h}` : `H${x + 52}L${x + 18} ${y + h + 20}L${x + 24} ${y + h}`}H${x + 14}Q${x} ${y + h} ${x} ${y + h - 14}V${y + 14}Q${x} ${y} ${x + 14} ${y}Z`, c) + (s ? k.x(s, x + w / 2, y + h / 2, o.t || Math.min(30, h * 0.4), { cor: k.sobre(c), max: w - 20 }) : ""),
      seta: (x, y, X, Y, c = "contorno", w = 5, e = 1, o = {}) => { if (e <= 0.01) return ""; const a = Math.atan2(Y - y, X - x), px = x + (X - x) * e, py = y + (Y - y) * e, h = w * 2.6; return k.li([[x, y], [px - Math.cos(a) * h * 0.6, py - Math.sin(a) * h * 0.6]], c, w, 1, o) + k.pg([[px, py], [px - h * Math.cos(a - 0.5), py - h * Math.sin(a - 0.5)], [px - h * Math.cos(a + 0.5), py - h * Math.sin(a + 0.5)]], c, { bc: c, b: 2 }); },
      certo: (x, y, s, e = 1, c = "apoio", w) => k.li([[x - s * 0.5, y + s * 0.02], [x - s * 0.12, y + s * 0.38], [x + s * 0.55, y - s * 0.4]], c, w || s * 0.22, e),
      errado: (x, y, s, e = 1, c = "perigo", w) => k.li([[x - s * 0.42, y - s * 0.42], [x + s * 0.42, y + s * 0.42]], c, w || s * 0.22, lim(e * 2)) + k.li([[x + s * 0.42, y - s * 0.42], [x - s * 0.42, y + s * 0.42]], c, w || s * 0.22, lim(e * 2 - 1)),
      estrela: (x, y, R, c = "ouro", q = 5, r = 0.45, rot = 0, o) => k.pg(N(q * 2).map((i) => { const a = rad(rot - 90) + (i * PI) / q, v = i % 2 ? R * r : R; return [x + v * Math.cos(a), y + v * Math.sin(a)]; }), c, o),
      engrenagem: (x, y, R, q, c, rot = 0) => { const p = []; N(q).forEach((i) => [[0, 0.78], [0.2, 0.78], [0.3, 1], [0.7, 1], [0.8, 0.78]].forEach(([f, r]) => { const a = rad(rot) + ((i + f) * PI * 2) / q; p.push([x + R * r * Math.cos(a), y + R * r * Math.sin(a)]); })); return k.pg(p, c) + k.c(x, y, R * 0.3, "fundo"); },
      medidor: (x, y, R, e, cores = ["apoio", "ouro", "destaque", "perigo"]) => { const q = cores.length, a = PI * (1 - lim(e)); return cores.map((c, i) => m.fatia(x, y, R, R * 0.66, 180 + (i * 180) / q, 180 + ((i + 1) * 180) / q, c)).join("") + k.pg([[x + R * 0.86 * Math.cos(a), y - R * 0.86 * Math.sin(a)], [x + 9 * Math.sin(a), y + 9 * Math.cos(a)], [x - 9 * Math.sin(a), y - 9 * Math.cos(a)]], "contorno", { b: 0 }) + k.c(x, y, 13, "metal"); },
      eixos: (x, y, w, h) => k.li([[x, y - h], [x, y], [x + w, y]], "contorno", 4),
      grade: (x, y, w, h, q = 4) => N(q).map((i) => k.li([[x, y - ((i + 1) * h) / q], [x + w, y - ((i + 1) * h) / q]], "metal", 1.5, 1, { a: 0.45 })).join(""),
      relogio: (x, y, R, h, mi, c = "principal") => { const P = (a, r) => [x + r * Math.sin(a), y - r * Math.cos(a)]; return k.c(x, y, R, c) + k.c(x, y, R * 0.8, "branco") + N(12).map((i) => k.li([P((i * PI) / 6, R * (i % 3 ? 0.68 : 0.6)), P((i * PI) / 6, R * 0.72)], "tinta", 3)).join("") + (h === null ? "" : k.li([[x, y], P((h / 12) * PI * 2, R * 0.38)], "tinta", 7)) + k.li([[x, y], P((mi / 60) * PI * 2, R * 0.58)], "destaque", 5) + k.c(x, y, 5, "tinta", { b: 0 }); },
      cursor: (x, y, s = 1, c = "branco") => k.g(k.pg([[0, 0], [0, 30], [7, 23], [12, 34], [18, 31], [13, 21], [22, 20]], c, { b: 2.5 }), { x, y, e: s }),
      /** Pessoa de frente; o: quem (id do elenco), roupa, cabelo, humor (-1 a 1), bracos ([esq, dir] em graus), anda (fase). */
      pessoa: (x, y, s, o = {}) => { const E = g.InteiroElenco, e = E.pessoas[o.quem] || E.pessoas[E.nomes[0]], { gente } = g.InteiroPaleta, pele = gente.pele[e.pele], pelo = o.cabelo || gente.cabelo[e.cabelo], r = o.roupa || (e.escura ? `${e.roupa}-sombra` : e.roupa), b = o.bracos || [12, 12], f = o.anda === undefined ? 0 : Math.sin(o.anda) * 16, h = o.humor === undefined ? 1 : o.humor, br = (l, a) => k.g(k.r(-7, 0, 14, 44, r, { r: 7 }) + k.c(0, 47, 8, pele), { x: l * 25, y: -62, rot: -l * a }), t = e.penteado;
        const atras = t === "cachos" ? [[-31, -112, 16], [-34, -92, 14], [31, -112, 16], [34, -92, 14], [-18, -132, 17], [18, -132, 17], [0, -138, 18]].map(([u, v, q]) => k.c(u, v, q, pelo)).join("") : t === "coque" ? k.c(0, -144, 14, pelo) : t === "rabo" ? k.d("M18 -130Q54 -144 52 -104Q46 -88 56 -70Q30 -76 32 -104Z", pelo) : t === "capuz" ? k.d("M4 -150Q44 -132 42 -90L46 -62H-46L-42 -90Q-40 -138 4 -150Z", r) : "";
        const sobre = t === "barba" ? k.d("M-33 -101Q-22 -86 0 -89Q22 -86 33 -101Q36 -64 0 -62Q-36 -64 -33 -101Z", pelo) + k.el(0, -84, 12, 8, pele, { b: 0 }) : t === "turbante" ? k.d("M-36 -108Q-44 -146 -6 -148Q0 -166 20 -154Q30 -146 22 -140Q44 -132 36 -108Q0 -128 -36 -108Z", e.pano) + [-35, 35].map((u) => k.c(u, -84, 6, null, { b: 3, bc: "ouro" })).join("") : t === "capuz" ? "" : k.d("M-34 -102Q-36 -137 0 -137Q36 -137 34 -102Q20 -119 -2 -117Q-22 -116 -34 -102Z", pelo);
        const rosto = o.semRosto ? "" : [-12, 12].map((u) => k.c(u, -99, 5.5, "branco", { b: 0 }) + k.c(u, -98, 3.6, "tinta", { b: 0 })).join("") + (t === "coque" ? [-12, 12].map((u) => k.c(u, -99, 9.5, null, { b: 2.5, bc: "ouro" })).join("") : "") + k.tr(`M-9 -84Q0 ${n(-84 + 9 * h)} 9 -84`, "tinta", 3);
        return k.g(atras + [-1, 1].map((l) => k.g(k.r(-8, 0, 16, 42, "corpo", { r: 5 }), { x: l * 12, y: -14, rot: l * f })).join("") + br(-1, b[0]) + br(1, b[1]) + k.d("M-28 -52Q-26 -72 0 -72Q26 -72 28 -52L31 -8H-31Z", r) + k.c(0, -100, 33, pele) + sobre + rosto, { x, y, e: s }); },
      robo: (x, y, s, c = "principal", o = {}) => k.g([-14, 14].map((u, i) => k.r(u - 8, -18, 16, 20 + (o.anda === undefined ? 0 : 5 * Math.sin(o.anda + i * PI)), "metal", { r: 4 })).join("") + [-1, 1].map((l, i) => k.g(k.r(-6, 0, 12, 36, "metal", { r: 6 }) + k.c(0, 40, 8, "corpo"), { x: l * 37, y: -66, rot: -l * ((o.bracos || [10, 10])[i]) })).join("") + k.r(-31, -70, 62, 54, c, { r: 10 }) + k.c(0, -43, 8, "destaque") + k.li([[0, -130], [0, -146]], "contorno", 4) + k.c(0, -150, 7, "destaque") + k.r(-38, -130, 76, 54, "metal", { r: 12 }) + k.r(-29, -120, 58, 33, "base", { r: 7 }) + [-13, 13].map((u) => (o.pisca ? k.r(u - 6, -105, 12, 3, "destaque", { b: 0 }) : k.r(u - 5, -111, 10, 15, "destaque", { b: 0, r: 3 }))).join(""), { x, y, e: s }),
      cilindro: (x, y, w, h, c, nivel) => { const e = 13, corpo = (Y, H, cor) => k.d(`M${x} ${n(Y)}V${n(Y + H)}A${w / 2} ${e} 0 0 0 ${x + w} ${n(Y + H)}V${n(Y)}`, cor); if (nivel === undefined) return corpo(y, h, c) + k.el(x + w / 2, y, w / 2, e, c); const H = h * lim(nivel); return corpo(y, h, "branco") + (H > 0.5 ? corpo(y + h - H, H, c) + k.el(x + w / 2, y + h - H, w / 2, e, c) : "") + k.el(x + w / 2, y, w / 2, e, null); },
      servidor: (x, y, w, h, c = "corpo", t = 0, f = 0) => k.r(x, y, w, h, c, { r: 7 }) + N(3).map((i) => k.c(x + w - 14 - i * 13, y + h / 2, 4, Math.sin(t * (4 + i) + f * 2 + i) > 0 ? "apoio" : "metal", { b: 0 })).join("") + N(3).map((i) => k.li([[x + 14 + i * 10, y + h * 0.3], [x + 14 + i * 10, y + h * 0.7]], "metal", 3)).join(""),
      moeda: (x, y, R, s, giro = 1, c = "ouro") => k.g(k.c(0, 0, R, c) + k.c(0, 0, R * 0.8, null, { b: 2, bc: "tinta" }) + k.x(s, 0, 0, R * 1.05, { cor: "tinta", peso: 800, max: R * 1.4 }), { x, y, e: [Math.max(0.05, Math.abs(giro)), 1] }),
      cadeado: (x, y, s, e, c = "destaque") => k.g(k.tr(`M-26 ${n(-14 - 20 * (1 - e))}V${n(-34 - 20 * (1 - e))}A26 26 0 0 1 26 ${n(-34 - 20 * (1 - e))}V-14`, "contorno", 17) + k.tr(`M-26 ${n(-14 - 20 * (1 - e))}V${n(-34 - 20 * (1 - e))}A26 26 0 0 1 26 ${n(-34 - 20 * (1 - e))}V-14`, "metal", 11) + k.r(-44, -14, 88, 70, c, { r: 12 }) + k.c(0, 14, 9, "tinta", { b: 0 }) + k.r(-4, 16, 8, 22, "tinta", { b: 0, r: 3 }), { x, y, e: s }),
      lampada: (x, y, s, e) => k.g(N(8).map((i) => { const a = rad(-200 + i * 31.4); return k.li([[70 * Math.cos(a), -20 + 70 * Math.sin(a)], [(70 + 24 * e) * Math.cos(a), -20 + (70 + 24 * e) * Math.sin(a)]], "destaque", 7, e > 0.15 ? 1 : 0); }).join("") + k.d("M-22 38Q-24 20 -40 6A52 52 0 1 1 40 6Q24 20 22 38Z", e > 0.25 ? "ouro" : "metal") + k.tr("M-12 36L-14 2L0 14L14 2L12 36", "tinta", 3) + k.r(-22, 38, 44, 13, "corpo", { r: 4 }) + k.r(-17, 52, 34, 12, "corpo", { r: 5 }), { x, y, e: s }),
      lupa: (x, y, R, s = "") => k.li([[x + R * 0.72, y + R * 0.72], [x + R * 1.7, y + R * 1.7]], "contorno", 19) + k.li([[x + R * 0.78, y + R * 0.78], [x + R * 1.66, y + R * 1.66]], "corpo", 13) + k.c(x, y, R, "branco", { b: 0 }) + k.clip(s, k.c(x, y, R, "tinta", { b: 0 })) + k.c(x, y, R, null, { b: 13 }) + k.c(x, y, R, null, { b: 8, bc: "principal" }),
      /** Carimbo que chega grande e assenta. */
      selo: (s, t, c = "apoio", o = {}) => { const e = k.l(t, 0.35, 0.28), a = e < 1 ? 0 : 0.07 * Math.exp(-(t - 0.63) * 9) * Math.cos((t - 0.63) * 30), w = Math.min(330, Math.max(170, k.larg(s, 46) + 50)), y = o.y || 150; return e <= 0 ? "" : k.g(k.r(200 - w / 2, y - 48, w, 96, o.fundo || null, { bc: c, b: 8, r: 14 }) + k.r(200 - w / 2 + 12, y - 36, w - 24, 72, null, { bc: c, b: 2.5, r: 8 }) + k.x(s, 200, y, 46, { cor: c, peso: 800, max: w - 44 }), { ox: 200, oy: y, rot: -9, e: 2.6 - 1.6 * e * e + a, a: e }); },
      /** Duas versões com divisória que corre. a e b são SVG do quadro inteiro. */
      cortina: (a, b, t, x0 = 50, x1 = 350, y0 = 45, y1 = 255) => { const e = k.io(t, 0.5, 1.6) - 0.5 * k.io(t, 2.6, 0.9), x = x0 + (x1 - x0) * e; return k.clip(a, k.r(x0, y0, x1 - x0, y1 - y0, "tinta", { b: 0, r: 10 })) + (e > 0 ? k.clip(b, k.r(x0, y0, x - x0, y1 - y0, "tinta", { b: 0, r: 10 })) : "") + k.r(x0, y0, x1 - x0, y1 - y0, null, { r: 10 }) + k.li([[x, y0 - 10], [x, y1 + 10]], "contorno", 8) + k.li([[x, y0 - 10], [x, y1 + 10]], "destaque", 4) + k.c(x, (y0 + y1) / 2, 13, "destaque") + k.li([[x - 4, (y0 + y1) / 2 - 5], [x - 4, (y0 + y1) / 2 + 5]], "tinta", 2.5) + k.li([[x + 4, (y0 + y1) / 2 - 5], [x + 4, (y0 + y1) / 2 + 5]], "tinta", 2.5); },
      calendario: (s, cel) => k.r(85, 45, 230, 215, "branco", { r: 12 }) + k.d("M85 90V57Q85 45 97 45H303Q315 45 315 57V90Z", "principal") + [135, 265].map((x) => k.r(x - 5, 33, 10, 24, "metal", { r: 5 })).join("") + k.x(s, 200, 69, 22, { cor: "branco", max: 200 }) + N(28).map((i) => cel(i, 99 + (i % 7) * 29.5, 101 + Math.floor(i / 7) * 38, 25, 31)).join(""),
      matriz: (x, y, col, lin, w, cor, vao = 4, o = {}) => N(col * lin).map((i) => { const c = cor(i % col, Math.floor(i / col), i); return c ? k.r(x + (i % col) * (w + vao), y + Math.floor(i / col) * (w + vao), w, w, c, { r: 5, b: 2.5, ...o }) : ""; }).join(""),
      /** Painel de cena das transições: imagemA/imagemB em opcoes, ou a letra. */
      cena: (L) => { k.padroes.imagens = true; const f = k.op[`imagem${L}`]; return f ? `<image href="${esc(f)}" x="0" y="0" width="${n(k.W)}" height="${n(k.H)}" preserveAspectRatio="xMidYMid slice"/>` : k.r(0, 0, k.W, k.H, L === "A" ? "principal" : "apoio", { b: 0 }) + k.x(L, k.W / 2, k.H / 2, 130, { cor: "papel", peso: 800 }); },
      curva: (f, a, b, q = 40) => N(q + 1).map((i) => { const x = a + ((b - a) * i) / q; return [x, f(x)]; }),
      area: (p, base, c, o) => k.pg([[p[0][0], base], ...p, [p[p.length - 1][0], base]], c, o),
      passeio: (q, s, v = 1) => { let y = 0; return N(q).map((i) => (i ? (y += (tempo.ac(i, s) - 0.5) * v) : 0)); },
      gauss: (x) => Math.exp((-x * x) / 2),
      /** Conta com casas decimais em português. */ num: (v, d = 0) => v.toFixed(d).replace(".", ","),
      digita: (s, t, a, d, cur = true) => { const q = Math.floor(k.l(t, a, d) * s.length); return s.slice(0, q) + (cur ? (t % 0.8 < 0.45 ? "|" : " ") : ""); },
    };
    return m;
  };
  g.InteiroObjetos2D = Object.freeze({ criar, pintar, definir, fontes, ids: () => Object.keys(registro), registro });
})(typeof window === "undefined" ? globalThis : window);
