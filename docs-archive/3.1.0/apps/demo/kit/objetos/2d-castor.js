// Castor INTEIRO em 2D: o mesmo corpo e as mesmas poses do 3D, projetados num plano e redesenhados em SVG.
// As medidas dos volumes são as de castor.js. O contorno do corpo é a soma suave das elipses projetadas, por isso acompanha qualquer pose.
(function (g) {
  "use strict";
  const { ANIMACOES, ADERECOS, pose, piscada, qualTraco } = g.InteiroCastorPoses, { lim } = g.InteiroPaleta.tempo, P = g.InteiroPaleta.castor;
  const U = 70, CHAO = 266, OSSO = 0.55, { sin, cos, sqrt, hypot, PI, abs, max, min } = Math;
  /** cor: quanto o pelo tinge (0 a 1; "meio" vai do papel à cor). linha: alcance da gravura, da esquerda para a direita. */
  const TRACOS = { castor: { cor: "meio", linha: 0.62 }, linha: { cor: 0, linha: 0 }, gravura: { cor: 0, linha: 1.05 }, aquarela: { cor: 1, linha: 0 } };

  // Matrizes 3 × 3 em lista: giro em cada eixo, produto e aplicação.
  const mx = (a) => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)], my = (a) => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)], mz = (a) => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const vezes = (...m) => m.reduce((A, B) => A.map((_, i) => { const l = i - (i % 3), c = i % 3; return A[l] * B[c] + A[l + 1] * B[c + 3] + A[l + 2] * B[c + 6]; }));
  const ap = (M, v) => [0, 3, 6].map((i) => M[i] * v[0] + M[i + 1] * v[1] + M[i + 2] * v[2]);
  const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };

  /** Elipsoide projetado: centro na tela (unidades) e a inversa da matriz da elipse. */
  function elipse(M, c, r) {
    const q = (i, j) => r.reduce((s, a, n) => s + M[i * 3 + n] * M[j * 3 + n] * a * a, 0), a = q(0, 0), b = q(0, 1), d = q(1, 1), D = a * d - b * b;
    return { x: c[0], y: c[1], a: d / D, b: -b / D, d: a / D, sx: sqrt(a), sy: sqrt(d) };
  }
  const dist = (e, x, y) => { x -= e.x; y -= e.y; const u = e.a * x + e.b * y, v = e.b * x + e.d * y, k0 = sqrt(max(0, x * u + y * v)), k1 = hypot(u, v); return k1 < 1e-6 ? -1 : (k0 * (k0 - 1)) / k1; };

  const desenho = (anim) => (k) => {
    const nome = qualTraco(k.op.traco), T = TRACOS[nome]; if (!T) throw new Error(`INTEIRO Castor 2D: o traço "${nome}" não existe. Opções: ${Object.keys(TRACOS).join(", ")}.`);
    k.duracao = ANIMACOES[anim].dur; k.continuo = true; k.hex("destaque"); k.hex("principal");
    const giro = (k.op.giro === undefined || k.op.giro === "" ? -17 : Number(k.op.giro)) * (PI / 180), n = (v) => +v.toFixed(1), noite = (k.op.tema || "papel") !== "papel", TINTA = P.tinta;
    const linha = (p, fecha) => `M${p.map((q) => `${n(q[0])} ${n(q[1])}`).join("L")}${fecha ? "Z" : ""}`;
    const fecho = (p) => { const m = p.map((q, i) => { const b = p[(i + 1) % p.length]; return [(q[0] + b[0]) / 2, (q[1] + b[1]) / 2]; }); return `M${n(m[m.length - 1][0])} ${n(m[m.length - 1][1])}${p.map((q, i) => `Q${n(q[0])} ${n(q[1])} ${n(m[i][0])} ${n(m[i][1])}`).join("")}Z`; };
    /** Contorno que engrossa para a direita, do exato ao solto. */
    const tinta = (d, w = 2) => k.tr(d, TINTA, w) + (nome === "linha" ? "" : k.g(k.tr(d, TINTA, w), { x: 1, y: 0.7 }));
    /** Preenchimento: papel à esquerda, cor à direita, no traço Inteiro. */
    const cheio = (d, cor, x0, x1, escura) => {
      if (T.cor === 0) return k.d(d, P.papel, { b: 0 });
      const passos = T.cor === 1 ? [[0, cor], [0.6, cor], [1, escura || cor]] : [[0.18, P.papel], [0.62, cor], [1, escura || cor]], [def, c] = k.degrade(passos, x0, 0, x1, 0); return def + k.d(d, c, { b: 0 });
    };
    /** Gravura: linhas que acompanham o volume e afinam até sumir. */
    const gravura = (d, x0, y0, x1, y1, passo = 4.6, curva = 7, peso = 2.3, ate = T.linha) => {
      if (!ate) return ""; const L = x1 - x0, X = x0 + L * ate; let s = "";
      for (let y = y0 - curva; y < y1 + curva; y += passo) { const v = (y - (y0 + y1) / 2) / ((y1 - y0) / 2), c = curva * (0.35 + 0.65 * v), w = peso * (0.75 + 0.35 * max(0, v)), m = (x0 + X) / 2; s += `M${n(x0 - 2)} ${n(y - w / 2)}Q${n(m)} ${n(y + c - w * 0.32)} ${n(X)} ${n(y + c * 0.5)}Q${n(m)} ${n(y + c + w * 0.32)} ${n(x0 - 2)} ${n(y + w / 2)}Z`; }
      return k.clip(k.d(s, TINTA, { b: 0 }), k.d(d, TINTA, { b: 0 }));
    };

    return (t) => {
      const p = pose(anim, t), salto = p.pulo[0], sq = p.achata[0], w = 1 / sqrt(sq), alto = sq * (1 + 0.006 * sin(t * 1.6)), dx = -0.36 * cos(p.giro[0]);
      const olhar = mx(0.0997), raiz = vezes(olhar, my(giro + p.giro[0])), corpo = vezes(raiz, mx(p.corpo[0]), my(p.corpo[2]), mz(p.corpo[1])), cab = vezes(corpo, my(p.cab[0]), mx(p.cab[1]), mz(p.cab[2]));
      const subida = salto + p.corpo[3], base = ap(olhar, [dx, 0, 0]);
      const noChao = (v) => { const q = ap(raiz, v); return [q[0] + base[0], q[1], q[2]]; };
      const noCorpo = (v) => { const q = ap(corpo, [v[0] * w, v[1] * alto, v[2] * w]); return [q[0] + base[0], q[1] + subida, q[2]]; };
      const naCabeca = (v) => { const q = ap(cab, [v[0] * w, (v[1] - 1.72) * alto, v[2] * w]), o = noCorpo([0, 1.72, 0]); return [q[0] + o[0], q[1] + o[1], q[2] + o[2]]; };
      const tela = (q) => [200 + q[0] * U, CHAO - q[1] * U, q[2]], TC = (v) => tela(noCorpo(v)), TF = (v) => tela(naCabeca(v));

      // Corpo: soma suave das mesmas elipses do 3D.
      const E = (M, f, c, r) => elipse(M, f(c), [r[0] * w, r[1] * alto, r[2] * w]);
      const partes = [[E(corpo, noCorpo, [0, 0.9, 0], [1.12, 0.98, 1]), 0], [E(corpo, noCorpo, [0, 1.45, -0.02], [0.86, 0.7, 0.76]), 0.5], [E(cab, naCabeca, [0, 2.28, 0.08], [0.98, 0.72, 0.8]), 0.3], [E(cab, naCabeca, [0.2, 2.06, 0.78], [0.33, 0.27, 0.3]), 0.22], [E(cab, naCabeca, [-0.2, 2.06, 0.78], [0.33, 0.27, 0.3]), 0.22], [E(cab, naCabeca, [0.68, 2.84, -0.06], [0.2, 0.2, 0.13]), 0.07], [E(cab, naCabeca, [-0.68, 2.84, -0.06], [0.2, 0.2, 0.13]), 0.07]];
      const piso = subida - 0.09, f = (x, y) => { let d = dist(partes[0][0], x, y); for (let i = 1; i < partes.length; i++) d = smin(d, dist(partes[i][0], x, y), partes[i][1]); return -smin(-d, y - piso, 0.08); };
      const meio = noCorpo([0, 1.62, 0]), borda = [];
      for (let i = 0; i < 132; i++) { const a = (i / 132) * PI * 2, X = cos(a), Y = sin(a); let r = 2.2, antes = r; while (r > 0.3 && f(meio[0] + X * r, meio[1] + Y * r) > 0) { antes = r; r -= 0.07; } let lo = r, hi = antes; for (let j = 0; j < 7; j++) { const m = (lo + hi) / 2; if (f(meio[0] + X * m, meio[1] + Y * m) > 0) hi = m; else lo = m; } borda.push(tela([meio[0] + X * lo, meio[1] + Y * lo, 0])); }
      const xs = borda.map((q) => q[0]), ys = borda.map((q) => q[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys), dCorpo = fecho(borda);

      // Manchas claras presas à superfície: só a parte virada para a câmera.
      const mancha = (cx, cy, rx, ry, z, F) => fecho(Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * PI * 2, x = cx + rx * cos(a), y = cy + ry * sin(a); return F([x, y, z(x, y)]); }));
      const zc = (x, y) => max(0.2, sqrt(max(0, 1 - (x / 1.12) ** 2 - ((y - 0.9) / 0.98) ** 2))), zf = (x, y) => 0.78 + 0.32 * sqrt(max(0, 1 - (x / 0.62) ** 2 - ((y - 2.04) / 0.34) ** 2));
      const clara = (d, cor) => k.d(d, T.cor === 0 ? P.papel : P.papel, { b: 0 }) + (T.cor === 0 ? "" : cheio(d, cor, x0 + (x1 - x0) * (T.cor === 1 ? -1 : 0.15), x1));
      const barriga = mancha(0, 0.92, 0.74, 0.86, zc, TC), focinho = mancha(0, 2.02, 0.56, 0.31, zf, TF);

      // Cauda: remo achatado preso às costas, com a trama de escamas.
      const girada = vezes(corpo, my(p.cauda[1]), mz(p.cauda[0])), rabo = (x, y, z = 0) => { const o = noCorpo([0.62, 0.5, -0.5]), q = ap(girada, [x * 0.84, y * 0.84, z]); return tela([q[0] + o[0], q[1] + o[1], q[2] + o[2]]); };
      const remo = fecho(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * PI * 2, c = cos(a), s = sin(a), g1 = c < 0 ? lim(-c * 1.5 - 0.5) : 0; return rabo(1.32 + 1.0 * c - 0.42 * g1, 0.59 * s * (1 - 0.3 * g1)); }));
      const trama = Array.from({ length: 15 }, (_, i) => { const u = 0.3 + i * 0.17; return linha([rabo(u - 0.55, -0.62), rabo(u + 0.55, 0.62)]) + linha([rabo(u + 0.55, -0.62), rabo(u - 0.55, 0.62)]); }).join(""), xr = [rabo(0.4, 0)[0], rabo(2.3, 0)[0]];
      const cauda = cheio(remo, P.cauda, T.cor === 1 ? xr[0] : min(...xr) - 60, max(...xr), P.cauda) + k.clip(k.tr(trama, TINTA, T.cor === 0 ? 1.5 : 1.3, 1, { a: T.cor === 0 ? 0.85 : 0.42 }), k.d(remo, TINTA, { b: 0 })) + tinta(remo);

      // Pés.
      const pe = [p.peE, p.peD].map((q, i) => { const s = i ? 1 : -1, M = vezes(raiz, mx(q[2]), my(s * 0.12)), c = noChao([s * 0.56, salto + q[0], 0.62 + q[1]]), o = ap(M, [0, 0.14, 0.3]), e = elipse(M, [c[0] + o[0], c[1] + o[1]], [0.34, 0.2, 0.47]); const D = e.a * e.d - e.b * e.b, a = e.d / D, b = -e.b / D, l = sqrt(a), m = b / l, h = sqrt(max(0, e.a / D - m * m)); const pts = Array.from({ length: 26 }, (_, j) => { const u = (j / 26) * PI * 2; return tela([e.x + l * cos(u), e.y + m * cos(u) + h * sin(u), 0]); }), d = fecho(pts), X = pts.map((v) => v[0]), Y = pts.map((v) => v[1]), px0 = min(...X), px1 = max(...X), py0 = min(...Y), py1 = max(...Y), dir = (px0 + px1) / 2 > (x0 + x1) / 2; return { z: ap(raiz, [s * 0.56, 0, q[1]])[2], s: cheio(d, P.pelo, dir ? x0 : px0 - 4, dir ? px1 : px1 + 80, P.sombra) + (dir && T.cor === "meio" ? "" : gravura(d, px0, py0, px1, py1, 4, 3, 1.9, min(1.05, T.linha * 1.5))) + tinta(d) }; }).sort((a, b) => a.z - b.z).map((q) => q.s).join("");

      // Braços: dois ossos, com o cotovelo resolvido pela posição da mão, como no 3D.
      const braco = (s, m) => {
        const o = [s * 0.8, 1.46, 0.28], v = m.map((c, i) => c - o[i]), L = hypot(...v), d = min(L, OSSO * 2 - 0.004), u = v.map((c) => c / L), q0 = [s, -0.75, -0.15], e = q0[0] * u[0] + q0[1] * u[1] + q0[2] * u[2], q1 = q0.map((c, i) => c - e * u[i]), Q = hypot(...q1), h = sqrt(max(0, OSSO * OSSO - (d * d) / 4));
        const cot = o.map((c, i) => c + (u[i] * d) / 2 + (q1[i] / Q) * h), fim = o.map((c, i) => c + u[i] * d), A = TC(o), B = TC(cot), C = TC(fim), dir = (A[0] + B[0]) / 2 > (x0 + x1) / 2, ponta = fim.map((c, i) => c + ((c - cot[i]) / OSSO) * 0.2);
        const dedo = s > 0 && p.dedo[0] > 0.05 ? TC(fim.map((c, i) => c + (ponta[i] - c) * p.dedo[0] * 1.5)) : null;
        const cores = T.cor === 0 ? null : k.degrade(T.cor === 1 || dir ? [[0, P.pelo], [1, P.sombra]] : [[0.3, P.papel], [1, P.pelo]], min(A[0], C[0]) - 12, 0, max(A[0], C[0]) + (dir || T.cor === 1 ? 20 : 90), 0), cor = cores ? cores[1] : P.papel, riscos = !dir || T.cor === 0;
        const osso = (a, b, w0, c) => k.li([a, b], c, w0), tudo = (c, folga) => (dedo ? osso(C, dedo, 8 + folga, c) : "") + osso(A, B, 27 + folga, c) + osso(B, C, 24 + folga, c);
        const anel = (a, b, R) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; let r = ""; for (let i = 2; i < l + 4; i += 4.4) { const x = a[0] + ux * i, y = a[1] + uy * i, f1 = R * (i > l ? 0.8 : 1), D = T.cor === 0 ? 1 : 0.35; r += `M${n(x - uy * f1)} ${n(y + ux * f1)}Q${n(x + ux * 5)} ${n(y + uy * 5)} ${n(x + uy * f1 * D)} ${n(y - ux * f1 * D)}`; } return r; };
        return { z: noCorpo(cot)[2], fundo: (cores ? cores[0] : "") + tudo(TINTA, 5), topo: tudo(cor, 0) + (T.linha && riscos ? k.tr(anel(A, B, 13) + anel(B, C, 11.5), TINTA, 1.5) : "") };
      };
      const bracos = [braco(-1, p.maoE), braco(1, p.maoD)].map((b) => b.fundo + b.topo);

      // Rosto. Cada traço some quando vira para trás.
      const virado = ap(cab, [0, 0, 1]), lado = (s) => ap(cab, [s * 0.42, 0.1, 0.9])[2];
      const olho = (s, j) => { const q = TF([s * 0.4, 2.46, 0.08 + 0.8 * sqrt(1 - (0.4 / 0.98) ** 2 - (0.18 / 0.72) ** 2) + 0.02]), v = lim(lado(s) * 1.6 - 0.3), a = p.olho[0]; if (v < 0.05) return ""; if (p.feliz[0] > 0.5) return k.tr(`M${n(q[0] - 7 * v)} ${n(q[1] + 3)}Q${n(q[0])} ${n(q[1] - 9)} ${n(q[0] + 7 * v)} ${n(q[1] + 3)}`, TINTA, 3.6); if (p.pisca[j] > 0.7) return k.tr(`M${n(q[0] - 7 * v)} ${n(q[1] - 2)}Q${n(q[0])} ${n(q[1] + 8)} ${n(q[0] + 7 * v)} ${n(q[1] - 2)}`, TINTA, 3.4); const h = 8.6 * a * piscada(t) * (1 - 0.9 * p.pisca[j]) * (1 - 0.7 * min(1, p.feliz[0] * 2)); return k.el(q[0], q[1], 7.2 * sqrt(a) * v, max(1.2, h), TINTA, { b: 0 }) + (h > 4 ? k.c(q[0] - 2.2 * v, q[1] - h * 0.38, 2.3, P.dente, { b: 0 }) : ""); };
      const sobrancelha = (s, i) => { const y = p.sobr[i], a = p.sobr[2 + i], m = lim((abs(y) + abs(a)) * 30), v = lim(lado(s) * 1.6 - 0.3); if (m < 0.05 || v < 0.1) return ""; const q = TF([s * 0.41, 2.7 + y, 0.62]); return k.g(k.li([[-5.5, 0], [5.5, 0]], TINTA, 3.4), { x: q[0], y: q[1], rot: (-a * s * 180) / PI, e: [m * v, m] }); };
      const nz = TF([0, 2.27, 1.12]), dt = [-1, 1].map((s) => TF([s * 0.093, 1.76, 0.98])), bo = p.boca[0], bc = TF([0, 1.76 - 0.1 * bo, 0.92]), dw = 11.5 * max(0.55, abs(virado[2]));
      const corado = T.cor === 1 ? [-1, 1].map((s) => { const q = TF([s * 0.66, 2.17, 0.55]), v = lim(lado(s) * 1.6 - 0.3); return k.el(q[0], q[1], 11 * v, 9, P.bochecha, { b: 0, a: 0.32 }); }).join("") : "";
      const rosto = corado + k.d(focinho, P.papel, { b: 0 }) + clara(focinho, P.barriga) + (bo > 0.03 ? k.el(bc[0], bc[1], (0.13 + 0.03 * bo) * U, (0.06 + 0.15 * bo) * U, TINTA, { b: 0 }) : "") + dt.map((q) => k.r(q[0] - dw / 2, q[1] - 8.4, dw, 16.8, P.dente, { r: 2.6, b: 1.8, bc: TINTA })).join("") + [-1, 1].map((s, i) => olho(s, i) + sobrancelha(s, i)).join("") + k.el(nz[0], nz[1], 12.6, 8, TINTA, { b: 0 }) + k.el(nz[0] - 3, nz[1] - 3.2, 3.4, 1.5, P.dente, { b: 0, a: 0.55 });

      // O quadrado laranja: a decisão nas mãos.
      let quadrado = "";
      if (p.quad[3] > 0.02) { const e = p.quad[3], M = vezes(corpo, mz(p.quad[4])), o = noCorpo([p.quad[0], p.quad[1], p.quad[2]]), v = (x, y, z) => { const q = ap(M, [x * 0.17 * e, y * 0.17 * e, z * 0.1 * e]); return tela([q[0] + o[0], q[1] + o[1], 0]); }, face = (q, a) => k.d(linha(q, true), "destaque", { b: 2.2, bc: TINTA }) + (a ? k.d(linha(q, true), TINTA, { b: 0, a }) : ""), l = M[2] > 0 ? 1 : -1; quadrado = face([v(-l, -1, 1), v(-l, -1, -1), v(-l, 1, -1), v(-l, 1, 1)], 0.28) + face([v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1)]) + face([v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1)]); }

      // Acessórios: as mesmas partes do 3D, projetadas. Quem está mais longe é desenhado antes.
      const TOM = { destaque: "destaque", principal: "principal", claro: P.dente, tinta: TINTA, pelo: T.cor === 0 ? P.papel : P.pelo }, area = (q) => q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
      const acessorio = (q) => { const [F, M0] = { corpo: [noCorpo, corpo], cabeca: [naCabeca, cab], chao: [noChao, raiz] }[q.onde], G = vezes(mx(q.g[0]), my(q.g[1]), mz(q.g[2]));
        return ADERECOS[q.n].map((r) => { const g1 = r.g || [0, 0, 0], H = vezes(mx(g1[0]), my(g1[1]), mz(g1[2])), o = r.p || [0, 0, 0], mundo = (v) => { const a = ap(H, v).map((c, i) => c + o[i]), b = ap(G, a); return F(b.map((c, i) => c * q.e + q.p[i])); }, pt = (v) => tela(mundo(v)), cor = TOM[r.cor], z = mundo([0, 0, 0])[2]; let s = "";
          if (r.f === "fio") { const pts = r.pts.map(pt), e = r.r * 2 * U * q.e; s = (r.cor === "tinta" ? "" : k.li(pts, TINTA, e + 4.4)) + k.li(pts, cor, max(e, 1.6)); }
          else if (r.f === "bola") { const c = mundo([0, 0, 0]), el = elipse(vezes(M0, G, H), c, r.r.map((v) => v * q.e)), D = el.a * el.d - el.b * el.b, a = el.d / D, b = -el.b / D, l = sqrt(a), m = b / l, h = sqrt(max(0, el.a / D - m * m)); s = k.d(fecho(Array.from({ length: 20 }, (_, j) => { const u = (j / 20) * PI * 2; return tela([el.x + l * cos(u), el.y + m * cos(u) + h * sin(u), 0]); })), cor, { b: 2.2, bc: TINTA }); }
          else { const lado2 = (d) => r.pts.map((v) => pt([v[0], v[1], d])), A = lado2(r.d / 2), B = lado2(-r.d / 2), sinal = area(r.pts), frente = area(A) * sinal < 0, face = frente ? A : B, bordas = A.map((v, i) => { const j = (i + 1) % A.length; return [v, B[i], B[j], A[j]]; }).filter((v) => area(v) * sinal < 0).map((v) => linha(v, true)).join(""), d = linha(face, true), X = face.map((v) => v[0]), Y = face.map((v) => v[1]), a0 = min(...X), a1 = max(...X), b0 = min(...Y), b1 = max(...Y);
            s = (bordas ? k.d(bordas, TINTA, { b: 4.4, bc: TINTA }) + k.d(bordas, cor, { b: 0.6, bc: cor }) + (r.cor === "tinta" ? "" : k.d(bordas, TINTA, { b: 0, a: 0.24 })) : "") + k.d(d, cor, { b: 2.2, bc: TINTA }) + (r.cor !== "tinta" && T.linha && min(a1 - a0, b1 - b0) > 22 ? gravura(d, a0, b0, a1, b1, 4.6, 0, 1.5, min(0.62, T.linha * 0.7)) : ""); }
          return { z, s }; }).sort((a, b) => a.z - b.z).map((a) => a.s).join(""); };
      const itens = (c) => p.itens.filter((q) => q.camada === c).map(acessorio).join("");

      // Sombra no chão: gravura de um lado, aquarela violeta do outro.
      const trocou = k.C.principal !== g.InteiroPaleta.temas.papel.principal, sx = 200 + (base[0] + 0.12) * U, cs = 1 - 0.3 * lim(salto), rx = 118 * cs, sombraC = trocou ? "principal" : P.chao, [dA, cA] = k.degrade([[T.cor === 1 ? 0 : 0.3, sombraC, 0], [T.cor === 1 ? 0.3 : 0.66, sombraC, 0.75], [1, sombraC, 0]], sx - rx, 0, sx + rx * 1.12, 0);
      const chao = nome === "linha" ? "" : (T.cor === 0 ? "" : dA + k.el(sx + 6, CHAO + 4, rx * 1.1, 13 * cs, cA, { b: 0 })) + (T.linha && !noite ? gravura(`M${n(sx - rx)} ${CHAO + 4}A${n(rx)} ${n(12 * cs)} 0 1 1 ${n(sx + rx)} ${CHAO + 4}A${n(rx)} ${n(12 * cs)} 0 1 1 ${n(sx - rx)} ${CHAO + 4}Z`, sx - rx, CHAO - 8, sx + rx, CHAO + 16, 3.6, 0, 1.7, T.linha) : "");

      return chao + itens(0) + cauda + cheio(dCorpo, P.pelo, x0, x1, P.sombra) + gravura(dCorpo, x0, y0, x1, y1) + k.clip(k.d(barriga, P.papel, { b: 0 }) + clara(barriga, P.barriga) + gravura(barriga, x0, y0 + 90, x1, y1, 4.6, 7, 1.1, T.linha * 0.5) + (T.cor === 0 ? "" : k.tr(barriga, P.sombra, 1.4, 1, { a: 0.35 })), k.d(dCorpo, TINTA, { b: 0 })) + tinta(dCorpo, 2.2) + rosto + pe + itens(1) + bracos.join("") + quadrado + itens(2);
    };
  };
  g.InteiroObjetos2D.definir("castor", Object.fromEntries(Object.keys(ANIMACOES).map((a) => [a, desenho(a)])));
})(typeof window === "undefined" ? globalThis : window);
