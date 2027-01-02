// INTEIRO Objetos 3D — motor. Three.js r128 (cópia fixada em vendor/).
// Um objeto é { raiz, pose(t, vida) }: a pose depende só do tempo, então qualquer quadro pode ser pedido em qualquer ordem.
// vida é o tempo desde que o objeto entrou, e não para: serve ao que continua depois do gesto (ventoinha, luz que pisca).
//
// O traço padrão é "estudio": material com reflexo, canto chanfrado, luz de três pontos e sombra projetada, sem contorno.
// "contorno" (antes, "liso") é a cor chapada em três degraus com casca invertida. Os traços de gravura partem dele.
(function (g) {
  "use strict";
  const T = g.THREE, { paleta, tempo } = g.InteiroPaleta, { lim } = tempo, registro = {}, vivos = new Set();
  const erro = (m) => new Error(`INTEIRO Objetos 3D: ${m}`), semTela = typeof document === "undefined";
  const FONTE = "Recursive, 'INTEIRO Sans', system-ui, sans-serif";
  const rampa = new T.DataTexture(new Uint8Array([136, 136, 136, 255, 204, 204, 204, 255, 255, 255, 255, 255]), 3, 1, T.RGBAFormat);
  rampa.minFilter = rampa.magFilter = T.NearestFilter; rampa.needsUpdate = true;

  /** Como cada papel de cor reage à luz. O que não está aqui é plástico fosco. */
  const ACABAMENTO = {
    metal: { metalness: 0.85, roughness: 0.3, envMapIntensity: 1.1 }, ouro: { metalness: 0.7, roughness: 0.28, envMapIntensity: 0.95 }, madeira: { roughness: 0.72, envMapIntensity: 0.25 },
    papel: { roughness: 0.85, envMapIntensity: 0.3 }, branco: { roughness: 0.8, envMapIntensity: 0.32 }, base: { metalness: 0.35, roughness: 0.42, envMapIntensity: 0.6 }, corpo: { metalness: 0.25, roughness: 0.42, envMapIntensity: 0.6 },
    tinta: { roughness: 0.35, metalness: 0.2, envMapIntensity: 0.5 }, plastico: { metalness: 0.04, roughness: 0.42, envMapIntensity: 0.5 },
  };
  /** Cor do catálogo para o espaço linear, em que a luz do estúdio é calculada. */
  const linear = (c) => new T.Color(c).convertSRGBToLinear();

  function contexto(op, traco) {
    const est = traco === "estudio", partes = {}, cortados = new Set(); let corte = null;
    const C = paleta(op.tema, op.cores), raiz = new T.Group(), mats = new Map(), textos = [], lixo = [];
    const usadas = new Set(), papel = (c) => String(c).replace(/-(luz|sombra)$/, ""), hex = (c) => (C[c] && usadas.add(papel(c)), C[c] || c), casca = new T.MeshBasicMaterial({ color: C.contorno, side: T.BackSide }); lixo.push(casca);
    const mat = (c, a) => { const k = `${est ? c : hex(c)}|${a === undefined ? 1 : a.toFixed(2)}`; if (!mats.has(k)) { const m = est ? new T.MeshStandardMaterial({ side: T.DoubleSide, ...(ACABAMENTO[papel(c)] || ACABAMENTO.plastico) }) : new T.MeshToonMaterial({ gradientMap: rampa, side: T.DoubleSide }); m.color.copy(tinta(c)); cortados.add(m); if (a !== undefined && a < 1) { m.transparent = true; m.opacity = a; m.depthWrite = false; } mats.set(k, m); lixo.push(m); } return mats.get(k); };
    const plano = (c) => { const k = `p${hex(c)}`; if (!mats.has(k)) { const m = new T.MeshBasicMaterial({ side: T.DoubleSide }); m.color.copy(tinta(c)); cortados.add(m); mats.set(k, m); lixo.push(m); } return mats.get(k); };
    /** Material sob medida, a partir de um papel de cor: k.acab("metal", { roughness: 0.2 }) ou, com luz própria, k.acab("apoio", { brilho: 1 }). Fora do estúdio, é o material comum. */
    const acab = (c, o = {}) => { if (!est) return mat(c); const { brilho, ...q } = o, chave = `a${c}|${JSON.stringify(o)}`; if (!mats.has(chave)) { const m = new T.MeshStandardMaterial({ side: T.DoubleSide, ...(ACABAMENTO[papel(c)] || ACABAMENTO.plastico), ...q }); m.color.copy(tinta(c)); if (brilho) { m.emissive.copy(tinta(c)); m.emissiveIntensity = brilho; } if (q.opacity < 1) { m.transparent = true; m.depthWrite = false; } cortados.add(m); mats.set(chave, m); lixo.push(m); } return mats.get(chave); };
    const tinta = (c) => (est ? linear(hex(c)) : new T.Color(hex(c)));
    /** Malha com contorno. geo(f) recebe a folga do contorno; f = 0 é a própria forma. No estúdio não há contorno: quem separa a peça do fundo é a luz. */
    function malha(geo, c, x, y, z, p, f) {
      const G = geo(0), M = new T.Mesh(G, c && c.isMaterial ? c : mat(c)); lixo.push(G); M.castShadow = M.receiveShadow = est; M.position.set(x || 0, y || 0, z || 0);
      if (f === undefined) f = 0.045; if (f && !est) { const O = geo(f); lixo.push(O); const o = new T.Mesh(O, casca); o.userData.casca = true; M.add(o); }
      (p || raiz).add(M); return M;
    }
    const forma = (pts) => { if (pts instanceof T.Shape) return pts; const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
    const curva = (pts, reta) => { const v = pts.map((q) => new T.Vector3(q[0], q[1], q[2] || 0)); if (!reta) return new T.CatmullRomCurve3(v, false, "centripetal"); const c = new T.CurvePath(); v.slice(1).forEach((q, i) => c.add(new T.LineCurve3(v[i], q))); return c; };
    // Geometria do estúdio: canto chanfrado em toda aresta, que é onde a luz pega.
    const retangulo = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
    const bloco = (w, h, d, r, n) => { const m = Math.min(w, h, d); if (m < 0.03) return new T.BoxGeometry(w, h, d); r = Math.min(r === undefined ? 0.07 : r, Math.min(w, h) / 2 - 1e-4); const b = Math.min(0.07, m * 0.24, r); const G = new T.ExtrudeGeometry(retangulo(w - 2 * b, h - 2 * b, Math.max(0.004, r - b)), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: n || 2, curveSegments: n ? 8 : 3 }); G.translate(0, 0, -(d - 2 * b) / 2); return G; };
    const torno = (a, r, h, n) => { const c = Math.min(0.06, h * 0.22, Math.max(a, r) * 0.2), y = h / 2, q = a > c * 1.5 ? [[a, y - c], [a, y - c], [a - c * 0.3, y - c * 0.3], [a - c, y], [a - c, y], [0, y]] : [[a, y], [a, y], [0, y]], p = r > c * 1.5 ? [[0, -y], [r - c, -y], [r - c, -y], [r - c * 0.3, -y + c * 0.3], [r, -y + c], [r, -y + c]] : [[0, -y], [r, -y], [r, -y]]; return new T.LatheGeometry([...p, ...q].map((v) => new T.Vector2(Math.max(0, v[0]), v[1])), n); };
    /**
     * Parte com nome: um grupo que aceita rótulo, câmera, destaque e separação. para: [x, y, z], até onde ela vai na vista explodida; ordem: a da montagem.
     * Devolve o grupo em que as peças da parte entram.
     */
    const parte = (nome, x, y, z, para, p) => { const fora = k.g(0, 0, 0, p), dentro = k.g(x, y, z, fora); partes[nome] = { nome, no: dentro, fora, para: para || null, ordem: Object.keys(partes).length }; return dentro; };
    const k = {
      C, T, raiz, op, ...tempo, mat, acab, parte, partes, estudio: est, traco, linear: tinta,
      /** Caixa com cantos redondos e chanfro, para modelo principal. */ cx: (w, h, d, c, x, y, z, p, r, n) => malha((e) => (est ? bloco(w, h, d, r, n || 3) : new T.BoxGeometry(w + 2 * e, h + 2 * e, d + 2 * e)), c, x, y, z, p),
      /** Muitas cópias de uma forma num desenho só. lugares: [x, y, z, rx, ry, rz, escala]. */
      muitos: (geo, c, lugares, p) => { const I = new T.InstancedMesh(geo, c && c.isMaterial ? c : mat(c), lugares.length), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(); I.poe = (i, l) => { E.set(l[3] || 0, l[4] || 0, l[5] || 0); M4.compose(V.set(l[0], l[1], l[2]), Q.setFromEuler(E), S.setScalar(l[6] === undefined ? 1 : Math.max(1e-4, l[6]))); I.setMatrixAt(i, M4); I.instanceMatrix.needsUpdate = true; }; lugares.forEach((l, i) => I.poe(i, l)); I.castShadow = I.receiveShadow = est; lixo.push(geo); (p || raiz).add(I); geo.computeBoundingBox(); const B = geo.boundingBox.clone(), U = new T.Box3(), b = new T.Box3(); lugares.forEach((_, i) => { I.getMatrixAt(i, M4); U.union(b.copy(B).applyMatrix4(M4)); }); I.userData.limite = U; return I; }, /** Malha com contorno a partir de uma função de geometria. */ geo: malha,
      /** Grupo vazio. */ g: (x, y, z, p) => { const q = new T.Group(); q.position.set(x || 0, y || 0, z || 0); (p || raiz).add(q); return q; },
      /** Caixa. */ b: (w, h, d, c, x, y, z, p, f) => malha((e) => (est ? bloco(w, h, d) : new T.BoxGeometry(w + 2 * e, h + 2 * e, d + 2 * e)), c, x, y, z, p, f),
      /** Cilindro em pé: raio de cima, raio de baixo, altura. */ c: (a, r, h, c, x, y, z, p, f, n) => malha((e) => (est && !n ? torno(a, r, h, 48) : new T.CylinderGeometry(a ? a + e : e * 0.6, r + e, h + 2 * e, n || 32)), c, x, y, z, p, f),
      /** Disco de frente para a câmera. */ d: (r, h, c, x, y, z, p, f, n) => { const M = malha((e) => (est && !n ? torno(r, r, h, 56) : new T.CylinderGeometry(r + e, r + e, h + 2 * e, n || 36)).rotateX(Math.PI / 2), c, x, y, z, p, f); return M; },
      /** Esfera. */ s: (r, c, x, y, z, p, f) => malha((e) => new T.SphereGeometry(r + e, est ? 40 : 24, est ? 28 : 16), c, x, y, z, p, f),
      /** Anel de frente para a câmera; arco em radianos. */ t: (R, r, c, x, y, z, p, arco, f) => malha((e) => new T.TorusGeometry(R, r + e, est ? 20 : 12, est ? 80 : 48, arco || Math.PI * 2), c, x, y, z, p, f),
      /** Extrusão de um polígono ou Shape, de frente. */ e: (pts, d, c, x, y, z, p, f) => { const s = forma(pts); const b = est ? Math.min(0.035, d * 0.24) : 0; return malha((e) => { if (b > 0.004) { const G = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 24 }); G.translate(0, 0, -(d - 2 * b) / 2); return G; } const G = new T.ExtrudeGeometry(s, e ? { depth: d, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelSegments: 1, curveSegments: 20 } : { depth: d, bevelEnabled: false, curveSegments: 20 }); G.translate(0, 0, -d / 2); return G; }, c, x, y, z, p, f); },
      /** Tubo por pontos; reta = sem suavizar. */ u: (pts, r, c, p, reta, f) => { const q = curva(pts, reta), lados = est ? 16 : 8, M = malha((e) => new T.TubeGeometry(q, reta ? pts.length * 12 : 64, r + e, lados, false), c, 0, 0, 0, p, f); M.userData.curva = q; return M; },
      /** Desenha um tubo até e (0 a 1). */ traca: (M, e) => { [M, ...M.children].forEach((x) => { if (x.geometry) { const n = x.geometry.index.count; const v = 6 * (x.geometry.parameters && x.geometry.parameters.radialSegments || 8); x.geometry.setDrawRange(0, Math.round((n * lim(e)) / v) * v); } }); M.visible = e > 0.001; },
      cor: (M, c, a) => { M.material = mat(c, a); return M; },
      r: (M, x, y, z) => { M.rotation.set(x || 0, y || 0, z || 0); return M; },
      esc: (M, v) => { M.visible = v > 0.001; M.scale.setScalar(Math.max(0.001, v)); return M; },
      escY: (M, v) => { M.visible = v > 0.001; M.scale.y = Math.max(0.001, v); return M; },
      escX: (M, v) => { M.visible = v > 0.001; M.scale.x = Math.max(0.001, v); return M; },
      /** Superfície com desenho 2D: pinta(ctx, w, h, dado). Devolve malha com .desenha(dado). */
      tela: (w, h, pinta, x, y, z, p, res) => {
        const R = res || 150, cw = Math.max(2, Math.round(w * R)), ch = Math.max(2, Math.round(h * R)), cv = semTela ? null : document.createElement("canvas"); if (cv) { cv.width = cw; cv.height = ch; }
        const tx = cv ? new T.CanvasTexture(cv) : new T.DataTexture(new Uint8Array(4), 1, 1, T.RGBAFormat); tx.minFilter = T.LinearFilter; tx.generateMipmaps = false; if (est) tx.encoding = T.sRGBEncoding;
        const G = new T.PlaneGeometry(w, h), m = new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.FrontSide }), M = new T.Mesh(G, m); M.userData.tela = true; lixo.push(G, m, tx); cortados.add(m); M.position.set(x || 0, y || 0, z || 0); (p || raiz).add(M);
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
    /** Corte do objeto: um plano que tira a frente. corta(0) é inteiro; corta(1) tira até o meio. */
    k.corta = (e, B) => { if (e > 0.001 && !corte) { corte = { plano: new T.Plane(), local: new T.Plane(new T.Vector3(0, 0, -1), 0) }; } if (!corte) return; const liga = e > 0.001; corte.local.constant = T.MathUtils.lerp(B.max.z + 0.01, (B.max.z + B.min.z) / 2, Math.max(0, Math.min(1.95, e))); corte.ligado = liga; cortados.forEach((m) => { const tem = Boolean(m.clippingPlanes && m.clippingPlanes.length); if (tem !== liga) { m.clippingPlanes = liga ? [corte.plano] : []; m.clipShadows = true; m.needsUpdate = true; } }); };
    k.assentaCorte = () => { if (corte && corte.ligado) corte.plano.copy(corte.local).applyMatrix4(raiz.matrixWorld); };
    k.usadas = usadas; k.fonte = FONTE; k.lixo = lixo; k.textos = textos; return k;
  }

  /** Traço de cada item: o pedido ou o padrão. Todos nascem no estúdio; só o castor nasce no traço castor. "liso" e "inteiro" são os nomes antigos de "contorno" e "castor". */
  const qualTraco = (id, op) => { const v = op.traco === "liso" ? "contorno" : op.traco === "inteiro" ? "castor" : op.traco || (id === "3d-geral-mascote" ? "castor" : "estudio"); if (v !== "estudio" && v !== "contorno" && !g.InteiroTraco3D.nomes.includes(v)) throw erro(`o traço "${v}" não existe. Opções: estudio, contorno, ${g.InteiroTraco3D.nomes.join(", ")}.`); return v; };
  /** Cria um objeto. opcoes: tema, traco, cores, texto, valor, giro, inclinacao, aproximar, velocidade. */
  function criar(id, opcoes) {
    const def = registro[id]; if (!def) throw erro(`"${id}" não existe. Consulte InteiroObjetos3D.ids().`);
    if (def.item) return def.item(id, { ...(opcoes || {}) }); // Item com pintor próprio, como o castor.
    const op = { ...(opcoes || {}) }, traco = qualTraco(id, op), k = contexto(op, traco); Object.assign(k, g.InteiroModelos3D ? g.InteiroModelos3D(k) : {}, g.InteiroPrincipais3D ? g.InteiroPrincipais3D(k) : {});
    const mover = def(k), v = Number(op.velocidade) || 1, o = { id, k, traco, raiz: k.raiz, partes: k.partes, giro: op.giro === undefined || op.giro === "" ? (k.giro === undefined ? -22 : k.giro) : Number(op.giro), duracao: (k.duracao || 4) / v };
    let aberto = 0;
    o.pose = (t, vida) => { mover(Math.max(0, t) * v, vida === undefined ? Math.max(0, t) : vida); return o; };
    const comPasso = Object.values(k.partes).filter((p) => p.para), janela = 1 / (1 + 0.35 * Math.max(0, comPasso.length - 1));
    /** Vista explodida, de 0 (montado) a 1 (separado). A última parte montada é a primeira a sair. */
    o.separar = (e) => { aberto = lim(e); comPasso.forEach((p, i) => { const q = tempo.io(aberto, (comPasso.length - 1 - i) * 0.35 * janela, janela); p.fora.position.set(p.para[0] * q, p.para[1] * q, p.para[2] * q); }); return o; };
    /** Tira partes da frente para mostrar o que há atrás: { carcaca: 0.5 }, de 0 (no lugar) a 1 (fora). A parte sai pelo caminho da vista explodida. */
    o.tirar = (quanto) => { Object.values(k.partes).forEach((p) => { const e = lim(quanto[p.nome] || 0), d = p.para || [0, 0, 1.6], q = tempo.io(e, 0, 1); if (e || p.tirada) { const b = p.para && comPasso.length > 1 ? p.fora.position : { x: 0, y: 0, z: 0 }; p.fora.position.set(b.x + d[0] * 1.5 * q, b.y + d[1] * 1.5 * q, b.z + d[2] * 1.5 * q); p.fora.scale.setScalar(1 - 0.25 * q); p.fora.visible = e < 0.97; p.tirada = e > 0; } }); return o; };
    /** Corte, de 0 (inteiro) a 1 (sem a metade da frente). Até 1.95, para chegar ao que está no fundo. */ o.cortar = (e) => { k.corta(e, o.limite); return o; };
    o.verbos = { separar: comPasso.length > 1, cortar: traco === "estudio" };
    // Enquadramento: caixa que contém o objeto nas poses principais, medida uma vez.
    const B = new T.Box3(), b = new T.Box3(), pt = new T.Vector3();
    (k.enquadra || [0.9, 1.6, 2.4, 3.2, 4]).forEach((t) => { mover(t, t); k.raiz.updateMatrixWorld(true); k.raiz.traverseVisible((M) => { if (!M.geometry || M.userData.casca || M.userData.fora) return; let q = M; while (q) { if (q.userData.fora) return; q = q.parent; } if (!M.geometry.boundingBox) M.geometry.computeBoundingBox(); b.copy(M.userData.limite || M.geometry.boundingBox).applyMatrix4(M.matrixWorld); if (Math.abs(b.max.x - b.min.x) > 0.005 || b.max.y - b.min.y > 0.005) B.union(b); }); });
    if (B.isEmpty()) B.set(new T.Vector3(-1, 0, -1), new T.Vector3(1, 2, 1)); o.limite = B.clone(); B.getCenter(pt); o.centro = pt.clone(); B.getSize(pt); o.tamanho = pt.clone(); mover(0, 0); o.centroDaParte = medeParte(o); o.pronto = Promise.all([fontes, op.espera]).then(() => o);
    o.destruir = () => { vivos.delete(o); k.lixo.forEach((x) => x.dispose && x.dispose()); k.raiz.clear(); };
    vivos.add(o); return o;
  }

  /** Centro e tamanho de uma parte, no espaço do objeto, na pose em que ele está. */
  const medeParte = (o) => (nome) => { if (nome === null) return { ...o.centro, w: o.tamanho.x, h: o.tamanho.y, d: o.tamanho.z }; const p = o.partes[nome]; if (!p) return null; const B = new T.Box3(), b = new T.Box3(), inv = new T.Matrix4(), M4 = new T.Matrix4(); o.raiz.updateMatrixWorld(true); inv.copy(o.raiz.matrixWorld).invert(); p.no.traverse((M) => { if (!M.geometry || M.userData.casca) return; if (!M.geometry.boundingBox) M.geometry.computeBoundingBox(); b.copy(M.userData.limite || M.geometry.boundingBox).applyMatrix4(M4.multiplyMatrices(inv, M.matrixWorld)); B.union(b); }); if (B.isEmpty()) return null; const c = B.getCenter(new T.Vector3()), z = B.getSize(new T.Vector3()), q = p.ancora || [0, 0, 0]; return { x: c.x + q[0], y: c.y + q[1], z: c.z + q[2], w: z.x, h: z.y, d: z.z }; };

  // ---------- Estúdio: reflexo, luz de três pontos e sombra ----------
  /** Luz de cada cenário. sol: a principal, de lado e de cima; recorte: por trás; sombra: quanto ela escurece o chão. */
  const LUZES = {
    estudio: { sol: [-4, 8, 6], forca: 1.25, cor: "sol", recorte: 1.15, corRecorte: "principal", ambiente: 0.06, sombra: 0.5 },
    bancada: { sol: [-6, 6.5, 5], forca: 1.3, cor: "ouro-luz", recorte: 0.7, corRecorte: "destaque", ambiente: 0.08, sombra: 0.55 },
    "sala-de-maquinas": { sol: [-4, 8, 6], forca: 1.1, cor: "azul-luz", recorte: 1.3, corRecorte: "azul", ambiente: 0.05, sombra: 0.55 },
    "grade-tecnica": { sol: [-4, 8, 6], forca: 1.2, cor: "sol", recorte: 1.3, corRecorte: "principal", ambiente: 0.05, sombra: 0.5 },
    papel: { sol: [-4, 9, 6], forca: 1.15, cor: "sol", recorte: 0.4, corRecorte: "ouro-luz", ambiente: 0.28, sombra: 0.3 },
    palco: { sol: [-1, 11, 4], forca: 1.5, cor: "suave", recorte: 1.6, corRecorte: "principal", ambiente: 0.02, sombra: 0.6 },
  };
  let reflexo = null;
  /** O que o metal reflete: uma sala escura com painéis de luz, nas cores da casa. */
  function ambiente() {
    if (reflexo) return reflexo; if (!R) preparar(); const C = paleta("noite"), sala = new T.Scene(), pan = (c, x, y, z, w, h, f) => { const M = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f), side: T.DoubleSide })); M.position.set(x, y, z); M.lookAt(0, 0, 0); sala.add(M); };
    sala.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: C.fundo, side: T.BackSide }))); pan(C.branco, -5, 7, 5, 6, 4, 5); pan(C.principal, 8, 2, -3, 3, 8, 5); pan(C["destaque-luz"], -8, 1, -4, 2, 7, 5); pan(C.branco, 3, 6, 8, 5, 1.5, 3);
    const p = new T.PMREMGenerator(R); reflexo = p.fromScene(sala, 0.04).texture; p.dispose(); return reflexo;
  }
  /** Monta a luz de um cenário numa cena do Three.js. alcance: meia largura que a sombra cobre. */
  function estudio(onde, nome, alcance) {
    const L = LUZES[nome] || LUZES.estudio, C = paleta("noite"), q = (c) => linear(c === "sol" ? C.branco : C[c]), sol = new T.DirectionalLight(q(L.cor), L.forca), rim = new T.DirectionalLight(q(L.corRecorte), L.recorte), amb = new T.AmbientLight(0xffffff, L.ambiente);
    onde.environment = ambiente(); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.02; onde.add(sol, sol.target, rim, rim.target, amb);
    /** Aponta a luz para o ponto (x, y, z), com força relativa. */
    const mira = (x, y, z, r, pulso) => { const n = r / 5; sol.position.set(x + L.sol[0] * n, y + L.sol[1] * n, z + L.sol[2] * n); sol.target.position.set(x, y, z); rim.position.set(x + 6 * n, y + 3 * n, z - 6 * n); rim.target.position.set(x, y, z); const c = sol.shadow.camera; if (c.right !== r * 1.5) { Object.assign(c, { left: -r * 1.5, right: r * 1.5, top: r * 1.5, bottom: -r * 1.5, near: 0.1, far: r * 8 }); c.updateProjectionMatrix(); } sol.shadow.normalBias = 0.004 * r; const k = 1 + (pulso || 0); sol.intensity = L.forca * (1 + (k - 1) * 0.35); rim.intensity = L.recorte * k; };
    mira(0, 0, 0, alcance || 5, 0); return { sol, rim, amb, mira, sombra: L.sombra };
  }
  /** Chão que só mostra a sombra. */
  const chao = (opacidade, lado) => { const M = new T.Mesh(new T.PlaneGeometry(lado || 60, lado || 60), new T.ShadowMaterial({ opacity: opacidade })); M.rotation.x = -Math.PI / 2; M.receiveShadow = true; M.userData.chao = true; return M; };
  /** O renderizador é um só na página: cada jeito de desenhar deixa o modo dele. */
  const modo = (est) => { R.outputEncoding = est ? T.sRGBEncoding : T.LinearEncoding; R.shadowMap.enabled = est; R.localClippingEnabled = est; };
  const estudios = new Map();
  const estudioDe = (nome) => { if (!estudios.has(nome)) { const c = new T.Scene(), l = estudio(c, nome, 5), f = chao(l.sombra, 60); c.add(f); estudios.set(nome, { cena: c, luz: l, chao: f }); } return estudios.get(nome); };

  let R = null, cena, cam, luzes;
  function preparar() {
    R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.shadowMap.type = T.PCFSoftShadowMap; cena = new T.Scene(); cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
    const amb = new T.AmbientLight(0xffffff, 0.45); cena.add(amb); const sol = new T.DirectionalLight(0xffffff, 0.65); sol.position.set(-3, 6, 5); cena.add(sol); luzes = [amb, sol];
  }
  /** Pinta o objeto no instante t dentro de um <canvas>. Um renderizador serve todos os canvas da página. */
  function pintar(canvas, o, t, vista) {
    if (o.pintar) return o.pintar(canvas, t, vista || {});
    if (!R) preparar(); vista = vista || {}; const w = canvas.width, h = canvas.height, op = o.k.op; if (!w || !h) return;
    // O traço decide linha a linha: em telas pequenas, desenha maior e reduz.
    const est = o.traco === "estudio", solto = !est && o.traco !== "contorno", ss = solto ? Math.min(2, Math.max(1, 1100 / w)) : 1, W = Math.round(w * ss), H = Math.round(h * ss), s = R.getSize(new T.Vector2()); if (s.x !== W || s.y !== H) R.setSize(W, H, false);
    modo(est); o.pose(t, vista.vida); const rec = vista.recorte, asp = rec ? vista.proporcao : w / h, el = ((vista.inclinacao === undefined ? (op.inclinacao === undefined || op.inclinacao === "" ? 22 : Number(op.inclinacao)) : vista.inclinacao) * Math.PI) / 180, gi = ((vista.giro === undefined ? o.giro : vista.giro) * Math.PI) / 180, z = o.tamanho, zoom = Number(vista.aproximar || op.aproximar) || 1, tg = Math.tan(Math.PI / 12);
    const larg = Math.abs(z.x * Math.cos(gi)) + Math.abs(z.z * Math.sin(gi)), prof = Math.abs(z.z * Math.cos(gi)) + Math.abs(z.x * Math.sin(gi)), alt = z.y * Math.cos(el) + prof * Math.sin(el), dist = (Math.max(alt / 2 / tg, larg / 2 / (tg * asp)) * 1.14 + prof / 2) / zoom;
    const piv = new T.Group(); piv.position.set(0, 0, 0); piv.rotation.y = gi; o.raiz.position.set(-o.centro.x, -o.centro.y, -o.centro.z); piv.add(o.raiz); const E = est ? estudioDe(vista.cenario || op.cenario || "estudio") : null, onde = est ? E.cena : cena; onde.add(piv);
    cam.aspect = asp; cam.position.set(0, Math.sin(el) * dist, Math.cos(el) * dist); cam.lookAt(0, 0, 0); if (rec) cam.setViewOffset(W / rec[2], H / rec[3], (rec[0] * W) / rec[2], (rec[1] * H) / rec[3], W, H); cam.updateProjectionMatrix(); // recorte: só um pedaço do desenho, para o mergulho da câmera
    if (est) { piv.updateMatrixWorld(true); o.k.assentaCorte(); const r = Math.max(z.x, z.y, z.z) * 0.75; E.luz.mira(0, 0, 0, r, vista.pulso); E.chao.position.y = o.limite.min.y - o.centro.y - 0.005; E.chao.visible = vista.sombra !== false && op.sombra !== false && !o.k.flutua; }
    const vazado = vista.fundo === false || op.fundo === false;
    if (solto) g.InteiroTraco3D.pintar(R, cena, cam, o, { traco: o.traco, luzes, dist, alt: 2 * dist * tg, t, vazado }); else { R.setClearColor(o.k.C.fundo, vazado ? 0 : 1); R.render(onde, cam); }
    onde.remove(piv); piv.remove(o.raiz);
    if (rec) cam.clearViewOffset(); const q = canvas.getContext("2d"); q.clearRect(0, 0, w, h); q.drawImage(R.domElement, 0, 0, w, h);
  }
  /**
   * Onde uma parte do objeto cai no desenho de pintar: { x, y, w, h, z, alto } em fração do quadro (nome null é o objeto inteiro), com 0, 0 no centro e y para baixo.
   * Não usa WebGL: a cena chama a cada quadro para prender rótulo, medidor e câmera.
   */
  function projetar(o, nome, t, vista) {
    vista = vista || {}; o.pose(t, vista.vida); const p = o.centroDaParte(nome); if (!p) return null; const op = o.k.op, asp = vista.proporcao || 1, rad = Math.PI / 180, el = (vista.inclinacao === undefined ? (op.inclinacao === undefined || op.inclinacao === "" ? 22 : Number(op.inclinacao)) : vista.inclinacao) * rad, gi = (vista.giro === undefined ? o.giro : vista.giro) * rad, z = o.tamanho, zoom = Number(vista.aproximar || op.aproximar) || 1, tg = Math.tan(Math.PI / 12);
    const larg = Math.abs(z.x * Math.cos(gi)) + Math.abs(z.z * Math.sin(gi)), prof = Math.abs(z.z * Math.cos(gi)) + Math.abs(z.x * Math.sin(gi)), alt = z.y * Math.cos(el) + prof * Math.sin(el), dist = (Math.max(alt / 2 / tg, larg / 2 / (tg * asp)) * 1.14 + prof / 2) / zoom;
    const x = p.x - o.centro.x, y = p.y - o.centro.y, d = p.z - o.centro.z, X = x * Math.cos(gi) + d * Math.sin(gi), D = -x * Math.sin(gi) + d * Math.cos(gi), Y = y * Math.cos(el) - D * Math.sin(el), Z = y * Math.sin(el) + D * Math.cos(el), f = 1 / (2 * tg * (dist - Z));
    return { x: (X * f) / asp, y: -Y * f, z: Z, w: ((Math.abs(p.w * Math.cos(gi)) + Math.abs(p.d * Math.sin(gi))) * f) / asp, h: (p.h * Math.cos(el) + p.d * Math.sin(el)) * f, /** Só a altura, sem a profundidade que a câmera vê de cima. */ alto: p.h * Math.cos(el) * f };
  }
  /** Texto usa a fonte do IDS: quando ela carrega, as superfícies são redesenhadas. */
  const fontes = semTela || !document.fonts ? Promise.resolve() : Promise.all([500, 600, 700, 800, 900].map((p) => document.fonts.load(`${p} 40px Recursive`))).catch(() => {}).then(() => vivos.forEach((o) => o.k.textos.forEach((f) => f())));

  const definir = (tema, mapa) => Object.entries(mapa).forEach(([n, f]) => { registro[`3d-${tema}-${n}`] = f; });
  /** Para quem monta um mundo com várias peças (inteiro-cena-3d.js): as formas com material e contorno, e o renderizador da página. */
  const oficina = (opcoes) => { const k = contexto({ ...(opcoes || {}) }, (opcoes || {}).traco || "estudio"); return Object.assign(k, g.InteiroModelos3D ? g.InteiroModelos3D(k) : {}); };
  const renderizador = (est) => { if (!R) preparar(); modo(Boolean(est)); return R; };
  g.InteiroObjetos3D = Object.freeze({ criar, pintar, definir, fontes, oficina, renderizador, projetar, estudio, chao, linear, luzes: LUZES, ids: () => Object.keys(registro), registro });
})(typeof window === "undefined" ? globalThis : window);
