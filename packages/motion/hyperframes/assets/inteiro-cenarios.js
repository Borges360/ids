// INTEIRO Motion — os seis lugares em que um vídeo acontece. Carregue depois de inteiro-pecas.js.
//
//   cena.cenario("bancada", { cor: "real", intensidade: 0.8 });                    // na cena contínua, 2D ou 3D
//   const c = InteiroCenarios.criar(no, { nome: "palco" }); c.pintar({ t });       // numa peça solta
//
// O cenário ocupa o quadro inteiro, inclusive fora da área segura, e nele não entra texto. São camadas pintadas uma vez só:
// a cada quadro elas apenas se deslocam, umas menos que as outras, e a luz acompanha o impacto. Por isso custam quase nada no render.
// A luz do objeto 3D de cada lugar fica em InteiroObjetos3D.luzes, com o mesmo nome.
(function (g) {
  "use strict";
  const P = g.InteiroPecas; if (!P) throw new Error("INTEIRO Cenários: carregue assets/inteiro-pecas.js antes de assets/inteiro-cenarios.js");
  const erro = (m) => P.erro("Cenários", m), { acaso, limitar } = P, FOLGA = 0.08;
  const rgb = (h) => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("")}`; };
  const alfa = (h, a) => `${h.slice(0, 7)}${Math.round(limitar(a, 0, 1) * 255).toString(16).padStart(2, "0")}`;

  /** Uma camada é uma tela maior que o quadro, para poder andar sem mostrar a borda. perto: quanto ela acompanha a câmera (1 é o plano do assunto). */
  function camada(no, W, H, perto, nitidez, desenha, z) {
    const c = document.createElement("canvas"), fx = W * FOLGA, fy = H * FOLGA; c.width = Math.round((W + 2 * fx) * nitidez); c.height = Math.round((H + 2 * fy) * nitidez);
    c.style.cssText = `position:absolute;left:${-fx}px;top:${-fy}px;width:${W + 2 * fx}px;height:${H + 2 * fy}px;transform-origin:50% 50%;z-index:${z || 0}`; const q = c.getContext("2d", { willReadFrequently: true }); q.scale(nitidez, nitidez); q.translate(fx, fy); desenha(q, { x: -fx, y: -fy, w: W + 2 * fx, h: H + 2 * fy }); no.appendChild(c); return { c, perto };
  }
  const enche = (q, b, cor) => { q.fillStyle = cor; q.fillRect(b.x, b.y, b.w, b.h); };
  const reta = (q, x0, y0, x1, y1, ps) => { const d = q.createLinearGradient(x0, y0, x1, y1); ps.forEach(([o, c]) => d.addColorStop(o, c)); return d; };
  /** Mancha de luz oval. */
  const luz = (q, x, y, rx, ry, ps) => { q.save(); q.translate(x, y); q.scale(1, ry / rx); const d = q.createRadialGradient(0, 0, 0, 0, 0, rx); ps.forEach(([o, c]) => d.addColorStop(o, c)); q.fillStyle = d; q.beginPath(); q.arc(0, 0, rx, 0, Math.PI * 2); q.fill(); q.restore(); };
  /** Grão fino e fixo: tira as faixas do degradê e a cara de plástico. */
  const grao = (q, b, cor, forca, n) => { for (let i = 0; i < n; i++) { q.fillStyle = alfa(cor, forca * acaso(i, 3)); const t = 1 + 1.6 * acaso(i, 4); q.fillRect(b.x + acaso(i, 1) * b.w, b.y + acaso(i, 2) * b.h, t, t); } };
  const ret = (q, x, y, w, h, r) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); q.fill(); };
  const poli = (q, ps) => { q.beginPath(); ps.forEach((p, i) => (i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1]))); q.closePath(); q.fill(); };

  // Cada lugar recebe { no, W, H, u, C, cor, k }: nó, quadro, unidade (1 px a 1080), cores, cor da luz e intensidade. Devolve as camadas e as luzes vivas.
  // chao: altura da linha do chão, em fração do quadro.
  const LUGARES = {
    estudio: { cor: "escolha", chao: 0.66, monta({ no, W, H, u, C, cor, k }) {
      const f = C.fundo, y = H * 0.66;
      return [
        camada(no, W, H, 0.12, 0.5, (q, b) => { enche(q, b, reta(q, 0, b.y, 0, b.y + b.h, [[0, mix(f, cor, 0.07)], [0.55, mix(f, cor, 0.16)], [1, mix(f, cor, 0.04)]])); luz(q, W / 2, H * 0.5, Math.max(W, H * 0.62), H * 0.52, [[0, alfa(mix(f, cor, 0.42 * k), 1)], [0.45, alfa(mix(f, cor, 0.24 * k), 0.85)], [1, alfa(mix(f, cor, 0.1), 0)]]); luz(q, W * 0.08, H * 0.1, W * 0.7, H * 0.3, [[0, alfa(C.escolhaSutil, 0.55 * k)], [1, alfa(C.escolhaSutil, 0)]]); grao(q, b, C.texto, 0.05, 2600); }),
        camada(no, W, H, 0.45, 0.5, (q, b) => { q.fillStyle = reta(q, 0, y, 0, b.y + b.h, [[0, alfa(mix(f, cor, 0.3 * k), 0)], [0.12, alfa(mix(f, cor, 0.26 * k), 0.75)], [1, alfa(mix(f, cor, 0.03), 0.95)]]); q.fillRect(b.x, y, b.w, b.y + b.h - y); luz(q, W / 2, y + H * 0.07, W * 0.62, H * 0.075, [[0, alfa(mix(cor, C.texto, 0.25), 0.26 * k)], [1, alfa(cor, 0)]]); }),
      ];
    } },
    bancada: { cor: "real", chao: 0.67, monta({ no, W, H, u, C, cor, k }) {
      const f = mix(C.fundo, cor, 0.09), y = H * 0.67, madeira = mix(mix(C.fundo, cor, 0.44), C.neutro, 0.25), livros = [C.neutro, mix(cor, C.fundo, 0.5), C.ok, C.escolha, C.neutro, mix(C.info, C.fundo, 0.3), C.escolha];
      return [
        camada(no, W, H, 0.12, 0.35, (q, b) => {
          enche(q, b, reta(q, b.x, 0, b.x + b.w, 0, [[0, mix(f, cor, 0.24 * k)], [0.6, mix(f, cor, 0.1)], [1, f]])); q.filter = `blur(${15 * u * 0.35}px)`;
          [0.2, 0.44].forEach((p, l) => { const py = H * p, n = Math.ceil(b.w / (74 * u)); for (let i = 0; i < n; i++) { if (acaso(i, 5 + l) < 0.2) continue; const a = (90 + 90 * acaso(i, 7 + l)) * u, w = (44 + 26 * acaso(i, 9 + l)) * u; q.fillStyle = mix(livros[Math.floor(acaso(i, 11 + l) * livros.length)], C.fundo, 0.5); ret(q, b.x + i * 74 * u, py - a, w, a, 4 * u); } q.fillStyle = mix(madeira, C.fundo, 0.35); q.fillRect(b.x, py, b.w, 20 * u); });
          q.filter = "none"; [[0.06, 0.1, 1], [0.97, 0.055, 0.7]].forEach(([x, yy, a]) => { luz(q, W * x, H * yy, 230 * u, 230 * u, [[0, alfa(C.alerta, 0.55 * a * k)], [0.2, alfa(cor, 0.34 * a * k)], [1, alfa(cor, 0)]]); }); luz(q, W * 0.5, H * 0.52, W * 0.8, H * 0.26, [[0, alfa(mix(f, cor, 0.3), 0.55 * k)], [1, alfa(f, 0)]]); grao(q, b, C.texto, 0.04, 2000);
        }),
        camada(no, W, H, 0.6, 0.6, (q, b) => {
          const fim = b.y + b.h; q.fillStyle = reta(q, 0, y, 0, fim, [[0, mix(madeira, C.texto, 0.1)], [0.1, madeira], [0.5, mix(madeira, C.fundo, 0.52)], [1, mix(madeira, C.fundo, 0.8)]]); q.fillRect(b.x, y, b.w, fim - y);
          for (let i = 0; i < 90; i++) { const r = acaso(i, 21), yy = y + (fim - y) * r * r; q.fillStyle = alfa(C.fundo, 0.05 + 0.1 * acaso(i, 22)); q.fillRect(b.x + acaso(i, 23) * b.w * 0.7, yy, b.w * (0.2 + 0.5 * acaso(i, 24)), (1 + 4 * r) * u); }
          luz(q, W * 0.3, y + H * 0.07, W * 0.75, H * 0.1, [[0, alfa(C.alerta, 0.24 * k)], [1, alfa(cor, 0)]]); q.fillStyle = reta(q, 0, y - 26 * u, 0, y, [[0, alfa(C.fundo, 0)], [1, alfa(C.fundo, 0.45)]]); q.fillRect(b.x, y - 26 * u, b.w, 26 * u);
        }),
      ];
    } },
    "sala-de-maquinas": { cor: "info", chao: 0.7, monta({ no, W, H, u, C, cor, k }) {
      const f = mix(C.fundo, cor, 0.05), vx = W / 2, vy = H * 0.44, meia = Math.max(W * 0.5, H * 0.3), luzes = [];
      // Corredor: cada armário é um quadrilátero que some no ponto de fuga. d: profundidade, de 0 (aqui) a 1 (longe).
      const pt = (l, d, a) => { const s = 1 / (1 + d * 5.5); return [vx + l * (meia * 1.5) * s, vy + (a === 0 ? -H * 0.62 : H * 0.5) * s]; };
      const lado = (q, l) => { for (let i = 6; i >= 0; i--) { const a = i / 6.5, b = (i + 0.86) / 6.5, A = pt(l, a, 0), B = pt(l, b, 0), D = pt(l, b, 1), E = pt(l, a, 1); q.fillStyle = reta(q, A[0], 0, B[0], 0, [[0, mix(f, cor, 0.07 + 0.02 * i)], [1, mix(f, cor, (0.13 + 0.035 * i) * k + 0.03)]]); poli(q, [A, B, D, E]); for (let j = 1; j < 11; j++) { const v = j / 11, m = (p, r) => p + (r - p) * v; q.strokeStyle = alfa(C.fundo, 0.7); q.lineWidth = 3 * u / (1 + a * 4); q.beginPath(); q.moveTo(A[0], m(A[1], E[1])); q.lineTo(B[0], m(B[1], D[1])); q.stroke(); } } };
      const leds = (grupo) => (q) => [-1, 1].forEach((l) => { for (let i = 0; i < 7; i++) for (let j = 0; j < 10; j++) for (let n = 0; n < 3; n++) { const id = i * 100 + j * 10 + n + (l > 0 ? 1000 : 0); if (Math.floor(acaso(id, 31) * 3) !== grupo || acaso(id, 32) < 0.25) continue; const d = (i + 0.2 + n * 0.17) / 6.5, a = pt(l, d, 0), e = pt(l, d, 1), y = a[1] + (e[1] - a[1]) * ((j + 0.55) / 11), r = (9 / (1 + d * 4)) * u, c = [C.ok, C.info, C.escolha][Math.floor(acaso(id, 33) * 3)]; q.fillStyle = alfa(c, 0.22); q.beginPath(); q.arc(a[0], y, r * 2.4, 0, 7); q.fill(); q.fillStyle = alfa(c, 0.95); q.fillRect(a[0] - r, y - r * 0.35, r * 2, r * 0.7); } });
      const base = camada(no, W, H, 0.2, 0.5, (q, b) => { enche(q, b, reta(q, 0, b.y, 0, b.y + b.h, [[0, mix(f, cor, 0.05)], [0.45, mix(f, cor, 0.24 * k)], [1, mix(f, cor, 0.07)]])); q.filter = `blur(${2.2 * u}px)`; lado(q, -1); lado(q, 1); q.filter = "none"; luz(q, vx, vy, W * 0.5, H * 0.22, [[0, alfa(mix(f, cor, 0.5), 0.75 * k)], [1, alfa(cor, 0)]]); q.fillStyle = reta(q, 0, H * 0.62, 0, b.y + b.h, [[0, alfa(mix(f, cor, 0.25), 0)], [0.25, alfa(mix(f, cor, 0.17 * k), 0.85)], [1, alfa(mix(f, cor, 0.04), 1)]]); q.fillRect(b.x, H * 0.62, b.w, b.h); for (let i = 1; i < 9; i++) { const y = H * 0.66 + H * 0.5 * Math.pow(i / 8, 2); q.fillStyle = alfa(cor, 0.05 + 0.01 * i); q.fillRect(b.x, y, b.w, 2 * u); } grao(q, b, C.texto, 0.04, 1800); });
      [0, 1, 2].forEach((n) => { const c = camada(no, W, H, 0.2, 0.5, leds(n)); luzes.push(c); }); return Object.assign([base, ...luzes], { vive: (t) => luzes.forEach((l, i) => { l.c.style.opacity = (0.62 + 0.38 * Math.sin(t * (1.7 + i * 0.8) + i * 2.1)).toFixed(3); }) });
    } },
    "grade-tecnica": { cor: "escolha", chao: 0.6, monta({ no, W, H, u, C, cor, k }) {
      const f = C.fundo, y = H * 0.58;
      return [
        camada(no, W, H, 0.12, 0.5, (q, b) => { enche(q, b, reta(q, 0, b.y, 0, y, [[0, mix(f, cor, 0.03)], [0.55, mix(f, cor, 0.12)], [1, mix(f, cor, 0.3 * k)]])); luz(q, W / 2, y, Math.max(W * 0.9, H * 0.4), H * 0.34, [[0, alfa(mix(f, cor, 0.5), 0.8 * k)], [0.5, alfa(mix(f, cor, 0.25), 0.4 * k)], [1, alfa(cor, 0)]]); for (let i = 0; i < 90; i++) { q.fillStyle = alfa(mix(cor, C.texto, 0.5), 0.1 + 0.35 * acaso(i, 41)); q.beginPath(); q.arc(b.x + acaso(i, 42) * b.w, b.y + acaso(i, 43) * (y - b.y), (1 + 1.8 * acaso(i, 44)) * u, 0, 7); q.fill(); } grao(q, b, C.texto, 0.04, 1800); }),
        camada(no, W, H, 0.5, 1, (q, b) => {
          const fim = b.y + b.h; q.fillStyle = reta(q, 0, y, 0, fim, [[0, mix(f, cor, 0.34 * k)], [0.3, mix(f, cor, 0.15)], [1, mix(f, cor, 0.05)]]); q.fillRect(b.x, y, b.w, fim - y); const traco = reta(q, 0, y, 0, fim, [[0, alfa(cor, 0.1)], [0.35, alfa(cor, 0.5 * k)], [1, alfa(cor, 0.22)]]); q.strokeStyle = traco; q.lineWidth = 2.5 * u;
          for (let i = -22; i <= 22; i++) { q.beginPath(); q.moveTo(W / 2 + i * 44 * u, y); q.lineTo(W / 2 + i * 380 * u, fim); q.stroke(); } for (let i = 1; i < 13; i++) { const yy = y + (fim - y) * Math.pow(i / 12, 2.1); q.beginPath(); q.moveTo(b.x, yy); q.lineTo(b.x + b.w, yy); q.stroke(); }
          q.fillStyle = reta(q, b.x, 0, b.x + b.w, 0, [[0, alfa(cor, 0)], [0.5, alfa(mix(cor, C.texto, 0.4), 0.85 * k)], [1, alfa(cor, 0)]]); q.fillRect(b.x, y - 1.5 * u, b.w, 3 * u);
        }),
      ];
    } },
    papel: { cor: "alerta", chao: 0.68, claro: true, monta({ no, W, H, u, C, cor, k }) {
      const p = C.fundo, s = mix(p, cor, 0.25);
      return [
        camada(no, W, H, 0.12, 0.5, (q, b) => { enche(q, b, reta(q, b.x, b.y, b.x + b.w, b.y + b.h, [[0, mix(p, C.claro, 0.8)], [0.5, mix(p, s, 0.35)], [1, mix(s, C.texto, 0.14)]])); luz(q, W * 0.36, H * 0.32, Math.max(W, H * 0.6), H * 0.46, [[0, alfa(C.claro, 0.9 * k)], [1, alfa(C.claro, 0)]]); q.filter = `blur(${20 * u}px)`; q.fillStyle = alfa(mix(s, C.texto, 0.5), 0.1); for (let i = 0; i < 4; i++) poli(q, [[W * (0.55 + i * 0.26), b.y], [W * (0.66 + i * 0.26), b.y], [W * (0.1 + i * 0.26), b.y + b.h], [W * (-0.04 + i * 0.26), b.y + b.h]]); q.filter = "none"; for (let i = 0; i < 420; i++) { q.strokeStyle = alfa(mix(s, C.texto, 0.5), 0.05 + 0.08 * acaso(i, 51)); q.lineWidth = 1; const x = b.x + acaso(i, 52) * b.w, y = b.y + acaso(i, 53) * b.h, a = acaso(i, 54) * 7, L = (8 + 26 * acaso(i, 55)) * u; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); q.stroke(); } }),
        camada(no, W, H, 0.45, 0.5, (q, b) => { const y = H * 0.68; q.fillStyle = reta(q, 0, y, 0, b.y + b.h, [[0, alfa(mix(s, C.texto, 0.2), 0)], [0.2, alfa(mix(s, C.texto, 0.16), 0.4)], [1, alfa(mix(s, C.texto, 0.3), 0.6)]]); q.fillRect(b.x, y, b.w, b.h); }),
      ];
    } },
    palco: { cor: "escolha", chao: 0.72, monta({ no, W, H, u, C, cor, k }) {
      const f = C.fundo, y = H * 0.72, rx = Math.min(W * 0.46, H * 0.36);
      const facho = { perto: 0.3 };
      const fundo = camada(no, W, H, 0.12, 0.5, (q, b) => { enche(q, b, reta(q, 0, b.y, 0, b.y + b.h, [[0, mix(f, cor, 0.06)], [0.6, mix(f, cor, 0.13)], [1, mix(f, cor, 0.04)]])); const n = Math.ceil(b.w / (90 * u)); for (let i = 0; i < n; i++) { const x = b.x + i * 90 * u; q.fillStyle = reta(q, x, 0, x + 90 * u, 0, [[0, alfa(C.rebaixado, 0.55)], [0.45, alfa(mix(f, cor, 0.32), 0.42 * k)], [1, alfa(C.rebaixado, 0.55)]]); q.fillRect(x, b.y, 90 * u, y - b.y); } q.fillStyle = reta(q, 0, y - H * 0.1, 0, b.y + b.h, [[0, alfa(f, 0)], [0.3, mix(f, cor, 0.13)], [1, mix(f, cor, 0.03)]]); q.fillRect(b.x, y - H * 0.1, b.w, b.h); luz(q, W / 2, H * 0.48, rx * 1.9, H * 0.36, [[0, alfa(mix(f, cor, 0.4), 0.6 * k)], [1, alfa(cor, 0)]]); grao(q, b, C.texto, 0.04, 1800); });
      Object.assign(facho, camada(no, W, H, 0.3, 0.5, (q, b) => { q.filter = `blur(${14 * u}px)`; q.fillStyle = reta(q, 0, b.y, 0, y, [[0, alfa(mix(cor, C.texto, 0.6), 0.42 * k)], [1, alfa(mix(cor, C.texto, 0.4), 0.05)]]); poli(q, [[W / 2 - 40 * u, b.y], [W / 2 + 40 * u, b.y], [W / 2 + rx * 0.95, y], [W / 2 - rx * 0.95, y]]); q.filter = "none"; }));
      const disco = camada(no, W, H, 0.6, 1, (q) => { const e = rx * 0.2, a = 44 * u; q.fillStyle = reta(q, W / 2 - rx, 0, W / 2 + rx, 0, [[0, mix(f, cor, 0.12)], [0.3, mix(f, cor, 0.34)], [1, mix(f, cor, 0.08)]]); q.beginPath(); q.ellipse(W / 2, y + a, rx, e, 0, 0, Math.PI); q.lineTo(W / 2 - rx, y); q.ellipse(W / 2, y, rx, e, 0, Math.PI, 0, true); q.lineTo(W / 2 + rx, y + a); q.fill(); q.fillStyle = reta(q, 0, y - e, 0, y + e, [[0, mix(f, cor, 0.26)], [1, mix(f, cor, 0.44 * k)]]); q.beginPath(); q.ellipse(W / 2, y, rx, e, 0, 0, 7); q.fill(); luz(q, W / 2, y, rx * 0.8, e * 0.8, [[0, alfa(mix(cor, C.texto, 0.6), 0.5 * k)], [1, alfa(cor, 0)]]); q.strokeStyle = alfa(mix(cor, C.texto, 0.5), 0.75); q.lineWidth = 3 * u; q.beginPath(); q.ellipse(W / 2, y, rx, e, 0, 0.1, Math.PI - 0.1); q.stroke(); });
      return Object.assign([fundo, facho, disco], { vive: (t) => { facho.c.style.opacity = (0.88 + 0.12 * Math.sin(t * 0.9)).toFixed(3); } });
    } },
    /** Fundo de uma cor só. Existe para quem pede: nenhuma cena cai nele sozinha. */
    chapado: { cor: "fundo", chao: 0.66, monta({ no, W, H, C, cor }) { return [camada(no, W, H, 0, 0.1, (q, b) => enche(q, b, cor || C.fundo))]; } },
  };

  /**
   * Cria o cenário dentro de um nó, atrás do que houver nele. o: nome (estudio), cor (nome de cor do catálogo), intensidade (0 a 1), largura, altura.
   * estado: o que a cena vive. inteiro (padrão: sem divisão), tensao (dois lados, costura violeta; é o que vale quando só se pede lados ou costura), ruptura (os lados se soltam), decisao (a luz atravessa) ou resolucao (os lados se encaixam).
   *   Com tempo, o fundo conta a história: "tensao@0; ruptura@3; resolucao@6".
   * lados: o que há de cada lado. luz (padrão: claridade e sombra), dia-e-noite, cor-e-traco ou traco (o lugar inteiro em linha).
   * costura: por onde passa a divisão. reta, inclinada (padrão), degraus ou perfil (o contorno de um rosto).
   * sinal: a cor do que importa (escolha, perigo, real, ok, info ou alerta). Sem ela, vale a cor do estado.
   * paleta: inteiro (padrão: neutros, violeta e uma cor de sinal) ou colorida (cada coisa com a sua cor).
   * animacao: viva (padrão), calma (menos da metade da velocidade) ou parada (um quadro fixo, que nem a câmera move). momento: o segundo em que o cenário começa ou, na parada, o que fica.
   * Devolve { pintar({ t, x, y, zoom, giro, pulso }), claro, chao }: x e y são quanto a câmera saiu do centro, em px; pulso, de 0 a 1, é a luz do impacto.
   */
  const ANIMACAO = { viva: 1, calma: 0.45, parada: 0 }, PALETAS = ["inteiro", "colorida"], LADOS = ["luz", "dia-e-noite", "cor-e-traco", "traco"], PASSAGEM = 0.9;
  // x: onde a costura fica; e e d: sombra em cada lado; solta: quanto o lado direito escorrega; vao: abertura; linha: espessura.
  const ESTADOS = {
    inteiro: { x: 0.5, e: 0, d: 0, solta: 0, vao: 0, linha: 0, cor: "escolha" }, tensao: { x: 0.5, e: 0, d: 1, solta: 0, vao: 0, linha: 1, cor: "escolha" },
    ruptura: { x: 0.5, e: 0, d: 1, solta: 0.075, vao: 0.016, linha: 1, cor: "perigo" }, decisao: { x: 0.36, e: 1, d: 0, solta: 0, vao: 0, linha: 1.7, cor: "real" }, resolucao: { x: 0.5, e: 0, d: 0, solta: 0, vao: 0, linha: 0.7, cor: "ok" },
  };
  // Cada traçado é uma lista de [desvio, altura]: o desvio é medido na altura do quadro, para o rosto não esticar.
  const curva = (ps, n = 8) => ps.slice(0, -1).flatMap((p, i) => { const a = ps[Math.max(0, i - 1)], b = ps[i + 1], c = ps[Math.min(ps.length - 1, i + 2)]; return Array.from({ length: n }, (_, j) => { const t = j / n, f = (q) => 0.5 * (2 * p[q] + (b[q] - a[q]) * t + (2 * a[q] - 5 * p[q] + 4 * b[q] - c[q]) * t * t + (3 * p[q] - a[q] - 3 * b[q] + c[q]) * t * t * t); return [f(0), f(1)]; }); }).concat([ps[ps.length - 1]]);
  const COSTURAS = {
    reta: [[0, -0.2], [0, 1.2]], inclinada: [[0.15, -0.2], [-0.15, 1.2]], degraus: [[0.12, -0.2], [0.12, 0.24], [0.04, 0.24], [0.04, 0.5], [-0.04, 0.5], [-0.04, 0.76], [-0.12, 0.76], [-0.12, 1.2]],
    perfil: curva([[0.02, -0.2], [0.02, 0.02], [-0.015, 0.16], [-0.02, 0.28], [-0.03, 0.36], [0, 0.44], [0.055, 0.535], [0.045, 0.565], [0.002, 0.58], [0.006, 0.6], [0.032, 0.628], [0.014, 0.65], [0.03, 0.676], [0.006, 0.705], [0, 0.73], [0.022, 0.78], [0.006, 0.845], [-0.07, 0.9], [-0.1, 1], [-0.1, 1.2]]),
  };
  /** As cores de um lugar. Na paleta da casa quase tudo é neutro: a luz é osso, o violeta vem apagado e só o sinal tem cor cheia. */
  function tintas(paleta, sinal) {
    const n = P.cores(false); if (paleta === "colorida") return n;
    const q = n.neutro, frio = mix(mix(q, n.texto, 0.14), n.escolha, 0.1); return { ...n, perigo: n[sinal], parede: mix(q, n.real, 0.14), alerta: mix(n.texto, n.alerta, 0.2), ok: mix(mix(q, n.ok, 0.12), n.fundo, 0.12), info: mix(frio, n.fundo, 0.1), real: mix(q, n.real, 0.24), escolha: mix(q, n.escolha, 0.42) };
  }
  /** "tensao@0; ruptura@3" ou [["tensao", 0], …] vira lista de { ...estado, em }. */
  function roteiro(v) {
    const l = Array.isArray(v) ? v : String(v || "inteiro").split(";").map((x) => x.trim()).filter(Boolean).map((x) => x.split("@"));
    return l.map(([n, em], i) => { const nome = String(n).trim(), E = ESTADOS[nome], t = em === undefined ? 0 : Number(em); if (!E) throw erro(`o estado "${nome}" não existe. Opções: ${Object.keys(ESTADOS).join(", ")}.`); if (!(t >= 0) || (i && em === undefined)) throw erro(`o estado "${nome}" precisa do segundo em que começa, como ${nome}@3.`); return { ...E, nome, em: t }; }).sort((a, b) => a.em - b.em);
  }
  const escolha = (v, padrao, lista, oque) => { const x = v || padrao; if (!lista.includes(x)) throw erro(`${oque} "${x}" não existe. Opções: ${lista.join(", ")}.`); return x; };

  function criar(no, o) {
    o = o || {}; const nome = o.nome || "estudio", L = LUGARES[nome]; if (!L) throw erro(`o cenário "${nome}" não existe. Opções: ${Object.keys(LUGARES).join(", ")}.`);
    const anima = escolha(o.animacao, "viva", Object.keys(ANIMACAO), "a animação"), ritmo = ANIMACAO[anima], momento = o.momento === undefined ? 2 : Number(o.momento); if (!(momento >= 0)) throw erro(`momento é um tempo em segundos e recebeu ${o.momento}.`);
    const k = o.intensidade === undefined ? 1 : Number(o.intensidade); if (!(k >= 0 && k <= 1)) throw erro(`intensidade vai de 0 a 1 e recebeu ${o.intensidade}.`);
    const W = o.largura || no.clientWidth, H = o.altura || no.clientHeight, claro = Boolean(L.claro || (L.plano && o.claro)), C = P.cores(claro), n = o.cor || L.cor; if (typeof C[n] !== "string") throw erro(`a cor "${n}" não existe.`);
    const E = roteiro(!L.plano ? "inteiro" : o.estado || ((o.lados && o.lados !== "traco") || o.costura ? "tensao" : "inteiro")), lados = escolha(o.lados, "luz", LADOS, "a opção de lados"), traco = COSTURAS[escolha(o.costura, "inclinada", Object.keys(COSTURAS), "a costura")], paleta = escolha(o.paleta, "inteiro", PALETAS, "a paleta");
    const raiz = P.caixa({ position: "absolute", left: "0", top: "0", width: `${W}px`, height: `${H}px`, overflow: "hidden", background: C.fundo, pointerEvents: "none" }); raiz.dataset.inCenario = nome; no.insertBefore(raiz, no.firstChild);
    const u = Math.min(W, H) / 1080, sinal = o.sinal ? escolha(o.sinal, "", ["escolha", "perigo", "real", "ok", "info", "alerta"], "o sinal") : new Set(E.map((e) => e.cor)).size === 1 ? E[0].cor : "escolha", tons = tintas(paleta, sinal), cache = new Map(), poe = (c, s) => { if (cache.get(c) !== s) { cache.set(c, s); c.style.transform = s; } };
    const lado = (versao) => { const q = P.caixa({ position: "absolute", inset: "0", overflow: "hidden" }, raiz), c = P.cores(versao.claro); q.style.background = c.fundo; return { q, camadas: L.monta({ no: q, W, H, u, C: c, cor: c[n], nomeDaCor: n, tons, traco: versao.traco, k: 0.35 + 0.65 * k, giro: Number(o.giro) || 0 }) }; };
    const divide = lados === "dia-e-noite" || lados === "cor-e-traco", A = lado({ claro: lados === "dia-e-noite" ? true : claro, traco: lados === "traco" }), abre = E.some((e) => e.solta || e.vao); let B = null;
    if (divide) B = lado({ claro: lados === "dia-e-noite" ? false : claro, traco: lados === "cor-e-traco" });
    else if (abre) { B = { q: P.caixa({ position: "absolute", inset: "0", overflow: "hidden" }, raiz), copias: [] }; A.camadas.forEach((c) => { const d = document.createElement("canvas"); d.width = c.c.width; d.height = c.c.height; d.getContext("2d").drawImage(c.c, 0, 0); B.q.appendChild(d); B.copias.push([c, d]); }); }
    if (B) B.q.style.transformOrigin = "50% 100%";
    // A sombra de um lado vai para o violeta, como no rosto das pessoas do elenco.
    const sombra = (pai) => P.caixa({ position: "absolute", inset: "0", opacity: "0", mixBlendMode: "multiply", background: claro ? mix(mix(P.cores(true).fundo, P.cores(false).escolha, 0.35), P.cores(false).tinta, 0.1) : mix(mix(P.cores(true).fundo, P.cores(false).escolha, 0.55), P.cores(false).tinta, 0.33) }, pai), sE = sombra(A.q), sD = sombra(B ? B.q : raiz);
    const fio = document.createElementNS("http://www.w3.org/2000/svg", "svg"); fio.setAttribute("viewBox", `0 0 ${W} ${H}`); fio.style.cssText = "position:absolute;inset:0;width:100%;height:100%;overflow:visible"; const fios = [0, 1].map(() => { const l = document.createElementNS("http://www.w3.org/2000/svg", "polyline"); l.setAttribute("fill", "none"); l.setAttribute("stroke-linejoin", "miter"); fio.appendChild(l); return l; }); raiz.appendChild(fio);
    // A luz do impacto soma sobre as camadas, sem clarear o texto, que fica na frente do cenário.
    const clarao = P.caixa({ position: "absolute", inset: "0", opacity: "0", mixBlendMode: claro ? "multiply" : "screen", background: L.plano ? alfa(C[n], 0.14) : `radial-gradient(ellipse at 50% 46%, ${alfa(C[n], claro ? 0.3 : 0.42)}, ${alfa(C[n], 0)} 68%)` }, raiz);
    let antes = "";
    function costura(t) {
      let i = 0; while (i < E.length - 1 && t >= E[i + 1].em) i++; const para = E[i], de = E[Math.max(0, i - 1)], v = i ? limitar((t - para.em) / PASSAGEM, 0, 1) : 1, f = para.nome === "ruptura" ? 1 - (1 - v) ** 4 : v * v * (3 - 2 * v), m = (c) => de[c] + (para[c] - de[c]) * f, S = { x: m("x"), e: m("e"), d: m("d"), solta: m("solta"), vao: m("vao"), linha: m("linha"), cor: mix(C[de.cor], C[para.cor], f) };
      const chave = JSON.stringify(S); if (chave === antes) return; antes = chave; const meio = S.vao * W * 0.5, borda = (s) => traco.map(([dx, y]) => [S.x * W + dx * H + s * meio, y * H]), esq = borda(-1), dir = borda(1), pol = (ps, x) => `polygon(${[...ps, [x, 1.2 * H], [x, -0.2 * H]].map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(",")})`, desce = S.solta * H, cresce = 1 + S.solta, volta = (ps) => ps.map(([x, y]) => [W / 2 + (x - W / 2) / cresce, H + (y - H) / cresce]); // o lado solto cresce o que desce, para não abrir vazio no topo
      const corta = divide || S.solta > 0.0005 || S.vao > 0.0005; if (B) { A.q.style.clipPath = corta ? pol(esq, -W) : "none"; B.q.style.clipPath = corta ? pol(volta(dir), 2 * W) : "inset(0 0 0 100%)"; B.q.style.transform = `translateY(${desce.toFixed(2)}px) scale(${cresce.toFixed(5)})`; if (!divide) { sE.style.clipPath = pol(esq, -W); sD.style.clipPath = "none"; } } else { sE.style.clipPath = pol(esq, -W); sD.style.clipPath = pol(dir, 2 * W); }
      const forca = divide ? 0 : 1; sE.style.opacity = (S.e * forca).toFixed(3); sD.style.opacity = (S.d * forca).toFixed(3); fios.forEach((l, j) => { const ps = j ? dir.map(([x, y]) => [x, y + desce]) : esq; l.setAttribute("points", ps.map((q) => q.map((a) => a.toFixed(1)).join(",")).join(" ")); l.setAttribute("stroke", S.cor); l.setAttribute("stroke-width", (S.linha * 7 * u).toFixed(2)); l.style.display = S.linha < 0.01 || (j && !(S.vao > 0.0005)) ? "none" : ""; });
    }
    const pintar = (s) => {
      s = ritmo ? s || {} : { pulso: s && s.pulso }; const t = momento + (s.t || 0) * ritmo, zoom = s.zoom || 1, gi = (s.giro || 0) / 40;
      [A, B].forEach((X) => { if (!X || !X.camadas) return; X.camadas.forEach((c) => { const lim = (v, m) => limitar(v, -m, m), e = 1 + (Math.min(zoom, 4) - 1) * 0.16 * c.perto + 0.012 * c.perto * Math.sin(t * 0.37 + c.perto * 5), dx = lim((-(s.x || 0) * 0.12 - gi * W * 0.06) * c.perto + Math.sin(t * 0.23 + 1) * 5 * u * c.perto, W * FOLGA * 0.9), dy = lim(-(s.y || 0) * 0.1 * c.perto, H * FOLGA * 0.9); poe(c.c, `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) scale(${Math.max(1, e).toFixed(4)})`); }); if (X.camadas.vive) X.camadas.vive(t); if (X.camadas.olha) X.camadas.olha(t, s); });
      costura(E.length > 1 && ritmo ? s.t || 0 : E.length > 1 ? momento : 0);
      if (B && B.copias && B.q.style.clipPath !== "inset(0px 0px 0px 100%)") B.copias.forEach(([c, d]) => { if (d.style.cssText !== c.c.style.cssText) d.style.cssText = c.c.style.cssText; if (c.muda) { const q = d.getContext("2d"); q.clearRect(0, 0, d.width, d.height); q.drawImage(c.c, 0, 0); } });
      clarao.style.opacity = limitar(s.pulso || 0, 0, 1).toFixed(3);
    };
    pintar({ t: 0 }); return { nome, raiz, pintar, claro, chao: L.chao, cor: n, animacao: anima, /** Tira o cenário da página e devolve a memória da placa de vídeo. */ destruir() { raiz.remove(); [A, B].forEach((X) => X && X.camadas && X.camadas.solta && X.camadas.solta()); } };
  }
  /** Descrição para o catálogo: para que serve e como é a luz. */
  const sobre = { estudio: ["Padrão, qualquer assunto", "Halo violeta atrás do objeto"], bancada: ["Objeto físico, livro, aparelho", "Lateral quente, fundo desfocado"], "sala-de-maquinas": ["Servidor, rede, infraestrutura", "Fria, com pontos de luz ao fundo"], "grade-tecnica": ["Diagrama, medida, arquitetura", "Brilho no horizonte"], papel: ["Literatura, história, documento", "Clara e difusa, com texto em tinta escura"], palco: ["Revelação, disputa, conclusão", "Foco de cima"] };
  /** Cenário de uma composição solta: troca o fundo liso de alvo e acompanha a linha do tempo. Sem o nó, não faz nada. */
  function compor(tl, alvo, o) {
    const no = typeof alvo === "string" ? document.querySelector(alvo) : alvo; if (!no) return null; o = { nome: "estudio", largura: 1920, altura: 1080, segundos: 6, ...o }; no.style.overflow = "hidden";
    const c = criar(no, o), e = { t: 0 }; tl.fromTo(e, { t: 0 }, { t: o.segundos, duration: o.segundos, ease: "none", onUpdate: () => c.pintar({ t: e.t }) }, 0); c.pintar({ t: 0 }); return c;
  }

  /** Acrescenta um lugar: { chao, cor, monta } e, no catálogo, grupo e serve. */
  const definir = (nome, l) => { if (LUGARES[nome] && LUGARES[nome].plano) throw erro(`o cenário "${nome}" já existe.`); LUGARES[nome] = l; if (l.serve) sobre[nome] = [l.serve, "Plana, sem luz própria", l.grupo]; };
  g.InteiroCenarios = Object.freeze({ criar, compor, definir, animacoes: Object.keys(ANIMACAO), estados: Object.keys(ESTADOS), lados: LADOS, costuras: Object.keys(COSTURAS), paletas: PALETAS, oficina: { camada, mix, alfa }, get nomes() { return Object.keys(LUGARES); }, claro: (n) => Boolean((LUGARES[n] || {}).claro), plano: (n) => Boolean((LUGARES[n] || {}).plano), existe: (n) => n in LUGARES, sobre });
})(window);
