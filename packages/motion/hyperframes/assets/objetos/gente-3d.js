// INTEIRO Objetos 3D — gente: as pessoas do elenco com volume, no estilo Recorte. Carregue depois de elenco.js e motor-3d.js.
// A cor é chapada, em dois tons: luz e sombra. Quem decide o tom de cada ponto é a forma; rosto, cabelo e roupa são as pinturas do elenco 2D.
(function (g) {
  "use strict";
  const T = g.THREE, PI = Math.PI, sen = Math.sin, cos = Math.cos, { mistura, recorte: R } = g.InteiroPaleta, semTela = typeof document === "undefined";
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mz = (a, b, k) => a + (b - a) * k, suave = (v, a, b) => { const k = lim((v - a) / (b - a)); return k * k * (3 - 2 * k); };

  // ---------- Pintura: o SVG do elenco num canvas, na hora ----------
  const attr = (s) => { const o = {}; for (const m of s.matchAll(/([\w-]+)="([^"]*)"/g)) o[m[1]] = m[2]; return o; };
  const gira = (c, s) => { for (const m of (s || "").matchAll(/(\w+)\(([^)]*)\)/g)) { const v = m[2].split(/[\s,]+/).map(Number); if (m[1] === "translate") c.translate(v[0], v[1] || 0); else if (m[1] === "scale") c.scale(v[0], v[1] === undefined ? v[0] : v[1]); else if (m[1] === "matrix") c.transform(...v); else { c.translate(v[1] || 0, v[2] || 0); c.rotate((v[0] * PI) / 180); c.translate(-(v[1] || 0), -(v[2] || 0)); } } };
  const figura = (nome, a) => { const P = new Path2D(nome === "path" ? a.d : undefined), v = (x) => Number(a[x] || 0); if (nome === "circle") P.arc(v("cx"), v("cy"), v("r"), 0, 2 * PI); if (nome === "ellipse") P.ellipse(v("cx"), v("cy"), v("rx"), v("ry"), 0, 0, 2 * PI); if (nome === "rect") { const x = v("x"), y = v("y"), w = v("width"), h = v("height"), r = Math.min(v("rx"), w / 2, h / 2); P.moveTo(x + r, y); P.arcTo(x + w, y, x + w, y + h, r); P.arcTo(x + w, y + h, x, y + h, r); P.arcTo(x, y + h, x, y, r); P.arcTo(x, y, x + w, y, r); P.closePath(); } return P; };
  function pincel(c, svg) {
    const cortes = {}; let em = null;
    for (const m of svg.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
      const [, fecha, nome, resto] = m, a = attr(resto);
      if (nome === "clipPath") { em = fecha ? null : a.id; continue; }
      if (nome === "g") { if (fecha) c.restore(); else { c.save(); gira(c, a.transform); if (a.opacity) c.globalAlpha *= Number(a.opacity); const k = (a["clip-path"] || "").match(/#([^)]+)/); if (k && cortes[k[1]]) c.clip(cortes[k[1]]); } continue; }
      if (fecha) continue; const P = figura(nome, a); if (em) { cortes[em] = P; continue; }
      c.save(); gira(c, a.transform); c.globalAlpha *= Number(a.opacity || 1); if (a.fill !== "none") { c.save(); c.globalAlpha *= Number(a["fill-opacity"] || 1); c.fillStyle = a.fill || "black"; c.fill(P, a["fill-rule"] || "nonzero"); c.restore(); }
      if (a.stroke && a.stroke !== "none") { c.strokeStyle = a.stroke; c.lineWidth = Number(a["stroke-width"] || 1); c.lineCap = a["stroke-linecap"] || "butt"; c.lineJoin = a["stroke-linejoin"] || "miter"; c.stroke(P); } c.restore();
    }
  }
  /** Textura com a luz na metade de cima e a sombra na de baixo. q = [x, y, largura, altura] no quadro do elenco. */
  function pintura(k, q, lado) {
    const cv = semTela ? null : document.createElement("canvas"); if (cv) { cv.width = lado; cv.height = lado * 2; } const tx = cv ? new T.CanvasTexture(cv) : new T.DataTexture(new Uint8Array(4), 1, 1, T.RGBAFormat); tx.anisotropy = 8; tx.premultiplyAlpha = true; k.lixo.push(tx); let ult;
    tx.pinta = (par) => { const s = par[0]; if (s === ult || !cv) return; ult = s; const c = cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, lado, lado * 2); par.forEach((svg, i) => { c.save(); c.beginPath(); c.rect(0, i * lado, lado, lado); c.clip(); c.setTransform(lado / q[2], 0, 0, lado / q[3], (-q[0] * lado) / q[2], i * lado - (q[1] * lado) / q[3]); pincel(c, svg); c.restore(); }); tx.needsUpdate = true; };
    tx.quadro = q; return tx;
  }

  // ---------- Material: dois tons e uma linha ----------
  // A luz vem da esquerda de quem olha, um pouco de cima. lado puxa braço e perna para o tom da metade em que estão.
  const TRECHO = `
    vec3 nR = normalize(vNR); vec3 cimaR = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
    float luzR = -dot(nR, eixoR) + 0.16 * dot(nR, cimaR) - ladoR * clamp((vXR - centroR) / (0.16 * escalaR), -1.0, 1.0);
    float kR = clamp(0.5 + luzR / max(fwidth(luzR), 1e-4), 0.0, 1.0); if (!gl_FrontFacing && vazaR > 0.5) kR = 0.0;
    vec3 claroT = claroR, escuroT = escuroR;
    if (usaR > 0.5 && vZR > 0.0) { vec2 q = vec2(clamp(vQR.x, 0.002, 0.998), clamp(vQR.y, 0.002, 0.998)); vec4 a = texture2D(mapaR, vec2(q.x, 1.0 - q.y * 0.5)), b = texture2D(mapaR, vec2(q.x, 0.5 - q.y * 0.5)); if (vazaR > 0.5) { if (a.a < 0.5 && (vZR > 0.035 || q.y > 0.5)) discard; a.rgb /= max(a.a, 0.01); b.rgb /= max(b.a, 0.01); } if (a.a >= 0.5) { claroT = pow(a.rgb, vec3(2.2)); escuroT = pow(b.rgb, vec3(2.2)); } }
    diffuseColor.rgb = mix(escuroT, claroT, kR);`;
  function material(k, u0, cor, o = {}) {
    const E = g.InteiroElenco, m = new T.MeshBasicMaterial({ side: T.DoubleSide }), u = { claroR: { value: k.linear(cor) }, escuroR: { value: k.linear(E.sombra(cor)) }, usaR: { value: o.mapa ? 1 : 0 }, vazaR: { value: o.vaza ? 1 : 0 }, mapaR: { value: o.mapa || null }, ladoR: { value: o.lado || 0 }, centroR: u0.centro, eixoR: u0.eixo, escalaR: u0.escala };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 quadro; varying vec3 vNR; varying vec2 vQR; varying float vZR; varying float vXR;").replace("#include <project_vertex>", "#include <project_vertex>\nvNR = normalMatrix * normal; vQR = quadro; vZR = position.z; vXR = mvPosition.x;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vNR; varying vec2 vQR; varying float vZR; varying float vXR; uniform vec3 claroR, escuroR; uniform vec3 eixoR; uniform float usaR, vazaR, ladoR, centroR, escalaR; uniform sampler2D mapaR;").replace("#include <color_fragment>", `#include <color_fragment>\n${TRECHO}`);
    };
    m.extensions = { derivatives: true }; k.lixo.push(m); return m;
  }

  /** Superfície em grade: f(u, v) devolve [x, y, z]; n(u, v), a normal (ou sai da própria grade). quadro: posição na pintura. */
  function grade(f, a, b, o = {}) {
    const P = [], N = [], Q = [], I = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const p = f(i / a, j / b); P.push(p[0], p[1], p[2]); if (o.normal) N.push(...o.normal(i / a, j / b)); const q = o.quadro ? o.quadro(p, i / a, j / b) : [0, 0]; Q.push(q[0], q[1]); if (i < a && j < b) { const w = a + 1, c = j * w + i; I.push(c, c + w, c + 1, c + 1, c + w, c + w + 1); } }
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(P, 3)); G.setAttribute("quadro", new T.Float32BufferAttribute(Q, 2)); G.setIndex(I); if (o.normal) G.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); else { G.computeVertexNormals(); if (o.volta) { const n = G.attributes.normal; for (let j = 0; j <= b; j++) { const x = j * (a + 1), y = x + a, v = [0, 1, 2].map((c) => n.array[x * 3 + c] + n.array[y * 3 + c]), L = Math.hypot(...v) || 1; [x, y].forEach((q) => n.setXYZ(q, v[0] / L, v[1] / L, v[2] / L)); } } } if (!o.normal) { const n = G.attributes.normal.array, c = [0, 1, 2].map((e) => P.reduce((s, v, i) => (i % 3 === e ? s + v : s), 0) / (P.length / 3)); let soma = 0; for (let i = 0; i < P.length; i++) soma += n[i] * (P[i] - c[i % 3]); if (soma < 0) for (let i = 0; i < n.length; i++) n[i] = -n[i]; } return G;
  }
  /** Meia largura ao longo da altura, lida de pontos [altura, meia largura]. */
  const perfil = (L) => (y) => { if (y <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (y <= L[i][0]) { const [a, p] = L[i - 1], [b, q] = L[i]; return mz(p, q, (y - a) / (b - a || 1)); } return L[L.length - 1][1]; };
  const bez = (p, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t, c = p.length === 4 ? [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t] : [s * s, 2 * s * t, t * t]; return [0, 1].map((e) => p.reduce((a, v, j) => a + v[e] * c[j], 0)); });

  const SC = 0.0038, Y0 = 0.56; // rosto: um ponto do elenco em unidades da cena, e a altura dos olhos
  const SX = 0.0031, SY = 0.00255, QUADRIL = 0.26; // tronco, e a altura dele acima do eixo do corpo

  g.InteiroGente3D = (k) => function pessoa(x, y, z, pai, o = {}) {
    const E = g.InteiroElenco, quem = o.quem || E.nomes[0], fixa = o.expressao;
    // A cor escolhida em `cores` entra como foi pedida; sem ela, vale a do elenco, apagada para combinar com a pele.
    const pedida = (papel) => { k.usadas.add(papel); return k.op.cores && k.op.cores[papel] ? k.C[papel] : undefined; }, troca = pedida(o.roupa || "principal") || o.roupa;
    if (fixa && !E.expressoes.includes(fixa)) throw new Error(`INTEIRO Gente 3D: a expressão "${fixa}" não existe. Opções: ${E.expressoes.join(", ")}.`);
    const ver = (e) => E.desenhar(quem, { so: "camadas", id: "g", roupa: troca, traje: o.traje, oculos: o.oculos, ...e }), A = ver({}), { B, w, mx, qx, cor } = A, p = A.p, q = k.g(x, y, z, pai), novo = () => ({ centro: { value: 0 }, eixo: { value: new T.Vector3(1, 0, 0) }, escala: { value: o.alt || 1 } }), luzes = { corpo: novo(), cab: novo() }, v3 = new T.Vector3(), eX = new T.Vector3(), eZ = new T.Vector3(); q.scale.setScalar(o.alt || 1);
    const naCabeca = (P) => { while (P && P !== q) { if (P === q.cab) return true; P = P.parent; } return false; };
    // De frente, a linha da luz fica no meio do rosto e do peito, como no desenho. De costas, volta a ser a luz da esquerda de quem olha.
    const alinha = (cab) => { const L = cab ? luzes.cab : luzes.corpo; return (_r, _c, cam) => { const no = cab ? q.cab : q.corpo, V = cam.matrixWorldInverse; eX.setFromMatrixColumn(no.matrixWorld, 0).transformDirection(V); eZ.setFromMatrixColumn(no.matrixWorld, 2).transformDirection(V); L.eixo.value.set(1, 0, 0).lerp(eX, 0.9 * suave(eZ.z, 0.1, 0.6)).normalize(); L.centro.value = v3.setFromMatrixPosition(q.matrixWorld).applyMatrix4(V).x; }; };
    const malha = (G, m, P, X = 0, Y = 0, Z = 0) => { const M = new T.Mesh(G, m); k.lixo.push(G); M.position.set(X, Y, Z); M.castShadow = true; M.onBeforeRender = alinha(naCabeca(P)); (P || q).add(M); return M; };
    const mats = new Map(), mat = (c, m = {}, P) => { const cab = naCabeca(P), ch = `${c}|${m.lado || 0}|${cab}`; if (!mats.has(ch)) mats.set(ch, material(k, cab ? luzes.cab : luzes.corpo, c, m)); return mats.get(ch); };
    const esfera = (r, c, X, Y, Z, P, s) => { const M = malha(new T.SphereGeometry(r, cacho ? 18 : 24, cacho ? 12 : 18), typeof c === "string" ? mat(c, {}, P) : c, P, X, Y, Z); if (s) M.scale.set(...s); if (P === q.cab && cacho) { const n = M.geometry.attributes.normal, p3 = M.geometry.attributes.position, cx = X, cy = Y - 0.68, cz = Z + 0.04; for (let i = 0; i < n.count; i++) { v3.set(cx + p3.getX(i), cy + p3.getY(i), cz + p3.getZ(i)).normalize().multiplyScalar(cacho).add(eX.set(n.getX(i), n.getY(i), n.getZ(i))).normalize(); n.setXYZ(i, v3.x, v3.y, v3.z); } } return M; };
    let cacho = 0;
    /** Tubo por pontos com raio que varia. */
    const tubo = (pts, raio, c, P, oo = {}) => { const C = new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v)), false, "centripetal"), n = oo.n || 24, F = C.computeFrenetFrames(n, false), G = grade((u, v) => { const i = Math.round(v * n), a = u * 2 * PI, pt = C.getPointAt(v), r = typeof raio === "function" ? raio(v) : raio, N = F.normals[i], Bn = F.binormals[i], cx = cos(a) * r, sy = sen(a) * r * (oo.achata || 1); return [pt.x + N.x * cx + Bn.x * sy, pt.y + N.y * cx + Bn.y * sy, pt.z + N.z * cx + Bn.z * sy]; }, 18, n, { volta: true }); return malha(G, typeof c === "string" ? mat(c, oo, P) : c, P); };
    const pano = cor.pano, cab3 = A.cob || p.penteado === "turbante" ? pano : cor.cabelo;

    // ---------- Cabeça ----------
    q.pernas = []; q.corpo = k.g(0, 1.35, 0, q); q.cab = k.g(0, 1.45, 0, q.corpo);
    const TOPO = 166, FIM = qx + 2, barba = !p.imberbe && /barba|lado|crespo|curto/.test(p.penteado), borda = perfil([...bez([[0, TOPO], [w * 0.62, TOPO], [w, 206], [w, 262]], 24), [w - 1, 320], ...bez([[w - 2, 320], [w - 5, 362], [mx + 26, qx - 20], [mx, qx - 6]], 16).slice(1), ...bez([[mx, qx - 6], [mx * 0.5, FIM], [0, FIM]], 8).slice(1)].map(([a, b]) => [b, a]).filter((v, i, L) => !i || v[0] > L[i - 1][0]));
    // A linha da luz do desenho: desce pela testa, contorna o nariz e a boca. Entra como desvio da normal, então acompanha a cabeça quando ela vira.
    const nz = A.nz, linha = perfil([[120, 0], [200, 7], [236, 9], [272, 2], [342, 23 + nz], [350, 20 + nz], [354, 3], [366, 6], [400, 3], [416, 8], [450, 0]]);
    const nariz = (x0, y0) => { const s = lim((y0 - 276) / (342 - 276)); return y0 < 276 || y0 > 356 ? 0 : (y0 > 342 ? 1 - (y0 - 342) / 14 : s) * (34 + nz) * Math.exp(-((x0 / (9 + 7 * s)) ** 2)); };
    const frente = (y0) => w * 0.98 * Math.pow(borda(y0) / w, 0.38) * (barba && y0 > 350 ? 1.03 : 1), tras = (y0) => w * 1.2 * Math.pow(borda(y0) / w, 0.6) * (1 - 0.35 * suave(y0, 330, 440));
    const ALT = (v) => TOPO + (FIM - TOPO) * (0.5 - 0.5 * cos(v * PI)), ANG = (u) => { const s = u * 2 - 1; return PI * (0.45 * s + 0.55 * s * s * s); };
    const pele2 = (folga, sem) => (u, v) => { const a = ANG(u), y0 = ALT(v), h = borda(y0), c = cos(a), X = h * sen(a), Z = (c > 0 ? frente(y0) : tras(y0)) * c, f = folga ? folga(a, y0) : 0, n = f ? normal(u, v) : null, nn = sem || c < 0 ? 0 : nariz(X, y0); return n ? [(X + n[0] * f) * SC, Y0 - (y0 - n[1] * f - 300) * SC, (Z + n[2] * f) * SC] : [X * SC, Y0 - (y0 - 300) * SC, (Z + nn) * SC]; };
    const normal = (u, v, d = 0) => { const a = ANG(u), y0 = ALT(v), h = Math.max(1, borda(y0)), X = lim(h * sen(a) - d, -h * 0.999, h * 0.999), c0 = cos(a), c = Math.sign(c0 || 1) * Math.sqrt(1 - (X / h) ** 2), D = Math.max(1, c0 > 0 ? frente(y0) : tras(y0)), dh = (borda(y0 + 2) - borda(y0 - 2)) / 4, N = [X / (h * h), 0, c / D], g0 = 1 / Math.hypot(N[0], N[2]), ny = lim(dh, -6, 6) * (h / 60 + 0.25), M = [N[0] * g0, ny, N[2] * g0], L = Math.hypot(...M); return [M[0] / L, M[1] / L, M[2] / L]; };
    const QR = [180, 140, 240, 320], QC = [120, 90, 360, 420], em = (Q, kx = 1) => (pt) => [(pt[0] / SC / kx + 300 - Q[0]) / Q[2], ((Y0 - pt[1]) / SC + 300 - Q[1]) / Q[3]];
    const tRosto = pintura(k, QR, 1024), mRosto = material(k, luzes.cab, cor.pele, { mapa: tRosto });
    malha(grade(pele2(null), 128, 92, { normal: (u, v) => normal(u, v, cos(ANG(u)) > 0 ? linha(ALT(v)) : 0), quadro: em(QR) }), mRosto, q.cab);
    if (!A.cob) [-1, 1].forEach((l) => { if (!/ondas|liso|chanel|cachos|trancas/.test(p.penteado)) esfera(0.07, mat(cor.pele, { lado: 0.9 }, q.cab), l * (w + 5) * SC, Y0 - 4 * SC, -0.02, q.cab, [0.55, 1.25, 0.8]).rotation.z = l * -0.12; if (p.brinco === "ponto") esfera(0.026, cor.violeta, l * (w + 9) * SC, Y0 - 32 * SC, 0.01, q.cab); if (p.brinco === "argola") malha(new T.TorusGeometry(0.07, 0.014, 10, 32), mat(cor.ouro, {}, q.cab), q.cab, l * (w + 10) * SC, Y0 - 50 * SC, 0.01).rotation.y = 0.5; });
    if (p.oculos) { const c = p.oculos === "redondo" ? cor.violeta : cor.tinta, Z = frente(300) * SC + 0.035; [-1, 1].forEach((l) => { const X = l * A.DX * SC; if (p.oculos === "redondo") malha(new T.TorusGeometry(35 * SC, 0.012, 10, 40), mat(c, {}, q.cab), q.cab, X, Y0 + 6 * SC, Z - 0.02).rotation.y = l * 0.16; else { const s = (a, b, r) => { const F = new T.Shape(); F.moveTo(-a + r, -b); F.lineTo(a - r, -b); F.quadraticCurveTo(a, -b, a, -b + r); F.lineTo(a, b - r); F.quadraticCurveTo(a, b, a - r, b); F.lineTo(-a + r, b); F.quadraticCurveTo(-a, b, -a, b - r); F.lineTo(-a, -b + r); F.quadraticCurveTo(-a, -b, -a + r, -b); return F; }, F = s(38 * SC, 29 * SC, 0.035); F.holes.push(s(33 * SC, 24 * SC, 0.03)); malha(new T.ExtrudeGeometry(F, { depth: 0.02, bevelEnabled: false }), mat(c, {}, q.cab), q.cab, X, Y0 + 7 * SC, Z - 0.03).rotation.y = l * 0.16; } tubo([[l * (A.DX + 34) * SC, Y0 + 14 * SC, Z - 0.06], [l * (w + 5) * SC, Y0 + 14 * SC, Z - 0.17], [l * (w + 7) * SC, Y0 + 10 * SC, 0]], 0.012, c, q.cab, { n: 10 }); }); tubo([[-10 * SC, Y0 + 12 * SC, Z], [0, Y0 + 15 * SC, Z + 0.01], [10 * SC, Y0 + 12 * SC, Z]], 0.011, c, q.cab, { n: 8 }); }

    // ---------- Cabelo: uma casca sobre a cabeça, vazada na frente pelo desenho do elenco, e os volumes de trás ----------
    const tCab = pintura(k, QC, 1024); tCab.pinta(A.cabelo);
    const casca = (folga, _n, c = cab3, baixo = 0) => malha(grade(pele2((a, y0) => mz(folga(a, y0), -7, cos(a) > 0.02 ? 0 : suave(y0, baixo || mz(322, 376, suave(-cos(a), 0.1, 0.7)), (baixo || mz(322, 376, suave(-cos(a), 0.1, 0.7))) + 20)), true), 88, 64, { quadro: em(QC) , volta: true }), material(k, luzes.cab, c, { mapa: tCab, vaza: true }), q.cab, 0, 0, 0);
    const P = (X, Y) => [(X - 300) * SC, Y0 - (Y - 300) * SC], bola = (X, Y, Z, r, s, c = cab3) => esfera(r * SC, c, ...P(X, Y), Z * SC, q.cab, s), dois = (X, ...r) => [-1, 1].map((l) => bola(300 + l * X, ...r));
    /** Cabelo que cobre a nuca até a altura y1, aberto na frente. */
    const nuca = (y1, r0, r1, abre = 0.62, c = cab3, zz = -8) => malha(grade((u, v) => { const a = PI * (abre + (2 - 2 * abre) * u), yy = mz(206, y1, v), r = mz(mz(78, r0, suave(v, 0, 0.3)), r1, v) * (1 - 0.06 * Math.max(0, v - 0.9) * 10); return [sen(a) * r * SC, Y0 - (yy - 300) * SC, (cos(a) * r * 0.95 + zz) * SC]; }, 48, 24), mat(c, {}, q.cab), q.cab);
    const F = (base, topo = base) => (a, y0) => mz(base, topo, suave(y0, 300, 190)) * (1 - 0.6 * suave(y0, 360, 430));
    cacho = 3.5;
    ({
      cachos() { casca(F(10, 24)); const L = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 16; i++) { const f = -0.35 + j * 0.3, a = (i + (j % 2) / 2) / 16 * 2 * PI, X = cos(f) * sen(a), Z = cos(f) * cos(a), Y = sen(f); if (Z > 0.35 && Y < 0.62) continue; L.push([X * 118, 262 - Y * 118, Z * 112 - 22]); } L.forEach(([X, Y, Z], i) => bola(300 + X, Y, Z, 31 + (i % 3) * 3)); },
      curto() { casca(F(9, 20)); [[250, 166, 52, 24], [286, 154, 48, 26], [322, 156, 46, 26], [354, 172, 34, 22], [268, 148, 10, 27], [306, 142, 6, 28], [342, 152, 2, 26], [228, 186, 30, 20], [290, 150, -34, 30], [326, 154, -34, 28], [252, 162, -30, 28]].forEach(([a, b, c, r]) => bola(a, b, c, r)); },
      lado() { casca(F(8, 20)); bola(304, 176, 4, 72, [1.05, 0.34, 1.05]); },
      barba() { casca(F(1.5)); }, calvo() { malha(grade((u, v) => { const a = PI * (0.56 + 0.88 * u); return [sen(a) * (w + 4) * SC, Y0 - (mz(262, 342, v) - 300) * SC, (cos(a) * (w * 1.2 + 4)) * SC]; }, 40, 10), mat(cab3, {}, q.cab), q.cab); [[-4, 0], [-26, 12], [-50, 4], [8, 26], [-14, 34], [-40, 32]].forEach(([c, d]) => dois(w - 2 - Math.max(0, -c - 20) * 0.5, 268 + d, c - 14, 17)); },
      crespo() { casca(F(9, 20)); for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) { const f = 0.1 + j * 0.32, a = (i + (j % 2) / 2) / 14 * 2 * PI, X = cos(f) * sen(a), Z = cos(f) * cos(a), Y = sen(f); if (Z > 0.5 && Y < 0.7) continue; bola(300 + X * 90, 236 - Y * 84, Z * 90 - 12, 21); } },
      alto() { const raspa = [cor.pele, E.sombra(cor.pele)]; tCab.pinta(A.cabelo.map((c, i) => c.replace(/fill="(#\w+)" opacity="0\.6"/g, (_, h) => `fill="${mistura(raspa[i], h, 0.6)}"`))); casca(F(3, 8), 0, mistura(cor.pele, cab3, 0.6)); malha(grade((u, v) => { const a = u * 2 * PI, t = lim(v / 0.7), d = lim((v - 0.7) / 0.3) * (PI / 2), r = 0.72 * (v > 0.999 ? 0 : 1) + 0.28 * cos(d), s = (e) => Math.sign(e) * Math.abs(e) ** 0.78, R0 = mz(84, 95, t) * (v > 0.999 ? 0 : r); return [s(sen(a)) * R0 * SC, Y0 - (mz(218, 132, t) - sen(d) * 22 - 300) * SC, (s(cos(a)) * R0 * 0.94 - 6) * SC]; }, 48, 30, { volta: true }), mat(cab3, {}, q.cab), q.cab); },
      topete() { casca(F(8, 20)); bola(318, 164, 34, 62, [1.15, 0.62, 1]); bola(286, 176, 0, 72, [1, 0.6, 1.1]); bola(352, 172, 30, 40, [1, 0.8, 1]); },
      tigela() { casca(F(11, 22)); nuca(338, 104, 102, 0.55); }, coque() { casca(F(8, 14)); bola(300, 132, -14, 38); },
      rabo() { casca(F(8, 16)); tubo([[...P(352, 168), -30 * SC], [...P(420, 128), -48 * SC], [...P(470, 190), -52 * SC], [...P(458, 290), -46 * SC], [...P(478, 384), -40 * SC]], (v) => SC * (v < 0.15 ? 20 + v * 130 : 42 * (1 - lim((v - 0.15) / 0.85) ** 2.2) + 2), cab3, q.cab, { n: 60 }); tubo([[...P(350, 180), -26 * SC], [...P(376, 156), -34 * SC]], 24 * SC, cor.violeta, q.cab, { n: 6 }); },
      ondas() { casca(F(10, 20)); nuca(470, 108, 118, 0.5); [-1, 1].forEach((l) => tubo([[...P(300 + l * 78, 236), -14 * SC], [...P(300 + l * 97, 300), -6 * SC], [...P(300 + l * 106, 372), 6 * SC], [...P(300 + l * 98, 440), 20 * SC], [...P(300 + l * 112, 510), 24 * SC], [...P(300 + l * 96, 556), 26 * SC]], (v) => SC * (29 * Math.sqrt(Math.max(0, 1 - v ** 6)) * (0.5 + 0.5 * lim(v * 4)) + 1), cab3, q.cab)); },
      liso() { casca(F(9, 18)); nuca(590, 106, 122, 0.5); },
      trancas() { casca(F(9, 16)); nuca(380, 104, 98, 0.52); [[86, 10], [100, -28], [70, -60]].forEach(([X, Z], i) => [-1, 1].forEach((l) => { const y1 = 560 - i * 20; for (let j = 0; j < 12; j++) { const t = j / 12; bola(300 + l * (X + 10 * t), mz(330, y1, t), Z + 62 * t * (i ? 0.1 : 1), 13.5, [1, 1.15, 0.9], j % 2 ? cab3 : E.clara(cab3, 0.16)); } bola(300 + l * (X + 10), y1 + 8, Z + 62 * (i ? 0.1 : 1), 10, [0.9, 1.2, 0.9], cor.ouro); })); },
      chanel() { casca(F(11, 22)); nuca(430, 101, 110, 0.4); },
      chiquinhas() { casca(F(7, 14)); [-1, 1].forEach((l) => { for (let i = 0; i < 18; i++) { const Y = 1 - (2 * (i + 0.5)) / 18, r = Math.sqrt(1 - Y * Y), a = i * 2.4; bola(300 + l * 104 + r * cos(a) * 26, 166 + Y * 26, -10 + r * sen(a) * 26, 19); } bola(300 + l * 76, 196, -4, 13, [1, 1, 1], cor.violeta); }); },
      turbante() { casca(F(14, 34)); tubo([[...P(216, 250), 74 * SC], [...P(260, 206), 100 * SC], [...P(330, 168), 88 * SC], [...P(388, 168), 30 * SC]], 15 * SC, E.clara(cab3, 0.25), q.cab, { achata: 0.7 }); bola(296, 118, 20, 26, [1.1, 0.9, 1]); bola(332, 120, 20, 24, [1.1, 0.95, 1], E.clara(cab3, 0.25)); },
      bone() { casca(F(5, 20), 0, pano); nuca(330, 92, 88, 0.62, cor.cabelo); malha(grade((u, v) => { const a = (u - 0.5) * PI * 0.94, r = mz(86, 138, v); return [sen(a) * mz(95, 100, v) * SC, Y0 - (236 + 24 * v + 8 * sen(a) ** 2 - 300) * SC, (cos(a) * r + 4) * SC]; }, 32, 8), mat(E.funda(pano, 0.28), {}, q.cab), q.cab); bola(300, 141, 0, 9, null, E.funda(pano, 0.28)); },
      veu() { casca((a, y0) => 12 + 8 * suave(y0, 300, 190), 0, pano, 600); malha(grade((u, v) => { const a = PI * 2 * u, t = v, r = mz(66, 148, t ** 0.75); return [sen(a) * r * SC, Y0 - (mz(414, 516, t ** 1.25) + 14 * cos(a) * t - 300) * SC, (cos(a) * mz(70, 108, t) - 8) * SC]; }, 60, 16, { volta: true }), mat(pano, {}, q.cab), q.cab); nuca(540, 104, 140, 0.56, pano); },
      capuz() { casca((a, y0) => 24 + 14 * suave(y0, 300, 190), 0, pano, 600); nuca(486, 124, 112, 0.42, pano); },
    }[p.penteado] || (() => casca(F(8, 16))))();

    cacho = 0;

    // ---------- Tronco ----------
    const QT = [300 - B, 470, 2 * B, 462], tTronco = pintura(k, QT, 1024); tTronco.pinta(A.roupa);
    const pesc = A.crianca ? 32 : 41, ombro = perfil([[486, pesc + 4], ...bez([[pesc + 9, 488], [B - 58, 528], [B - 24, 540], [B - 8, 620]], 20), [760, B - 15], [930, B - 11]].map(([a, b], i) => (i && i < 22 ? [b, a] : [a, b])).filter((v, i, L) => !i || v[0] > L[i - 1][0])), fundoT = (h) => 30 + h * 0.5;
    malha(grade((u, v) => { const a = u * 2 * PI, y0 = mz(486, 932, v ** 1.3), h = ombro(y0), s = Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.85; return [sen(a) * h * SX, QUADRIL + (932 - y0) * SY, s * fundoT(h) * SX]; }, 64, 40, { volta: true, quadro: (pt) => [(pt[0] / SX + 300 - QT[0]) / QT[2], (932 - (pt[1] - QUADRIL) / SY - QT[1]) / QT[3]] }), material(k, luzes.corpo, cor.manga, { mapa: tTronco }), q.corpo);
    const pescoco = (y0, y1, c, r) => malha(grade((u, v) => { const a = u * 2 * PI; return [sen(a) * r, mz(y0, y1, v), cos(a) * r * 0.95 - 0.02]; }, 32, 4, { volta: true }), mat(c), q.corpo); pescoco(1.3, 1.44, cor.pele, pesc * 0.0036); pescoco(1.44, 1.66, mistura(cor.pele, R.fundo, 0.38), pesc * 0.0036);
    if (p.traje === "moletom" || A.traje === "moletom") tubo([[-0.2, 1.36, 0.1], [-0.27, 1.37, -0.1], [0, 1.4, -0.27], [0.27, 1.37, -0.1], [0.2, 1.36, 0.1]], (v) => 0.03 + 0.06 * sen(PI * v), E.clara(cor.roupa), q.corpo);

    // ---------- Pernas, braços e mãos ----------
    const calca = pedida(o.calca || "corpo") || (o.calca ? k.C[o.calca] : cor.baixo), xp = (B - 84) * SX, rp = (B > 165 ? 50 : 44) * SX;
    malha(grade((u, v) => { const a = u * 2 * PI, h = mz(B - 20, B - 26, v) * SX; return [sen(a) * h, QUADRIL + mz(0.05, -0.15, v), cos(a) * (fundoT(B - 10) - 9) * SX]; }, 48, 4, { volta: true }), mat(calca), q.corpo);
    q.pernas = [-1, 1].map((l) => { const j = k.g(l * xp, 1.35 + QUADRIL, 0, q); tubo([[0, 0, 0], [0, -0.72, 0.02], [0, -1.46, 0]], (v) => mz(rp, rp * 0.78, v), calca, j, { lado: 0.7 }); const sola = (r, h, Y, c) => malha(grade((u, v) => { const a = u * 2 * PI, f = v > 0.5 ? Math.sqrt(Math.max(0, 1 - ((v - 0.5) * 2) ** 2.4)) : 1, e = cos(a); return [sen(a) * r * f * 0.82, Y + h * Math.min(1, v * 2) * (e > 0 ? 1 - 0.35 * e * e : 1), (e * (e > 0 ? r * 1.9 : r) * f) + 0.03]; }, 36, 14, { volta: true }), mat(c, { lado: 2 }), j); sola(0.165, 0.2, -1.57, cor.papel); sola(0.175, 0.06, -1.61, cor.grafite); return j; });
    if (p.saia) malha(grade((u, v) => { const a = u * 2 * PI, h = mz(B - 9, B + 22, v) * SX, d = mz(fundoT(B - 10), fundoT(B) + 30, v) * SX, onda = 1 + 0.035 * v * cos(a * 7); return [sen(a) * h * onda, mz(1.4 + QUADRIL, 0.36, v), cos(a) * d * onda]; }, 84, 12, { volta: true }), mat(cor.roupa), q);
    const xb = (B - 30) * SX, rb = 39 * SX, mga = E.funda(cor.manga, 0.1);
    q.bracos = [-1, 1].map((l) => {
      const j = k.g(l * xb, 1.12, 0, q.corpo), L = { lado: 0.7 }, ante = k.g(0, -0.5, 0, j), nu = A.curta ? cor.pele : mga, r0 = A.curta ? rb * 0.68 : rb * 0.96, r1 = A.curta ? rb * 0.58 : rb * 0.8;
      esfera(rb, mat(mga, L), 0, 0, 0, j); tubo([[0, 0, 0], [0, -0.25, 0], [0, -0.5, 0]], (v) => (A.curta ? r0 : mz(rb, r0, v)), nu, j, { ...L, n: 8 }); esfera(r0, mat(nu, L), 0, 0, 0, ante); tubo([[0, 0, 0], [0, -0.2, 0.02], [0, -0.4, 0.06]], (v) => mz(r0, r1, v), nu, ante, { ...L, n: 8 });
      if (A.curta) tubo([[0, 0.02, 0], [0, -0.2, 0], [0, -0.38, 0]], (v) => rb * (1 + 0.05 * v), mga, j, { ...L, n: 8 }); else if (/blazer|cardigan|jaqueta|jaleco/.test(A.traje)) tubo([[0, -0.38, 0.057], [0, -0.43, 0.065]], rb * 0.74, cor.papel, ante, { ...L, n: 4 });
      const mao = k.g(0, -0.48, 0.07, ante), m = mat(cor.pele, L); esfera(0.078, m, 0, 0, 0, mao, [0.62, 1.1, 1]); [-1.5, -0.5, 0.5, 1.5].forEach((d, i) => tubo([[0, -0.05, d * 0.036], [-l * 0.008, -0.12, d * 0.038], [-l * 0.03, -0.17 - [0, 0.02, 0.015, -0.01][i], d * 0.036]], (v) => 0.021 * Math.sqrt(1 - Math.max(0, v - 0.8) ** 2 * 24), m, mao, { n: 10 })); tubo([[0, 0.02, 0.05], [-l * 0.02, -0.03, 0.1], [-l * 0.03, -0.085, 0.11]], (v) => 0.024 * Math.sqrt(1 - Math.max(0, v - 0.8) ** 2 * 24), m, mao, { n: 10 });
      j.mao = k.g(0, -0.55, 0, ante); j.cotovelo = ante; j.palma = mao; j.rotation.z = l * 0.1; return j;
    });

    // ---------- Movimento ----------
    let ex = fixa || "neutro", vida = 0; const pinta = () => tRosto.pinta(ver({ expressao: ex, vida, iris: o.iris && k.C[o.iris] }).rosto);
    /** Qualquer expressão do elenco: neutro, alegria, duvida, surpresa, alivio, medo, raiva, tristeza, orgulho. */
    q.expressao = (e) => { if (!fixa && e !== ex) { ex = e; pinta(); } return q; }; q.humor = (h) => q.expressao(h < 0 ? "tristeza" : h > 0 ? "orgulho" : "neutro");
    q.anda = (t, e = 1) => { const a = sen(t * 7) * 0.5 * e; q.pernas[0].rotation.x = a; q.pernas[1].rotation.x = -a; q.bracos[0].rotation.x = -a * 0.8; q.bracos[1].rotation.x = a * 0.8; };
    q.vive = (t) => { q.corpo.scale.y = 1 + sen(t * 2.2) * 0.008; const f = (t + E.nomes.indexOf(quem.split(";")[0].trim()) * 0.7) % 3.4, v = f < 0.16 ? Math.round(t * 30) / 30 + 1e-3 : 0; if (v !== vida) { vida = v; pinta(); } };
    pinta(); return q;
  };
})(typeof window === "undefined" ? globalThis : window);
