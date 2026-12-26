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
  const { cor, tom, caminho, moldura, SINAIS, CORES_DO_TERMINAL, ladoDoTexto, zoomDe, ordenados, sobre } = Cena.util, { limitar, largura } = P;
  const U = 100, ABERTURA = 30, tg = Math.tan((ABERTURA / 2) * (Math.PI / 180)), rad = (v) => (v * Math.PI) / 180, FONTE = "Recursive, 'INTEIRO Sans', system-ui, sans-serif", PROF = 36;

  /** Superfície com texto e formas em px. desenha(ctx, dado) recebe o centro em 0, 0. nitidez: pixels por px da cena. */
  function folha(k, w, h, z, pai, nitidez, desenha) {
    const M = k.tela(w / U, h / U, (q, cw, ch, v) => { if (v === undefined) return; q.translate(cw / 2, ch / 2); q.scale(cw / w, ch / h); desenha(q, v); }, 0, 0, z / U, pai, U * nitidez);
    M.material.depthWrite = false; M.renderOrder = 2; return M;
  }
  /** Texto centrado em x, com a base em y. mono: cada letra numa célula, porque o canvas não alcança o eixo MONO da Recursive. */
  function escreve(q, s, x, y, o) {
    q.font = `${o.p || 400} ${o.f}px ${FONTE}`; q.fillStyle = o.cor; q.globalAlpha = o.a === undefined ? 1 : o.a; q.textBaseline = "alphabetic";
    if (!o.mono) { q.textAlign = o.lado || "center"; q.fillText(s, x, y); } else { const c = o.f * 0.6; q.textAlign = "center"; let x0 = o.lado === "left" ? x : o.lado === "right" ? x - s.length * c : x - (s.length * c) / 2; for (const l of s) { q.fillText(l, x0 + c / 2, y); x0 += c; } }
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
  /** Placa com moldura lisa: um corpo e, atrás da face, a borda na cor do token. Devolve moldar(estado), que cuida de cor e espessura. */
  function placa(k, w, h, r, d, corpo) {
    k.placa(w / U, h / U, d / U, corpo, 0, 0, 0, k.raiz, Math.min(r, h / 2 - 0.5) / U, 0); const mat = new T.MeshBasicMaterial(), l0 = 4, G = new T.ExtrudeGeometry(k.ret((w + 2 * l0) / U, (h + 2 * l0) / U, Math.min(r + l0, h / 2 + l0 - 0.5) / U), { depth: (d - 3) / U, bevelEnabled: false, curveSegments: 20 });
    G.translate(0, 0, -(d + 1) / 2 / U); const B = new T.Mesh(G, mat); k.raiz.add(B); k.lixo.push(mat, G);
    return (s) => { const b = moldura(s); mat.color.set(b.cor); B.scale.set((w + 2 * b.l) / (w + 2 * l0), (h + 2 * b.l) / (h + 2 * l0), 1); };
  }
  const tinge = (m, c) => m.color.set(c);
  /** Tubo por uma lista de pontos em px da cena. */
  function tubo(ps, raio, mat) {
    const c = caminho(ps), q = new T.Curve(); q.getPoint = (u, alvo) => { const p = c.em(c.total * u).p; return (alvo || new T.Vector3()).set(p[0] / U, -p[1] / U, p[2] / U); };
    return new T.Mesh(new T.TubeGeometry(q, Math.max(1, Math.min(64, ps.length * 2 - 2)), raio / U, 10, false), mat);
  }

  /** Tubo por muitos pontos com quinas: um cilindro por trecho e uma esfera em cada junta, sem a curva cortar os cantos. */
  function fio(ps, raio, mat) {
    const q = new T.Vector3(), c = caminho(ps); if (ps.length > 24) { const t = new T.Curve(); t.getPoint = (u, alvo) => { const p = c.em(c.total * u).p; return (alvo || new T.Vector3()).set(p[0] / U, -p[1] / U, (p[2] || 0) / U); }; return new T.Mesh(new T.TubeGeometry(t, Math.min(240, ps.length * 2), raio / U, 8, false), mat); }
    const partes = []; for (let i = 0; i < ps.length; i++) { const a = new T.Vector3(ps[i][0] / U, -ps[i][1] / U, (ps[i][2] || 0) / U), E = new T.SphereGeometry(raio / U, 8, 6); E.translate(a.x, a.y, a.z); partes.push(E); if (!i) { q.copy(a); continue; } const L = a.distanceTo(q); if (L > 1e-4) { const g2 = new T.CylinderGeometry(raio / U, raio / U, L, 8, 1, true), M = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), a.clone().sub(q).normalize())); g2.applyMatrix4(M); g2.translate((a.x + q.x) / 2, (a.y + q.y) / 2, (a.z + q.z) / 2); partes.push(g2); } q.copy(a); }
    const pos = [], ind = []; let base = 0; partes.forEach((G) => { pos.push(...G.attributes.position.array); G.index.array.forEach((i) => ind.push(i + base)); base += G.attributes.position.count; G.dispose(); }); const J = new T.BufferGeometry(); J.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); J.setIndex(ind); return new T.Mesh(J, mat);
  }

  // Cada peça monta em k.raiz, com o centro na origem e y para cima, e devolve pinta(estado).
  const PECAS = {
    caixa(e, m, k, C, n) {
      const d = e.o.prof || PROF; const moldar = placa(k, m.w, m.h, m.r, d, C.painel);
      const f = folha(k, m.w, m.h, d / 2 + 2, k.raiz, n, (q, v) => { if (m.titulo) bloco(q, m.titulo, v[0], v[1], { x: m.titulo.x, p: 700, cor: C.texto }); if (m.texto) bloco(q, m.texto, v[2], v[3], { x: m.texto.x, cor: C.texto2 }); });
      return (s) => { moldar(s); f.desenha([s.campos.titulo.i, passo(s.campos.titulo.a), s.campos.texto.i, passo(s.campos.texto.a)]); };
    },
    ficha(e, m, k, C, n) {
      const d = e.o.prof || PROF * 0.7, b = { f: m.f, y: -m.f * 0.625, alto: m.f * 1.25, vs: e.campos.texto.vs.map((s) => [s]) }; const moldar = placa(k, m.w, m.h, m.r, d, C.elevado);
      const f = folha(k, m.w, m.h, d / 2 + 2, k.raiz, n, (q, v) => bloco(q, b, v[0], v[1], { p: 600, cor: C.texto, mono: e.o.mono })); return (s) => { moldar(s); f.desenha([s.campos.texto.i, passo(s.campos.texto.a)]); };
    },
    rotulo(e, m, k, C, n) { const al = { esquerda: ["left", -1], direita: ["right", 1] }[e.o.alinha], b = { f: m.f, y: -m.h / 2, alto: m.h, vs: m.vs }, f = folha(k, m.w * 1.1 + 8, m.h * 1.1, 0, k.raiz, n, (q, v) => bloco(q, b, v[0], v[1], { p: e.o.peso || 500, cor: v[2], mono: e.o.voz === "machine", ...(al ? { lado: al[0], x: (al[1] * m.w) / 2 } : {}) })); return (s) => f.desenha([s.campos.texto.i, passo(s.campos.texto.a), tom(s.cor, s.corRealce, s.realce)]); },
    vazio(e, m, k) { const mat = new T.MeshBasicMaterial({ transparent: true }), w = (m.w + 8) / U, h = (m.h + 8) / U, l = 5 / U, F = k.ret(w + 2 * l, h + 2 * l, (m.r + 6) / U); F.holes.push(k.ret(w, h, (m.r + 2) / U)); const G = new T.ShapeGeometry(F, 12), M = new T.Mesh(G, mat); M.position.z = 0.04; M.renderOrder = 3; k.lixo.push(mat, G); k.raiz.add(M); return (s) => { tinge(mat, s.corRealce); mat.transparent = true; mat.opacity = s.realce; M.visible = s.realce > 0.01; }; },
    /** Bloco: placa quando tem tamanho fixo; caixa esticada quando cresce. A face é uma cor chapada, para bater com a do 2D. */
    bloco(e, m, k, C, n) {
      const d = e.o.prof || PROF, cresce = e.w.segs.length || e.h.segs.length, mat = new T.MeshBasicMaterial(); k.lixo.push(mat); let moldar = null, corpo = null, face;
      if (cresce) { const G = new T.BoxGeometry(1, 1, d / U), lado = new T.MeshToonMaterial({ gradientMap: k.mat(C.elevado).gradientMap }); corpo = new T.Mesh(G, lado); face = new T.Mesh(new T.PlaneGeometry(1, 1), mat); k.lixo.push(G, lado, face.geometry); k.raiz.add(corpo); }
      else { if (e.o.borda !== false) moldar = placa(k, m.w, m.h, m.r, d, C.painel); else k.placa(m.w / U, m.h / U, d / U, C.painel, 0, 0, 0, k.raiz, Math.min(m.r, m.h / 2 - 0.5) / U, 0); face = new T.Mesh(new T.ShapeGeometry(k.ret(m.w / U, m.h / U, Math.min(m.r, m.w / 2, m.h / 2) / U), 12), mat); k.lixo.push(face.geometry); }
      face.position.z = (d / 2 + 1) / U; k.raiz.add(face); const f = m.texto ? folha(k, Math.max(m.w, e.o.larguraDoTexto || 0), Math.max(m.h, m.texto.alto + 8), d / 2 + 3, k.raiz, n, (q, v) => bloco(q, m.texto, v[0], v[1], { x: m.texto.x, p: e.o.peso || 600, cor: v[2], mono: e.o.mono })) : null;
      return (s) => { const c = tom(C.painel, s.cor, s.nivel); tinge(mat, e.o.borda === false || cresce ? tom(c, s.corRealce, s.realce) : c); if (moldar) moldar(s); if (corpo) { const w = Math.max(0.001, s.w / U), h = Math.max(0.001, s.h / U), v = s.w > 0.5 && s.h > 0.5; corpo.visible = face.visible = v; corpo.scale.set(w, h, 1); face.scale.set(w, h, 1); tinge(corpo.material, c); } if (f) f.desenha([s.campos.texto.i, passo(s.campos.texto.a), sobre(c)]); };
    },
    /** Linha em tubo; a área, quando existe, fica logo atrás. Refeita só quando os pontos ou o progresso mudam. */
    tracado(e, m, k, C) {
      const mat = new T.MeshBasicMaterial(), cheio = new T.MeshBasicMaterial({ side: T.DoubleSide }), q = k.g(0, 0, 0); k.lixo.push(mat, cheio); let chave = "";
      return (s) => {
        const cor = tom(s.cor, s.corRealce, s.realce), c = caminho(s.pontos.map((p) => [p[0], p[1], p[2] || 0])), nova = dado(s.pontos.map((p) => p.map((v) => Math.round(v * 10))), Math.round(s.traco * 2000)); tinge(mat, cor); tinge(cheio, tom(C.fundo, cor, 0.28 * s.nivel));
        if (nova === chave) return; chave = nova; q.children.slice().forEach((M) => { q.remove(M); M.geometry.dispose(); }); const d = c.total * s.traco; if (d < 1) return;
        const ps = c.entre(0, d), larg = e.o.largura === undefined ? 5 : e.o.largura, [on, off] = e.o.tracejado || [Infinity, 0];
        if (larg) { for (let a = 0; a < d - 0.5; a += on + off) q.add(fio(c.entre(a, Math.min(d, a + on)), larg * 0.8, mat)); if (e.o.fecha && s.traco >= 1) q.add(fio([ps[ps.length - 1], ps[0]], larg * 0.8, mat)); }
        if (e.o.base !== undefined || e.o.fecha) { const v = e.o.fecha ? ps : [...ps, [ps[ps.length - 1][0], e.o.base], [ps[0][0], e.o.base]], F = new T.Shape(v.map((p) => new T.Vector2(p[0] / U, -p[1] / U))), M = new T.Mesh(new T.ShapeGeometry(F), cheio); M.position.z = -0.03; q.add(M); }
      };
    },
    setor(e, m, k, C) {
      const d = e.o.prof || PROF, mat = new T.MeshBasicMaterial(), lado = new T.MeshToonMaterial({ gradientMap: k.mat(C.elevado).gradientMap }), M = new T.Mesh(new T.BufferGeometry(), [mat, lado]); k.lixo.push(mat, lado); k.raiz.add(M); let chave = "";
      return (s) => {
        const c = tom(C.painel, tom(s.cor, s.corRealce, s.realce), s.nivel); tinge(mat, c); tinge(lado, c); const nova = dado(Math.round(s.de * 20), Math.round(s.ate * 20)); if (nova === chave) return; chave = nova; M.geometry.dispose(); const vao = s.ate - s.de; M.visible = vao > 0.2; if (!M.visible) return;
        const F = new T.Shape(), r = e.o.r / U, r0 = (e.o.r0 || 0) / U, corte = vao > 359.9 ? 0 : Math.min(0.6, vao / 4), a = rad(90 - s.de - corte), b = rad(90 - s.ate + corte); F.absarc(0, 0, r, a, b, true); if (r0) F.absarc(0, 0, r0, b, a, false); else F.lineTo(0, 0); F.closePath();
        M.geometry = new T.ExtrudeGeometry(F, { depth: d / U, bevelEnabled: false, curveSegments: 48 }); M.geometry.translate(0, 0, -d / 2 / U);
      };
    },
    /** Células em blocos que sobem quando acendem: a altura repete o que a cor diz. */
    malha(e, m, k, C, n) {
      const N = e.celulas.length, d = 14, sobe = 16, G = new T.BoxGeometry(m.cw / U, m.ch / U, d / U), nos = e.celulas.map((_, i) => { const lado = new T.MeshToonMaterial({ gradientMap: k.mat(C.elevado).gradientMap }), face = new T.MeshBasicMaterial(), M = new T.Mesh(G, [lado, lado, lado, lado, face, lado]); M.position.set(((i % e.o.cols) * (m.cw + m.g) - m.w / 2 + m.cw / 2) / U, -(Math.floor(i / e.o.cols) * (m.ch + m.g) - m.h / 2 + m.ch / 2) / U, 0); k.lixo.push(lado, face); k.raiz.add(M); return { M, lado, face }; }); k.lixo.push(G);
      const tem = e.celulas.some((c) => c.texto.vs.some(Boolean)), f = tem ? folha(k, m.w, m.h, d / 2 + sobe + 2, k.raiz, n, (q, v) => { for (let i = 0; i < N; i++) { const [j, a, c] = v[i], t = e.celulas[i].texto.vs[j]; if (t && a) escreve(q, t, (i % e.o.cols) * (m.cw + m.g) - m.w / 2 + m.cw / 2, Math.floor(i / e.o.cols) * (m.ch + m.g) - m.h / 2 + m.ch / 2 + m.f * 0.35, { f: m.f, p: 600, a, cor: c, mono: e.o.mono }); } }) : null;
      return (s) => { const v = nos.map((x, i) => { const c = s.celulas[i], h = tom(C.elevado, c.cor, c.nivel); tinge(x.face, h); tinge(x.lado, h); x.M.visible = c.opacidade > 0.01; [x.face, x.lado].forEach((q) => { q.transparent = c.opacidade < 0.999; q.opacity = c.opacidade; }); x.M.position.z = (sobe * c.nivel) / U; return [c.texto.i, passo(c.texto.a * c.opacidade), sobre(h)]; }); if (f) f.desenha(v); };
    },
    ponto(e, m, k) { const mat = new T.MeshBasicMaterial(), M = new T.Mesh(new T.SphereGeometry(m.r / U, 24, 16), mat), luz = new T.MeshBasicMaterial({ transparent: true, opacity: 0.22, depthWrite: false }), H = new T.Mesh(new T.SphereGeometry((m.r * 1.9) / U, 24, 16), luz); H.renderOrder = 1; k.raiz.add(M, H); k.lixo.push(mat, M.geometry, luz, H.geometry); return (s) => { const c = tom(s.cor, s.corRealce, s.realce); tinge(mat, c); tinge(luz, c); }; },
    sinal(e, m, k, C) {
      const R = m.w / 2 / U, faz = Object.keys(SINAIS).map((n) => { const q = k.g(0, 0, 0), c = cor(SINAIS[n]), aro = k.t(R * 0.93, R * 0.08, c, 0, 0, 0, q, undefined, 0); k.d(R * 0.9, 0.08, C.painel, 0, 0, -0.06, q, 0); const M = n === "certo" ? k.certo(c, 0, 0, 0.12, q, R * 0.52) : k.errado(c, 0, 0, 0.12, q, R * 0.5); semCasca(M); return { n, q, M, aro }; });
      return (s) => { const v = e.campos.tipo.vs[s.campos.tipo.i], t = s.traco; faz.forEach((x) => { x.q.visible = x.n === v; if (x.n !== v) return; x.q.scale.setScalar(Math.max(0.001, 0.4 + 0.6 * s.campos.tipo.a)); if (x.n === "certo") k.traca(x.M, t); else { k.escX(x.M.a, limitar(t * 2, 0, 1)); k.escX(x.M.b, limitar(t * 2 - 1, 0, 1)); } }); };
    },
    contador(e, m, k, C, n, fmt) { const y = e.o.rotulo ? -m.fr * 0.7 : 0, f = folha(k, m.w * 1.08, m.h * 1.1, 0, k.raiz, n, (q, v) => { escreve(q, v[0], 0, y + m.f * 0.35, { f: m.f, p: 700, mono: true, cor: v[1] }); if (e.o.rotulo) escreve(q, e.o.rotulo, 0, m.h / 2 - m.fr * 0.3, { f: m.fr, cor: C.texto2 }); }); return (s) => f.desenha([fmt(s.valor), tom(s.cor, s.corRealce, s.realce)]); },
    barra(e, m, k, C, n, fmt) {
      const w = m.w / U, h = m.h / U, d = Math.min(0.24, h * 0.7); k.b(w, h, d, C.elevado, 0, 0, 0, k.raiz, 0); const mat = new T.MeshToonMaterial({ gradientMap: k.mat(C.elevado).gradientMap }), F = new T.Mesh(new T.BoxGeometry(1, h * 1.02, d * 1.1), mat); k.lixo.push(mat, F.geometry); F.position.z = 0.03; k.raiz.add(F);
      const alto = m.topo + 8, f = m.topo ? folha(k, m.w, alto, 0, k.raiz, n, (q, v) => { const y = alto / 2 - m.f * 0.45; if (e.o.rotulo) escreve(q, e.o.rotulo, -m.w / 2, y, { f: m.f, cor: C.texto2, lado: "left" }); if (v[0]) escreve(q, v[0], m.w / 2, y, { f: m.f, p: 700, cor: C.texto, lado: "right", mono: true }); }) : null; if (f) f.position.y = (m.h / 2 + alto / 2) / U;
      return (s) => { const v = limitar(s.valor / e.o.max, 0, 1); F.visible = v > 0.001; F.scale.x = Math.max(0.001, w * v); F.position.x = -w / 2 + (w * v) / 2; tinge(mat, tom(s.cor, s.corRealce, s.realce)); if (f) f.desenha([e.o.numero === false ? "" : fmt(s.valor)]); };
    },
    terminal(e, m, k, C, n) {
      const d = e.o.prof || PROF, x = -m.w / 2, y = -m.h / 2; const moldar = placa(k, m.w, m.h, 12, d, C.painel);
      const f = folha(k, m.w, m.h, d / 2 + 2, k.raiz, n, (q, v) => {
        q.fillStyle = C.borda; q.fillRect(x, y + m.barra - 1, m.w, 2); escreve(q, e.o.nome || "terminal", x + 28, y + m.barra / 2 + 10, { f: 28, cor: C.texto2, lado: "left", mono: true });
        e.linhas.forEach((l, i) => { if (!v[i]) return; const c = CORES_DO_TERMINAL(l.tipo, C), Y = y + m.barra + 14 + m.f + i * m.passo, o = { f: m.f, a: v[i], lado: "left", mono: true }; escreve(q, l.texto[0] || "", x + 28, Y, { ...o, cor: l.tipo === "$" ? C.escolha : c }); escreve(q, l.texto.slice(1), x + 28 + m.f * 0.6, Y, { ...o, cor: c }); });
      });
      return (s) => { moldar(s); f.desenha(s.linhas.map(passo)); };
    },
    objeto(e, m, k, C, n) {
      const x = e.x3, op = e.o;
      // Quem tem pintor próprio (o castor) ou traço de gravura não divide a luz do mundo: entra num cartão que olha para a câmera.
      if (x.pintar || x.traco !== "liso") {
        const c = document.createElement("canvas"); c.width = Math.round(m.w * n); c.height = Math.round(m.h * n); const tx = new T.CanvasTexture(c); tx.minFilter = T.LinearFilter; tx.generateMipmaps = false;
        const mat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), G = new T.PlaneGeometry(m.w / U, m.h / U), M = new T.Mesh(G, mat); M.renderOrder = 2; k.lixo.push(tx, mat, G); k.raiz.add(M); let ult = null;
        const pinta = (s, cam) => { M.quaternion.copy(cam.quaternion); const t = Math.round(s.tempo * 1e4) / 1e4; if (t !== ult) { ult = t; m3.pintar(c, x, t); tx.needsUpdate = true; } }; pinta.refaz = () => { ult = null; }; return pinta;
      }
      const gi = rad(x.giro), z = x.tamanho, larg = Math.abs(z.x * Math.cos(gi)) + Math.abs(z.z * Math.sin(gi)), piv = k.g(0, 0, 0); piv.rotation.y = gi; piv.rotation.x = op.inclinacao === undefined ? 0 : rad(op.inclinacao); piv.scale.setScalar((Math.min(m.w / larg, m.h / z.y) / 1.14 / U) * (Number(op.aproximar) || 1)); x.raiz.position.set(-x.centro.x, -x.centro.y, -x.centro.z); piv.add(x.raiz); return (s) => { x.pose(s.tempo); x.raiz.position.set(-x.centro.x, -x.centro.y, -x.centro.z); };
    },
    /** A seta mora no mundo, não num centro: refeita quando o percurso ou o desenho mudam. */
    seta(e, m, k, C, n) {
      const mat = new T.MeshBasicMaterial(), q = k.g(0, 0, 0), vs = e.campos.texto.vs, w = Math.max(...vs.map((s) => largura(s, m.f))) + 24, h = m.f * 1.5; k.lixo.push(mat); let chave = "";
      const f = vs.some(Boolean) ? folha(k, w, h, 0, k.raiz, n, (c, v) => { c.fillStyle = C.fundo; c.fillRect(-w / 2, -h / 2, w, h); escreve(c, vs[v[0]], 0, m.f * 0.35, { f: m.f, cor: C.texto2, a: v[1] }); }) : null;
      return (s) => {
        const c = s.percurso, d = c.total * s.traco, nova = dado(c.entre(0, c.total).map((p) => p.map((v) => Math.round(v * 10))), Math.round(d * 10)); tinge(mat, tom(s.cor, s.corRealce, s.realce));
        if (nova !== chave) {
          chave = nova; q.children.slice().forEach((M) => { q.remove(M); M.geometry.dispose(); });
          if (d > 2) {
            const recusa = e.o.tipo === "recusa", t = Math.min(26, d), ate = recusa ? d : Math.max(0.5, d - t * 0.9), [on, off] = e.tracejado || [Infinity, 0], fim = c.em(d), v = (p) => new T.Vector3(p[0] / U, -p[1] / U, p[2] / U), dir = new T.Vector3(fim.dir[0], -fim.dir[1], fim.dir[2]).normalize();
            for (let a = 0; a < ate - 0.5; a += on + off) q.add(tubo(c.entre(a, Math.min(ate, a + on)), 4, mat));
            if (!recusa) { const M = new T.Mesh(new T.ConeGeometry(12 / U, t / U, 20, 1, e.o.tipo === "pedido"), mat); M.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); M.position.copy(v(fim.p)).addScaledVector(dir, -t / 2 / U); q.add(M); }
            else { const r = 20 * limitar((s.traco - 0.8) / 0.2, 0, 1); if (r > 1) [1, -1].forEach((l) => { const M = new T.Mesh(new T.BoxGeometry((2 * r) / U, 0.09, 0.09), mat); M.position.copy(v(fim.p)); M.rotation.z = Math.atan2(dir.y, dir.x) + (l * Math.PI) / 4; q.add(M); }); }
          }
        }
        if (f) { const meio = c.em(c.total / 2), l = ladoDoTexto(e, meio), a = limitar((s.traco - 0.45) / 0.3, 0, 1); f.position.set((meio.p[0] + l[0] * (w / 2 + 12)) / U, -(meio.p[1] + l[1] * m.f * 1.2) / U, meio.p[2] / U + 0.06); f.visible = a > 0.01; f.userData.a = a; f.desenha([s.campos.texto.i, passo(s.campos.texto.a)]); }
      };
    },
  };

  Cena.palco("3d", (r, raiz, repinta) => {
    const W = r.largura, H = r.altura, C = P.cores(), tela = document.createElement("canvas"), cena = new T.Scene(), cam = new T.PerspectiveCamera(ABERTURA, W / H, 0.1, 2000); tela.width = W; tela.height = H; tela.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; raiz.appendChild(tela);
    const sol = new T.DirectionalLight(0xffffff, 0.65); sol.position.set(-3, 6, 9); cena.add(new T.AmbientLight(0xffffff, 0.45), sol);
    const nitido = Math.min(3, r.zoomMaximo() * 1.25), centrado = (p) => [p[0] - W / 2, p[1] - H / 2, p[2]];
    const nos = ordenados(r, false).map((e) => {
      const k = m3.oficina({ tema: "noite" }), m = r.medida(e), fora = new T.Group(); fora.add(k.raiz); cena.add(fora);
      return { e, k, fora, luz: veu(fora), pinta: PECAS[e.tipo](e, m, k, C, Math.min(4, nitido * zoomDe(e)), e.tipo === "contador" || e.tipo === "barra" ? r.formato(e) : null) };
    });
    const pintar = (t) => {
      const c = r.estadoDaCamera(t), dist = H / 2 / U / tg / c.zoom, gi = rad(c.giro), inc = rad(c.inclinacao), alvo = new T.Vector3((c.x - W / 2) / U, -(c.y - H / 2) / U, 0);
      cam.position.set(alvo.x + dist * Math.sin(gi) * Math.cos(inc), alvo.y + dist * Math.sin(inc), alvo.z + dist * Math.cos(gi) * Math.cos(inc)); cam.lookAt(alvo); cam.updateMatrixWorld();
      nos.forEach(({ e, fora, luz, pinta }) => {
        const s = r.estado(e, t); fora.visible = s.opacidade > 0.001; if (!fora.visible) return;
        if (e.tipo === "seta") { const p = s.percurso; s.percurso = caminho(p.entre(0, p.total).map(centrado)); }
        else { fora.position.set((s.x - W / 2) / U, -(s.y - H / 2) / U, s.z / U); fora.rotation.z = rad(-s.giro); fora.scale.setScalar(Math.max(0.001, s.escala)); }
        luz.limpa(); pinta(s, cam); luz.cobre(s.opacidade); if (e.tipo === "seta") fora.traverse((M) => { if (M.userData.a !== undefined) M.material.opacity *= M.userData.a; });
      });
      // O renderizador é um só na página: os cartões acima já foram pintados com ele quando o mundo é desenhado.
      const R = m3.renderizador(), tam = R.getSize(new T.Vector2()); if (tam.x !== W || tam.y !== H) R.setSize(W, H, false); R.setClearColor(0x000000, 0); R.render(cena, cam); const q = tela.getContext("2d"); q.clearRect(0, 0, W, H); q.drawImage(R.domElement, 0, 0, W, H);
    };
    // A Recursive e as imagens chegam depois do primeiro quadro: as superfícies são redesenhadas.
    Promise.all([m3.fontes, ...nos.map(({ e }) => e.x3 && e.x3.pronto)]).then(() => { nos.forEach(({ k, pinta }) => { k.textos.forEach((f) => f()); if (pinta.refaz) pinta.refaz(); }); repinta(); });
    return pintar;
  });
})(typeof window === "undefined" ? globalThis : window);
