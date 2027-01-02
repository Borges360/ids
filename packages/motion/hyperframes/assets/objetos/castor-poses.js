// Castor INTEIRO, o mascote — traços e poses. Só números: serve ao 3D (castor.js) e ao 2D (2d-castor.js), sem depender do Three.js.
// A pose de um instante é função do tempo; quem desenha decide como mostrar.
(function (raiz) {
'use strict';
var TRACOS = {
  castor:   { n: 0, nome: 'Castor',   texto: 'Um só traço, do exato ao solto.' },
  linha:    { n: 1, nome: 'Linha',    texto: 'Precisão: o complexo dito do jeito mais simples.' },
  nanquim:  { n: 2, nome: 'Nanquim',  texto: 'Convicção: preto firme.' },
  esboco:   { n: 3, nome: 'Esboço',   texto: 'Abertura: a linha que aceita ser refeita.' },
  gravura:  { n: 4, nome: 'Gravura',  texto: 'Constância: linha após linha.' },
  hachura:  { n: 5, nome: 'Hachura',  texto: 'Profundidade: camadas até entender.' },
  relevo:   { n: 6, nome: 'Relevo',   texto: 'Estrutura: a mesma forma vista como sistema.' },
  pontos:   { n: 7, nome: 'Pontos',   texto: 'Cuidado com cada detalhe.' },
  aquarela: { n: 8, nome: 'Aquarela', texto: 'Calor: a cor passa da borda.' }
};
/** "inteiro" é o nome antigo do traço "castor" e continua valendo. Sem nome, vale o traço castor. */
function qualTraco(n) { return !n || n === 'inteiro' ? 'castor' : n; }

// ---------------------------------------------------------------- curvas
function lim(x) { return Math.min(1, Math.max(0, x)); }
function sobe(a, b, t) { var x = lim((t - a) / (b - a)); return 1 - Math.pow(1 - x, 3); }        // ease-out, sem quique
function suave(a, b, t) { var x = lim((t - a) / (b - a)); return x * x * (3 - 2 * x); }
function janela(a, b, c, d, t) { return suave(a, b, t) * (1 - suave(c, d, t)); }

// ---------------------------------------------------------------- pose
// maoE/maoD: alvo de cada mão (os braços se resolvem sozinhos). cab: giro, inclinação, tombo.
// corpo: inclina para a frente, balança, gira, sobe. peE/peD: altura, avanço, ponta.
// quad: x, y, z, escala, giro do quadrado laranja. pisca: quanto cada olho fecha. itens: acessórios em cena (castor-gestos.js).
function base() { return {
  maoE: [-.31, 1.1, 1.12], maoD: [.31, 1.1, 1.12], cab: [0, 0, 0], corpo: [0, 0, 0, 0], peE: [0, 0, 0], peD: [0, 0, 0],
  quad: [0, 1.12, 1.17, 1, 0], olho: [1], feliz: [0], boca: [0], sobr: [0, 0, 0, 0], dedo: [0], cauda: [.46, .1], achata: [1], giro: [0], pulo: [0],
  pisca: [0, 0], itens: []
}; }
var ANIMACOES = {
  parado: { nome: 'Parado', dur: 6, uso: 'espera, respiração e piscada; fundo de qualquer narração', f: function (t, p) {
    p.cab = [.14 * Math.sin(t * 1.047), .03 * Math.sin(t * 2.09), 0]; p.cauda[0] += .05 * Math.sin(t * 2.09); } },
  acenar: { nome: 'Acenar', dur: 3.2, uso: 'abertura e despedida', f: function (t, p) {
    var k = janela(.1, .5, 2.4, 2.9, t); p.maoD = [.31 + 1.0 * k + .17 * k * Math.sin(t * 11), 1.1 + 1.05 * k, 1.12 - .5 * k];
    p.maoE = [-.31 - .12 * k, 1.1, 1.12 - .04 * k]; p.quad = [-.12 * k, 1.12, 1.17, 1, 0]; p.cab = [.1 * k, 0, -.13 * k]; p.feliz = [janela(.6, .8, 2.1, 2.4, t)]; p.corpo[1] = -.04 * k; } },
  apontar: { nome: 'Apontar', dur: 3.2, uso: 'chamar atenção para um objeto, número ou rótulo ao lado', f: function (t, p) {
    var k = janela(.1, .5, 2.5, 3, t), j = .07 * Math.max(0, Math.sin((t - .5) * 7)) * janela(.5, .6, 1.8, 2, t);
    p.maoD = [.31 + (1.36 + j) * k, 1.1 + .55 * k, 1.12 - .5 * k]; p.dedo = [k]; p.maoE = [-.31 - .12 * k, 1.1, 1.12 - .04 * k]; p.quad = [-.12 * k, 1.12, 1.17, 1, 0];
    p.cab = [.5 * k, -.03 * k, 0]; p.corpo = [0, -.05 * k, .1 * k, 0]; p.sobr = [.03 * k, .03 * k, 0, 0]; } },
  pensar: { nome: 'Pensar', dur: 5, uso: 'pergunta, dúvida ou pausa antes da explicação', f: function (t, p) {
    var k = janela(.1, .7, 4.2, 4.9, t), b = Math.max(0, Math.sin(t * 6)) * janela(1, 1.2, 3.6, 3.9, t);
    p.maoD = [.31 + .02 * k, 1.1 + .5 * k + .035 * b, 1.12 + .12 * k]; p.dedo = [.55 * k]; p.maoE = [-.31 - .42 * k, 1.1 - .12 * k, 1.12 - .2 * k]; p.quad[3] = 1 - k;
    p.cab = [.2 * k, -.15 * k, -.1 * k]; p.sobr = [.075 * k, -.01 * k, .1 * k, .16 * k]; p.peE = [0, 0, -.32 * Math.max(0, Math.sin(t * 6 + 1.5)) * janela(1.2, 1.4, 3.6, 3.8, t)]; } },
  falar: { nome: 'Falar', dur: 4, uso: 'narração; troque a boca pelo volume da voz com castor.boca(0 a 1)', f: function (t, p) {
    var m = Math.abs(Math.sin(t * 9.42) * .65 + Math.sin(t * 14.13 + 1) * .35); p.boca = [.18 + .75 * m * (Math.sin(t * 3.14) > -.75 ? 1 : .1)]; p.quad[3] = 0;
    var a = .5 + .5 * Math.sin(t * 3.14), b = 1 - a; p.maoE = [-.5 - .5 * a, 1.08 + .3 * a, 1.05 - .1 * a]; p.maoD = [.5 + .5 * b, 1.08 + .3 * b, 1.05 - .1 * b];
    p.cab = [.16 * Math.sin(t * 1.57), .05 * Math.sin(t * 6.28), .05 * Math.sin(t * 3.14)]; } },
  comemorar: { nome: 'Comemorar', dur: 2.4, uso: 'acerto, resultado, meta batida', f: function (t, p) {
    var c = (t % 1.2) / 1.2, v = lim((c - .18) / .55), h = 4 * v * (1 - v); p.pulo = [.42 * h]; p.achata = [1 - .07 * janela(0, .1, .12, .22, c) - .06 * janela(.7, .76, .8, .95, c)];
    p.maoE = [-1.32 - .08 * h, 1.95 + .22 * h, .55]; p.maoD = [1.3 + .06 * h, 1.95 + .22 * h, .55]; p.quad = [1.42 + .06 * h, 2.24 + .24 * h, .68, 1.05, .25 * h]; p.feliz = [1]; p.boca = [.85]; p.cab = [0, -.1, .07 * Math.sin(t * 5.236)];
    p.peE = [0, 0, .35 * h]; p.peD = [0, 0, .35 * h]; p.cauda[0] += .22 * h; } },
  errar: { nome: 'Errar', dur: 4.6, uso: 'falha, bug, resultado inesperado', f: function (t, p) {
    var q = suave(.35, .5, t), k = janela(.8, 1.4, 3.7, 4.3, t), f = lim((t - .45) / .42), s = janela(.3, .42, .95, 1.3, t), volta = suave(3.9, 4.4, t);
    p.maoE = [-.31 - .75 * k - .3 * s, 1.1 - .32 * k + .25 * s, 1.12 - .55 * k]; p.maoD = [.31 + .75 * k + .3 * s, 1.1 - .32 * k + .25 * s, 1.12 - .55 * k];
    p.quad = [0, 1.12 - .93 * f * f * q, 1.17 + .26 * f * q, t < 3.7 ? 1 : (t < 4 ? 1 - suave(3.7, 3.95, t) : volta), .55 * f * q]; if (t >= 3.97) p.quad = [0, 1.12, 1.17, volta, 0];
    p.cab = [.2 * Math.sin((t - 1.6) * 6) * janela(1.6, 1.8, 3, 3.3, t), .3 * k + .16 * s, 0]; p.corpo = [.09 * k, 0, 0, -.03 * k]; p.olho = [1 + .2 * s - .3 * k]; p.sobr = [.07 * s + .02 * k, .07 * s + .02 * k, -.34 * k, -.34 * k]; p.boca = [.5 * s]; p.cauda[0] -= .3 * k; } },
  andar: { nome: 'Andar', dur: 1.2, uso: 'entrar em cena, atravessar o quadro, mudar de assunto', f: function (t, p) {
    var a = t / 1.2 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); p.giro = [.95]; p.peE = [.2 * Math.max(0, s), -.27 * c, -.3 * Math.max(0, s)]; p.peD = [.2 * Math.max(0, -s), .27 * c, -.3 * Math.max(0, -s)];
    p.corpo = [.05, .055 * s, .07 * c, .035 * Math.abs(s)]; p.cab = [-.07 * c - .15, 0, -.03 * s]; p.cauda = [.46 + .06 * c, .1 + .14 * s]; } },
  pular: { nome: 'Pular', dur: 2.2, uso: 'transição, troca de cenário, passar de um ponto a outro', f: function (t, p) {
    var v = lim((t - .5) / .62), h = 4 * v * (1 - v); p.pulo = [.56 * h]; p.achata = [1 - .13 * janela(.1, .4, .46, .54, t) + .06 * h - .1 * janela(1.08, 1.14, 1.18, 1.5, t)];
    p.maoE = [-.31 - .85 * h, 1.1 + .35 * h, 1.12 - .5 * h]; p.maoD = [.31 + .85 * h, 1.1 + .35 * h, 1.12 - .5 * h]; p.quad[3] = 1 - suave(.4, .55, t) + suave(1.35, 1.7, t); p.peE = [0, -.05 * h, .55 * h]; p.peD = [0, -.05 * h, .55 * h]; p.cab = [0, -.12 * h + .08 * janela(.1, .4, .46, .54, t), 0]; p.cauda[0] += -.35 * h; p.sobr = [.05 * h, .05 * h, 0, 0]; } },
  surpresa: { nome: 'Surpresa', dur: 2.8, uso: 'dado inesperado, virada da história', f: function (t, p) {
    var k = janela(.25, .42, 2, 2.5, t); p.maoE = [-.31 - .68 * k, 1.1 + .72 * k, 1.12 - .1 * k]; p.maoD = [.31 + .68 * k, 1.1 + .72 * k, 1.12 - .1 * k]; p.quad[3] = 1 - k;
    p.olho = [1 + .28 * k]; p.sobr = [.11 * k, .11 * k, 0, 0]; p.boca = [.8 * k]; p.corpo = [-.1 * k, 0, 0, .03 * k]; p.cab = [0, -.08 * k, 0]; p.achata = [1 + .03 * k]; p.cauda[0] += .3 * k; } },
  entregar: { nome: 'Entregar', dur: 3.4, uso: 'apresentar a decisão, o produto ou a chamada final', f: function (t, p) {
    var k = janela(.2, .9, 2.6, 3.2, t); p.maoE = [-.31 - .1 * k, 1.1 + .22 * k, 1.12 + .1 * k]; p.maoD = [.31 + .1 * k, 1.1 + .22 * k, 1.12 + .1 * k]; p.quad = [0, 1.12 + .26 * k, 1.17 + .27 * k, 1 + .5 * k, 0];
    p.corpo = [.12 * k, 0, 0, 0]; p.cab = [0, -.08 * k + .1 * janela(1.3, 1.5, 1.6, 1.8, t), 0]; p.feliz = [janela(1.2, 1.4, 2.3, 2.5, t)]; } },
  alertar: { nome: 'Alertar', dur: 3, uso: 'risco ou aviso: castores batem a cauda para avisar o grupo', f: function (t, p) {
    var b = function (a) { return janela(a, a + .3, a + .32, a + .42, t); }, n = function (a) { return janela(a + .33, a + .42, a + .5, a + .8, t); };
    var k = janela(.2, .5, 2.4, 2.8, t); p.cauda = [.46 + .6 * (b(.5) + b(1.35)) - .72 * (n(.5) + n(1.35)), .1]; p.cab = [.4 * k, 0, 0]; p.sobr = [-.03 * k, -.03 * k, .3 * k, .3 * k]; p.pulo = [.035 * (janela(.85, .92, .94, 1.05, t) + janela(1.7, 1.77, 1.79, 1.9, t))]; p.olho = [1 + .08 * k]; } }
};

/** Pose da animação no instante t (segundos), já repetida no fim. */
function pose(nome, t) { var a = ANIMACOES[nome], p; if (!a) throw new Error('INTEIRO Castor: a animação "' + nome + '" não existe. Opções: ' + Object.keys(ANIMACOES).join(', ') + '.'); p = base(); a.f(((t % a.dur) + a.dur) % a.dur, p); return p; }
/** Abertura dos olhos no instante t: 1 aberto, 0.1 fechado. */
function piscada(t) { var b = t % 4.2; return 1 - (suave(3.9, 3.97, b) - suave(4.02, 4.12, b)) * .9; }
raiz.InteiroCastorPoses = Object.freeze({ TRACOS: TRACOS, qualTraco: qualTraco, ANIMACOES: ANIMACOES, ADERECOS: {}, pose: pose, piscada: piscada, lim: lim, suave: suave, janela: janela });
})(typeof window === "undefined" ? globalThis : window);
