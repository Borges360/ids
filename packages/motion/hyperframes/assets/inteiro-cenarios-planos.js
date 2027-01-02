// INTEIRO Motion — cenários planos: lugares em formas chapadas, sem degradê, desfoque nem brilho. Carregue depois de inteiro-cenarios.js.
//
//   cena.cenario("cidade");                       // escuro
//   cena.cenario("cidade", { claro: true });      // o mesmo lugar de dia
//
// O desenho fica em tons baixos do neutro, para o assunto aparecer na frente; a cor do lugar entra em um ponto só.
// As medidas valem para um quadro cujo lado menor tem 1080: deitado, 1920 × 1080; em pé, 1080 × 1920.
(function (g) {
  "use strict";
  const Q = g.InteiroCenarios; if (!Q || !Q.definir) throw new Error("INTEIRO Cenários: carregue assets/inteiro-cenarios.js antes de assets/inteiro-cenarios-planos.js");
  const { acaso, cores } = g.InteiroPecas, { camada, mix } = Q.oficina, volta = Math.PI * 2;

  /** Lápis de uma camada: r retângulo, c círculo, g polígono, l linha, a arco. A cor vem sempre primeiro. */
  /** Lápis que só risca: o mesmo desenho, com o miolo da cor do papel e o contorno fino. O que é sinal continua com cor. */
  const risca = (q, { papel, tinta, sinais }) => {
    const L = lapis(q), cor = (c) => (sinais.has(c) ? c : tinta), fio = 2.6, traca = (c, P2) => { q.fillStyle = papel; q.strokeStyle = cor(c); q.lineWidth = fio; q.lineJoin = "round"; if (P2) { q.fill(P2); q.stroke(P2); } else { q.fill(); q.stroke(); } };
    return { ...L,
      r(c, x, y, w, h, raio) { q.beginPath(); if (raio) q.roundRect(x, y, w, h, raio); else q.rect(x, y, w, h); traca(c); },
      c(c, x, y, raio) { q.beginPath(); q.arc(x, y, raio, 0, volta); traca(c); },
      g(c, ps) { q.beginPath(); ps.forEach((p, i) => (i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1]))); q.closePath(); traca(c); },
      l(c, larg, ps) { L.l(cor(c), Math.min(larg, fio), ps); }, a(c, larg, ...r) { L.a(cor(c), Math.min(larg, fio), ...r); },
      d(c, d, x = 0, y = 0, esc = 1, _sombra, giro = 0) { const P2 = new Path2D(d); q.save(); q.translate(x, y); q.rotate(giro); q.scale(esc, Math.abs(esc)); q.fillStyle = papel; q.fill(P2); q.strokeStyle = cor(c); q.lineWidth = fio / Math.max(0.1, Math.abs(esc)); q.stroke(P2); q.restore(); },
      furo(c, b, d) { L.furo(papel, b, d); q.strokeStyle = cor(c); q.lineWidth = fio; q.stroke(new Path2D(d)); },
      meia(c, x, y, raio, de, ate) { q.beginPath(); q.arc(x, y, raio, de, ate); q.closePath(); traca(c); },
    };
  };
  const lapis = (q) => {
    const caminho = (ps) => { q.beginPath(); ps.forEach((p, i) => (i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1]))); };
    return {
      r(cor, x, y, w, h, raio) { q.fillStyle = cor; q.beginPath(); if (raio) q.roundRect(x, y, w, h, raio); else q.rect(x, y, w, h); q.fill(); },
      c(cor, x, y, raio) { q.fillStyle = cor; q.beginPath(); q.arc(x, y, raio, 0, volta); q.fill(); },
      g(cor, ps) { q.fillStyle = cor; caminho(ps); q.closePath(); q.fill(); },
      l(cor, larg, ps) { q.strokeStyle = cor; q.lineWidth = larg; q.lineCap = "round"; q.lineJoin = "round"; caminho(ps); q.stroke(); },
      a(cor, larg, x, y, rx, ry, de = 0, ate = volta, giro = 0) { q.strokeStyle = cor; q.lineWidth = larg; q.lineCap = "round"; q.beginPath(); q.ellipse(x, y, rx, ry, giro, de, ate); q.stroke(); },
      /** Caminho SVG em (x, y), com escala. Com duas cores, a da direita é a sombra: o corte de luz dos personagens. */
      d(cor, d, x = 0, y = 0, esc = 1, sombra, giro = 0) { const P2 = new Path2D(d); q.save(); q.translate(x, y); q.rotate(giro); q.scale(esc, Math.abs(esc)); q.fillStyle = cor; q.fill(P2); if (sombra) { q.clip(P2); q.fillStyle = sombra; q.fillRect(0, -4000, 4000, 8000); } q.restore(); },
      /** Área cheia com um buraco. */
      furo(cor, b, d) { const P2 = new Path2D(); P2.rect(b.x, b.y, b.w, b.h); P2.addPath(new Path2D(d)); q.fillStyle = cor; q.fill(P2, "evenodd"); },
      corta(d, f) { q.save(); q.clip(new Path2D(d)); f(); q.restore(); },
      em(x, y, f, giro = 0, esc = 1) { q.save(); q.translate(x, y); q.rotate(giro); q.scale(esc, Math.abs(esc)); f(); q.restore(); },
      meia(cor, x, y, raio, de, ate) { q.fillStyle = cor; q.beginPath(); q.arc(x, y, raio, de, ate); q.fill(); },
    };
  };
  /** Um lugar: chao (fração da altura), cor do ponto de destaque, para que serve, e o desenho, que devolve as camadas do fundo para a frente. */
  const lugar = (nome, grupo, chao, cor, serve, desenho) => Q.definir(nome, { chao, cor, grupo, plano: true, claro: nome === "papel", serve, monta({ no, W, H, u, C, nomeDaCor, tons: noite, traco }) {
    // De dia, o neutro já contrasta com o papel e a cor é a mesma da noite: aqui ela é tinta de desenho, não de texto.
    const escuro = C.fundo === noite.fundo, tom = noite[nomeDaCor], sinais = new Set(), forca = escuro ? 1.45 : 1.1;
    const w = W / u, h = H / u, pe = h > w, tinta = mix(C.neutro, tom, 0.38), N = (k) => mix(C.fundo, tinta, Math.min(1, k * forca)), K = (nome, k) => { const c = mix(C.fundo, nome === "perigo" && k < 0.5 && noite.parede ? noite.parede : noite[nome], k); // grande e apagado é parede, não sinal
      if (nome === "perigo" && k > 0.5) sinais.add(c); return c; }, pena = (q) => (traco ? risca(q, { papel: C.fundo, tinta: mix(C.fundo, C.texto, 0.5), sinais }) : lapis(q)), A = (k) => mix(C.fundo, tom, k), B = (k) => mix(noite.fundo, noite.texto, k);
    const cam = (perto, d) => camada(no, W, H, perto, 1, (q, b) => { q.scale(u, u); d(pena(q), { x: b.x / u, y: b.y / u, w: b.w / u, h: b.h / u, x1: (b.x + b.w) / u, y1: (b.y + b.h) / u }); });
    /** Parede e chão lisos, com a linha de encontro. */
    const sala = (parede = 0.07, piso = 0.16) => cam(0.15, (p, b) => { p.r(N(parede), b.x, b.y, b.w, b.h); p.r(N(piso), b.x, h * chao, b.w, b.h); p.r(N(piso + 0.12), b.x, h * chao, b.w, 4); });
    const desliza = (c, dx, dy = 0) => { c.c.style.left = `${-W * 0.08 + dx * u}px`; c.c.style.top = `${-H * 0.08 + dy * u}px`; }, some = (c, k) => { c.c.style.opacity = k.toFixed(3); };
    /** Peça solta, com o zero no meio dela: pode andar, girar e crescer sem limite. */
    const solta = (perto, l, a, d) => { const c = document.createElement("canvas"); c.width = Math.ceil(l * u); c.height = Math.ceil(a * u); c.style.cssText = `position:absolute;width:${l * u}px;height:${a * u}px;transform-origin:50% 50%`; const q = c.getContext("2d"); q.scale(u, u); q.translate(l / 2, a / 2); d(pena(q)); no.appendChild(c); const o = { c, perto, vai(x, y, giro = 0, esc = 1) { c.style.left = `${((x - l / 2) * u).toFixed(2)}px`; c.style.top = `${((y - a / 2) * u).toFixed(2)}px`; c.style.rotate = `${giro.toFixed(2)}deg`; c.style.scale = typeof esc === "number" ? esc.toFixed(3) : esc; return o; } }; return o; };
    const camadas = desenho({ K, B, solta, escuro, w, h, cx: w / 2, y: h * chao, pe, N, A, C, cam, sala, desliza, some, e: pe ? 1.3 : 1 }); camadas.forEach((c) => no.appendChild(c.c)); return camadas; // a ordem da lista é a da profundidade
  } });

  Q.oficina.lugar = lugar;

})(window);
