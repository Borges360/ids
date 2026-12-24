// Castor INTEIRO — sentimentos, reações e ações, com os acessórios que eles usam. Só números, como castor-poses.js: 3D e 2D leem o mesmo arquivo.
// Acessório é uma lista de partes: placa (contorno com espessura), bola (raios) ou fio (pontos e raio). Cores: destaque, principal, claro, tinta, pelo.
(function (raiz) {
"use strict";
const { ANIMACOES, ADERECOS, lim, janela } = raiz.InteiroCastorPoses, { sin, cos, abs, max, PI } = Math;

// ---------------------------------------------------------------- acessórios
const placa = (pts, d, cor, o) => ({ f: "placa", pts, d, cor, ...o }), bola = (r, cor, o) => ({ f: "bola", r, cor, ...o }), fio = (pts, r, cor, o) => ({ f: "fio", pts, r, cor, ...o });
const volta = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * PI * 2)), ret = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], disco = (r, n = 24) => volta(n, (a) => [r * cos(a), r * sin(a)]);
const pontas = (n, R, r) => Array.from({ length: n * 2 }, (_, i) => { const a = PI / 2 + (i * PI) / n, q = i % 2 ? r : R; return [q * cos(a), q * sin(a)]; });
const arco = (r, a, b, n = 14, y = 0) => Array.from({ length: n + 1 }, (_, i) => { const u = a + ((b - a) * i) / n; return [r * cos(u), y + r * sin(u), 0]; }), DEITADO = [-PI / 2, 0, 0];
Object.assign(ADERECOS, {
  coracao: [placa(volta(28, (a) => [0.0135 * 16 * sin(a) ** 3, 0.0135 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))]), 0.09, "principal")],
  estrela: [placa(pontas(5, 0.24, 0.11), 0.08, "destaque")],
  brilho: [placa(pontas(4, 0.26, 0.075), 0.06, "principal")],
  gota: [placa(volta(22, (a) => { const s = sin(a / 2); return [0.085 * sin(a) * s * -1, 0.13 * cos(a) - 0.02]; }), 0.05, "claro")],
  exclamacao: [placa([[-0.09, 0.34], [0.09, 0.34], [0.045, -0.08], [-0.045, -0.08]], 0.09, "destaque"), bola([0.07, 0.07, 0.07], "destaque", { p: [0, -0.23, 0] })],
  interrogacao: [fio([...arco(0.14, PI, -PI / 2, 12, 0.14), [0, -0.12, 0]], 0.05, "principal"), bola([0.065, 0.065, 0.065], "principal", { p: [0, -0.29, 0] })],
  zz: [fio([[-0.12, 0.13, 0], [0.12, 0.13, 0], [-0.12, -0.13, 0], [0.12, -0.13, 0]], 0.036, "principal")],
  nota: [bola([0.1, 0.075, 0.05], "principal", { p: [-0.09, -0.2, 0] }), fio([[0, -0.19, 0], [0, 0.22, 0], [0.16, 0.12, 0]], 0.03, "principal")],
  vapor: [bola([0.11, 0.1, 0.08], "claro"), bola([0.08, 0.075, 0.07], "claro", { p: [0.13, 0.05, 0] }), bola([0.07, 0.065, 0.06], "claro", { p: [0.05, 0.12, 0.02] })],
  fumaca: [fio([[0, -0.14, 0], [0.05, -0.05, 0], [-0.03, 0.05, 0], [0.03, 0.15, 0]], 0.03, "claro")],
  rubor: [-1, 0, 1].map((i) => fio([[i * 0.075 - 0.025, -0.055, 0], [i * 0.075 + 0.025, 0.055, 0]], 0.014, "tinta")),
  raios: [-1.1, -0.55, 0, 0.55, 1.1].map((a) => fio([[0.36 * sin(a), 0.36 * cos(a), 0], [0.52 * sin(a), 0.52 * cos(a), 0]], 0.028, "destaque")),
  ideia: [bola([0.23, 0.25, 0.2], "destaque"), fio([[0, -0.27, 0], [0, -0.35, 0]], 0.085, "claro")],
  polegar: [fio([[0, 0, 0], [0, 0.22, 0]], 0.07, "pelo")],
  medalha: [fio([[-0.13, 0.26, 0], [0, 0, 0], [0.13, 0.26, 0]], 0.035, "principal"), placa(disco(0.15), 0.05, "destaque", { p: [0, -0.08, 0.03] })],
  bandeira: [fio([[0, -0.2, 0], [0, 1, 0]], 0.032, "claro"), placa([[0, 0], [0.62, 0.05], [0.5, 0.22], [0.62, 0.42], [0, 0.42]], 0.03, "principal", { p: [0.02, 0.55, 0] })],
  livro: [-1, 1].flatMap((s) => [placa(ret(0.42, 0.6), 0.05, "claro", { p: [s * 0.21, 0.02, -0.07], g: [0, s * 0.3, 0] }), placa(ret(0.46, 0.64), 0.04, "principal", { p: [s * 0.22, 0, 0], g: [0, s * 0.3, 0] })]).concat(placa(ret(0.16, 0.16), 0.03, "destaque", { p: [0.23, 0.02, 0.04], g: [0, 0.3, 0] })),
  toco: [placa(disco(0.46, 30), 0.68, "pelo", { p: [0, 0.34, 0], g: DEITADO }), placa(disco(0.4, 30), 0.03, "claro", { p: [0, 0.69, 0], g: DEITADO })],
  notebook: [placa(ret(0.72, 0.46), 0.04, "claro", { p: [0, 0.03, -0.2], g: DEITADO }), placa(ret(0.74, 0.5), 0.045, "principal", { p: [0, 0.28, 0.06], g: [0.16, 0, 0] }), placa(ret(0.14, 0.14), 0.03, "destaque", { p: [0, 0.29, 0.1], g: [0.16, 0, 0] })],
  folha: [placa(ret(0.6, 0.46), 0.025, "claro", { g: DEITADO })],
  lapis: [fio([[0, 0, 0], [0.13, 0.4, 0]], 0.036, "destaque"), bola([0.035, 0.05, 0.035], "tinta", { p: [-0.012, -0.03, 0] })],
  caneca: [fio([[0.13, 0.08, 0], [0.27, 0.07, 0], [0.27, -0.08, 0], [0.13, -0.09, 0]], 0.03, "principal"), placa(disco(0.17), 0.34, "principal", { g: DEITADO })],
  tronco: [fio([[-0.78, 0, 0], [0.78, 0, 0]], 0.145, "pelo"), bola([0.05, 0.13, 0.13], "claro", { p: [-0.92, 0, 0] }), bola([0.05, 0.13, 0.13], "claro", { p: [0.92, 0, 0] })],
  lasca: [placa([[-0.06, -0.03], [0.05, -0.045], [0.07, 0.03], [-0.04, 0.04]], 0.03, "claro")],
  martelo: [fio([[0, -0.12, 0], [0, 0.46, 0]], 0.042, "claro"), placa(ret(0.4, 0.2), 0.2, "tinta", { p: [0, 0.54, 0] })],
  bloco: [placa(ret(0.3, 0.3), 0.3, "destaque", { p: [0, 0.15, 0] })],
  lupa: [fio([[0.17, -0.19, 0], [0.34, -0.42, 0]], 0.05, "principal"), fio([...arco(0.25, 0, PI * 2, 24)], 0.036, "tinta")],
  fones: [fio(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * PI; return [1.01 * cos(a), 0.86 * sin(a), 0]; }), 0.055, "claro"), bola([0.12, 0.24, 0.22], "principal", { p: [-1.02, 0, 0.06] }), bola([0.12, 0.24, 0.22], "principal", { p: [1.02, 0, 0.06] })],
  camera: [placa(ret(0.2, 0.12), 0.14, "tinta", { p: [0, 0.22, 0] }), placa(ret(0.62, 0.38), 0.2, "claro"), placa(disco(0.15), 0.1, "principal", { p: [0, 0, 0.13] }), placa(disco(0.07), 0.02, "tinta", { p: [0, 0, 0.2] }), placa(ret(0.08, 0.06), 0.02, "destaque", { p: [0.22, 0.11, 0.11] })],
  celular: [placa(ret(0.2, 0.42), 0.07, "principal")],
  cartaz: [placa(ret(1.22, 0.78), 0.05, "claro"), placa(ret(0.3, 0.3), 0.03, "destaque", { p: [0, 0, 0.04] })],
});

// ---------------------------------------------------------------- ajuda para escrever as poses
/** Vai e volta n vezes em d segundos: a volta termina onde começou. */
const S = (n, t, d, f = 0) => sin(PI * 2 * ((n * t) / d + f));
/** Põe um acessório. o: g (giro), e (escala), onde (corpo, cabeca, chao), camada no 2D (0 atrás, 1 sob os braços, 2 na frente). */
const poe = (p, n, em, o = {}) => { const e = o.e === undefined ? 1 : o.e; if (e > 0.12) p.itens.push({ n, p: em, g: o.g || [0, 0, 0], e, onde: o.onde || "corpo", camada: o.camada === undefined ? 2 : o.camada }); };
/** n cópias em fila: cada uma nasce, percorre f(u) e some. */
const fila = (p, n, qtd, t, d, f, o = {}) => { for (let i = 0; i < qtd; i++) { const u = (t / d + i / qtd) % 1, r = f(u, i); poe(p, n, r, { ...o, e: (o.e || 1) * lim(u * 5) * lim((1 - u) * 4), g: [0, 0, r[3] || 0] }); } };
const maos = (p, e, d) => { p.maoE = e; p.maoD = d; }, junto = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), IN_E = [-0.31, 1.1, 1.12], IN_D = [0.31, 1.1, 1.12];
/** Leva as mãos do quadrado até um lugar, conforme k, e guarda o quadrado. */
const larga = (p, k, e, d) => { maos(p, junto(IN_E, e, k), junto(IN_D, d, k)); p.quad[3] = 1 - k; };
const passos = (p, a, alt, len) => { const s = sin(a), c = cos(a); p.peE = [alt * max(0, s), -len * c, -0.3 * max(0, s)]; p.peD = [alt * max(0, -s), len * c, -0.3 * max(0, -s)]; return [s, c]; };
const CINTURA = [[-1.12, 0.82, 0.62], [1.12, 0.82, 0.62]], CAIDAS = [[-1.05, 0.74, 0.58], [1.05, 0.74, 0.58]];
const g = (nome, dur, uso, f) => ({ nome, dur, uso, f: (t, p) => f(t, p, dur) });

Object.assign(ANIMACOES, {
  // ---------- sentimentos
  feliz: g("Feliz", 4, "boa notícia, clima leve", (t, p, d) => {
    p.feliz = [1]; p.boca = [0.45]; p.corpo = [0, 0.06 * S(2, t, d), 0, 0.03 * abs(S(2, t, d))]; p.cab = [0.1 * S(1, t, d), -0.06, 0.09 * S(2, t, d, 0.08)]; p.cauda[0] += 0.2 * S(4, t, d); }),
  triste: g("Triste", 5, "perda, resultado ruim", (t, p) => {
    const k = janela(0.2, 1.1, 4, 4.8, t); larga(p, k, ...CAIDAS); p.cab = [0.1 * sin(t * 1.6) * k, 0.3 * k, 0.06 * k]; p.corpo = [0.09 * k, 0, 0, -0.03 * k]; p.sobr = [0.03 * k, 0.03 * k, -0.36 * k, -0.36 * k]; p.olho = [1 - 0.28 * k]; p.cauda[0] -= 0.34 * k; }),
  chorar: g("Chorar", 4, "frustração, perda grande", (t, p, d) => {
    larga(p, 1, [-0.72, 1.18, 1.0], [0.72, 1.18, 1.0]); p.cab = [0.05 * S(6, t, d), 0.12, 0]; p.corpo = [0.06, 0, 0, 0.02 * S(8, t, d)]; p.sobr = [0.05, 0.05, -0.4, -0.4]; p.olho = [0.55]; p.boca = [0.55 + 0.2 * S(4, t, d)]; p.cauda[0] -= 0.3;
    [-1, 1].forEach((s) => fila(p, "gota", 3, t + (s > 0 ? 0.33 : 0), 2, (u) => [s * (0.52 + 0.24 * u), 2.32 - 1.05 * u * (0.6 + 0.4 * u), 0.98 + 0.12 * u, s * 0.25], { onde: "cabeca", e: 1.15 })); }),
  bravo: g("Bravo", 3.2, "injustiça, erro repetido", (t, p, d) => {
    larga(p, 1, ...CINTURA); p.sobr = [-0.05, -0.05, 0.42, 0.42]; p.olho = [0.86]; p.cab = [0.14 * S(1, t, d), 0.05, 0.012 * S(16, t, d)]; p.corpo = [0.07, 0, 0, 0]; p.peD = [0, 0, -0.34 * max(0, S(6, t, d))]; p.cauda[0] += 0.24;
    [-1, 1].forEach((s) => fila(p, "vapor", 2, t, 1.6, (u) => [s * (0.95 + 0.5 * u), 2.85 + 0.42 * u, 0], { onde: "cabeca" })); }),
  medo: g("Medo", 3, "risco, suspense", (t, p, d) => {
    const v = 0.022 * S(30, t, d); larga(p, 1, [-0.24 + v, 1.52, 1.2], [0.24 + v, 1.52, 1.2]); p.olho = [1.22]; p.sobr = [0.1, 0.1, -0.34, -0.34]; p.corpo = [-0.06, v, 0, -0.02]; p.cab = [0.28 * S(1, t, d), 0.04, v]; p.achata = [0.96]; p.cauda = [-0.05, -0.35]; p.peE = [0, 0, -0.1 * abs(S(9, t, d))]; p.peD = [0, 0, -0.1 * abs(S(9, t, d, 0.25))];
    fila(p, "gota", 2, t, 3, (u) => [0.86, 2.72 - 0.5 * u, 0.55, 0.1], { onde: "cabeca" }); }),
  apaixonado: g("Apaixonado", 4, "gostar muito, elogio, carinho", (t, p, d) => {
    larga(p, 1, [-0.13, 1.42, 1.2], [0.13, 1.42, 1.2]); p.feliz = [1]; p.corpo = [0, 0.07 * S(1, t, d), 0, 0]; p.cab = [0.1, -0.08, 0.14 + 0.06 * S(1, t, d, 0.1)]; p.cauda[0] += 0.12 * S(2, t, d);
    fila(p, "coracao", 4, t, 4, (u, i) => [(i % 2 ? 1.12 : -1.12) + 0.12 * sin(u * 6 + i), 2.2 + 1.15 * u, 0.4, 0.2 * sin(u * 5 + i)], { e: 1.15 }); }),
  envergonhado: g("Envergonhado", 4, "elogio inesperado, gafe leve", (t, p) => {
    const k = janela(0.2, 0.8, 3.2, 3.8, t); larga(p, k, [-0.5, 1.78, 1.08], [0.5, 1.78, 1.08]); p.cab = [-0.32 * k + 0.05 * sin(t * 3) * k, 0.14 * k, 0.12 * k]; p.sobr = [0.05 * k, 0.05 * k, -0.26 * k, -0.26 * k]; p.olho = [1 - 0.22 * k]; p.corpo = [0.03 * k, 0, 0.12 * k * sin(t * 2.2), 0]; p.peE = [0, 0, -0.18 * k]; p.cauda[0] -= 0.15 * k;
    [-1, 1].forEach((s) => poe(p, "rubor", [s * 0.7, 2.2, 0.72], { onde: "cabeca", camada: 1, e: 1.25 * k, g: [0, s * 0.7, 0] })); }),
  orgulhoso: g("Orgulhoso", 4, "conquista, trabalho bem feito", (t, p) => {
    const k = janela(0.2, 0.8, 3.2, 3.8, t); larga(p, k, ...CINTURA); p.corpo = [-0.1 * k, 0, 0, 0.03 * k]; p.cab = [0.12 * k * sin(t * 1.6), -0.16 * k, 0]; p.feliz = [k]; p.achata = [1 + 0.03 * k]; p.cauda[0] += 0.25 * k;
    poe(p, "medalha", [0, 1.22, 1.04], { e: 1.2 * k, camada: 1, g: [-0.2, 0, 0.05 * sin(t * 4)] }); poe(p, "brilho", [0.3, 1.42, 1.2], { e: 0.8 * janela(1.2, 1.5, 1.7, 2.1, t), g: [0, 0, t] }); }),
  entediado: g("Entediado", 5, "espera longa, assunto parado", (t, p, d) => {
    larga(p, 1, CAIDAS[0], [0.46, 1.78, 1.12]); p.olho = [0.45]; p.cab = [0.12, 0.08 + 0.05 * S(1, t, d), 0.2]; p.corpo = [0.04, 0.05, 0, -0.03]; p.boca = [0.75 * janela(2, 2.6, 3.2, 3.8, t)]; p.pisca = [janela(2.1, 2.6, 3.2, 3.8, t), janela(2.1, 2.6, 3.2, 3.8, t)]; p.peE = [0, 0, -0.26 * max(0, S(5, t, d)) * (t < 2 || t > 4 ? 1 : 0)]; p.cauda[0] -= 0.25; }),
  nervoso: g("Nervoso", 3, "prazo curto, expectativa", (t, p, d) => {
    const v = 0.07 * S(6, t, d); larga(p, 1, [-0.12, 1.3 + v, 1.2], [0.12, 1.3 - v, 1.2]); p.sobr = [0.06, 0.06, -0.28, -0.28]; p.olho = [1.08]; p.boca = [0.14]; p.cab = [0.34 * Math.tanh(4 * S(1, t, d)), 0.03, 0]; p.corpo = [0.03, 0.012 * S(12, t, d), 0, 0]; p.peE = [0, 0, -0.28 * max(0, S(9, t, d))]; p.cauda[0] += 0.1 * S(3, t, d);
    fila(p, "gota", 2, t, 3, (u, i) => [i ? -0.9 : 0.9, 2.74 - 0.45 * u, 0.5, 0], { onde: "cabeca" }); }),
  confuso: g("Confuso", 4, "algo não fecha, instrução difícil", (t, p) => {
    const k = janela(0.2, 0.7, 3.2, 3.8, t); larga(p, k, CAIDAS[0], [0.95 + 0.05 * sin(t * 12) * k, 2.38, 0.5]); p.cab = [-0.12 * k, -0.04 * k, -0.2 * k]; p.sobr = [0.1 * k, -0.02 * k, 0.12 * k, 0.26 * k]; p.boca = [0.12 * k]; p.corpo = [0, -0.04 * k, 0, 0];
    [[-1.2, 2.95, 0.7, 0.2], [-1.62, 2.45, 1.1, 0.35]].forEach(([x, y, q, r]) => poe(p, "interrogacao", [x, y + 0.05 * sin(t * 3 + q), 0.2], { e: 1.15 * janela(q, q + 0.3, 3, 3.4, t), g: [0, 0, r] })); }),
  aliviado: g("Aliviado", 4, "problema resolvido, fim do susto", (t, p) => {
    const a = janela(0.2, 1, 1.3, 1.8, t), k = janela(1.3, 1.9, 3.2, 3.8, t), m = janela(0.2, 0.8, 3.2, 3.8, t); larga(p, m, CAIDAS[0], [0.18, 1.32, 1.18]); p.achata = [1 + 0.05 * a - 0.05 * k]; p.cab = [0, -0.14 * a + 0.1 * k, 0.06 * k]; p.feliz = [k]; p.boca = [0.3 * k]; p.sobr = [0.06 * a, 0.06 * a, -0.2 * a, -0.2 * a]; p.cauda[0] -= 0.2 * k;
    const u = lim((t - 1.6) / 1.3); poe(p, "vapor", [-0.55 - 0.75 * u, 1.72 + 0.1 * u, 1.15], { e: 1.3 * lim(u * 4) * lim((1 - u) * 3) }); }),
  // ---------- reações
  rir: g("Rir", 2.4, "piada, situação engraçada", (t, p, d) => {
    const h = abs(S(4, t, d)); larga(p, 1, [-0.36, 1.0, 1.14], [0.36, 1.0, 1.14]); p.feliz = [1]; p.boca = [0.6 + 0.4 * h]; p.corpo = [-0.08 + 0.04 * h, 0.03 * S(2, t, d), 0, 0.035 * h]; p.cab = [0, -0.14 + 0.05 * h, 0.08 * S(1, t, d)]; p.achata = [1 - 0.03 * h]; p.cauda[0] += 0.15 * S(4, t, d);
    [-1, 1].forEach((s) => fila(p, "gota", 1, t, 1.2, (u) => [s * (0.72 + 0.4 * u), 2.6 + 0.3 * u - 0.5 * u * u, 0.7, -s * 0.9], { onde: "cabeca", e: 0.9 })); }),
  concordar: g("Concordar", 2.4, "sim, confirmação", (t, p) => {
    const k = janela(0.1, 0.4, 1.9, 2.3, t); p.cab = [0, 0.17 * k * sin((t - 0.3) * 8.5), 0]; p.feliz = [janela(0.5, 0.7, 1.8, 2.1, t)]; p.corpo = [0.03 * k, 0, 0, 0]; p.boca = [0.25 * k]; }),
  discordar: g("Discordar", 2.8, "não, opção errada", (t, p) => {
    const k = janela(0.1, 0.5, 2.2, 2.7, t), b = sin((t - 0.3) * 8) * k; p.cab = [-0.32 * b, 0.02 * k, 0]; p.sobr = [-0.02 * k, -0.02 * k, 0.24 * k, 0.24 * k]; p.maoD = [0.31 + 0.62 * k + 0.13 * b, 1.1 + 0.72 * k, 1.12 - 0.18 * k]; p.dedo = [k]; p.maoE = [-0.31 - 0.1 * k, 1.1, 1.1]; p.quad = [-0.1 * k, 1.12, 1.17, 1, 0]; }),
  aplaudir: g("Aplaudir", 1.6, "parabéns, reconhecer alguém", (t, p, d) => {
    const a = abs(S(2, t, d)), x = 0.12 + 0.36 * a; larga(p, 1, [-x, 1.36, 1.2], [x, 1.36, 1.2]); p.feliz = [1]; p.boca = [0.5]; p.corpo = [0, 0, 0, 0.025 * (1 - a)]; p.cab = [0, -0.05, 0.05 * S(1, t, d)]; p.cauda[0] += 0.1 * S(2, t, d);
    poe(p, "raios", [0, 1.42, 1.32], { e: 0.85 * lim(1 - a * 2.2) }); }),
  joinha: g("Joinha", 3.2, "aprovação rápida", (t, p) => {
    const k = janela(0.15, 0.55, 2.5, 3, t), b = 0.04 * sin((t - 0.6) * 9) * janela(0.6, 0.7, 1.2, 1.5, t), x = 0.31 + 0.46 * k, y = 1.1 + 0.36 * k + b, z = 1.12 + 0.02 * k; p.maoD = [x, y, z]; p.maoE = [-0.31 - 0.12 * k, 1.1, 1.08]; p.quad = [-0.14 * k, 1.12, 1.17, 1, 0]; p.feliz = [janela(0.6, 0.8, 2.2, 2.5, t)]; p.cab = [0.12 * k, -0.04 * k, -0.08 * k];
    poe(p, "polegar", [x, y + 0.12, z + 0.02], { e: k }); poe(p, "brilho", [x + 0.34, y + 0.5, z], { e: 0.8 * janela(0.7, 0.95, 1.2, 1.6, t), g: [0, 0, t] }); }),
  "dar-de-ombros": g("Dar de ombros", 2.8, "não sei, tanto faz", (t, p) => {
    const k = janela(0.2, 0.6, 2, 2.5, t); larga(p, k, [-1.42, 1.5, 0.86], [1.42, 1.5, 0.86]); p.corpo = [0, 0, 0, 0.06 * k]; p.cab = [0, 0.03 * k, 0.17 * k]; p.sobr = [0.1 * k, 0.1 * k, -0.08 * k, -0.08 * k]; p.boca = [0.12 * k]; }),
  piscar: g("Piscar", 2.4, "cumplicidade, dica", (t, p) => {
    const k = janela(0.3, 0.6, 1.7, 2.1, t), o = janela(0.75, 0.85, 1.25, 1.4, t); p.cab = [0.1 * k, 0, -0.14 * k]; p.pisca = [0, o]; p.sobr = [0.07 * k, -0.02 * k, 0, 0]; p.boca = [0.3 * k]; poe(p, "brilho", [1.0, 2.78 + 0.1 * o, 0.7], { onde: "cabeca", e: 0.95 * janela(0.85, 1.05, 1.3, 1.7, t), g: [0, 0, 0.8 * t] }); }),
  susto: g("Susto", 2.6, "surpresa ruim, barulho", (t, p) => {
    const k = janela(0.3, 0.38, 1.7, 2.3, t), v = lim((t - 0.3) / 0.5), h = 4 * v * (1 - v); larga(p, k, [-1.2, 2.0, 0.85], [1.2, 2.0, 0.85]); p.pulo = [0.34 * h]; p.achata = [1 + 0.07 * h - 0.05 * janela(0.8, 0.86, 0.9, 1.1, t)]; p.olho = [1 + 0.34 * k]; p.sobr = [0.13 * k, 0.13 * k, -0.12 * k, -0.12 * k]; p.boca = [0.95 * k]; p.corpo = [-0.12 * k, 0.012 * sin(t * 60) * k, 0, 0]; p.cauda[0] += 0.5 * k; p.peE = p.peD = [0, 0, 0.3 * h];
    poe(p, "exclamacao", [-1.2, 2.95, 0.3], { e: 1.2 * k, g: [0, 0, 0.18] }); }),
  "ter-ideia": g("Ter ideia", 3.8, "solução encontrada, dica", (t, p) => {
    const a = janela(0.1, 0.5, 1.1, 1.3, t), k = janela(1.2, 1.4, 3.1, 3.6, t), m = max(a, k); p.quad[3] = 1 - m; p.maoE = junto(IN_E, [-0.73, 0.98, 0.94], m); p.maoD = junto(junto(IN_D, [0.33, 1.6, 1.24], a), [1.0, 2.2, 0.8], k); p.dedo = [0.5 * a + 0.9 * k]; p.cab = [0.16 * a, -0.12 * a - 0.08 * k, -0.08 * a]; p.sobr = [0.07 * a + 0.09 * k, 0.09 * k, 0.08 * a, 0.12 * a]; p.olho = [1 + 0.16 * k]; p.boca = [0.5 * k]; p.pulo = [0.05 * janela(1.25, 1.35, 1.4, 1.6, t)];
    poe(p, "ideia", [-1.12, 2.98, 0.2], { e: 1.15 * k }); poe(p, "raios", [-1.12, 2.98, 0.2], { e: k * (1 + 0.08 * sin(t * 9)) }); }),
  desconfiar: g("Desconfiar", 4, "oferta boa demais, dado duvidoso", (t, p) => {
    const k = janela(0.2, 0.7, 3.2, 3.8, t); larga(p, k, [-0.5, 0.98, 1.05], [0.34, 1.6, 1.24]); p.olho = [1 - 0.5 * k]; p.sobr = [-0.05 * k, 0.09 * k, 0.24 * k, 0]; p.cab = [0.38 * k * sin((t - 0.5) * 1.9), 0.05 * k, -0.06 * k]; p.corpo = [0.1 * k, 0, 0.08 * k * sin((t - 0.5) * 1.9), 0]; p.dedo = [0.4 * k]; }),
  "nao-acreditar": g("Não acreditar", 3.6, "erro bobo, de novo", (t, p) => {
    const k = janela(0.2, 0.55, 2.8, 3.4, t); larga(p, k, CAIDAS[0], [0.12, 2.42, 1.14]); p.cab = [0.12 * sin((t - 0.8) * 6) * janela(0.8, 1, 2.2, 2.5, t), 0.24 * k, 0.05 * k]; p.pisca = [k, k]; p.corpo = [0.1 * k, 0, 0, -0.03 * k]; p.sobr = [0, 0, -0.25 * k, -0.25 * k]; p.cauda[0] -= 0.28 * k; }),
  torcer: g("Torcer", 2, "apoiar, incentivar", (t, p, d) => {
    const h = abs(S(2, t, d)), w = S(2, t, d); larga(p, 1, [-1.18, 1.9 + 0.12 * h, 0.75], [1.12, 1.92 + 0.1 * h, 0.8]); p.feliz = [1]; p.boca = [0.55 + 0.35 * h]; p.pulo = [0.13 * h]; p.cab = [0, -0.08, 0.06 * w]; p.cauda[0] += 0.18 * h; p.peE = p.peD = [0, 0, 0.18 * h];
    poe(p, "bandeira", [1.12, 1.95 + 0.1 * h, 0.95], { g: [0, 0, -0.12 + 0.24 * w] }); }),
  // ---------- ações
  ler: g("Ler", 5, "estudo, documentação, dica de leitura", (t, p, d) => {
    larga(p, 1, [-0.5, 1.14, 1.16], [0.5, 1.14, 1.16]); p.cab = [0.13 * S(2, t, d), 0.2, 0]; p.olho = [0.82]; p.feliz = [janela(3.4, 3.6, 4.2, 4.4, t)]; poe(p, "livro", [0, 1.2 + 0.012 * S(1, t, d), 1.36], { e: 1.12, g: [-0.18, 0, 0] }); }),
  digitar: g("Digitar", 3, "programar, trabalhar no computador", (t, p, d) => {
    larga(p, 1, [-0.24, 1.02 + 0.07 * max(0, S(9, t, d)), 1.2], [0.24, 1.02 + 0.07 * max(0, S(9, t, d, 0.5)), 1.2]); p.cab = [0.07 * S(1, t, d), 0.15, 0]; p.sobr = [0, 0, 0.1, 0.1]; p.corpo = [0.05, 0, 0, 0]; p.cauda[0] += 0.08 * S(2, t, d);
    poe(p, "toco", [0, 0, 1.36], { onde: "chao", e: 0.9 }); poe(p, "notebook", [0, 0.64, 1.4], { onde: "chao", e: 1.08 }); }),
  escrever: g("Escrever", 4, "anotar, planejar, assinar", (t, p, d) => {
    const x = 0.17 * Math.asin(S(2, t, d)), y = 1.02 + 0.025 * S(14, t, d); larga(p, 1, [-0.36, 0.98, 1.25], [0.12 + x, y, 1.32]); p.cab = [0.1 * S(2, t, d), 0.2, 0.05]; p.corpo = [0.07, 0, 0, 0]; p.olho = [0.85]; p.cauda[0] += 0.06 * S(1, t, d);
    poe(p, "toco", [0, 0, 1.36], { onde: "chao", camada: 1, e: 0.9 }); poe(p, "folha", [0, 0.655, 1.38], { onde: "chao", camada: 1 }); poe(p, "lapis", [0.02 + x, y - 0.28, 1.4], {}); }),
  beber: g("Beber", 4.4, "pausa, café, conversa leve", (t, p) => {
    const k = janela(1, 1.6, 2.5, 3.1, t), y = 1.12 + 0.48 * k; larga(p, 1, [-0.24, y, 1.16], [0.24, y, 1.16]); p.cab = [0, -0.14 * k, 0]; p.pisca = [k, k]; p.feliz = [janela(3.1, 3.3, 3.9, 4.2, t)]; poe(p, "caneca", [0, y + 0.03, 1.32], { g: [-0.5 * k, 0, 0], e: 1.25 });
    if (k < 0.3) fila(p, "fumaca", 2, t, 2.2, (u, i) => [i ? 0.08 : -0.08, y + 0.32 + 0.3 * u, 1.34, 0], { e: 0.95 * (1 - k / 0.3) }); }),
  roer: g("Roer", 2, "resolver aos poucos, comer", (t, p, d) => {
    const b = abs(S(6, t, d)); larga(p, 1, [-0.52, 1.5, 1.12], [0.52, 1.5, 1.12]); p.boca = [0.3 * b]; p.cab = [0.1 * S(1, t, d), 0.05 + 0.05 * b, 0]; p.feliz = [0]; p.cauda[0] += 0.08 * S(2, t, d); poe(p, "tronco", [0.12 * S(1, t, d), 1.53, 1.2], { camada: 1 });
    fila(p, "lasca", 4, t, 1, (u, i) => [(i % 2 ? 1 : -1) * (0.12 + 0.5 * u), 1.6 + 0.35 * u - 1.3 * u * u, 1.38, u * 7 + i], { e: 1.2 }); }),
  martelar: g("Martelar", 1.6, "construir, consertar", (t, p) => {
    const u = (t % 0.8) / 0.8, a = u < 0.62 ? sin((u / 0.62) * PI * 0.5) : 1 - lim((u - 0.62) / 0.14), q = 1 - 0.14 * janela(0, 0.02, 0.06, 0.2, u); larga(p, 1, [-0.42, 1.0, 1.22], [0.62 + 0.3 * a, 1.17 + 0.79 * a, 1.24 - 0.3 * a]); p.corpo = [0.09 - 0.08 * a, 0, -0.06 * a, 0]; p.cab = [0, 0.18 - 0.08 * a, 0]; p.sobr = [0, 0, 0.14, 0.14];
    poe(p, "toco", [0, 0, 1.36], { onde: "chao", camada: 1, e: 0.9 }); poe(p, "bloco", [0, 0.64, 1.36], { onde: "chao", camada: 1, e: q }); poe(p, "martelo", [0.62 + 0.3 * a, 1.17 + 0.79 * a, 1.42 - 0.22 * a], { g: [0, 0, 1.5 - 1.35 * a] }); poe(p, "raios", [0, 0.95, 1.55], { e: 1.0 * janela(0, 0.03, 0.08, 0.24, u) }); }),
  carregar: g("Carregar", 1.4, "esforço, levar algo adiante", (t, p, d) => {
    const [s, c] = passos(p, (t / d) * PI * 2, 0.17, 0.22); p.giro = [0.7]; larga(p, 1, [-0.5, 1.12, 1.14], [0.5, 1.12, 1.14]); p.corpo = [-0.07, 0.06 * s, 0.05 * c, 0.03 * abs(s)]; p.cab = [-0.05 * c, -0.05, 0]; p.sobr = [0, 0, 0.16, 0.16]; p.cauda[1] += 0.12 * s; poe(p, "tronco", [0, 1.24, 1.32], { e: 1.12, g: [0, 0, 0.04 * s] }); fila(p, "gota", 1, t, d, (u) => [0.95, 2.75 + 0.1 * u, 0.4, 0], { onde: "cabeca" }); }),
  pesquisar: g("Pesquisar", 4, "busca, investigação, detalhe", (t, p, d) => {
    const x = 0.32 * S(1, t, d); larga(p, 1, [-0.62, 0.98, 1.0], [0.86, 1.72, 1.12]); p.corpo = [0.12, 0, 0.12 * S(1, t, d), 0]; p.cab = [x, 0.05, 0]; p.sobr = [-0.02, 0.09, 0.1, 0]; p.olho = [1.05]; poe(p, "lupa", [0.42, 2.38, 1.16], { onde: "cabeca", e: 1.2 }); p.maoD = [0.86 + 0.5 * x, 1.74, 1.1]; }),
  "ouvir-musica": g("Ouvir música", 2.4, "trilha, pausa, concentração", (t, p, d) => {
    const b = abs(S(2, t, d)); larga(p, 1, [-0.75, 1.2 + 0.1 * b, 1.0], [0.75, 1.3 - 0.1 * b, 1.0]); p.feliz = [1]; p.cab = [0, 0.1 * b, 0.13 * S(1, t, d)]; p.corpo = [0, 0.05 * S(1, t, d), 0, 0]; p.peD = [0, 0, -0.26 * b]; p.cauda[0] += 0.12 * S(1, t, d);
    poe(p, "fones", [0, 2.32, 0.02], { onde: "cabeca" }); fila(p, "nota", 3, t, 2.4, (u, i) => [i % 2 ? 1.5 + 0.1 * sin(u * 6) : -1.5 + 0.1 * sin(u * 6), 2.1 + 1.0 * u, 0.3, 0.25 * sin(u * 6 + i)], { e: 1.1 }); }),
  dancar: g("Dançar", 2.4, "festa, trilha animada", (t, p, d) => {
    const w = S(1, t, d), b = abs(S(2, t, d)); larga(p, 1, [-1.15, 1.45 + 0.6 * w, 0.8], [1.15, 1.45 - 0.6 * w, 0.8]); p.feliz = [1]; p.boca = [0.55]; p.corpo = [0, 0.13 * w, 0.2 * w, 0.04 * b]; p.cab = [-0.15 * w, -0.04, -0.12 * w]; p.giro = [0.18 * w]; p.peE = [0.16 * max(0, w), 0, -0.2 * max(0, w)]; p.peD = [0.16 * max(0, -w), 0, -0.2 * max(0, -w)]; p.cauda[0] += 0.25 * S(2, t, d);
    fila(p, "nota", 2, t, 2.4, (u, i) => [i ? 1.7 : -1.7, 2.2 + 0.95 * u, 0.1, 0.3 * sin(u * 6)], { e: 1.05 }); }),
  correr: g("Correr", 0.8, "pressa, prazo, velocidade", (t, p, d) => {
    const [s, c] = passos(p, (t / d) * PI * 2, 0.3, 0.46); p.giro = [0.95]; larga(p, 1, [-0.86, 1.2 - 0.2 * c, 0.75 + 0.4 * c], [0.86, 1.2 + 0.2 * c, 0.75 - 0.4 * c]); p.corpo = [0.16, 0.04 * s, 0.1 * c, 0.02]; p.pulo = [0.1 * abs(s)]; p.cab = [-0.1, -0.12, 0]; p.sobr = [0, 0, 0.16, 0.16]; p.boca = [0.35]; p.cauda = [0.62 + 0.12 * s, 0.1];
    fila(p, "vapor", 3, t, d, (u, i) => [0.3 * (i - 1), 0.12 + 0.28 * u, -0.7 - 1.1 * u], { onde: "chao", camada: 0, e: 1.35 }); }),
  dormir: g("Dormir", 6, "fora do ar, modo noturno, descanso", (t, p, d) => {
    const r = S(2, t, d); larga(p, 1, [-0.3, 0.92, 1.12], [0.3, 0.92, 1.12]); p.pisca = [1, 1]; p.cab = [0.1, 0.26 + 0.03 * r, 0.2]; p.corpo = [0.05, 0.03, 0, -0.03]; p.achata = [0.97 + 0.025 * r]; p.boca = [0.1 + 0.08 * r]; p.peE = [0.03, 0.05, -0.75]; p.peD = [0.03, 0.05, -0.75]; p.cauda = [0.2, 0];
    fila(p, "zz", 3, t, 6, (u) => [-0.95 - 0.55 * u, 2.6 + 0.8 * u, 0.4, 0.2 * sin(u * 9)], { e: 1.35 }); }),
  espreguicar: g("Espreguiçar", 4, "começo do dia, volta da pausa", (t, p) => {
    const k = janela(0.3, 1.2, 2.5, 3.2, t); larga(p, k, [-1.12, 2.45, 0.35], [1.12, 2.45, 0.35]); p.achata = [1 + 0.07 * k]; p.corpo = [-0.1 * k, 0.06 * sin(t * 2.5) * k, 0, 0]; p.cab = [0, -0.18 * k, 0.05 * k]; p.boca = [0.95 * janela(0.8, 1.4, 2.1, 2.7, t)]; p.pisca = [k, k]; p.peE = p.peD = [0, 0, 0.12 * k]; p.cauda[0] += 0.35 * k; p.feliz = [janela(3.0, 3.1, 3.6, 3.8, t)]; }),
  fotografar: g("Fotografar", 3.6, "registro, print, imagem do dia", (t, p) => {
    const k = janela(0.2, 0.8, 2.3, 2.9, t), y = 1.12 + 1.12 * k; larga(p, 1, [-0.38, y, 1.1], [0.38, y, 1.1]); p.cab = [0, 0.04 * k, 0]; p.pisca = [0, 0.9 * k]; p.feliz = [janela(2.6, 2.8, 3.3, 3.5, t)]; p.corpo = [0.04 * k, 0, 0, 0]; poe(p, "camera", [0, y + 0.02, 1.36], { e: 1.2 }); poe(p, "estrela", [0.02, y + 0.46, 1.45], { e: 1.5 * janela(1.35, 1.42, 1.5, 1.8, t), g: [0, 0, 0.3] }); poe(p, "raios", [0.02, y + 0.46, 1.45], { e: 1.2 * janela(1.35, 1.42, 1.5, 1.8, t) }); }),
  "mostrar-cartaz": g("Mostrar cartaz", 3.4, "espaço para um título ou aviso por cima", (t, p) => {
    const k = janela(0.2, 0.7, 2.7, 3.2, t), y = 1.0 + 0.22 * k; larga(p, 1, [-0.62, y, 1.1], [0.62, y, 1.1]); p.feliz = [janela(0.9, 1.1, 2.3, 2.6, t)]; p.cab = [0.06 * sin(t * 2), -0.06 * k, 0]; p.corpo = [-0.03 * k, 0, 0, 0]; poe(p, "cartaz", [0, y, 1.34], { e: 0.8 + 0.25 * k, g: [-0.05, 0, 0.03 * sin(t * 3) * k] }); }),
  procurar: g("Procurar", 4, "olhar longe, próxima etapa", (t, p, d) => {
    larga(p, 1, CINTURA[0], [0.72, 2.75, 0.85]); p.cab = [0.45 * S(1, t, d), -0.05, 0]; p.corpo = [0.08, 0, 0.14 * S(1, t, d), 0.02]; p.maoD = [0.72 + 0.12 * S(1, t, d), 2.75, 0.85]; p.olho = [0.85]; p.peE = p.peD = [0, 0, 0.14]; p.cauda[0] += 0.08 * S(2, t, d); }),
  meditar: g("Meditar", 6, "calma, foco, respiração guiada", (t, p, d) => {
    const r = S(1, t, d); larga(p, 1, [-1.02, 0.95, 0.85], [1.02, 0.95, 0.85]); p.quad = [0, 3.12 + 0.04 * S(1, t, d, 0.2), 0.1, 0.78, 0.12 * S(1, t, d)]; p.pisca = [1, 1]; p.pulo = [0.11 + 0.04 * r]; p.achata = [1 + 0.02 * r]; p.cab = [0, 0.03, 0]; p.peE = [0.02, 0.06, -0.5]; p.peD = [0.02, 0.06, -0.5]; p.cauda = [0.3 + 0.05 * r, 0.1]; }),
  telefonar: g("Telefonar", 4, "contato, suporte, atendimento", (t, p, d) => {
    const fala = t < 2.4 ? 1 : 0, m = abs(sin(t * 10) * 0.6 + sin(t * 15 + 1) * 0.4); larga(p, 1, [-0.6 - 0.2 * S(2, t, d) * fala, 1.12, 1.05], [1.02, 2.02, 0.62]); p.boca = [(0.2 + 0.6 * m) * janela(0, 0.2, 2.2, 2.4, t)]; p.cab = [0.08, 0.1 * (1 - fala) * sin((t - 2.4) * 8), 0.09]; p.feliz = [janela(2.7, 2.9, 3.5, 3.8, t)]; poe(p, "celular", [1.0, 2.24, 0.66], { onde: "cabeca", g: [0, 0.5, 0.12] }); }),
});
})(typeof window === "undefined" ? globalThis : window);
