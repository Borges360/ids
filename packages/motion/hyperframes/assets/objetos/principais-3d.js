// INTEIRO Objetos 3D — os modelos principais. Cada um serve a vários itens do catálogo, que só acrescentam a ação.
//
// O que todo modelo principal tem:
//   - canto chanfrado em toda aresta visível (k.cx, k.b, k.e, k.c e k.d já chanfram no estúdio);
//   - três níveis de detalhe: silhueta, partes e pormenores (parafuso, fresta, contato);
//   - dois materiais ou mais, com reflexo (k.acab muda o acabamento de um papel de cor);
//   - partes com nome (k.parte), que aceitam rótulo, câmera, destaque e vista explodida;
//   - proporção conferida no objeto real, sem marca; e nada embaixo: o chão é do cenário, com a base em y = 0.
//
// Um modelo devolve { raiz: grupo, …partes que se movem, vive(vida) }. vive é o que continua depois da ação: discreto e igual em todo render.
(function (g) {
  "use strict";
  const PI = Math.PI, N = (n) => Array.from({ length: n }, (_, i) => i);
  /** Parte com nome, ou um grupo comum quando o modelo entra mais de uma vez no item (só o primeiro leva os nomes). */
  const parte = (k, nomear, nome, x, y, z, para, p) => (nomear ? k.parte(nome, x, y, z, para, p) : k.g(x, y, z, p));
  /** Material que deixa ver atrás; fora do estúdio, o comum com a mesma transparência. */
  const vidro = (k, c, a, o) => (k.estudio ? k.acab(c, { opacity: a, roughness: 0.05, metalness: 0.1, envMapIntensity: 1.4, ...o }) : k.mat(c, a));
  const semSombra = (M) => { M.castShadow = false; return M; };
  /** Quatro cantos, para parafusos e pés. */
  const cantos = (x, y) => [[-x, -y], [x, -y], [-x, y], [x, y]];
  const MODELOS = {
    /** Placa de vídeo de duas ventoinhas, 27 × 12 × 4 cm. Partes: suporte, circuito, chip, dissipador, ventoinhas, carcaca. */
    placaDeVideo: (k) => {
      const T = k.T, q = k.g(0, 1.5, 0), disco = (r, h, c, x, y, z, p) => k.d(r, h, c, x, y, z, p);
      const sup = k.parte("suporte", 0, 0, -0.1, [0, 0, -1.3], q); k.cx(0.07, 2.9, 1.5, k.acab("metal", { roughness: 0.4 }), -3.12, -0.1, 0.25, sup, 0.03); N(3).forEach((i) => k.cx(0.09, 0.26, 0.62, "tinta", -3.13, 0.7 - i * 0.55, 0.3, sup, 0.02)); N(5).forEach((i) => k.b(0.09, 0.05, 0.9, "tinta", -3.13, -0.85 - i * 0.12, 0.25, sup));
      const pl = k.parte("circuito", 0, 0, -0.06, [0, 0, -0.75], q); k.cx(6, 2.3, 0.09, k.acab("apoio-sombra", { roughness: 0.5 }), 0, 0, 0, pl, 0.08);
      k.muitos(new T.BoxGeometry(0.14, 0.14, 0.14), k.acab("corpo", { metalness: 0.5 }), N(15).map((i) => [1.6 + (i % 5) * 0.24, 0.75 - Math.floor(i / 5) * 0.3, 0.12]), pl); k.muitos(new T.CylinderGeometry(0.085, 0.085, 0.2, 20).rotateX(PI / 2), "metal", N(10).map((i) => [-2.6 + (i % 5) * 0.24, 0.75 - Math.floor(i / 5) * 0.32, 0.13]), pl);
      [[-0.95, 0.5], [-0.95, -0.4], [0.95, 0.5], [0.95, -0.4], [-0.35, 0.95], [0.35, 0.95]].forEach(([x, y]) => k.cx(0.36, 0.34, 0.08, "tinta", x, y, 0.09, pl, 0.03)); k.muitos(new T.BoxGeometry(0.045, 0.24, 0.11), "ouro", N(34).map((i) => [-1.7 + i * 0.075, -1.24, 0]), pl); k.cx(0.7, 0.3, 0.34, "tinta", 2.1, 1.2, 0.18, pl, 0.05); k.muitos(new T.CylinderGeometry(0.045, 0.045, 0.04, 12), "ouro", N(6).map((i) => [1.85 + (i % 3) * 0.24, 1.36, 0.1 + Math.floor(i / 3) * 0.15]), pl);
      const chip = k.parte("chip", 0, 0.05, 0.05, [0, 0, -0.45], q); k.cx(1.15, 1.15, 0.1, k.acab("metal", { roughness: 0.4 }), 0, 0, 0, chip, 0.06); const nucleo = k.cx(0.8, 0.8, 0.08, k.acab("tinta", { roughness: 0.15, metalness: 0.4 }), 0, 0, 0.07, chip, 0.03);
      const dis = k.parte("dissipador", 0, 0, 0.36, [0, 0, 0.75], q), aletas = k.muitos(new T.BoxGeometry(0.035, 2.1, 0.62), k.acab("metal", { roughness: 0.35 }), N(64).map((i) => [-2.75 + (i * 5.5) / 63, 0, 0]), dis); k.partes.aletas = { nome: "aletas", no: aletas, fora: dis, para: null, ordem: 99, ancora: [-1.9, -0.95, 0.3] };
      [-0.66, -0.22, 0.22, 0.66].forEach((y) => { const c = k.c(0.085, 0.085, 5.9, k.acab("destaque-sombra", { metalness: 0.85, roughness: 0.25, envMapIntensity: 1.1 }), 0, y, -0.1, dis); c.rotation.z = PI / 2; });
      const ven = k.parte("ventoinhas", 0, 0, 0.68, [0, 0, 1.85], q), pa = new T.Shape(); pa.moveTo(0.26, -0.1); pa.quadraticCurveTo(0.6, -0.34, 0.95, -0.2); pa.quadraticCurveTo(0.99, 0.05, 0.9, 0.24); pa.quadraticCurveTo(0.55, 0.1, 0.27, 0.13);
      const rodas = [-1.45, 1.45].map((x, j) => { const f = k.g(x, 0, 0, ven); disco(0.3, 0.2, "corpo", 0, 0, 0, f); disco(0.2, 0.03, "principal", 0, 0, 0.115, f); N(9).forEach((i) => { const r = k.g(0, 0, 0, f), B = k.e(pa, 0.04, k.acab("corpo-luz", { roughness: 0.4, metalness: 0.2 }), 0, 0, 0, r); B.rotation.x = 0.42; r.rotation.z = (i / 9) * PI * 2 + j * 0.3; }); return f; });
      const car = k.parte("carcaca", 0, 0, 0.79, [0, 0, 2.7], q), F = k.ret(6, 2.5, 0.28); [-1.45, 1.45].forEach((x) => { const h = new T.Path(); h.absarc(x, 0, 1.02, 0, PI * 2, true); F.holes.push(h); }); k.e(F, 0.4, k.acab("base", { roughness: 0.5 }), 0, 0, 0, car); [-1.45, 1.45].forEach((x) => k.t(1.04, 0.045, "metal", x, 0, 0.21, car));
      k.cx(0.16, 1.7, 0.06, "principal", 0, 0, 0.22, car, 0.05); const faixa = k.cx(0.06, 1.3, 0.03, k.acab("principal-luz", { brilho: 0.6 }), 0, 0, 0.26, car, 0.02); [[-2.8, 1.05], [2.8, 1.05], [-2.8, -1.05], [2.8, -1.05]].forEach(([x, y]) => { disco(0.08, 0.05, "metal", x, y, 0.21, car); k.b(0.1, 0.02, 0.02, "tinta", x, y, 0.24, car); });
      [-1, 1].forEach((l) => N(3).forEach((i) => { const r = k.b(0.5, 0.05, 0.03, "tinta", l * (2.55 - i * 0.02), 0.25 - i * 0.25, 0.2, car); r.rotation.z = l * 0.5; }));
      return { raiz: q, rodas, chip, nucleo, faixa, gira: (a) => rodas.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * a; }), vive: (v) => { faixa.material.emissiveIntensity = 0.6 + 0.35 * Math.sin(v * 2.1); } };
    },
    /** Cadeado de corpo cheio. Partes: corpo, arco, fechadura. abre(e): 0 fechado, 1 aberto. */
    cadeado: (k, cor = "destaque") => {
      const q = k.g(0, 0, 0), corpo = k.parte("corpo", 0, 0.95, 0, null, q), l = k.acab(cor, { metalness: 0.45, roughness: 0.32, envMapIntensity: 0.8 });
      k.cx(2.3, 1.9, 0.95, l, 0, 0, 0, corpo, 0.28, 4); k.cx(2, 1.6, 0.06, k.acab(cor, { metalness: 0.4, roughness: 0.45, envMapIntensity: 0.5 }), 0, 0, 0.47, corpo, 0.2); [[-0.85, -0.67], [0.85, -0.67], [-0.85, 0.67], [0.85, 0.67]].forEach(([x, y], i) => { k.d(0.075, 0.05, "ouro", x, y, 0.5, corpo); const f = k.b(0.1, 0.02, 0.02, "tinta", x, y, 0.53, corpo); f.rotation.z = i * 0.7; });
      const fe = k.parte("fechadura", 0, 1.06, 0.5, null, q); k.t(0.36, 0.06, "ouro", 0, 0, 0.02, fe); k.d(0.33, 0.05, k.acab("corpo", { roughness: 0.35 }), 0, 0, 0, fe); k.d(0.12, 0.03, "tinta", 0, 0.06, 0.035, fe); k.cx(0.1, 0.28, 0.03, "tinta", 0, -0.11, 0.035, fe, 0.02);
      const arco = k.parte("arco", 0, 0, 0, null, q), eixo = k.g(-0.68, 1.7, 0, arco); k.u([[0, -0.3, 0], [0, 0.85, 0], [0.08, 1.25, 0], [0.38, 1.55, 0], [0.68, 1.62, 0], [0.98, 1.55, 0], [1.28, 1.25, 0], [1.36, 0.85, 0], [1.36, 0, 0]], 0.17, k.acab("metal", { roughness: 0.2 }), eixo); k.t(0.175, 0.012, "tinta", 1.36, 0.1, 0, eixo).rotation.x = PI / 2; [-0.68, 0.68].forEach((x) => k.c(0.24, 0.24, 0.1, "ouro", x, 1.92, 0, q));
      const abre = (e) => { eixo.position.y = 1.7 + 0.5 * k.lim(e * 2); eixo.rotation.y = -0.85 * k.io(e, 0.45, 0.55); }; abre(0);
      return { raiz: q, corpo, arco, abre, vive: () => {} };
    },
    /** Rack de 2,2 m com cinco gavetas de disco. Partes: armario, gavetas, luzes, cabos. vive pisca os LEDs. */
    servidor: (k) => {
      const T = k.T, q = k.g(0, 0, 0), ar = k.parte("armario", 0, 0, 0, null, q), met = k.acab("metal", { roughness: 0.35 }), cas = k.acab("base", { roughness: 0.4 });
      cantos(1.86, 1).forEach(([x, z]) => { k.cx(0.22, 4.5, 0.22, cas, x, 2.33, z, ar, 0.06); k.c(0.13, 0.15, 0.1, "tinta", x, 0.05, z, ar); });
      [0.16, 4.54].forEach((y) => k.cx(3.94, 0.18, 2.22, cas, 0, y, 0, ar, 0.06)); k.cx(3.2, 0.04, 0.06, "principal", 0, 4.54, 1.13, ar, 0.01);
      [-1.9, 1.9].forEach((x) => { k.cx(0.08, 4.2, 1.8, k.acab("corpo", { roughness: 0.5 }), x, 2.35, 0, ar, 0.02); k.muitos(new T.BoxGeometry(0.03, 0.06, 1.3), "tinta", N(9).map((i) => [x * 1.022, 3.2 + i * 0.13, 0]), ar); k.cx(0.03, 3.6, 0.07, "principal", x * 1.025, 2.35, 0.75, ar, 0.01); });
      [-1.68, 1.68].forEach((x) => { k.cx(0.16, 4.2, 0.05, met, x, 2.35, 0.97, ar, 0.01); k.muitos(new T.BoxGeometry(0.06, 0.06, 0.02), "tinta", N(22).map((i) => [x, 0.45 + i * 0.18, 1.0]), ar); });
      const gv = k.parte("gavetas", 0, 0, 0, [0, 0, 2.6], q), gavetas = N(5).map((i) => {
        const j = k.g(0, 0.66 + i * 0.76, 0, gv); k.cx(3.1, 0.62, 1.8, k.acab("corpo", { roughness: 0.42 }), 0, 0, 0, j, 0.05); k.cx(3.16, 0.68, 0.1, i === 3 ? "principal" : k.acab("corpo-luz", { roughness: 0.4 }), 0, 0, 0.92, j, 0.05);
        N(4).forEach((d) => { const x = -1.15 + d * 0.44; k.cx(0.38, 0.5, 0.03, "tinta", x, 0, 0.975, j, 0.015); k.cx(0.32, 0.42, 0.03, met, x, -0.01, 0.995, j, 0.02); k.b(0.2, 0.035, 0.02, "tinta", x, -0.16, 1.015, j, 0); k.b(0.05, 0.05, 0.02, "destaque", x + 0.1, 0.16, 1.015, j, 0); });
        k.muitos(new T.BoxGeometry(0.03, 0.3, 0.02), "tinta", N(6).map((f) => [0.66 + f * 0.07, 0, 0.975]), j); k.muitos(new T.BoxGeometry(0.02, 0.02, 1.4), "tinta", N(5).map((f) => [-0.8 + f * 0.4, 0.315, -0.1]), j);
        [-1.5, 1.5].forEach((x) => k.cx(0.07, 0.42, 0.1, met, x, 0, 1.02, j, 0.02));
        const leds = [0, 1, 2].map((n) => k.d(0.055, 0.03, "apoio", 1.13 + n * 0.12, 0.12, 0.98, j, 0));
        const s = { no: j, pisca: (t, f = 0) => leds.forEach((l, n) => k.cor(l, Math.sin(t * (4 + n) + f * 2 + n) > 0 ? "apoio" : "base")) }; s.pisca(0, i); return s;
      });
      const lz = k.parte("luzes", 0, 4.76, 0.85, [0, 1.2, 0], q); k.cx(2.4, 0.24, 0.3, "corpo", 0, 0, 0, lz, 0.05); const sin = N(9).map((i) => k.cx(0.14, 0.1, 0.03, k.acab(i % 3 ? "apoio" : "destaque", { brilho: 0.8 }), -0.96 + i * 0.24, 0, 0.16, lz, 0.015));
      const cb = k.parte("cabos", 0, 0, 0, [0, 0, -1.8], q); ["principal", "destaque", "ouro", "apoio", "azul"].forEach((c, i) => { const y = 0.66 + i * 0.76, x = -0.8 + i * 0.4; k.cx(0.2, 0.14, 0.12, "tinta", x, y, -0.96, cb, 0.02); k.u([[x, y, -1], [x, y - 0.1, -1.3], [1.35 + i * 0.08, y - 0.45, -1.35], [1.4 + i * 0.08, 0.35, -1.2]], 0.045, c, cb); }); k.cx(0.6, 0.18, 0.24, "tinta", 1.55, 0.3, -1.18, cb, 0.04);
      return { raiz: q, gavetas, vive: (v) => { gavetas.forEach((s, i) => s.pisca(v, i)); sin.forEach((m, i) => { m.visible = Math.sin(v * 3 + i * 1.7) > -0.6; }); } };
    },
    /** Mini computador de mesa, 12 × 12 × 4 cm. Partes: gabinete, frente, luz. vive pisca a luz. */
    miniPc: (k, cor = "corpo", nomear = true, p) => {
      const T = k.T, q = k.g(0, 0, 0, p), gab = parte(k, nomear, "gabinete", 0, 0, 0, null, q), met = k.acab("metal", { roughness: 0.3 });
      k.cx(2.8, 0.6, 2.8, k.acab(cor, { metalness: 0.4, roughness: 0.38 }), 0, 0, 0, gab, 0.2, 4); k.cx(2.3, 0.04, 2.3, k.acab("base", { roughness: 0.3 }), 0, 0.31, 0, gab, 0.01); k.t(0.42, 0.025, met, 0, 0.335, 0, gab).rotation.x = PI / 2;
      k.muitos(new T.BoxGeometry(0.03, 0.22, 0.07), "tinta", [-1.405, 1.405].flatMap((x) => N(9).map((i) => [x, 0, -0.9 + i * 0.22])), gab); cantos(1, 1).forEach(([x, z]) => k.c(0.16, 0.16, 0.08, "tinta", x, -0.32, z, gab));
      const fr = parte(k, nomear, "frente", 0, 0, 1.41, [0, 0, 1], q); k.cx(2.3, 0.4, 0.05, met, 0, 0, 0, fr, 0.02); [-0.75, -0.35].forEach((x) => { k.cx(0.28, 0.14, 0.03, "tinta", x, 0, 0.03, fr, 0.01); k.b(0.2, 0.04, 0.02, "azul", x, -0.01, 0.045, fr, 0); }); k.cx(0.18, 0.08, 0.03, "tinta", 0.05, 0, 0.03, fr, 0.01); k.d(0.07, 0.03, "tinta", 0.4, 0, 0.03, fr, 0); k.t(0.13, 0.022, "destaque", 0.85, 0, 0.035, fr);
      const lz = parte(k, nomear, "luz", 0, 0, 1.45, [0, 0, 1.7], q), led = k.d(0.055, 0.03, k.acab("apoio", { brilho: 1 }), 0.85, 0, 0.01, lz, 0);
      return { raiz: q, led, vive: (v) => { led.visible = Math.sin(v * 2.4) > -0.7; } };
    },
    /** Janela de aplicativo, de pé. Partes: moldura, barra, conteudo (o grupo q.tela, onde o item desenha). */
    janela: (k, w = 5.2, h = 3.6, p) => {
      const T = k.T, q = k.g(0, 0, 0, p), mo = k.parte("moldura", 0, 0, 0, null, q), met = k.acab("metal", { roughness: 0.3 });
      k.e(k.ret(w + 0.14, h + 0.14, 0.24), 0.2, k.acab("principal", { metalness: 0.4, roughness: 0.35 }), 0, 0, -0.06, mo); k.e(k.ret(w - 0.08, h - 0.08, 0.16), 0.08, k.acab("papel", { roughness: 0.75, envMapIntensity: 0.2 }), 0, 0, 0.09, mo);
      [-0.08, 0.08, 0.24].forEach((d) => { const r = k.b(0.03, 0.26, 0.03, met, w / 2 - 0.2 + d / 2, -h / 2 + 0.2 + d / 2, 0.14, mo, 0); r.rotation.z = -PI / 4; r.scale.y = 1 - d * 2.4; });
      const ba = k.parte("barra", 0, h / 2 - 0.27, 0.16, [0, 0.9, 0.5], q); k.cx(w - 0.08, 0.46, 0.1, k.acab("corpo", { roughness: 0.4 }), 0, 0, 0, ba, 0.03);
      ["perigo", "ouro", "apoio"].forEach((c, i) => { k.t(0.105, 0.018, "tinta", -w / 2 + 0.3 + i * 0.3, 0, 0.055, ba); k.d(0.085, 0.06, c, -w / 2 + 0.3 + i * 0.3, 0, 0.06, ba, 0); });
      k.cx(w * 0.42, 0.24, 0.04, "branco", 0.25, 0, 0.06, ba, 0.015); k.d(0.045, 0.02, "apoio", 0.35 - w * 0.21, 0, 0.09, ba, 0); k.b(w * 0.22, 0.05, 0.02, "suave", 0.2, 0, 0.085, ba, 0); [0, 1, 2].forEach((i) => k.b(0.22, 0.025, 0.02, "branco", w / 2 - 0.35, 0.07 - i * 0.07, 0.06, ba, 0));
      const tela = k.parte("conteudo", 0, -0.22, 0.17, [0, 0, 1.5], q); k.cx(0.07, h - 0.9, 0.03, "suave", w / 2 - 0.22, 0.03, -0.01, tela, 0.01); k.cx(0.09, 0.8, 0.04, "principal", w / 2 - 0.22, 0.65, 0, tela, 0.01);
      q.tela = tela; return { raiz: q, tela, vive: () => {} };
    },
    /** Chave de cabeça redonda; a haste corre no eixo x. dentes: o perfil [x, y] dos dentes. Partes: cabeca, haste, dentes. */
    chave: (k, cor = "ouro", o = {}) => {
      const q = k.g(0, 0, 0, o.p), n = o.nomear !== false, m = k.acab(cor, { metalness: 0.75, roughness: 0.24, envMapIntensity: 1.1 }), det = k.acab(cor === "ouro" ? "principal" : "ouro", { metalness: 0.7, roughness: 0.3 });
      const ca = parte(k, n, "cabeca", -1.55, 0, 0, [-1.2, 0, 0], q), F = new k.T.Shape(); F.absarc(0, 0, 0.92, 0, PI * 2, false); const h = new k.T.Path(); h.absarc(-0.08, 0, 0.46, 0, PI * 2, true); F.holes.push(h);
      k.e(F, 0.3, m, 0, 0, 0, ca); [-0.16, 0.16].forEach((z) => { k.t(0.74, 0.035, det, 0, 0, z, ca); k.t(0.5, 0.045, m, -0.08, 0, z, ca); [0, 1, 2, 3].forEach((i) => { const a = PI / 4 + (i * PI) / 2; k.d(0.055, 0.03, "branco", 0.74 * Math.cos(a), 0.74 * Math.sin(a), z, ca, 0); }); });
      const ha = parte(k, n, "haste", 0, 0, 0, null, q); k.c(0.17, 0.17, 2.7, m, 0.55, 0, 0, ha).rotation.z = PI / 2; [[-0.62, 0.3, 0.16], [-0.38, 0.23, 0.14], [1.0, 0.22, 0.1], [1.93, 0.21, 0.1]].forEach(([x, r, l]) => { k.c(r, r, l, x === -0.38 ? det : m, x, 0, 0, ha).rotation.z = PI / 2; }); k.b(1.4, 0.035, 0.02, "tinta", 0.2, 0.02, 0.17, ha, 0);
      const de = parte(k, n, "dentes", 0, 0, 0, [0, -1, 0], q); k.e(o.dentes || [[1.15, -0.1], [2.3, -0.1], [2.3, -0.86], [2.02, -0.86], [2.02, -0.52], [1.8, -0.52], [1.8, -0.72], [1.5, -0.72], [1.5, -0.46], [1.34, -0.46], [1.34, -0.62], [1.15, -0.62]], 0.22, m, 0, 0, 0, de);
      return { raiz: q, vive: () => {} };
    },
    /** Envelope lacrado a cera. Partes: corpo, aba, lacre. abre(e) levanta a aba; lacre.metades e lacre.estrela quebram na ação. */
    envelope: (k, w = 4, h = 2.7, p) => {
      const T = k.T, q = k.g(0, 0, 0, p), co = k.parte("corpo", 0, 0, 0, null, q), pap = k.acab("branco", { roughness: 0.75 }), dob = k.acab("papel", { roughness: 0.7 });
      k.cx(w, h, 0.14, pap, 0, 0, 0, co, 0.05); k.e([[-w / 2 + 0.05, h / 2 - 0.08], [-w / 2 + 0.05, -h / 2 + 0.05], [-0.1, -0.05]], 0.03, dob, 0, 0, 0.08, co); k.e([[w / 2 - 0.05, -h / 2 + 0.05], [w / 2 - 0.05, h / 2 - 0.08], [0.1, -0.05]], 0.03, dob, 0, 0, 0.08, co); k.e([[-w / 2 + 0.1, -h / 2 + 0.05], [w / 2 - 0.1, -h / 2 + 0.05], [0, 0.18]], 0.03, pap, 0, 0, 0.105, co);
      k.cx(0.62, 0.72, 0.03, "principal", -w / 2 + 0.55, -h / 2 + 0.55, 0.125, co, 0.01); k.cx(0.44, 0.52, 0.02, "azul-luz", -w / 2 + 0.55, -h / 2 + 0.55, 0.145, co, 0.005); k.d(0.12, 0.02, "ouro", -w / 2 + 0.55, -h / 2 + 0.6, 0.165, co, 0);
      N(3).forEach((i) => k.b(i === 2 ? 0.6 : 1, 0.05, 0.02, "corpo", w / 2 - 0.75 - (i === 2 ? 0.2 : 0), -h / 2 + 0.65 - i * 0.17, 0.135, co, 0));
      const aba = k.parte("aba", 0, h / 2, 0.15, [0, 1.3, 0], q); k.e([[-w / 2, 0], [w / 2, 0], [0.18, -h * 0.57], [0, -h * 0.6], [-0.18, -h * 0.57]], 0.04, pap, 0, 0, 0, aba); [-1, 1].forEach((s) => k.u([[s * (w / 2 - 0.06), -0.04, 0.03], [s * 0.16, -h * 0.555, 0.03]], 0.018, "ouro", aba, true));
      const la = k.parte("lacre", 0, -0.2, 0.28, [0, 0, 1.4], q), metades = [-1, 1].map((s) => { const j = k.g(0, 0, 0, la), S = new T.Shape(); N(14).forEach((i) => { const a = -PI / 2 + (i * PI) / 13, r = 0.55 + 0.05 * Math.sin(i * 2.4), x = s * r * Math.cos(a), y = r * Math.sin(a); if (i) S.lineTo(x, y); else S.moveTo(0, -r); }); [[0.1, 0.3], [-0.08, 0.1], [0.08, -0.12], [0, -0.55]].forEach(([x, y]) => S.lineTo(x, y)); k.e(S, 0.18, k.acab("perigo", { roughness: 0.28 }), 0, 0, 0, j); k.t(0.38, 0.03, k.acab("perigo-luz", { roughness: 0.3 }), 0, 0, 0.1, j, PI).rotation.z = (s * PI) / 2 - PI; return j; }), estrela = k.estrela(0.23, "ouro", 0, 0, 0.15, la, 0.06);
      const abre = (e) => { aba.rotation.x = -e * PI * 0.94; };
      return { raiz: q, lacre: { metades, estrela }, abre, vive: () => {} };
    },
    /** Notebook de 14". Partes: base, teclado, tela (a tampa). abre(e): 0 fechado, 1 aberto; q.tela é onde o item desenha. */
    notebook: (k, p) => {
      const T = k.T, q = k.g(0, 0, 0, p), met = k.acab("metal", { roughness: 0.28 }), capa = k.acab("principal", { metalness: 0.55, roughness: 0.32 });
      const ba = k.parte("base", 0, 0, 0, null, q); k.cx(4, 0.18, 2.6, capa, 0, 0.11, 0, ba, 0.07); k.cx(3.9, 0.04, 2.5, met, 0, 0.2, 0, ba, 0.01); cantos(1.75, 1.05).forEach(([x, z]) => k.c(0.1, 0.1, 0.04, "tinta", x, 0.02, z, ba));
      [-2.005, 2.005].forEach((x) => [-0.6, -0.25, 0.1].forEach((z, i) => k.b(0.02, 0.06, i === 1 ? 0.26 : 0.18, "tinta", x, 0.11, z, ba, 0))); [-1.4, 1.4].forEach((x) => k.c(0.09, 0.09, 0.55, "metal", x, 0.22, -1.24, ba).rotation.z = PI / 2);
      const te = k.parte("teclado", 0, 0.23, 0, [0, 0.9, 0.5], q); k.cx(3.6, 0.015, 1.35, "base", 0, -0.005, -0.34, te, 0.005); q.teclas = [];
      N(4).forEach((l) => N(12).forEach((i) => q.teclas.push(k.cx(0.24, 0.05, 0.24, k.acab(l === 2 && i === 11 ? "destaque" : "corpo", { roughness: 0.45 }), -1.595 + i * 0.29, 0.02, -0.85 + l * 0.29, te, 0.015)))); k.cx(1.5, 0.05, 0.18, "corpo", 0, 0.02, 0.27, te, 0.015);
      k.cx(1.25, 0.015, 0.7, k.acab("metal", { roughness: 0.15 }), 0, -0.002, 0.82, te, 0.005); [-1.7, 1.7].forEach((x) => N(4).forEach((i) => k.b(0.16, 0.012, 0.03, "tinta", x, 0, 0.6 + i * 0.12, te, 0)));
      const tampa = k.parte("tela", 0, 0.24, -1.25, [0, 1.1, -1.4], q); k.cx(4, 2.7, 0.12, capa, 0, 1.35, 0, tampa, 0.05); k.cx(3.84, 2.54, 0.02, "tinta", 0, 1.35, 0.065, tampa, 0.005); k.d(0.03, 0.02, "azul", 0, 2.57, 0.08, tampa, 0); k.t(0.3, 0.025, met, 0, 1.35, -0.07, tampa);
      const tela = k.g(0, 1.33, 0.1, tampa); semSombra(k.pl(3.7, 2.34, "base", 0, 0, -0.015, tela)); semSombra(k.pl(3.7, 0.16, "principal-sombra", 0, 1.09, -0.01, tela));
      q.tampa = tampa; q.tela = tela; const abre = (e) => { tampa.rotation.x = PI / 2 - (PI / 2 + 0.22) * e; }; abre(1);
      return { raiz: q, tela, abre, vive: () => {} };
    },
    /** Celular de 6". Partes: corpo, tela, cameras. Origem no centro; q.tela é onde o item desenha. */
    celular: (k, p) => {
      const q = k.g(0, 0, 0, p), co = k.parte("corpo", 0, 0, 0, null, q), met = k.acab("metal", { roughness: 0.22 });
      k.e(k.ret(2.1, 4, 0.34), 0.24, k.acab("principal", { metalness: 0.65, roughness: 0.28 }), 0, 0, 0, co); k.e(k.ret(2.02, 3.92, 0.31), 0.05, k.acab("tinta", { roughness: 0.12 }), 0, 0, 0.13, co);
      [[1.07, 0.85, 0.65], [-1.07, 1.05, 0.34], [-1.07, 0.6, 0.34]].forEach(([x, y, h]) => k.cx(0.07, h, 0.1, met, x, y, 0, co, 0.02)); k.cx(0.34, 0.06, 0.1, "tinta", 0, -2.0, 0, co, 0.015); [-0.6, -0.48, -0.36, 0.36, 0.48, 0.6].forEach((x) => k.b(0.05, 0.03, 0.06, "tinta", x, -2.005, 0, co, 0));
      const tela = k.parte("tela", 0, 0, 0.22, [0, 0, 1.4], q); semSombra(k.e(k.ret(1.86, 3.74, 0.24), 0.015, k.acab("papel", { roughness: 0.3, envMapIntensity: 0.25 }), 0, 0, -0.045, tela));
      const topo = k.g(0, 0, 0.1, tela); k.cx(0.6, 0.16, 0.02, "tinta", 0, 1.72, 0, topo, 0.005); k.d(0.035, 0.015, "azul", 0.18, 1.72, 0.012, topo, 0); [0, 1, 2].forEach((i) => k.b(0.04, 0.05 + i * 0.03, 0.01, "corpo", 0.6 + i * 0.07, 1.7 + i * 0.015, 0, topo, 0)); k.b(0.26, 0.08, 0.01, "corpo", -0.65, 1.72, 0, topo, 0); k.cx(0.65, 0.045, 0.02, "corpo", 0, -1.75, 0, topo, 0.005);
      const ca = k.parte("cameras", 0, 0, -0.15, [0, 0, -1.2], q); k.cx(0.85, 0.95, 0.08, k.acab("principal-luz", { metalness: 0.6, roughness: 0.25 }), -0.45, 1.35, 0, ca, 0.03); [[-0.62, 1.55], [-0.62, 1.15], [-0.27, 1.35]].forEach(([x, y]) => { k.d(0.17, 0.08, "metal", x, y, -0.06, ca, 0); k.d(0.12, 0.03, k.acab("tinta", { roughness: 0.08, metalness: 0.5 }), x, y, -0.105, ca, 0); k.d(0.035, 0.01, "azul", x - 0.03, y + 0.03, -0.125, ca, 0); }); k.d(0.06, 0.03, "ouro", -0.27, 1.65, -0.05, ca, 0);
      q.tela = tela; return { raiz: q, tela, vive: () => {} };
    },
    /** Carimbo de cabo torneado, 9 cm. Partes: base, borracha, cabo. Origem na face que carimba. */
    carimbo: (k, p) => {
      const q = k.g(0, 0, 0, p), mad = k.acab("madeira", { roughness: 0.45, envMapIntensity: 0.6 });
      const bo = k.parte("borracha", 0, 0.05, 0, [0, -0.01, 1.4], q); k.c(0.6, 0.6, 0.1, "perigo", 0, 0, 0, bo); k.t(0.46, 0.025, "perigo-sombra", 0, -0.04, 0, bo).rotation.x = PI / 2;
      const ba = k.parte("base", 0, 0.24, 0, null, q); k.c(0.62, 0.68, 0.28, k.acab("corpo", { roughness: 0.35 }), 0, 0, 0, ba); k.t(0.655, 0.035, "ouro", 0, -0.06, 0, ba).rotation.x = PI / 2; k.c(0.38, 0.42, 0.08, "ouro", 0, 0.18, 0, ba); k.cx(0.22, 0.09, 0.05, "branco", 0, 0, 0.65, ba, 0.01);
      const ca = k.parte("cabo", 0, 0, 0, [0, 1.1, 0], q); k.torno([[0.24, 0.42], [0.17, 0.62], [0.15, 0.85], [0.27, 1.12], [0.37, 1.38], [0.34, 1.6], [0.2, 1.74], [0.02, 1.79]], mad, 0, 0, 0, ca); [[0.2, 0.48], [0.19, 0.93]].forEach(([r, y]) => k.t(r, 0.035, "ouro", 0, y, 0, ca).rotation.x = PI / 2); k.s(0.09, "destaque", 0, 1.81, 0, ca);
      return { raiz: q, vive: () => {} };
    },
    /** Certificado emoldurado, A4 deitado. Partes: moldura, papel, selo. Origem no centro; selo, disco e certo se movem. */
    certificado: (k, p) => {
      const T = k.T, q = k.g(0, 0, 0, p), ouro = k.acab("ouro", { roughness: 0.24 });
      const mo = k.parte("moldura", 0, 0, 0, null, q), F = k.ret(4.4, 3.2, 0.14), h = new T.Path(); h.moveTo(-1.98, -1.38); h.lineTo(-1.98, 1.38); h.lineTo(1.98, 1.38); h.lineTo(1.98, -1.38); F.holes.push(h); k.e(F, 0.2, ouro, 0, 0, 0.02, mo);
      cantos(2.09, 1.49).forEach(([x, y]) => { k.d(0.09, 0.06, "principal", x, y, 0.13, mo, 0); k.d(0.035, 0.03, "ouro-luz", x, y, 0.17, mo, 0); }); k.cx(4.2, 3, 0.06, "madeira", 0, 0, -0.08, mo, 0.02); [-1.2, 1.2].forEach((x) => { k.cx(0.22, 0.75, 0.16, "madeira", x, -1.72, -0.02, mo, 0.04); k.cx(0.3, 0.1, 0.65, "madeira", x, -2.05, -0.12, mo, 0.03); });
      const pa = k.parte("papel", 0, 0, 0.02, [0, 0, 0.8], q); k.cx(4, 2.8, 0.08, k.acab("branco", { roughness: 0.75 }), 0, 0, 0, pa, 0.02); [[3.7, 0.03, 0, 1.24], [3.7, 0.03, 0, -1.24], [0.03, 2.5, -1.84, 0], [0.03, 2.5, 1.84, 0]].forEach(([w, a, x, y]) => k.b(w, a, 0.015, "ouro", x, y, 0.045, pa, 0));
      k.d(0.38, 0.04, "suave", -1.25, 0.05, 0.05, pa, 0); k.t(0.38, 0.025, "principal", -1.25, 0.05, 0.07, pa); k.s(0.13, "principal", -1.25, 0.14, 0.09, pa, 0).scale.z = 0.4; k.s(0.22, "principal", -1.25, -0.13, 0.07, pa, 0).scale.set(1, 0.5, 0.3);
      [0, 1, 2].forEach((i) => k.b(i === 2 ? 1.2 : 2.1, 0.09, 0.02, i ? "corpo-luz" : "principal", i === 2 ? 0.05 : 0.5, 0.35 - i * 0.3, 0.05, pa, 0)); k.u([[-1.5, -0.86, 0.06], [-1.3, -0.68, 0.06], [-1.15, -0.92, 0.06], [-0.9, -0.72, 0.06], [-0.55, -0.82, 0.06]], 0.018, "azul", pa); k.b(1.25, 0.025, 0.015, "tinta", -1, -0.98, 0.05, pa, 0);
      const s = k.parte("selo", 1.3, -0.85, 0.22, [0.9, -0.2, 1.4], q); [-0.22, 0.22].forEach((x) => { const m = k.e([[-0.17, 0], [0.17, 0], [0.17, -0.95], [0, -0.75], [-0.17, -0.95]], 0.05, "principal", x, -0.2, -0.08, s); m.rotation.z = x * 0.8; });
      const disco = k.estrela(0.62, "metal", 0, 0, 0, s, 0.14, 16, 0.86); k.t(0.43, 0.035, ouro, 0, 0, 0.09, s); const certo = k.certo("branco", 0, 0, 0.14, s, 0.28);
      return { raiz: q, selo: s, disco, certo, papel: pa, vive: () => {} };
    },
    /** Folha de papel de pé, com as pontas levemente curvas. o: p, linhas, cor, nomear. */
    folha: (k, w = 2.8, h = 3.8, o = {}) => {
      const T = k.T, q = k.g(0, 0, 0, o.p), G = new T.BoxGeometry(w, h, 0.035, 30, 20, 1), P = G.attributes.position;
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), u = Math.max(0, Math.abs(x) / (w / 2) - 0.78) / 0.22, b = Math.max(0, -y / (h / 2) - 0.2) / 0.8; P.setZ(i, P.getZ(i) + u * u * (0.04 + 0.16 * b * (x > 0 ? 1 : 0.25))); }
      G.computeVertexNormals(); const pa = parte(k, o.nomear, "folha", 0, 0, 0, null, q), corpo = k.muitos(G, k.acab(o.cor || "branco", { roughness: 0.75 }), [[0, 0, 0]], pa), n = o.linhas === undefined ? 6 : o.linhas;
      let lin = null; if (n) { const es = parte(k, o.nomear, "escrita", 0, 0, 0.03, [0, 0, 0.8], q); lin = k.linhas(n, w * 0.72, h * 0.62, 0, -h * 0.07, 0, es, "corpo-luz"); k.b(w * 0.42, h * 0.035, 0.012, "principal", -w * 0.15, h * 0.35, 0, es, 0); k.b(0.018, h * 0.86, 0.006, "perigo-luz", -w * 0.39, 0, -0.008, es, 0); }
      return { raiz: q, corpo, lin, vive: () => {} };
    },
    /** Livro de capa dura, de pé e de frente, com a lombada à esquerda. Partes: capa, miolo, lombada, fitilho. */
    livro: (k, w = 2.9, h = 3.7, d = 0.7, cor = "principal", p) => {
      const T = k.T, q = k.g(0, 0, 0, p), couro = k.acab(cor, { roughness: 0.55, metalness: 0.08 });
      const mi = k.parte("miolo", 0, 0, 0, null, q); k.cx(w - 0.14, h - 0.18, d - 0.1, k.acab("papel", { roughness: 0.8 }), 0, 0, 0, mi, 0.02);
      const folhas = N(9).map((i) => -d / 2 + 0.12 + (i * (d - 0.24)) / 8); k.muitos(new T.BoxGeometry(0.008, h - 0.2, 0.012), "madeira-luz", folhas.map((z) => [w / 2 - 0.066, 0, z]), mi); [-1, 1].forEach((s) => k.muitos(new T.BoxGeometry(w - 0.2, 0.008, 0.012), "madeira-luz", folhas.map((z) => [0, s * (h / 2 - 0.086), z]), mi));
      const ca = k.parte("capa", 0, 0, 0, [0, 0, 1], q); [-1, 1].forEach((s) => k.cx(w, h, 0.08, couro, 0, 0, (s * d) / 2, ca, 0.07));
      [[1, 1], [1, -1]].forEach(([a, b]) => k.e([[0, 0], [-0.38 * a, 0], [0, -0.38 * b]], 0.03, "ouro", a * (w / 2 - 0.02), b * (h / 2 - 0.02), d / 2 + 0.045, ca)); [[w - 0.6, 0.025, 0, h / 2 - 0.22], [w - 0.6, 0.025, 0, -h / 2 + 0.22]].forEach(([a, b, x, y]) => k.b(a, b, 0.012, "ouro", x, y, d / 2 + 0.046, ca, 0));
      const lo = k.parte("lombada", -w / 2 + 0.03, 0, 0, [-0.9, 0, 0], q); k.c(d / 2 + 0.04, d / 2 + 0.04, h, couro, 0, 0, 0, lo).scale.x = 0.34; [-0.36, -0.28, 0.2, 0.3, 0.38].forEach((f) => k.c(d / 2 + 0.065, d / 2 + 0.065, 0.06, "ouro", 0, f * h, 0, lo).scale.x = 0.36);
      const fi = k.parte("fitilho", w * 0.18, -h / 2, 0.05, [0, -0.9, 0], q); k.u([[0, 0.12, 0], [0, -0.1, 0], [0.04, -0.22, -d * 0.4], [0.12, -0.42, -d * 0.52], [0.3, -0.62, -d * 0.52]], 0.04, "destaque", fi);
      return { raiz: q, vive: () => {} };
    },
    /** Livro aberto sobre a mesa; as páginas ficam em y = 0,23. Partes: capa, paginas, fitilho. */
    livroAberto: (k, p) => {
      const T = k.T, q = k.g(0, 0, 0, p), couro = k.acab("principal", { roughness: 0.55 }), ca = k.parte("capa", 0, 0, 0, null, q);
      [-1, 1].forEach((s) => { k.cx(2.55, 0.12, 3.44, couro, s * 1.3, -0.02, 0, ca, 0.04); cantos(1.08, 1.53).forEach(([x, z]) => { if (x * s > 0) k.cx(0.4, 0.03, 0.4, "ouro", s * 1.3 + x, 0.045, z, ca, 0.008); }); }); k.c(0.14, 0.14, 3.44, couro, 0, -0.02, 0, ca).rotation.x = PI / 2; [-1.2, -0.4, 0.4, 1.2].forEach((z) => k.c(0.155, 0.155, 0.08, "ouro", 0, -0.02, z, ca).rotation.x = PI / 2);
      const pg = k.parte("paginas", 0, 0, 0, [0, 0.9, 0], q); [-1, 1].forEach((s) => { N(3).forEach((i) => k.cx(2.36 - i * 0.03, 0.05, 3.24 - i * 0.03, k.acab(i === 2 ? "branco" : "papel", { roughness: 0.8 }), s * (1.22 - i * 0.012), 0.07 + i * 0.062, 0, pg, 0.012)); k.muitos(new T.BoxGeometry(0.012, 0.008, 3.2), "madeira-luz", N(3).map((i) => [s * (2.39 - i * 0.025), 0.07 + i * 0.062, 0]), pg); k.b(1.8, 0.006, 0.02, "perigo-luz", s * 1.22, 0.22, -1.44, pg, 0); k.b(0.012, 0.006, 2.9, "perigo-luz", s * 1.22 - 0.98, 0.22, 0.05, pg, 0); }); k.b(0.07, 0.006, 3.2, "madeira-luz", 0, 0.2, 0, pg, 0);
      const fi = k.parte("fitilho", 0, 0, 0, [0, 0, 1.2], q); k.u([[0, 0.23, -1.5], [0.03, 0.235, 0.5], [0.05, 0.22, 1.66], [0.1, -0.03, 1.9], [0.22, -0.05, 2.15]], 0.035, "destaque", fi);
      return { raiz: q, vive: () => {} };
    },
    /** Lâmpada de filamento. Partes: bulbo, filamento, rosca. acende(e): 0 apagada, 1 acesa, com os raios. */
    lampada: (k, p) => {
      const q = k.g(0, 0, 0, p), met = k.acab("metal", { roughness: 0.28 });
      const ro = k.parte("rosca", 0, 0, 0, [0, -0.01, 1.5], q); k.c(0.46, 0.46, 0.72, met, 0, 0.64, 0, ro); N(5).forEach((i) => { const t = k.t(0.47, 0.05, met, 0, 0.36 + i * 0.14, 0, ro); t.rotation.x = PI / 2 + 0.07; }); k.c(0.36, 0.16, 0.16, k.acab("corpo", { roughness: 0.3 }), 0, 0.2, 0, ro); k.c(0.15, 0.1, 0.12, "ouro", 0, 0.07, 0, ro);
      const fi = k.parte("filamento", 0, 0, 0, null, q), apagado = k.acab("metal", { roughness: 0.4 }), aceso = k.acab("ouro", { brilho: 1.8 });
      k.c(0.1, 0.24, 0.75, vidro(k, "azul", 0.35), 0, 1.38, 0, fi); [-1, 1].forEach((s) => k.u([[s * 0.1, 1.1, 0], [s * 0.16, 1.7, 0], [s * 0.42, 2.32, 0]], 0.022, "metal", fi)); k.u([[0, 1.6, 0], [0, 2.18, 0]], 0.022, "metal", fi);
      const fio = k.u(N(49).map((i) => { const u = i / 48, a = u * PI * 2 * 9; return [-0.42 + 0.84 * u, 2.32 - 0.14 * Math.sin(u * PI) + 0.07 * Math.sin(a), 0.07 * Math.cos(a)]; }), 0.026, apagado, fi);
      const bu = k.parte("bulbo", 0, 0, 0, [0, 1.6, 0], q), frio = vidro(k, "azul", 0.22), quente = vidro(k, "ouro-luz", 0.34, { brilho: 0.45 });
      const perfil = new k.T.SplineCurve([[0.44, 1.0], [0.48, 1.2], [0.68, 1.48], [0.95, 1.86], [1.05, 2.3], [0.94, 2.78], [0.62, 3.12], [0.3, 3.27], [0.01, 3.31]].map(([x, y]) => new k.T.Vector2(x, y))).getPoints(40), b = semSombra(k.muitos(new k.T.LatheGeometry(perfil, 48), frio, [[0, 0, 0]], bu)); k.t(0.46, 0.06, "ouro", 0, 1.02, 0, bu).rotation.x = PI / 2;
      const raios = N(9).map((i) => { const j = k.g(0, 2.2, 0, q); j.rotation.z = -0.35 + (i * (PI + 0.7)) / 8 - PI / 2; return k.cx(0.13, 0.5, 0.13, "destaque", 0, 1.65, 0, j, 0.05); });
      const acende = (e) => { const on = e > 0.25; b.material = on ? quente : frio; fio.material = on ? aceso : apagado; raios.forEach((r) => k.esc(r, k.lim(e * 1.6 - 0.5))); }; acende(0);
      return { raiz: q, acende, vive: () => {} };
    },
    /** Processador sobre o soquete, 4 × 4 cm. Partes: contatos; e, no chip que desce, substrato, nucleo, tampa. */
    processador: (k, texto, p) => {
      const T = k.T, q = k.g(0, 0, 0, p), placa = k.g(0, 0, 0, q), met = k.acab("metal", { roughness: 0.3 });
      k.cx(4.6, 0.24, 4.6, k.acab("apoio-sombra", { roughness: 0.5 }), 0, 0.12, 0, placa, 0.08); cantos(2, 2).forEach(([x, z]) => { k.c(0.17, 0.17, 0.05, "ouro", x, 0.26, z, placa); k.c(0.08, 0.08, 0.05, "tinta", x, 0.29, z, placa); });
      [-1, 1].forEach((s) => { N(6).forEach((i) => { k.c(0.13, 0.13, 0.34, i % 3 ? "metal" : "azul", s * 2.02, 0.41, -1.25 + i * 0.5, placa); k.cx(0.3, 0.1, 0.18, "tinta", -1.25 + i * 0.5, 0.29, s * 2.05, placa, 0.02); }); k.muitos(new T.BoxGeometry(0.25, 0.012, 0.035), "ouro", N(12).map((i) => [s * 1.75, 0.246, -1.4 + i * 0.25]), placa); });
      k.cx(3.1, 0.18, 3.1, met, 0, 0.33, 0, placa, 0.05); k.cx(2.65, 0.04, 2.65, "tinta", 0, 0.43, 0, placa, 0.01); k.cx(0.1, 0.16, 2.6, met, 1.68, 0.4, 0, placa, 0.03);
      const co = k.parte("contatos", 0, 0.47, 0, [0, 0.6, 0], q); k.muitos(new T.BoxGeometry(0.09, 0.05, 0.09), "ouro", N(144).map((i) => [-1.1 + (i % 12) * 0.2, 0, -1.1 + Math.floor(i / 12) * 0.2]), co);
      const chip = k.g(0, 0.62, 0, q), sub = k.parte("substrato", 0, 0, 0, null, chip); k.cx(2.5, 0.12, 2.5, k.acab("apoio", { roughness: 0.4 }), 0, 0, 0, sub, 0.03); k.muitos(new T.BoxGeometry(0.1, 0.05, 0.06), "ouro-luz", N(10).flatMap((i) => [[-0.9 + i * 0.2, 0.08, 1.12], [-0.9 + i * 0.2, 0.08, -1.12]]), sub); k.e([[0, 0], [0.22, 0], [0, 0.22]], 0.02, "ouro", -1.15, 0.07, 1.15, sub).rotation.x = -PI / 2;
      const nu = k.parte("nucleo", 0, 0.1, 0, [0, 0.9, 0], chip); k.cx(1.15, 0.08, 1.15, k.acab("tinta", { roughness: 0.12, metalness: 0.5 }), 0, 0, 0, nu, 0.02); [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]].forEach(([x, z]) => k.cx(0.4, 0.02, 0.4, "principal", x, 0.045, z, nu, 0.005));
      const ta = k.parte("tampa", 0, 0.23, 0, [0, 2, 0], chip); k.cx(2.05, 0.14, 2.05, k.acab("metal", { roughness: 0.34 }), 0, 0, 0, ta, 0.05); k.cx(1.75, 0.1, 1.75, k.acab("corpo", { roughness: 0.35, metalness: 0.5 }), 0, 0.08, 0, ta, 0.04);
      const f = k.g(0, 0.14, 0, ta); f.rotation.x = -PI / 2; k.x(texto, 1.6, 0.8, 0, 0.05, 0, f, { cor: "papel", peso: 800, tam: 0.8 }); k.b(1.1, 0.05, 0.005, "destaque", 0, -0.5, -0.003, f, 0);
      return { raiz: q, chip, vive: () => {} };
    },
    /** Cooler de torre com ventoinha de 12 cm. Partes: ventoinha, dissipador, base. j gira as pás. */
    cooler: (k, p) => {
      const T = k.T, q = k.g(0, 0, 0, p), met = k.acab("metal", { roughness: 0.3 }), cobre = k.acab("destaque", { metalness: 0.9, roughness: 0.25 });
      const ba = k.parte("base", 0, 0, 0, [0, -0.01, -2.2], q); k.cx(2, 0.28, 1.5, cobre, 0, 0.14, -1, ba, 0.05); [-1.3, 1.3].forEach((x) => { k.cx(0.65, 0.12, 0.45, "metal", x, 0.18, -1, ba, 0.03); k.c(0.13, 0.13, 0.2, "ouro", x * 1.12, 0.32, -1, ba); }); k.cx(2.1, 0.22, 1.5, met, 0, 0.38, -1, ba, 0.04);
      const di = k.parte("dissipador", 0, 0, -1, null, q); k.muitos(new T.BoxGeometry(3.1, 0.07, 1.4), met, N(19).map((i) => [0, 0.65 + i * 0.15, 0]), di); k.cx(3.2, 0.14, 1.5, "principal", 0, 3.54, 0, di, 0.05);
      [-1.05, -0.35, 0.35, 1.05].forEach((x) => [-0.4, 0.4].forEach((z) => { k.c(0.11, 0.11, 3.2, cobre, x, 2.05, z, di); k.s(0.12, cobre, x, 3.64, z, di); }));
      const ve = k.parte("ventoinha", 0, 1.8, 0.05, [0, 0, 1.9], q), F = k.ret(3.5, 3.5, 0.32), h = new T.Path(); h.absarc(0, 0, 1.57, 0, PI * 2, true); F.holes.push(h); k.e(F, 0.5, k.acab("base", { roughness: 0.45 }), 0, 0, 0, ve);
      cantos(1.45, 1.45).forEach(([x, y]) => { k.d(0.17, 0.05, "destaque", x, y, 0.27, ve, 0); k.d(0.08, 0.03, "metal", x, y, 0.31, ve, 0); }); k.t(1.58, 0.05, "principal", 0, 0, 0.26, ve); [0, 1, 2, 3].forEach((i) => { const a = PI / 4 + (i * PI) / 2, r = k.cx(1.5, 0.09, 0.07, "corpo", 0.75 * Math.cos(a), 0.75 * Math.sin(a), -0.2, ve, 0.02); r.rotation.z = a; });
      const j = k.g(0, 0, 0.04, ve), pa = new T.Shape(); pa.moveTo(0.38, -0.16); pa.quadraticCurveTo(0.9, -0.55, 1.45, -0.3); pa.quadraticCurveTo(1.55, 0.1, 1.33, 0.42); pa.quadraticCurveTo(0.8, 0.15, 0.4, 0.18);
      N(7).forEach((i) => { const r = k.g(0, 0, 0, j), B = k.e(pa, 0.05, k.acab("principal-luz", { roughness: 0.35, metalness: 0.25 }), 0, 0, 0, r); B.rotation.x = 0.4; r.rotation.z = (i * PI * 2) / 7; }); k.d(0.46, 0.34, "corpo", 0, 0, 0.04, j); k.d(0.34, 0.05, "destaque", 0, 0, 0.23, j); k.t(0.22, 0.02, "ouro", 0, 0, 0.26, j); k.b(0.06, 0.18, 0.02, "branco", 0, 0.1, 0.265, j, 0);
      return { raiz: q, j, vive: () => {} };
    },
    /** Relógio de mesa. Partes: caixa, mostrador, ponteiros, vidro. hora(h, m). o.cronometro: coroa e botões em vez de pés. Origem no centro. */
    relogio: (k, R = 1.9, cor = "principal", o = {}) => {
      const T = k.T, q = k.g(0, 0, 0, o.p), laca = k.acab(cor, { metalness: 0.55, roughness: 0.28 }), met = k.acab("metal", { roughness: 0.22 });
      const cx = k.parte("caixa", 0, 0, 0, null, q); k.d(R, 0.44, laca, 0, 0, -0.04, cx); k.t(R * 0.9, R * 0.065, met, 0, 0, 0.23, cx); k.d(R * 0.8, 0.06, "metal", 0, 0, -0.28, cx, 0); cantos(R * 0.4, R * 0.4).forEach(([x, y]) => k.d(0.07, 0.03, "tinta", x, y, -0.32, cx, 0));
      let botao = null;
      if (o.cronometro) { botao = k.g(0, R + 0.25, 0, cx); k.c(0.16, 0.16, 0.25, met, 0, -0.1, 0, botao); k.c(0.3, 0.27, 0.24, "destaque", 0, 0.1, 0, botao); k.muitos(new T.BoxGeometry(0.025, 0.2, 0.04), "tinta", N(14).map((i) => { const a = (i * PI) / 7; return [0.29 * Math.sin(a), 0.1, 0.29 * Math.cos(a), 0, a, 0]; }), botao); k.t(0.33, 0.06, met, 0, R + 0.52, -0.05, cx);
        [-1, 1].forEach((s) => { const j = k.g(0, 0, 0, cx); j.rotation.z = (-s * PI) / 4; k.c(0.1, 0.1, 0.28, met, 0, R + 0.08, 0, j); k.c(0.18, 0.18, 0.14, s > 0 ? "ouro" : "corpo", 0, R + 0.26, 0, j); }); }
      else [-1, 1].forEach((s) => { const pe = k.cx(0.22, 0.55, 0.3, met, s * R * 0.6, -R * 0.89, -0.05, cx, 0.07); pe.rotation.z = s * 0.55; k.s(0.14, "destaque", s * R * 0.72, -R * 1.01, -0.05, cx); });
      const mo = k.parte("mostrador", 0, 0, 0.2, [0, 0, 0.9], q); k.d(R * 0.84, 0.06, k.acab("branco", { roughness: 0.6 }), 0, 0, 0, mo, 0); k.t(R * 0.78, 0.01, cor, 0, 0, 0.035, mo);
      N(60).forEach((i) => { const a = (i * PI) / 30, g = i % 5 === 0, v = k.b(g ? 0.06 : 0.018, g ? (i % 15 ? 0.16 : 0.26) : 0.07, 0.015, "tinta", Math.sin(a) * R * 0.7, Math.cos(a) * R * 0.7, 0.038, mo, 0); v.rotation.z = -a; }); k.d(R * 0.1, 0.015, "ouro", 0, -R * 0.38, 0.036, mo, 0); k.b(R * 0.34, 0.045, 0.012, "corpo-luz", 0, R * 0.36, 0.037, mo, 0);
      const po = k.parte("ponteiros", 0, 0, 0.3, [0, 0, 1.8], q); q.pont = [[0.46, 0.13, "tinta"], [0.66, 0.08, "destaque"]].map(([l, e, c2], i) => { const j = k.g(0, 0, i * 0.07, po); k.cx(e, R * l, 0.04, c2, 0, (R * l) / 2 - 0.05, 0, j, 0.015); k.cx(e * 1.3, R * 0.14, 0.04, c2, 0, -R * 0.09, 0, j, 0.015); return j; }); k.d(0.13, 0.08, "ouro", 0, 0, 0.12, po, 0); k.d(0.05, 0.03, "tinta", 0, 0, 0.17, po, 0);
      const vi = k.parte("vidro", 0, 0, 0.5, [0, 0, 2.7], q); semSombra(k.d(R * 0.84, 0.03, vidro(k, "azul-luz", 0.1), 0, 0, 0, vi, 0)); const br = k.t(R * 0.68, 0.018, vidro(k, "branco", 0.4), 0, 0, 0.03, vi, PI * 0.35); br.rotation.z = PI * 0.57; semSombra(br);
      q.hora = (h, mi) => { q.pont[0].rotation.z = -(h / 12) * PI * 2; q.pont[1].rotation.z = -(mi / 60) * PI * 2; };
      return { raiz: q, pont: q.pont, hora: q.hora, botao, vive: () => {} };
    },
    /** Banco de dados de três discos. Partes: discos, tampa, luzes. d são os discos que giram; vive pisca. */
    bancoDeDados: (k, R = 1.6, p) => {
      const T = k.T, q = k.g(0, 0, 0, p), met = k.acab("metal", { roughness: 0.25 }), ds = k.parte("discos", 0, 0, 0, null, q);
      const d = N(3).map((i) => { const j = k.g(0, i * 0.92, 0, ds); k.c(R, R, 0.72, k.acab("principal", { metalness: 0.5, roughness: 0.3 }), 0, 0.4, 0, j); [0.1, 0.7].forEach((y) => k.t(R, 0.04, met, 0, y, 0, j).rotation.x = PI / 2); k.c(R * 0.88, R * 0.88, 0.14, "base", 0, 0.83, 0, j);
        k.muitos(new T.BoxGeometry(0.09, 0.28, 0.06), "principal-sombra", N(20).map((u) => { const a = (u * PI) / 10; return [(R + 0.005) * Math.sin(a), 0.4, (R + 0.005) * Math.cos(a), 0, a, 0]; }), j); return j; });
      const ta = k.parte("tampa", 0, 2.79, 0, [0, 1.3, 0], q); k.c(R, R, 0.16, met, 0, 0, 0, ta); k.t(R * 0.72, 0.035, "ouro", 0, 0.09, 0, ta).rotation.x = PI / 2; k.c(R * 0.5, R * 0.55, 0.1, "principal-luz", 0, 0.12, 0, ta); k.c(0.22, 0.22, 0.08, "destaque", 0, 0.2, 0, ta);
      const lz = k.parte("luzes", 0, 0, R + 0.16, [0, 0, 1.6], q), leds = N(3).map((i) => { k.cx(0.62, 0.34, 0.14, "corpo", 0, 0.4 + i * 0.92, 0, lz, 0.05); return [0, 1].map((n) => k.d(0.07, 0.04, k.acab(n ? "destaque" : "apoio", { brilho: 0.9 }), -0.13 + n * 0.26, 0.4 + i * 0.92, 0.08, lz, 0)); });
      return { raiz: q, d, vive: (v) => leds.forEach((l, i) => l.forEach((m, n) => { m.visible = Math.sin(v * (3 + n * 2) + i * 2.1) > -0.55; })) };
    },
    /** Cofre de porta redonda. Partes: corpo, porta, pinos, volante. porta.rotation.y abre (negativo); volante gira; recolhe(e) puxa os pinos. */
    cofre: (k, p) => {
      const T = k.T, q = k.g(0, 0, 0, p), aco = k.acab("metal", { roughness: 0.3 }), ouro = k.acab("ouro", { roughness: 0.22 });
      const co = k.parte("corpo", 0, 2.05, -1, null, q), F = k.ret(4.3, 4, 0.22), h = new T.Path(); h.absarc(0, 0, 1.78, 0, PI * 2, true); F.holes.push(h); k.e(F, 1, k.acab("principal-sombra", { metalness: 0.55, roughness: 0.36 }), 0, 0, 0.05, co);
      k.cx(4.3, 4, 0.18, "base", 0, 0, -0.5, co, 0.06); k.d(1.77, 0.05, "tinta", 0, 0, -0.39, co, 0); k.t(1.82, 0.09, aco, 0, 0, 0.56, co); cantos(1.88, 1.73).forEach(([x, y]) => { k.d(0.11, 0.1, ouro, x, y, 0.57, co, 0); k.b(0.13, 0.025, 0.02, "tinta", x, y, 0.63, co, 0); }); [-1.5, 1.5].forEach((x) => k.cx(0.55, 0.22, 0.9, "corpo", x, -2.0, -0.05, co, 0.05));
      const pv = k.g(-1.85, 2.05, -0.3, q), po = k.parte("porta", 1.85, 0, 0, [0, 0, 1.8], pv); k.d(1.62, 0.5, k.acab("azul", { metalness: 0.65, roughness: 0.3 }), 0, 0, 0, po); k.t(1.42, 0.09, aco, 0, 0, 0.25, po); k.d(1.05, 0.1, k.acab("azul-sombra", { metalness: 0.6, roughness: 0.35 }), 0, 0, 0.28, po); k.t(1.02, 0.04, ouro, 0, 0, 0.34, po);
      N(16).forEach((i) => { const a = (i * PI) / 8; k.d(0.055, 0.05, aco, 1.24 * Math.cos(a), 1.24 * Math.sin(a), 0.27, po, 0); });
      [-0.9, 0.9].forEach((y) => { k.c(0.15, 0.15, 0.65, aco, 0, y, 0.22, pv); k.s(0.12, ouro, 0, y + 0.36, 0.22, pv); k.cx(0.55, 0.22, 0.12, aco, 0.3, y, 0.28, pv, 0.04); });
      // O avesso da porta, que é o que aparece quando ela está aberta.
      k.d(1.3, 0.08, aco, 0, 0, -0.27, po, 0); k.t(1.05, 0.05, ouro, 0, 0, -0.32, po); [-0.55, 0, 0.55].forEach((y) => { k.cx(1.9, 0.14, 0.08, "azul-sombra", 0, y, -0.34, po, 0.02); [-0.75, 0.75].forEach((x) => k.d(0.08, 0.05, ouro, x, y, -0.39, po, 0)); }); k.d(0.34, 0.1, "corpo", 0, 0, -0.38, po, 0); k.d(0.12, 0.05, "destaque", 0, 0, -0.45, po, 0);
      const pi = k.parte("pinos", 0, 0, -0.08, [0, 0, -0.9], po), pinos = N(8).filter((i) => i !== 4).map((i) => { const j = k.g(0, 0, 0, pi); j.rotation.z = (i * PI) / 4; k.c(0.12, 0.12, 0.42, aco, 0, 1.6, 0, j); k.c(0.16, 0.16, 0.08, ouro, 0, 1.64, 0, j); return j; });
      const vo = k.parte("volante", 0, 0, 0.52, [0, 0, 1.3], po), v = k.g(0, 0, 0, vo); k.c(0.13, 0.13, 0.3, aco, 0, 0, -0.08, v).rotation.x = PI / 2; k.t(0.66, 0.08, ouro, 0, 0, 0.06, v); N(3).forEach((i) => { const a = (i * PI) / 3; k.haste([-0.84 * Math.cos(a), -0.84 * Math.sin(a), 0.06], [0.84 * Math.cos(a), 0.84 * Math.sin(a), 0.06], 0.055, ouro, v); [-0.84, 0.84].forEach((r) => k.s(0.1, "destaque", r * Math.cos(a), r * Math.sin(a), 0.06, v)); }); k.d(0.22, 0.12, ouro, 0, 0, 0.1, v); k.s(0.12, "destaque", 0, 0, 0.17, v);
      return { raiz: q, porta: pv, volante: v, recolhe: (e) => pinos.forEach((j) => j.scale.set(1, 1 - 0.14 * k.lim(e), 1)), vive: () => {} };
    },
    /** Lupa de cabo torneado. Partes: lente, aro, cabo. Origem no centro da lente. */
    lupa: (k, R = 1, p) => {
      const q = k.g(0, 0, 0, p), ouro = k.acab("ouro", { roughness: 0.22 });
      const ar = k.parte("aro", 0, 0, 0, null, q); k.t(R, 0.13, k.acab("principal", { metalness: 0.7, roughness: 0.24 }), 0, 0, 0, ar); [-0.1, 0.1].forEach((z) => k.t(R - 0.1, 0.028, ouro, 0, 0, z, ar)); k.t(R + 0.13, 0.025, ouro, 0, 0, 0, ar);
      const le = k.parte("lente", 0, 0, 0, [0, 0, 1.2], q); semSombra(k.d(R - 0.08, 0.05, vidro(k, "azul-luz", 0.22), 0, 0, 0, le, 0)); const br = k.t(R * 0.7, 0.025, vidro(k, "branco", 0.6), 0, 0, 0.035, le, PI * 0.4); br.rotation.z = PI * 0.55; semSombra(br);
      const ca = k.parte("cabo", 0, 0, 0, [0.6, -0.6, 0], q), j = k.g(R * 0.72, -R * 0.72, 0, ca); j.rotation.z = PI / 4; k.c(0.11, 0.14, 0.4, ouro, 0, -0.22, 0, j); k.c(0.21, 0.21, 0.14, ouro, 0, -0.46, 0, j); k.c(0.18, 0.23, 1.35, k.acab("madeira", { roughness: 0.4, envMapIntensity: 0.6 }), 0, -1.18, 0, j); [-0.85, -1.05, -1.25].forEach((y) => k.t(0.2 + (-y - 0.5) * 0.035, 0.02, "tinta", 0, y, 0, j).rotation.x = PI / 2); k.c(0.25, 0.2, 0.14, ouro, 0, -1.92, 0, j); k.s(0.14, "destaque", 0, -2.02, 0, j);
      return { raiz: q, vive: () => {} };
    },
    /** Calendário de mesa com espiral. Partes: bloco, cabecalho, espiral. Origem no centro; q.tit é o título; dias vão em z = 0,2. */
    calendario: (k, s, p) => {
      const T = k.T, q = k.g(0, 0, 0, p), pap = k.acab("papel", { roughness: 0.75 }), met = k.acab("metal", { roughness: 0.22 });
      const bl = k.parte("bloco", 0, 0, 0, null, q); [0, 1, 2].forEach((i) => k.cx(3.2 - i * 0.05, 3.05, 0.075, i % 2 ? "branco" : pap, 0, -i * 0.035, 0.11 - i * 0.085, bl, 0.02)); k.cx(3.36, 3.22, 0.1, k.acab("principal-sombra", { roughness: 0.45 }), 0, -0.02, -0.17, bl, 0.04);
      [-1.25, 1.25].forEach((x) => { const pe = k.cx(0.22, 1.9, 0.1, "madeira", x, -0.85, -0.62, bl, 0.03); pe.rotation.x = 0.46; k.cx(0.3, 0.12, 1.2, "madeira", x, -1.65, -0.5, bl, 0.03); });
      const ca = k.parte("cabecalho", 0, 1.27, 0.14, [0, 0.4, 1], q); k.cx(3.2, 0.76, 0.14, k.acab("principal", { roughness: 0.38, metalness: 0.2 }), 0, 0, 0, ca, 0.05); k.b(3.2, 0.06, 0.02, "destaque", 0, -0.4, 0.07, ca, 0);
      q.tit = k.x(s, 2.6, 0.55, 0, -0.03, 0.09, ca, { cor: "papel" });
      const es = k.parte("espiral", 0, 1.68, 0, [0, 1.1, 0], q); N(9).forEach((i) => { const x = -1.32 + i * 0.33; k.t(0.17, 0.035, met, x, 0, 0, es).rotation.y = PI / 2; k.d(0.06, 0.012, "tinta", x, -0.17, 0.215, es, 0); });
      return { raiz: q, vive: () => {} };
    },
  };
  /** Os modelos, prontos para o objeto que está sendo montado: k.principais.cadeado(). */
  g.InteiroPrincipais3D = (k) => ({ principais: Object.fromEntries(Object.entries(MODELOS).map(([n, f]) => [n, (...a) => { k.modelo = n; return f(k, ...a); }])) });
})(typeof window === "undefined" ? globalThis : window);
