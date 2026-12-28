// INTEIRO Elementos 2D — o traço. A linguagem do castor em SVG: gravura à esquerda, cor lavada à direita, contorno que engrossa e sombra violeta.
// Cada forma grande com contorno guarda uma marca no SVG; no fim do quadro a marca vira o acabamento. Assim o texto desenhado depois ainda pode limpar o lugar dele.
(function (g) {
  "use strict";
  const { lim, ac } = g.InteiroPaleta.tempo, NOMES = ["inteiro"], MARCA = /\u0001(\d+)\u0002/g, n = (v) => +v.toFixed(1);
  // Preenchimentos claros o bastante para receber tinta escura em qualquer tema.
  const CLARAS = new Set(["branco", "papel", "suave", "metal", "ouro", "destaque", "azul", "madeira"]);

  /** Limites de um caminho SVG com comandos absolutos: [x0, y0, x1, y1]. Devolve null se houver comando que não conhece. */
  function limites(d) {
    const P = [], tk = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || []; let i = 0, c = "", x = 0, y = 0, X = 0, Y = 0; const u = () => Number(tk[i++]), poe = (a, b) => P.push([a, b]);
    while (i < tk.length) {
      if (/[a-zA-Z]/.test(tk[i])) c = tk[i++];
      if (c === "Z" || c === "z") { x = X; y = Y; if (i < tk.length && !/[a-zA-Z]/.test(tk[i])) return null; continue; }
      if (c === "M" || c === "L") { x = u(); y = u(); poe(x, y); if (c === "M") { X = x; Y = y; c = "L"; } }
      else if (c === "H") { x = u(); poe(x, y); } else if (c === "V") { y = u(); poe(x, y); }
      else if (c === "Q") { const a = u(), b = u(), e = u(), f = u(); [0.25, 0.5, 0.75, 1].forEach((t) => poe((1 - t) ** 2 * x + 2 * t * (1 - t) * a + t * t * e, (1 - t) ** 2 * y + 2 * t * (1 - t) * b + t * t * f)); x = e; y = f; }
      else if (c === "C") { const a = u(), b = u(), p = u(), q = u(), e = u(), f = u(); [0.25, 0.5, 0.75, 1].forEach((t) => { const s = 1 - t; poe(s ** 3 * x + 3 * s * s * t * a + 3 * s * t * t * p + t ** 3 * e, s ** 3 * y + 3 * s * s * t * b + 3 * s * t * t * q + t ** 3 * f); }); x = e; y = f; }
      else if (c === "A") {
        let a = Math.abs(u()), b = Math.abs(u()); u(); const G = u(), S = u(), e = u(), f = u(); if (!a || !b) { x = e; y = f; poe(x, y); continue; }
        const dx = (x - e) / 2 / a, dy = (y - f) / 2 / b, q = dx * dx + dy * dy; if (q > 1) { a *= Math.sqrt(q); b *= Math.sqrt(q); }
        const ux = (x - e) / 2 / a, uy = (y - f) / 2 / b, m = Math.sqrt(Math.max(0, 1 / Math.max(1e-9, ux * ux + uy * uy) - 1)) * (G === S ? -1 : 1), cx = m * uy, cy = -m * ux, A = Math.atan2(uy - cy, ux - cx); let D = Math.atan2(-uy - cy, -ux - cx) - A;
        if (S && D < 0) D += Math.PI * 2; if (!S && D > 0) D -= Math.PI * 2; for (let j = 0; j <= 12; j++) poe((x + e) / 2 + a * (cx + Math.cos(A + (D * j) / 12)), (y + f) / 2 + b * (cy + Math.sin(A + (D * j) / 12))); x = e; y = f;
      } else return null;
    }
    if (!P.length) return null; const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }

  /** Liga o traço às formas do contexto k. Devolve o que o motor chama a cada quadro. */
  function ligar(k) {
    const r = k.r, c = k.c, el = k.el, d = k.d, pg = k.pg, x = k.x, tr = k.tr, clip = k.clip; let formas = [], fixas = -1, tela = null, mexeu = false;
    /** Linhas de gravura entre x0 e x1, dentro de uma forma. */
    const riscos = (x0, x1, y0, y1, passo, peso, s) => { let L = ""; for (let y = y0, j = 0; y < y1; y += passo, j++) { const f = x0 + (x1 - x0) * (0.6 + 0.4 * ac(j, s)); L += `M${n(x0)} ${n(y - peso / 2)}L${n(f)} ${n(y)}L${n(x0)} ${n(y + peso / 2)}Z`; } return L; };
    const marca = (base, cor, o, caixa, limpa, redonda) => {
      if (!base || !cor || o.b === 0 || o.liso || (o.a !== undefined && o.a < 0.7) || !caixa) return base; const w = caixa[2] - caixa[0], h = caixa[3] - caixa[1];
      // Barra fina em pé: só meia largura de gravura, sem lavar a cor.
      if (w >= 8 && w < 17 && h > w * 1.6) { mexeu = true; return base + clip(d(riscos(caixa[0], caixa[0] + w * 0.75, caixa[1] + 3, caixa[3], 4.6, 2, formas.length), CLARAS.has(cor) ? "tinta" : "contorno", { b: 0, a: 0.7 }), limpa("tinta", { ...o, b: 0, a: undefined })); }
      if (Math.min(w, h) < 17 || w * h < 620) return base; formas.push({ base: limpa, cor, o, caixa, redonda, textos: [] }); return `${base}\u0001${formas.length - 1}\u0002`;
    };
    const nua = (f, ...a) => (cor, o) => f(...a, cor, o);
    k.r = (X, Y, w, h, cor, o = {}) => { if (k.cheio && o.b === 0 && w >= k.W && h >= k.H && (o.a === undefined || o.a >= 0.7) && !tela) tela = cor; return marca(r(X, Y, w, h, cor, o), cor, o, [X, Y, X + w, Y + h], nua(r, X, Y, w, h), o.r && o.r > Math.min(w, h) * 0.4); };
    k.c = (X, Y, R, cor, o = {}) => marca(c(X, Y, R, cor, o), cor, o, [X - R, Y - R, X + R, Y + R], nua(c, X, Y, R), true);
    k.el = (X, Y, a, b, cor, o = {}) => marca(el(X, Y, a, b, cor, o), cor, o, [X - a, Y - b, X + a, Y + b], nua(el, X, Y, a, b), true);
    k.d = (D, cor, o = {}) => marca(d(D, cor, o), cor, o, cor && o.b !== 0 ? limites(D) : null, nua(d, D), false);
    k.pg = (p, cor, o = {}) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return marca(pg(p, cor, o), cor, o, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], nua(pg, p), false); };
    // Traço grosso: segunda passada de pincel na borda de baixo e, no começo, anéis de gravura atravessados.
    k.tr = (D, cor, w, e = 1, o = {}) => {
      const s = tr(D, cor, w, e, o); if (!s || w < 6 || o.tracejado || cor === "contorno" || cor === "fundo" || (o.a !== undefined && o.a < 0.7)) return s; mexeu = true;
      const q = Math.floor(e * 14), aneis = q > 0 ? `<path d="${D}" fill="none" stroke="${k.hex(CLARAS.has(cor) ? "tinta" : "contorno")}" stroke-width="${n(w * 0.8)}" pathLength="100" stroke-dasharray="0 1.5 ${Array.from({ length: q }, (_, i) => `${n(1.1 - i * 0.07)} 2.2`).join(" ")} 0 1000" opacity="0.6"/>` : "";
      return s + k.g(tr(D, "tinta", w * 0.34, e, { ...o, a: 0.2 }), { x: w * 0.2, y: w * 0.24 }) + aneis;
    };
    // Um recorte só aceita a forma, sem acabamento.
    k.clip = (s, f) => clip(s, f && f.replace(MARCA, ""));
    k.x = (s, X, Y, t, o = {}) => {
      const L = Math.min(o.max || 1e9, k.larg(s, t, o.mono)), x0 = X - (o.a === "start" ? 0 : o.a === "end" ? L : L / 2), T = o.max && k.larg(s, t, o.mono) > o.max ? (t * o.max) / k.larg(s, t, o.mono) : t;
      if (String(s).trim()) for (let i = formas.length - 1; i >= Math.max(0, formas.length - 40); i--) { const [a, b, e, f] = formas[i].caixa; if (x0 + L / 2 > a && x0 + L / 2 < e && Y > b && Y < f) { formas[i].textos.push([x0, Y - T * 0.62, Y + T * 0.62]); break; } }
      const letra = x(s, X, Y, t, o); if (!letra || T < 34 || (o.op !== undefined && o.op < 0.7)) return letra;
      // Letra grande: a gravura entra pela esquerda e para antes do meio, para a leitura não mudar.
      mexeu = true; const cor = o.cor || "contorno", risco = ["principal", "perigo", "apoio", "destaque", "ouro"].includes(cor) ? "tinta" : "principal", passo = Math.max(4, T / 11);
      return letra + clip(d(riscos(x0 - 2, x0 + L * 0.42, Y - T * 0.6, Y + T * 0.6, passo, passo * 0.36, 5), risco, { b: 0, a: 0.62 }), letra.replace(/ opacity="[^"]*"/, ""));
    };

    function acabamento(f, i) {
      const [x0, y0, x1, y1] = f.caixa, w = x1 - x0, h = y1 - y0, lido = f.textos.length > 0, clara = CLARAS.has(f.cor), escuro = k.op.tema === "noite", ria = clara ? "tinta" : "contorno", b = f.o.b || 3, sombra = clara && !["ouro", "destaque", "madeira"].includes(f.cor) ? k.C.principal : "tinta"; let s = "";
      // Cor lavada: papel à esquerda, sombra à direita. Com texto, o fundo fica inteiro.
      const passos = lido ? [[0.55, sombra, 0], [1, sombra, clara ? 0.16 : 0.12]] : escuro && clara ? [[0, "tinta", 0.3], [0.5, "tinta", 0], [0.62, "tinta", 0], [1, "tinta", 0.2]] : [[0, "fundo", clara || f.cor === "principal" ? 0.5 : 0.42], [0.55, "fundo", 0], [0.62, sombra, 0], [1, sombra, clara ? 0.24 : 0.2]];
      const [def, cor] = k.degrade(passos, x0, y0, x1, y0 + h * 0.18); s += def + f.base(cor, { ...f.o, b: 0, a: undefined });
      // Gravura: linhas que afinam até sumir; nas formas redondas acompanham o volume.
      const passo = Math.max(3.8, Math.min(5.4, h / 9)), alcance = Math.min(w * 0.56, 120), curva = f.redonda ? Math.min(9, h * 0.09) : 0; let L = "";
      for (let y = y0 + passo * 0.7, j = 0; y < y1; y += passo, j++) {
        let fim = x0 + alcance * (0.66 + 0.34 * ac(j + i * 7, 11)); for (const [tx, ta, tb] of f.textos) if (y > ta && y < tb) fim = Math.min(fim, tx - 7); if (fim - x0 < 5) continue;
        const v = (y - (y0 + y1) / 2) / (h / 2), c1 = curva * v, p = 1.75 * (0.8 + 0.3 * Math.max(0, v)), m = (x0 + fim) / 2; L += `M${n(x0 - 1)} ${n(y - p / 2)}Q${n(m)} ${n(y + c1 - p * 0.3)} ${n(fim)} ${n(y + c1 * 0.6)}Q${n(m)} ${n(y + c1 + p * 0.3)} ${n(x0 - 1)} ${n(y + p / 2)}Z`;
      }
      if (L) s += clip(d(L, ria, { b: 0, a: clara ? 0.85 : 0.7 }), f.base("tinta", { ...f.o, b: 0, a: undefined }));
      // Contorno: o mesmo traço, com uma segunda passada deslocada que o engrossa embaixo e à direita.
      const borda = f.base(null, { ...f.o, a: undefined }); s += borda + k.g(borda, { x: Math.min(1.3, b * 0.4), y: Math.min(1, b * 0.3) });
      return f.o.a !== undefined && f.o.a < 1 ? `<g opacity="${n(lim(f.o.a) * 100) / 100}">${s}</g>` : s;
    }
    return {
      /** Formas criadas na montagem do item ficam; as do quadro anterior saem. */ zera: () => { if (fixas < 0) fixas = formas.length; formas.length = fixas; tela = null; mexeu = false; for (const f of formas) f.textos = []; },
      fecha: (s) => {
        const feito = s.replace(MARCA, (_, i) => acabamento(formas[i], Number(i)));
        // Tela cheia: a gravura entra pela borda esquerda e a cor lava à direita. Imagem de quem usa fica intacta.
        if (k.cheio) {
          if (k.op.imagemA || k.op.imagemB) return feito; const [def, cor] = k.degrade([[0.6, "principal", 0], [1, "principal", 0.16]], 0, 0, k.W, k.H * 0.3), clara = tela ? CLARAS.has(tela) : k.op.tema !== "noite";
          const tudo = def + r(0, 0, k.W, k.H, cor, { b: 0 }) + d(riscos(0, k.W * 0.17, 4, k.H, 7, 2.2, 3), clara ? "tinta" : "papel", { b: 0, a: 0.5 });
          if (k.op.fundo !== false) return feito + tudo;
          // Sem fundo, o acabamento só aparece onde o item pinta: o vídeo que está embaixo não é riscado nem tingido.
          const id = `in2d-t${k.serie}`; return `${feito}<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${n(k.W)}" height="${n(k.H)}" style="mask-type:alpha">${feito}</mask><g mask="url(#${id})">${tudo}</g>`;
        }
        if (!formas.length && !mexeu) return feito;
        const id = `in2d-s${k.serie}`; return `<filter id="${id}" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="6" dy="8" stdDeviation="4.5" flood-color="${k.C.principal}" flood-opacity="${k.op.tema === "noite" ? 0.42 : 0.3}"/></filter><g filter="url(#${id})">${feito}</g>`;
      },
    };
  }
  g.InteiroTraco2D = Object.freeze({ nomes: NOMES, ligar, limites });
})(typeof window === "undefined" ? globalThis : window);
