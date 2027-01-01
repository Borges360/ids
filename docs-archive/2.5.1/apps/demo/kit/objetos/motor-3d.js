// INTEIRO Objetos 3D — motor. Three.js r128 (cópia fixada em vendor/), sombra em três degraus e contorno por casca invertida.
// Um objeto é { raiz, pose(t) }: a pose depende só do tempo, então qualquer quadro pode ser pedido em qualquer ordem.
(function (g) {
  "use strict";
  const T = g.THREE, { paleta, tempo } = g.InteiroPaleta, { lim } = tempo, registro = {}, vivos = new Set();
  const erro = (m) => new Error(`INTEIRO Objetos 3D: ${m}`), semTela = typeof document === "undefined";
  const FONTE = "Recursive, 'INTEIRO Sans', system-ui, sans-serif";
  const rampa = new T.DataTexture(new Uint8Array([136, 136, 136, 255, 204, 204, 204, 255, 255, 255, 255, 255]), 3, 1, T.RGBAFormat);
  rampa.minFilter = rampa.magFilter = T.NearestFilter; rampa.needsUpdate = true;

  function contexto(op) {
    const C = paleta(op.tema, op.cores), raiz = new T.Group(), mats = new Map(), textos = [], lixo = [];
    const usadas = new Set(), hex = (c) => (C[c] && usadas.add(c), C[c] || c), casca = new T.MeshBasicMaterial({ color: C.contorno, side: T.BackSide }); lixo.push(casca);
    const mat = (c, a) => { const k = `${hex(c)}|${a === undefined ? 1 : a.toFixed(2)}`; if (!mats.has(k)) { const m = new T.MeshToonMaterial({ color: hex(c), gradientMap: rampa, side: T.DoubleSide }); if (a !== undefined && a < 1) { m.transparent = true; m.opacity = a; m.depthWrite = false; } mats.set(k, m); lixo.push(m); } return mats.get(k); };
    const plano = (c) => { const k = `p${hex(c)}`; if (!mats.has(k)) { const m = new T.MeshBasicMaterial({ color: hex(c), side: T.DoubleSide }); mats.set(k, m); lixo.push(m); } return mats.get(k); };
    /** Malha com contorno. geo(f) recebe a folga do contorno; f = 0 é a própria forma. */
    function malha(geo, c, x, y, z, p, f) {
      const G = geo(0), M = new T.Mesh(G, mat(c)); lixo.push(G); M.position.set(x || 0, y || 0, z || 0);
      if (f === undefined) f = 0.045; if (f) { const O = geo(f); lixo.push(O); const o = new T.Mesh(O, casca); o.userData.casca = true; M.add(o); }
      (p || raiz).add(M); return M;
    }
    const forma = (pts) => { if (pts instanceof T.Shape) return pts; const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
    const curva = (pts, reta) => { const v = pts.map((q) => new T.Vector3(q[0], q[1], q[2] || 0)); if (!reta) return new T.CatmullRomCurve3(v, false, "centripetal"); const c = new T.CurvePath(); v.slice(1).forEach((q, i) => c.add(new T.LineCurve3(v[i], q))); return c; };
    const k = {
      C, T, raiz, op, ...tempo, mat, /** Malha com contorno a partir de uma função de geometria. */ geo: malha,
      /** Grupo vazio. */ g: (x, y, z, p) => { const q = new T.Group(); q.position.set(x || 0, y || 0, z || 0); (p || raiz).add(q); return q; },
      /** Caixa. */ b: (w, h, d, c, x, y, z, p, f) => malha((e) => new T.BoxGeometry(w + 2 * e, h + 2 * e, d + 2 * e), c, x, y, z, p, f),
      /** Cilindro em pé: raio de cima, raio de baixo, altura. */ c: (a, r, h, c, x, y, z, p, f, n) => malha((e) => new T.CylinderGeometry(a ? a + e : e * 0.6, r + e, h + 2 * e, n || 32), c, x, y, z, p, f),
      /** Disco de frente para a câmera. */ d: (r, h, c, x, y, z, p, f, n) => { const M = malha((e) => new T.CylinderGeometry(r + e, r + e, h + 2 * e, n || 36).rotateX(Math.PI / 2), c, x, y, z, p, f); return M; },
      /** Esfera. */ s: (r, c, x, y, z, p, f) => malha((e) => new T.SphereGeometry(r + e, 24, 16), c, x, y, z, p, f),
      /** Anel de frente para a câmera; arco em radianos. */ t: (R, r, c, x, y, z, p, arco, f) => malha((e) => new T.TorusGeometry(R, r + e, 12, 48, arco || Math.PI * 2), c, x, y, z, p, f),
      /** Extrusão de um polígono ou Shape, de frente. */ e: (pts, d, c, x, y, z, p, f) => { const s = forma(pts); return malha((e) => { const G = new T.ExtrudeGeometry(s, e ? { depth: d, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelSegments: 1, curveSegments: 20 } : { depth: d, bevelEnabled: false, curveSegments: 20 }); G.translate(0, 0, -d / 2); return G; }, c, x, y, z, p, f); },
      /** Tubo por pontos; reta = sem suavizar. */ u: (pts, r, c, p, reta, f) => { const q = curva(pts, reta), M = malha((e) => new T.TubeGeometry(q, reta ? pts.length * 12 : 64, r + e, 8, false), c, 0, 0, 0, p, f); M.userData.curva = q; return M; },
      /** Desenha um tubo até e (0 a 1). */ traca: (M, e) => { [M, ...M.children].forEach((x) => { if (x.geometry) { const n = x.geometry.index.count; x.geometry.setDrawRange(0, Math.round((n * lim(e)) / 48) * 48); } }); M.visible = e > 0.001; },
      cor: (M, c, a) => { M.material = mat(c, a); return M; },
      r: (M, x, y, z) => { M.rotation.set(x || 0, y || 0, z || 0); return M; },
      esc: (M, v) => { M.visible = v > 0.001; M.scale.setScalar(Math.max(0.001, v)); return M; },
      escY: (M, v) => { M.visible = v > 0.001; M.scale.y = Math.max(0.001, v); return M; },
      escX: (M, v) => { M.visible = v > 0.001; M.scale.x = Math.max(0.001, v); return M; },
      /** Superfície com desenho 2D: pinta(ctx, w, h, dado). Devolve malha com .desenha(dado). */
      tela: (w, h, pinta, x, y, z, p, res) => {
        const R = res || 150, cw = Math.max(2, Math.round(w * R)), ch = Math.max(2, Math.round(h * R)), cv = semTela ? null : document.createElement("canvas"); if (cv) { cv.width = cw; cv.height = ch; }
        const tx = cv ? new T.CanvasTexture(cv) : new T.DataTexture(new Uint8Array(4), 1, 1, T.RGBAFormat); tx.minFilter = T.LinearFilter; tx.generateMipmaps = false;
        const G = new T.PlaneGeometry(w, h), m = new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.FrontSide }), M = new T.Mesh(G, m); M.userData.tela = true; lixo.push(G, m, tx); M.position.set(x || 0, y || 0, z || 0); (p || raiz).add(M);
        let ult; M.userData.dado = ""; const faz = (v) => { if (cv) { const q = cv.getContext("2d"); q.clearRect(0, 0, cw, ch); q.save(); pinta(q, cw, ch, v); q.restore(); tx.needsUpdate = true; } };
        M.desenha = (v) => { const s = typeof v === "object" ? JSON.stringify(v) : String(v); if (s !== M.userData.dado) { M.userData.dado = s; ult = v; faz(v); } return M; };
        textos.push(() => faz(ult)); return M;
      },
      /** Texto sobre uma superfície w × h. o: cor, fundo, peso, alinha ("center" ou "left"), tam (fração da altura). .escreve(texto) troca. */
      x: (s, w, h, x, y, z, p, o) => {
        o = o || {}; const M = k.tela(w, h, (q, cw, ch, v) => {
          if (o.fundo) { q.fillStyle = hex(o.fundo); q.fillRect(0, 0, cw, ch); }
          const ls = String(v).split("\n"), F = (n) => `${o.peso || 700} ${n}px ${FONTE}`; let f = (ch * (o.tam || 0.62)) / ls.length; q.font = F(100); const lg = Math.max(1, ...ls.map((l) => q.measureText(l).width)) / 100; f = Math.min(f, (cw * 0.92) / lg);
          q.font = F(f); q.fillStyle = hex(o.cor || "tinta"); q.textBaseline = "middle"; q.textAlign = o.alinha || "center"; ls.forEach((l, i) => q.fillText(l, o.alinha === "left" ? cw * 0.04 : cw / 2, ch / 2 + (i - (ls.length - 1) / 2) * f * 1.18 + f * 0.04));
        }, x, y, z, p, o.res); M.escreve = M.desenha; M.desenha(s); return M;
      },
      /** Linhas de texto fingidas numa face: n barras, com a última mais curta. */
      linhas: (n, w, h, x, y, z, p, c) => { const q = k.g(x, y, z, p); q.barras = Array.from({ length: n }, (_, i) => { const l = w * (i === n - 1 ? 0.55 : 0.86 + 0.14 * tempo.ac(i, 4)), M = new T.Mesh(new T.PlaneGeometry(l, Math.min(0.09, (h / n) * 0.42)), plano(c || "corpo")); M.position.set(-w / 2 + l / 2, h / 2 - ((i + 0.5) * h) / n, 0); M.userData.l = l; q.add(M); lixo.push(M.geometry); return M; }); q.ate = (e) => q.barras.forEach((M, i) => { const v = lim(e * n - i); M.visible = v > 0.001; M.scale.x = Math.max(0.001, v); M.position.x = -w / 2 + (M.userData.l * v) / 2; }); return q; },
      /** Placa plana sem contorno (tinta impressa). */ pl: (w, h, c, x, y, z, p) => { const G = new T.PlaneGeometry(w, h), M = new T.Mesh(G, plano(c)); lixo.push(G); M.position.set(x, y, z); (p || raiz).add(M); return M; },
      // Dois números no formato "de → para". Um número só vale como chegada; sem número, fica o padrão.
      par: (padrao) => {
        const ler = (s) => (s.match(/-?\d+(?:[.,]\d+)?/g) || []).map((n) => parseFloat(n.replace(",", "."))), n = ler(k.txt(padrao));
        return n.length > 1 ? n.slice(0, 2) : n.length ? [0, n[0]] : ler(padrao);
      },
      padroes: {}, txt: (padrao) => (k.padroes.texto === undefined && (k.padroes.texto = padrao), op.texto === undefined || op.texto === "" ? padrao : String(op.texto)), val: (padrao) => (k.padroes.valor === undefined && (k.padroes.valor = padrao), op.valor === undefined || op.valor === null || op.valor === "" || !Number.isFinite(Number(op.valor)) ? padrao : Number(op.valor)),
    };
    k.usadas = usadas; k.fonte = FONTE; k.lixo = lixo; k.textos = textos; return k;
  }

  /** Traço de cada item: o pedido ou o padrão do tema. Todos nascem lisos; só o castor nasce no traço INTEIRO. */
  const qualTraco = (id, op) => { const v = op.traco || (id === "3d-geral-mascote" ? "inteiro" : "liso"); if (v !== "liso" && !g.InteiroTraco3D.nomes.includes(v)) throw erro(`o traço "${v}" não existe. Opções: ${g.InteiroTraco3D.nomes.join(", ")}, liso.`); return v; };
  /** Cria um objeto. opcoes: tema, traco, cores, texto, valor, giro, inclinacao, aproximar, velocidade. */
  function criar(id, opcoes) {
    const def = registro[id]; if (!def) throw erro(`"${id}" não existe. Consulte InteiroObjetos3D.ids().`);
    if (def.item) return def.item(id, { ...(opcoes || {}) }); // Item com pintor próprio, como o castor.
    const op = { ...(opcoes || {}) }, k = contexto(op); Object.assign(k, g.InteiroModelos3D ? g.InteiroModelos3D(k) : {});
    const mover = def(k), v = Number(op.velocidade) || 1, o = { id, k, traco: qualTraco(id, op), raiz: k.raiz, giro: op.giro === undefined || op.giro === "" ? (k.giro === undefined ? -22 : k.giro) : Number(op.giro), duracao: (k.duracao || 4) / v };
    o.pose = (t) => { mover(Math.max(0, t) * v); return o; };
    // Enquadramento: caixa que contém o objeto nas poses principais, medida uma vez.
    const B = new T.Box3(), b = new T.Box3(), pt = new T.Vector3();
    (k.enquadra || [0.9, 1.6, 2.4, 3.2, 4]).forEach((t) => { mover(t); k.raiz.updateMatrixWorld(true); k.raiz.traverseVisible((M) => { if (!M.geometry || M.userData.casca || M.userData.fora) return; let q = M; while (q) { if (q.userData.fora) return; q = q.parent; } if (!M.geometry.boundingBox) M.geometry.computeBoundingBox(); b.copy(M.geometry.boundingBox).applyMatrix4(M.matrixWorld); if (Math.abs(b.max.x - b.min.x) > 0.005 || b.max.y - b.min.y > 0.005) B.union(b); }); });
    if (B.isEmpty()) B.set(new T.Vector3(-1, 0, -1), new T.Vector3(1, 2, 1)); B.getCenter(pt); o.centro = pt.clone(); B.getSize(pt); o.tamanho = pt.clone(); mover(0); o.pronto = Promise.all([fontes, op.espera]).then(() => o);
    o.destruir = () => { vivos.delete(o); k.lixo.forEach((x) => x.dispose && x.dispose()); k.raiz.clear(); };
    vivos.add(o); return o;
  }

  let R = null, cena, cam, luzes;
  function preparar() {
    R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); cena = new T.Scene(); cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
    const amb = new T.AmbientLight(0xffffff, 0.45); cena.add(amb); const sol = new T.DirectionalLight(0xffffff, 0.65); sol.position.set(-3, 6, 5); cena.add(sol); luzes = [amb, sol];
  }
  /** Pinta o objeto no instante t dentro de um <canvas>. Um renderizador serve todos os canvas da página. */
  function pintar(canvas, o, t, vista) {
    if (o.pintar) return o.pintar(canvas, t, vista || {});
    if (!R) preparar(); vista = vista || {}; const w = canvas.width, h = canvas.height, op = o.k.op; if (!w || !h) return;
    // O traço decide linha a linha: em telas pequenas, desenha maior e reduz.
    const solto = o.traco !== "liso", ss = solto ? Math.min(2, Math.max(1, 1100 / w)) : 1, W = Math.round(w * ss), H = Math.round(h * ss), s = R.getSize(new T.Vector2()); if (s.x !== W || s.y !== H) R.setSize(W, H, false);
    o.pose(t); const asp = w / h, el = ((vista.inclinacao === undefined ? (op.inclinacao === undefined || op.inclinacao === "" ? 22 : Number(op.inclinacao)) : vista.inclinacao) * Math.PI) / 180, gi = ((vista.giro === undefined ? o.giro : vista.giro) * Math.PI) / 180, z = o.tamanho, zoom = Number(vista.aproximar || op.aproximar) || 1, tg = Math.tan(Math.PI / 12);
    const larg = Math.abs(z.x * Math.cos(gi)) + Math.abs(z.z * Math.sin(gi)), prof = Math.abs(z.z * Math.cos(gi)) + Math.abs(z.x * Math.sin(gi)), alt = z.y * Math.cos(el) + prof * Math.sin(el), dist = (Math.max(alt / 2 / tg, larg / 2 / (tg * asp)) * 1.14 + prof / 2) / zoom;
    const piv = new T.Group(); piv.position.set(0, 0, 0); piv.rotation.y = gi; o.raiz.position.set(-o.centro.x, -o.centro.y, -o.centro.z); piv.add(o.raiz); cena.add(piv);
    cam.aspect = asp; cam.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    const vazado = vista.fundo === false || op.fundo === false;
    if (solto) g.InteiroTraco3D.pintar(R, cena, cam, o, { traco: o.traco, luzes, dist, alt: 2 * dist * tg, t, vazado }); else { R.setClearColor(o.k.C.fundo, vazado ? 0 : 1); R.render(cena, cam); }
    cena.remove(piv); piv.remove(o.raiz);
    const q = canvas.getContext("2d"); q.clearRect(0, 0, w, h); q.drawImage(R.domElement, 0, 0, w, h);
  }
  /** Texto usa a fonte do IDS: quando ela carrega, as superfícies são redesenhadas. */
  const fontes = semTela || !document.fonts ? Promise.resolve() : Promise.all([500, 600, 700, 800].map((p) => document.fonts.load(`${p} 40px Recursive`))).catch(() => {}).then(() => vivos.forEach((o) => o.k.textos.forEach((f) => f())));

  const definir = (tema, mapa) => Object.entries(mapa).forEach(([n, f]) => { registro[`3d-${tema}-${n}`] = f; });
  /** Para quem monta um mundo com várias peças (inteiro-cena-3d.js): as formas com material e contorno, e o renderizador da página. */
  const oficina = (opcoes) => { const k = contexto({ ...(opcoes || {}) }); return Object.assign(k, g.InteiroModelos3D ? g.InteiroModelos3D(k) : {}); };
  const renderizador = () => { if (!R) preparar(); return R; };
  g.InteiroObjetos3D = Object.freeze({ criar, pintar, definir, fontes, oficina, renderizador, ids: () => Object.keys(registro), registro });
})(typeof window === "undefined" ? globalThis : window);
