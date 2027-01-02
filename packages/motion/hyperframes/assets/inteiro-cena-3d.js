// INTEIRO Motion — palco 3D da cena contínua. O roteiro é o mesmo do 2D: muda só { dimensao: "3d" }.
// Carregue depois de inteiro-cena.js e dos arquivos do catálogo 3D (vendor/three.min.js e assets/objetos).
//
// O mundo usa as coordenadas do quadro: com a câmera de frente, x e y em z = 0 caem no mesmo pixel do palco 2D.
// 100 px valem uma unidade do Three.js. z, em px, traz a peça para a frente; giro e inclinacao movem a câmera em volta do ponto
// que ela olha. Elementos com fixo: true e a legenda ficam na frente da câmera, desenhados como no 2D.
(function (g) {
  "use strict";
  const Cena = g.InteiroCena, P = g.InteiroPecas, m3 = g.InteiroObjetos3D, T = g.THREE;
  if (!Cena) throw new Error("INTEIRO Cena 3D: carregue assets/inteiro-cena.js antes de assets/inteiro-cena-3d.js");
  if (!T || !m3) throw new Error("INTEIRO Cena 3D: faltam assets/vendor/three.min.js e o motor de assets/objetos.");
  const { cor, tom, caminho, SINAIS, CORES_DO_TERMINAL, ladoDoTexto, zoomDe, ordenados, sobre, corViva, tinta, pele, neutra, TIPOS } = Cena.util, { limitar, largura } = P;
  const U = 100, ABERTURA = 30, tg = Math.tan((ABERTURA / 2) * (Math.PI / 180)), rad = (v) => (v * Math.PI) / 180, FONTE = "Recursive, 'INTEIRO Sans', system-ui, sans-serif", PROF = 36;

  /** Superfície com texto e formas em px. desenha(ctx, dado) recebe o centro em 0, 0. nitidez: pixels por px da cena. */
  function folha(k, w, h, z, pai, nitidez, desenha) {
    const M = k.tela(w / U, h / U, (q, cw, ch, v) => { if (v === undefined) return; q.translate(cw / 2, ch / 2); q.scale(cw / w, ch / h); desenha(q, v); }, 0, 0, z / U, pai, U * nitidez);
    M.material.depthWrite = false; M.renderOrder = 2; return M;
  }
  /** Texto centrado em x, com a base em y. mono: cada letra numa célula, porque o canvas não alcança o eixo MONO da Recursive. */
  function escreve(q, s, x, y, o) {
    q.font = `${o.p || 400} ${o.f}px ${FONTE}`; q.fillStyle = o.cor; q.globalAlpha = o.a === undefined ? 1 : o.a; q.textBaseline = "alphabetic"; const fio = () => { if (!o.fio) return; q.lineJoin = "round"; q.lineWidth = o.f * 0.16; q.strokeStyle = o.fio; };  fio();
    const poe = (l, a, b) => { if (o.fio) q.strokeText(l, a, b); q.fillText(l, a, b); };
    if (!o.mono) { q.textAlign = o.lado || "center"; poe(s, x, y); } else { const c = o.f * 0.6; q.textAlign = "center"; let x0 = o.lado === "left" ? x : o.lado === "right" ? x - s.length * c : x - (s.length * c) / 2; for (const l of s) { poe(l, x0 + c / 2, y); x0 += c; } }
    q.globalAlpha = 1;
  }
  /** Bloco de linhas da medida da peça, igual ao do 2D. */
  const bloco = (q, b, i, a, o) => { const ls = b.vs[i], alto = ls.length * b.f * 1.25; ls.forEach((l, j) => escreve(q, l, o.x || 0, b.y + (b.alto - alto) / 2 + b.f * (0.98 + j * 1.25), { ...o, f: b.f, a })); };
  const dado = (...v) => JSON.stringify(v), passo = (a) => Math.round(a * 50) / 50;

  /**
   * Opacidade do elemento inteiro. Muitos objetos do catálogo animam a própria opacidade, escrevendo no material ou
   * trocando-o por outro na pose. Por isso todo material que já passou pela peça volta à origem antes da pose, e só depois
   * dela a opacidade do elemento multiplica o que ficou.
   */
  function veu(grupo) {
    const origem = new Map(), cada = (fn) => grupo.traverse((M) => { if (M.userData.casca) M.renderOrder = 1; if (M.material) [].concat(M.material).forEach(fn); }); // o corpo antes do contorno: sem isso, a casca apareceria através dele
    const guarda = (m) => { if (!origem.has(m)) origem.set(m, { opacity: m.opacity, transparent: m.transparent }); };
    return {
      limpa() { cada(guarda); origem.forEach((o, m) => { m.opacity = o.opacity; m.transparent = o.transparent; }); },
      cobre(a) { const usados = new Set(); cada((m) => { guarda(m); usados.add(m); }); if (a < 0.999) usados.forEach((m) => { m.transparent = true; m.opacity *= a; }); },
    };
  }
  const semCasca = (q) => { q.traverse((M) => { if (M.userData.casca) M.visible = false; }); return q; };
  /** Cor de token em material com luz, ou numa face sem luz: o mundo é pintado em espaço linear. */
  const tinge = (m, c) => m.color.copy(m3.linear(c));
  const material = (k, mais) => { const m = new T.MeshStandardMaterial({ roughness: 0.95, metalness: 0, envMapIntensity: 0.25, ...mais }); k.lixo.push(m); return m; };
  const sombreia = (M) => { M.castShadow = true; M.receiveShadow = true; return M; };
  /** Placa com chanfro, que pega luz na borda, e um aro atrás dela que acende no realce. Devolve moldar(cor, realce, corDoRealce). */
  function placa(k, w, h, r, d) {
    const b = Math.min(1.5, d * 0.1), raio = Math.max(0.5, Math.min(r >= h / 2 - 1 && Math.abs(w - h) < 2 ? r : Math.min(r, 12), h / 2 - 0.5)), G = new T.ExtrudeGeometry(k.ret((w - 2 * b) / U, (h - 2 * b) / U, Math.max(0.5, raio - b) / U), { depth: (d - 2 * b) / U, bevelEnabled: true, bevelThickness: b / U, bevelSize: b / U, bevelSegments: 4, curveSegments: 16 }); G.translate(0, 0, -(d - 2 * b) / 2 / U);
    const mat = material(k), M = sombreia(new T.Mesh(G, mat)), aroM = new T.MeshBasicMaterial({ transparent: true }), A = new T.Mesh(new T.ShapeGeometry(k.ret((w + 6) / U, (h + 6) / U, (raio + 3) / U), 16), aroM); A.position.z = (d / 2 - 2) / U; k.lixo.push(G, A.geometry, aroM); k.raiz.add(M, A);
    return (p, realce, corRealce) => { tinge(mat, p.fundo); tinge(aroM, tom(p.borda, corRealce || p.borda, realce)); aroM.transparent = true; aroM.opacity = 1; };
  }
  /** Tubo por uma lista de pontos em px da cena. */
  function tubo(ps, raio, mat) {
    const c = caminho(ps), q = new T.Curve(); q.getPoint = (u, alvo) => { const p = c.em(c.total * u).p; return (alvo || new T.Vector3()).set(p[0] / U, -p[1] / U, p[2] / U); };
    return new T.Mesh(new T.TubeGeometry(q, Math.max(1, Math.min(64, ps.length * 2 - 2)), raio / U, 10, false), mat);
  }

  /** Tubo por muitos pontos com quinas: um cilindro por trecho e uma esfera em cada junta, sem a curva cortar os cantos. */
  function fio(ps, raio, mat) {
    const q = new T.Vector3(), c = caminho(ps); if (ps.length > 24) { const t = new T.Curve(); t.getPoint = (u, alvo) => { const p = c.em(c.total * u).p; return (alvo || new T.Vector3()).set(p[0] / U, -p[1] / U, (p[2] || 0) / U); }; return new T.Mesh(new T.TubeGeometry(t, Math.min(240, ps.length * 2), raio / U, 8, false), mat); }
    const partes = []; for (let i = 0; i < ps.length; i++) { const a = new T.Vector3(ps[i][0] / U, -ps[i][1] / U, (ps[i][2] || 0) / U), E = new T.SphereGeometry(raio / U, 8, 6); E.translate(a.x, a.y, a.z); partes.push(E); if (!i) { q.copy(a); continue; } const L = a.distanceTo(q); if (L > 1e-4) { const g2 = new T.CylinderGeometry(raio / U, raio / U, L, 8, 1, true), M = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), a.clone().sub(q).normalize())); g2.applyMatrix4(M); g2.translate((a.x + q.x) / 2, (a.y + q.y) / 2, (a.z + q.z) / 2); partes.push(g2); } q.copy(a); }
    const pos = [], ind = []; let base = 0; partes.forEach((G) => { pos.push(...G.attributes.position.array); G.index.array.forEach((i) => ind.push(i + base)); base += G.attributes.position.count; G.dispose(); }); const J = new T.BufferGeometry(); J.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); J.setIndex(ind); J.computeVertexNormals(); return new T.Mesh(J, mat);
  }

  /** Sombra de contato: uma mancha no chão, embaixo do objeto, para ele não flutuar. */
  function contato(k, w, d) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const q = c.getContext("2d"), t = P.cores().tinta, r = q.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, `${t}b0`); r.addColorStop(0.5, `${t}55`); r.addColorStop(1, `${t}00`); q.fillStyle = r; q.fillRect(0, 0, 128, 128);
    const tx = new T.CanvasTexture(c), mat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), G = new T.PlaneGeometry(w / U, d / U), M = new T.Mesh(G, mat); tx.encoding = T.sRGBEncoding; M.rotation.x = -Math.PI / 2; M.renderOrder = -1; k.lixo.push(tx, mat, G); k.raiz.add(M); return M;
  }

  // Cada peça monta em k.raiz, com o centro na origem e y para cima, e devolve pinta(estado).
  const PECAS = {
    caixa(e, m, k, C, n) {
      const d = e.o.prof || PROF, moldar = placa(k, m.w, m.h, m.r, d);
      const f = folha(k, m.w, m.h, d / 2 + 2, k.raiz, n, (q, v) => { if (m.titulo) bloco(q, m.titulo, v[0], v[1], { x: m.titulo.x, p: 600, cor: v[4] }); if (m.texto) bloco(q, m.texto, v[2], v[3], { x: m.texto.x, p: 400, cor: C.texto2 }); });
      return (s) => { const p = pele(corViva(s), C); moldar(p, s.realce, s.corRealce); f.desenha([s.campos.titulo.i, passo(s.campos.titulo.a), s.campos.texto.i, passo(s.campos.texto.a), C.texto]); };
    },
    ficha(e, m, k, C, n) {
      const d = e.o.prof || PROF * 0.7, b = { f: m.f, y: -m.f * 0.625, alto: m.f * 1.25, vs: e.campos.texto.vs.map((s) => [s]) }, moldar = placa(k, m.w, m.h, m.r, d);
      const f = folha(k, m.w, m.h, d / 2 + 2, k.raiz, n, (q, v) => bloco(q, b, v[0], v[1], { p: 600, cor: v[2], mono: e.o.mono })); return (s) => { const p = pele(corViva(s), C); moldar(p, s.realce, s.corRealce); f.desenha([s.campos.texto.i, passo(s.campos.texto.a), C.texto]); };
    },
    rotulo(e, m, k, C, n) { const al = { esquerda: ["left", -1], direita: ["right", 1] }[e.o.alinha], b = { f: m.f, y: -m.h / 2, alto: m.h, vs: m.vs }, f = folha(k, m.w * 1.1 + 8, m.h * 1.1, 0, k.raiz, n, (q, v) => bloco(q, b, v[0], v[1], { p: e.o.peso || 600, cor: v[2], fio: C.fundo, mono: e.o.voz === "machine", ...(al ? { lado: al[0], x: (al[1] * m.w) / 2 } : {}) })); return (s) => f.desenha([s.campos.texto.i, passo(s.campos.texto.a), tom(s.cor, s.corRealce, s.realce)]); },
    vazio(e, m, k) { const mat = new T.MeshBasicMaterial({ transparent: true }), w = (m.w + 8) / U, h = (m.h + 8) / U, l = 5 / U, F = k.ret(w + 2 * l, h + 2 * l, (m.r + 6) / U); F.holes.push(k.ret(w, h, (m.r + 2) / U)); const G = new T.ShapeGeometry(F, 12), M = new T.Mesh(G, mat); M.position.z = 0.04; M.renderOrder = 3; k.lixo.push(mat, G); k.raiz.add(M); return (s) => { if (s.w !== undefined) M.scale.set(Math.max(0.001, s.w / Math.max(8, m.w + 8)), Math.max(0.001, s.h / Math.max(8, m.h + 8)), 1); tinge(mat, s.corRealce); mat.transparent = true; mat.opacity = s.realce; M.visible = s.realce > 0.01; }; },
    /** Bloco: placa quando tem tamanho fixo; caixa esticada quando cresce. */
    bloco(e, m, k, C, n) {
      const d = e.o.prof || PROF, cresce = e.w.segs.length || e.h.segs.length, fina = e.o.borda === false; let moldar = null, corpo = null;
      if (cresce) { const G = new T.BoxGeometry(1, 1, d / U); corpo = sombreia(new T.Mesh(G, material(k))); k.lixo.push(G); k.raiz.add(corpo); } else moldar = placa(k, m.w, m.h, m.r, d);
      const f = m.texto ? folha(k, Math.max(m.w, e.o.larguraDoTexto || 0), Math.max(m.h, m.texto.alto + 8), d / 2 + 3, k.raiz, n, (q, v) => bloco(q, m.texto, v[0], v[1], { x: m.texto.x, p: e.o.peso || 600, cor: v[2], mono: e.o.mono })) : null;
      return (s) => { const v0 = tom(s.cor, s.corRealce, (fina || cresce ? 1 : 0.82) * s.realce), dado3 = e.o.chapado === undefined ? cresce : e.o.chapado, c = fina ? tom(tom(C.painel, v0, 0.12), v0, s.nivel) : tinta(v0, Math.max(s.nivel, 0.3 * s.realce), C, dado3); if (moldar) moldar({ fundo: c, borda: fina ? c : tom(P.mescla(C.borda, C.neutro, 0.45), v0, neutra(v0, C) ? 0 : Math.max(0.25, Math.min(1, s.nivel * 2.5))) }, fina ? 0 : s.realce, s.corRealce); if (corpo) { corpo.visible = s.w > 0.5 && s.h > 0.5; corpo.scale.set(Math.max(0.001, s.w / U), Math.max(0.001, s.h / U), 1); tinge(corpo.material, c); } if (f) f.desenha([s.campos.texto.i, passo(s.campos.texto.a), sobre(c)]); };
    },
    /** Linha em tubo; a área, quando existe, fica logo atrás. Refeita só quando os pontos ou o progresso mudam. */
    tracado(e, m, k, C) {
      const mat = material(k), cheio = new T.MeshBasicMaterial({ side: T.DoubleSide }), q = k.g(0, 0, 0); k.lixo.push(cheio); let chave = "";
      return (s) => {
        const cor = tom(s.cor, s.corRealce, s.realce), c = caminho(s.pontos.map((p) => [p[0], p[1], p[2] || 0])), nova = dado(s.pontos.map((p) => p.map((v) => Math.round(v * 10))), Math.round(s.traco * 2000)); tinge(mat, cor); tinge(cheio, tom(C.painel, cor, 0.42 * s.nivel));
        if (nova === chave) return; chave = nova; q.children.slice().forEach((M) => { q.remove(M); M.geometry.dispose(); }); const d = c.total * s.traco; if (d < 1) return;
        const ps = c.entre(0, d), larg = e.o.largura === undefined ? 7 : e.o.largura, [on, off] = e.o.tracejado || [Infinity, 0];
        if (larg) { for (let a = 0; a < d - 0.5; a += on + off) q.add(fio(c.entre(a, Math.min(d, a + on)), larg * 0.8, mat)); if (e.o.fecha && s.traco >= 1) q.add(fio([ps[ps.length - 1], ps[0]], larg * 0.8, mat)); }
        if (e.o.base !== undefined || e.o.fecha) { const v = e.o.fecha ? ps : [...ps, [ps[ps.length - 1][0], e.o.base], [ps[0][0], e.o.base]], F = new T.Shape(v.map((p) => new T.Vector2(p[0] / U, -p[1] / U))), M = new T.Mesh(new T.ShapeGeometry(F), cheio); M.position.z = -0.03; q.add(M); }
      };
    },
    setor(e, m, k, C) {
      const d = e.o.prof || PROF, mat = material(k), lado = material(k), M = sombreia(new T.Mesh(new T.BufferGeometry(), [mat, lado])); k.raiz.add(M); let chave = "";
      return (s) => {
        const v0 = tom(s.cor, s.corRealce, s.realce), c = s.nivel > 0.5 ? tinta(v0, s.nivel, C, true) : tinta(v0, s.nivel * 2.1, C); tinge(mat, c); tinge(lado, c); const nova = dado(Math.round(s.de * 20), Math.round(s.ate * 20)); if (nova === chave) return; chave = nova; M.geometry.dispose(); const vao = s.ate - s.de; M.visible = vao > 0.2; if (!M.visible) return;
        const F = new T.Shape(), r = e.o.r / U, r0 = (e.o.r0 || 0) / U, corte = vao > 359.9 ? 0 : Math.min(0.6, vao / 4), a = rad(90 - s.de - corte), b = rad(90 - s.ate + corte); F.absarc(0, 0, r, a, b, true); if (r0) F.absarc(0, 0, r0, b, a, false); else F.lineTo(0, 0); F.closePath();
        M.geometry = new T.ExtrudeGeometry(F, { depth: d / U, bevelEnabled: false, curveSegments: 48 }); M.geometry.translate(0, 0, -d / 2 / U);
      };
    },
    /** Células em blocos que sobem quando acendem: a altura repete o que a cor diz. */
    malha(e, m, k, C, n) {
      const N = e.celulas.length, d = 14, sobe = 16, G = new T.BoxGeometry(m.cw / U, m.ch / U, d / U), nos = e.celulas.map((_, i) => { const lado = material(k), face = lado, M = sombreia(new T.Mesh(G, lado)); M.position.set(((i % e.o.cols) * (m.cw + m.g) - m.w / 2 + m.cw / 2) / U, -(Math.floor(i / e.o.cols) * (m.ch + m.g) - m.h / 2 + m.ch / 2) / U, 0); k.raiz.add(M); return { M, lado, face }; }); k.lixo.push(G);
      const tem = e.celulas.some((c) => c.texto.vs.some(Boolean)), f = tem ? folha(k, m.w, m.h, d / 2 + sobe + 2, k.raiz, n, (q, v) => { for (let i = 0; i < N; i++) { const [j, a, c] = v[i], t = e.celulas[i].texto.vs[j]; if (t && a) escreve(q, t, (i % e.o.cols) * (m.cw + m.g) - m.w / 2 + m.cw / 2, Math.floor(i / e.o.cols) * (m.ch + m.g) - m.h / 2 + m.ch / 2 + m.f * 0.35, { f: m.f, p: 600, a, cor: c, mono: e.o.mono }); } }) : null;
      return (s) => { const v = nos.map((x, i) => { const c = s.celulas[i], h = e.o.chapado ? tom(C.elevado, c.cor, c.nivel) : tinta(c.cor, c.nivel, C); tinge(x.face, h); tinge(x.lado, h); x.M.visible = c.opacidade > 0.01; [x.face, x.lado].forEach((q) => { q.transparent = c.opacidade < 0.999; q.opacity = c.opacidade; }); x.M.position.z = (sobe * c.nivel) / U; return [c.texto.i, passo(c.texto.a * c.opacidade), sobre(h)]; }); if (f) f.desenha(v); };
    },
    ponto(e, m, k) { const mat = material(k, { roughness: 0.25 }), M = new T.Mesh(new T.SphereGeometry(m.r / U, 24, 16), mat), luz = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), H = new T.Mesh(new T.SphereGeometry((m.r * 1.9) / U, 24, 16), luz); H.renderOrder = 1; k.raiz.add(M, H); k.lixo.push(M.geometry, luz, H.geometry); return (s) => { const c = tom(s.cor, s.corRealce, s.realce); tinge(mat, c); tinge(luz, c); }; },
    /** O mesmo desenho do 2D, com corpo: disco, quadrado, octógono ou losango, e o símbolo em relevo. */
    sinal(e, m, k, C) {
      const R = m.w / 2 / U, u = R * 0.42, LADOS = { certo: [40, 0.94, 0], errado: [4, 1.2, Math.PI / 4], recusa: [8, 1, Math.PI / 8], duvida: [4, 1.12, 0] }, arco = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1.02 + (i / 12) * 1.25); return [u * 0.62 * Math.cos(a), u * 0.42 - u * 0.62 * Math.sin(a), 0]; });
      const faz = Object.keys(SINAIS).map((n) => { const q = k.g(0, 0, 0), c0 = cor(SINAIS[n]), c = P.mescla(C.fundo, c0, 0.3), [N, f, a0] = LADOS[n], p = Array.from({ length: N }, (_, i) => [R * f * Math.cos(a0 + (i * 2 * Math.PI) / N), R * f * Math.sin(a0 + (i * 2 * Math.PI) / N)]), t = c0; semCasca(k.e(p, 0.2, c, 0, 0, 0, q)); const s = k.g(0, 0, 0.14, q); if (n === "certo") { const M = k.certo(t, 0, 0, 0, s, R * 0.52); semCasca(M); return { n, q, s, M }; } const P2 = n === "errado" ? [[[-u, -u, 0], [u, u, 0]], [[u, -u, 0], [-u, u, 0]]] : n === "recusa" ? [[[-u * 1.2, 0, 0], [u * 1.2, 0, 0]]] : [[...arco, [0, -u * 0.3, 0]], [[0, -u * 0.95, 0], [0, -u * 1.02, 0]]]; P2.forEach((v) => k.u(v, R * 0.11, t, s, true)); semCasca(s); return { n, q, s }; });
      return (s) => { const v = e.campos.tipo.vs[s.campos.tipo.i], t = s.traco; faz.forEach((x) => { x.q.visible = x.n === v; if (x.n !== v) return; x.q.scale.setScalar(Math.max(0.001, (0.5 + 0.5 * (1 - (1 - Math.min(1, t * 2)) ** 3)) * s.campos.tipo.a)); if (x.M) k.traca(x.M, limitar(t * 1.4 - 0.4, 0, 1)); else x.s.scale.setScalar(Math.max(0.001, limitar(t * 1.6 - 0.5, 0, 1))); }); };
    },
    contador(e, m, k, C, n, fmt) { const y = e.o.rotulo ? -m.fr * 0.7 : 0, f = folha(k, m.w * 1.08, m.h * 1.1, 0, k.raiz, n, (q, v) => { escreve(q, v[0], 0, y + m.f * 0.35, { f: m.f, p: 600, mono: true, cor: v[1], fio: C.fundo }); if (e.o.rotulo) escreve(q, e.o.rotulo, 0, m.h / 2 - m.fr * 0.3, { f: m.fr, p: 600, cor: C.texto2, fio: C.fundo }); }); return (s) => f.desenha([fmt(s.valor), tom(s.cor, s.corRealce, s.realce)]); },
    barra(e, m, k, C, n, fmt) {
      const w = m.w / U, h = m.h / U, d = Math.min(0.24, h * 0.7); k.b(w, h, d, C.elevado, 0, 0, 0, k.raiz, 0); const mat = material(k), F = sombreia(new T.Mesh(new T.BoxGeometry(1, h * 1.02, d * 1.3), mat)); k.lixo.push(F.geometry); F.position.z = 0.03; k.raiz.add(F);
      const alto = m.topo + 8, f = m.topo ? folha(k, m.w, alto, 0, k.raiz, n, (q, v) => { const y = alto / 2 - m.f * 0.45; if (e.o.rotulo) escreve(q, e.o.rotulo, -m.w / 2, y, { f: m.f, p: 600, cor: C.texto2, lado: "left", fio: C.fundo }); if (v[0]) escreve(q, v[0], m.w / 2, y, { f: m.f, p: 600, cor: C.texto, lado: "right", fio: C.fundo }); }) : null; if (f) f.position.y = (m.h / 2 + alto / 2) / U;
      return (s) => { const v = limitar(s.valor / e.o.max, 0, 1); F.visible = v > 0.001; F.scale.x = Math.max(0.001, w * v); F.position.x = -w / 2 + (w * v) / 2; tinge(mat, tom(s.cor, s.corRealce, s.realce)); if (f) f.desenha([e.o.numero === false ? "" : fmt(s.valor)]); };
    },
    terminal(e, m, k, C, n) {
      const d = e.o.prof || PROF, x = -m.w / 2, y = -m.h / 2; const moldar = placa(k, m.w, m.h, 16, d);
      const f = folha(k, m.w, m.h, d / 2 + 2, k.raiz, n, (q, v) => {
        q.fillStyle = C.fundo; q.fillRect(x + 12, y + m.barra, m.w - 24, m.h - m.barra - 12); escreve(q, e.o.nome || "terminal", x + 28, y + m.barra / 2 + m.fn * 0.35, { f: m.fn, cor: C.texto2, lado: "left", mono: true });
        e.linhas.forEach((l, i) => { if (!v[i]) return; const c = CORES_DO_TERMINAL(l.tipo, C), Y = y + m.barra + 14 + m.f + i * m.passo, o = { f: m.f, a: v[i], lado: "left", mono: true }; escreve(q, l.texto[0] || "", x + 28, Y, { ...o, cor: l.tipo === "$" ? C.escolha : c }); escreve(q, l.texto.slice(1), x + 28 + m.f * 0.6, Y, { ...o, cor: c }); });
      });
      return (s) => { moldar(pele(s.cor, C), s.realce, s.corRealce); f.desenha(s.linhas.map(passo)); };
    },
    objeto(e, m, k, C, n) {
      const x = e.x3, op = e.o;
      // Quem tem pintor próprio (o castor) ou traço de gravura não divide a luz do mundo: entra num cartão que olha para a câmera.
      if (x.pintar || x.traco !== "estudio") {
        const c = document.createElement("canvas"); c.width = Math.round(m.w * n); c.height = Math.round(m.h * n); const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.minFilter = T.LinearFilter; tx.generateMipmaps = false;
        const mat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), G = new T.PlaneGeometry(m.w / U, m.h / U), M = new T.Mesh(G, mat); M.renderOrder = 2; k.lixo.push(tx, mat, G); k.raiz.add(M); let ult = null;
        const pinta = (s, cam) => { M.quaternion.copy(cam.quaternion); const t = Math.round(s.tempo * 1e4) / 1e4; if (t !== ult) { ult = t; m3.pintar(c, x, t); tx.needsUpdate = true; } }; pinta.refaz = () => { ult = null; }; return pinta;
      }
      const z = x.tamanho, piv = k.g(0, 0, 0), pe = contato(k, m.w * 0.62, m.w * 0.3); pe.visible = !x.k.flutua && !e.pai; piv.rotation.x = op.inclinacao === undefined ? 0 : rad(op.inclinacao); piv.add(x.raiz);
      return (s) => { const gi = rad(s.giroDoObjeto), larg = Math.abs(z.x * Math.cos(gi)) + Math.abs(z.z * Math.sin(gi)); piv.rotation.y = gi; piv.scale.setScalar((Math.min(m.w / larg, m.h / z.y) / 1.14 / U) * (Number(op.aproximar) || 1)); pe.position.y = (-z.y * piv.scale.y) / 2; x.pose(s.tempo, s.vida); x.raiz.position.set(-x.centro.x, -x.centro.y, -x.centro.z); piv.updateMatrixWorld(true); x.k.assentaCorte(); };
    },
    /** Peça que se pinta num canvas próprio (a multidão) entra como cartão. */
    /** A seta mora no mundo, não num centro: refeita quando o percurso ou o desenho mudam. */
    seta(e, m, k, C, n) {
      const mat = material(k, { roughness: 0.3 }), G = e.grossura, q = k.g(0, 0, 0), vs = e.campos.texto.vs, w = Math.max(...vs.map((s) => largura(s, m.f))) + 24, h = m.f * 1.5; let chave = "";
      const f = vs.some(Boolean) ? folha(k, w, h, 0, k.raiz, n, (c, v) => { escreve(c, vs[v[0]], 0, m.f * 0.35, { f: m.f, p: 500, cor: C.texto, fio: C.fundo, a: v[1] }); }) : null;
      return (s) => {
        const c = s.percurso, d = c.total * s.traco, nova = dado(c.entre(0, c.total).map((p) => p.map((v) => Math.round(v * 10))), Math.round(d * 10)); tinge(mat, tom(s.cor, s.corRealce, s.realce));
        if (nova !== chave) {
          chave = nova; q.children.slice().forEach((M) => { q.remove(M); M.geometry.dispose(); });
          if (d > 2) {
            const recusa = e.o.tipo === "recusa", t = Math.min(G * 2.7, d), ate = recusa ? d : Math.max(0.5, d - t * 0.9), [on, off] = e.tracejado || [Infinity, 0], fim = c.em(d), v = (p) => new T.Vector3(p[0] / U, -p[1] / U, p[2] / U), dir = new T.Vector3(fim.dir[0], -fim.dir[1], fim.dir[2]).normalize();
            for (let a = 0; a < ate - 0.5; a += on + off) q.add(sombreia(tubo(c.entre(a, Math.min(ate, a + on)), G / 2, mat)));
            if (!recusa) { const M = new T.Mesh(new T.ConeGeometry((G * 1.45) / U, t / U, 28), mat); M.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); M.position.copy(v(fim.p)).addScaledVector(dir, -t / 2 / U); q.add(M); }
            else { const r = 1.8 * G * limitar((s.traco - 0.8) / 0.2, 0, 1); if (r > 1) [1, -1].forEach((l) => { const M = new T.Mesh(new T.BoxGeometry((2 * r) / U, (G * 0.9) / U, (G * 0.9) / U), mat); M.position.copy(v(fim.p)); M.rotation.z = Math.atan2(dir.y, dir.x) + (l * Math.PI) / 4; q.add(M); }); }
          }
        }
        if (f) { const meio = c.em(c.total / 2), l = ladoDoTexto(e, meio), a = limitar((s.traco - 0.45) / 0.3, 0, 1); f.position.set((meio.p[0] + l[0] * (w / 2 + G + 10)) / U, -(meio.p[1] + l[1] * (m.f * 0.8 + G)) / U, meio.p[2] / U + 0.06); f.visible = a > 0.01; f.userData.a = a; f.desenha([s.campos.texto.i, passo(s.campos.texto.a)]); }
      };
    },
  };

  /** Elemento que se pinta num canvas próprio, como a multidão: entra no mundo num cartão. */
  function cartaz(e, m, k, C, n) { const c = document.createElement("canvas"); c.width = Math.round(m.w * n); c.height = Math.round(m.h * n); const tx = new T.CanvasTexture(c), mat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), G = new T.PlaneGeometry(m.w / U, m.h / U); tx.encoding = T.sRGBEncoding; tx.minFilter = T.LinearFilter; tx.generateMipmaps = false; k.lixo.push(tx, mat, G); k.raiz.add(new T.Mesh(G, mat)); const pinta = TIPOS.desenho[e.tipo].naTela(e, m, c, C); return (s) => { if (pinta(s)) tx.needsUpdate = true; }; }

  Cena.palco("3d", (r, raiz, repinta) => {
    const W = r.largura, H = r.altura, C = P.cores(), tela = document.createElement("canvas"), cena = new T.Scene(), cam = new T.PerspectiveCamera(ABERTURA, W / H, 0.1, 2000); tela.width = W; tela.height = H; tela.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:1"; raiz.appendChild(tela);
    const estudio = m3.estudio(cena, r.lugar.nome, 8);
    const nitido = Math.min(3, r.zoomMaximo() * 1.25), centrado = (p) => [p[0] - W / 2, p[1] - H / 2, p[2]];
    const nos = ordenados(r, false).map((e) => {
      const k = m3.oficina({ tema: "noite" }), m = r.medida(e), fora = new T.Group(); fora.add(k.raiz); cena.add(fora);
      return { e, k, fora, luz: veu(fora), pinta: (PECAS[e.tipo] || cartaz)(e, m, k, C, Math.min(4, nitido * zoomDe(e)), e.tipo === "contador" || e.tipo === "barra" ? r.formato(e) : null) };
    });
    const pintar = (t, ctx) => {
      const c = ctx.cam, dist = H / 2 / U / tg / c.zoom, gi = rad(c.giro), inc = rad(c.inclinacao), alvo = new T.Vector3((c.x - W / 2) / U, -(c.y - H / 2) / U, 0);
      cam.position.set(alvo.x + dist * Math.sin(gi) * Math.cos(inc), alvo.y + dist * Math.sin(inc), alvo.z + dist * Math.cos(gi) * Math.cos(inc)); cam.lookAt(alvo); cam.updateMatrixWorld(); estudio.mira(alvo.x, alvo.y, 0, Math.min(14, (Math.max(W, H) / U / c.zoom) * 0.55), ctx.pulso);
      nos.forEach(({ e, fora, luz, pinta }) => {
        const s = r.estado(e, t); fora.visible = s.opacidade > 0.001; if (!fora.visible) return;
        if (e.tipo === "seta") { const p = s.percurso; s.percurso = caminho(p.entre(0, p.total).map(centrado)); }
        else { fora.position.set((s.x - W / 2) / U, -(s.y - H / 2) / U, s.z / U); fora.rotation.z = rad(-s.giro); fora.scale.set(Math.max(0.001, s.escala * s.ex), Math.max(0.001, s.escala * s.ey), Math.max(0.001, s.escala)); } fora.updateMatrixWorld(true);
        luz.limpa(); pinta(s, cam, ctx); luz.cobre(s.opacidade); if (e.tipo === "seta") fora.traverse((M) => { if (M.userData.a !== undefined) M.material.opacity *= M.userData.a; });
      });
      // O renderizador é um só na página: os cartões acima já foram pintados com ele quando o mundo é desenhado.
      const R = m3.renderizador(true), tam = R.getSize(new T.Vector2()); if (tam.x !== W || tam.y !== H) R.setSize(W, H, false); R.setClearColor(0x000000, 0); R.render(cena, cam); const q = tela.getContext("2d"); q.clearRect(0, 0, W, H); q.drawImage(R.domElement, 0, 0, W, H);
    };
    // A Recursive e as imagens chegam depois do primeiro quadro: as superfícies são redesenhadas.
    Promise.all([m3.fontes, ...nos.map(({ e }) => e.x3 && e.x3.pronto)]).then(() => { nos.forEach(({ k, pinta }) => { k.textos.forEach((f) => f()); if (pinta.refaz) pinta.refaz(); }); repinta(); });
    const v = new T.Vector3(); pintar.projeta = (p, c) => { v.set((p[0] - W / 2) / U, -(p[1] - H / 2) / U, (p[2] || 0) / U).project(cam); return [((v.x + 1) * W) / 2, ((1 - v.y) * H) / 2, c.zoom]; };
    return pintar;
  });
})(typeof window === "undefined" ? globalThis : window);
