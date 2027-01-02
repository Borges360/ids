// INTEIRO Motion — runtime dos gestos para composições HyperFrames (GSAP).
// Carregue depois do GSAP e de inteiro-motion.tokens.js:
//   <script src="assets/inteiro-motion.tokens.js"></script>
//   <script src="assets/inteiro-motion.js"></script>
// Toda função recebe a timeline da cena, os alvos e o instante (segundos locais da cena)
// e devolve o instante em que o gesto termina, para encadear sem somar à mão.
// Só fromTo: a cena é re-buscada (seek) a cada exibição, e `from` deriva.
(function () {
  "use strict";
  var T = window.INTEIRO_MOTION_TOKENS;
  if (!T) throw new Error("INTEIRO Motion: carregue assets/inteiro-motion.tokens.js antes de assets/inteiro-motion.js");

  // Curva cúbica de Bézier como função de t, igual à do CSS. Sem overshoot porque os tokens não têm.
  function bezier(x1, y1, x2, y2) {
    if (x1 === 0 && y1 === 0 && x2 === 1 && y2 === 1) return function (t) { return t; };
    function a(p1, p2) { return 1 - 3 * p2 + 3 * p1; }
    function b(p1, p2) { return 3 * p2 - 6 * p1; }
    function c(p1) { return 3 * p1; }
    function at(t, p1, p2) { return ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t; }
    function slope(t, p1, p2) { return 3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1); }
    function solve(x) {
      var t = x;
      for (var i = 0; i < 8; i++) {
        var s = slope(t, x1, x2);
        if (Math.abs(s) < 1e-6) break;
        t -= (at(t, x1, x2) - x) / s;
      }
      if (t < 0 || t > 1 || Math.abs(at(t, x1, x2) - x) > 1e-5) {
        var lo = 0, hi = 1;
        t = x;
        for (var j = 0; j < 30; j++) {
          var v = at(t, x1, x2);
          if (Math.abs(v - x) < 1e-6) break;
          if (v < x) lo = t; else hi = t;
          t = (lo + hi) / 2;
        }
      }
      return t;
    }
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      return at(solve(x), y1, y2);
    };
  }

  var ease = {};
  Object.keys(T.easing).forEach(function (key) { ease[key] = bezier.apply(null, T.easing[key]); });
  var dur = T.duration;

  /** Valor resolvido de um token de cor (ex.: "color-identity-primary"). GSAP interpola hex, não var(). */
  // Numa página com tema próprio, o kit lê as cores dele de um elemento com a classe in-mo-kit-cores, e não da raiz.
  let fonteDasCores = null;
  function coresDe(no) { fonteDasCores = no || null; }
  function cor(name) {
    return getComputedStyle(fonteDasCores && fonteDasCores.isConnected ? fonteDasCores : document.documentElement).getPropertyValue("--in-" + name).trim();
  }

  function opt(options, key, fallback) {
    return options && options[key] !== undefined ? options[key] : fallback;
  }

  /** Costurar: o traço de 2px se desenha no início lógico e o conteúdo se prende a ele. */
  function costurar(tl, seam, at, options) {
    var d = opt(options, "duration", dur.deliberate);
    var axis = opt(options, "axis", "block");
    var from = axis === "inline" ? { scaleX: 0, transformOrigin: "0% 50%" } : { scaleY: 0, transformOrigin: "50% 0%" };
    var to = axis === "inline" ? { scaleX: 1 } : { scaleY: 1 };
    to.duration = d;
    to.ease = ease.emphasis;
    tl.fromTo(seam, from, to, at);
    return at + d;
  }

  /** Assentar: chega pelo eixo de bloco, desacelera e para. Sem overshoot, sem bounce. */
  function assentar(tl, targets, at, options) {
    var d = opt(options, "duration", dur.normal);
    var distance = opt(options, "distance", T.settleDistance.text);
    var each = opt(options, "stagger", T.stagger.word);
    tl.fromTo(targets, { y: distance, opacity: 0 }, { y: 0, opacity: 1, duration: d, ease: ease.enter, stagger: each }, at);
    var count = targets && targets.length !== undefined && typeof targets !== "string" ? targets.length : 1;
    return at + d + each * Math.max(0, count - 1);
  }

  /** Chegada que entra depressa e freia, sem passar do ponto. */
  function freada(u) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 4); }

  /** Impacto: a palavra ou o número principal vem de 2,5 vezes o tamanho, desfocado, e freia. */
  function impacto(tl, targets, at, options) {
    var d = opt(options, "duration", T.impact.seconds);
    tl.fromTo(targets, { scale: opt(options, "from", T.impact.from), opacity: 0, filter: "blur(" + T.impact.blur + "px)", transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, filter: "blur(0px)", transformOrigin: "50% 50%", duration: d, ease: freada, stagger: opt(options, "stagger", 0) }, at);
    return at + d;
  }

  /** Transformar: o novo nasce no lugar e no tamanho do antigo e vai até o seu. Os dois precisam já estar na página, em posição final. */
  function transformar(tl, from, to, at, options) {
    var d = opt(options, "duration", T.transform.seconds), a = gsap.utils.toArray(from)[0], b = gsap.utils.toArray(to)[0], ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), k = b.offsetWidth ? rb.width / b.offsetWidth || 1 : 1;
    var dx = (ra.left + ra.width / 2 - rb.left - rb.width / 2) / k, dy = (ra.top + ra.height / 2 - rb.top - rb.height / 2) / k, sx = ra.width / (rb.width || 1), sy = ra.height / (rb.height || 1), o = "50% 50%";
    tl.fromTo(a, { x: 0, y: 0, scaleX: 1, scaleY: 1, transformOrigin: o }, { x: -dx, y: -dy, scaleX: 1 / (sx || 1), scaleY: 1 / (sy || 1), transformOrigin: o, duration: d, ease: ease.standard }, at);
    tl.fromTo(b, { x: dx, y: dy, scaleX: sx, scaleY: sy, transformOrigin: o }, { x: 0, y: 0, scaleX: 1, scaleY: 1, transformOrigin: o, duration: d, ease: ease.standard }, at);
    tl.fromTo(a, { opacity: 1 }, { opacity: 0, duration: d * 0.34, ease: "none" }, at + d * 0.28);
    tl.fromTo(b, { opacity: 0 }, { opacity: 1, duration: d * 0.3, ease: "none" }, at + d * 0.12);
    return at + d;
  }

  /** Montar: as partes chegam em ordem, cada uma vinda de longe do centro. options.de: [x, y] em px. */
  function montar(tl, parts, at, options) {
    var d = opt(options, "duration", T.assemble.seconds), ps = gsap.utils.toArray(parts), de = opt(options, "de", [0, -90]), um = d / (1 + Math.max(0, ps.length - 1) * 0.35);
    tl.fromTo(ps, { x: de[0], y: de[1], scale: 0.6, opacity: 0, transformOrigin: "50% 50%" }, { x: 0, y: 0, scale: 1, opacity: 1, transformOrigin: "50% 50%", duration: um, ease: freada, stagger: um * 0.35 }, at);
    return at + d;
  }

  /** Desmontar: o contrário de montar, da última parte para a primeira. */
  function desmontar(tl, parts, at, options) {
    var d = opt(options, "duration", T.assemble.seconds), ps = gsap.utils.toArray(parts).reverse(), para = opt(options, "para", [0, -90]), um = d / (1 + Math.max(0, ps.length - 1) * 0.35);
    tl.to(ps, { x: para[0], y: para[1], scale: 0.6, opacity: 0, transformOrigin: "50% 50%", duration: um, ease: ease.exit, stagger: um * 0.35 }, at);
    return at + d;
  }

  /** Empurrar: o novo entra e leva o antigo para fora. options.lado: para onde tudo vai. */
  function empurrar(tl, next, previous, at, options) {
    var d = opt(options, "duration", T.push.seconds), v = { esquerda: [-1, 0], direita: [1, 0], cima: [0, -1], baixo: [0, 1] }[opt(options, "lado", "esquerda")];
    if (!v) throw new Error("INTEIRO Motion: empurrar aceita lado esquerda, direita, cima ou baixo.");
    tl.fromTo(next, { xPercent: -v[0] * 110, yPercent: -v[1] * 110 }, { xPercent: 0, yPercent: 0, duration: d, ease: freada }, at);
    tl.fromTo(previous, { xPercent: 0, yPercent: 0 }, { xPercent: v[0] * 110, yPercent: v[1] * 110, duration: d, ease: freada }, at);
    return at + d;
  }

  /** Sair: uma só saída, mais curta que a entrada, acelerando. */
  function sair(tl, targets, at, options) {
    var d = opt(options, "duration", Math.round(dur.normal * T.exitRatio * 1000) / 1000);
    tl.to(targets, { opacity: 0, y: -Math.round(T.settleDistance.text / 2), duration: d, ease: ease.exit }, at);
    return at + d;
  }

  /** Escolher: o anterior perde a cor antes de o escolhido ganhar. Um escolhido por vez. */
  function escolher(tl, previous, next, at, options) {
    var d = opt(options, "duration", dur.fast);
    var property = opt(options, "property", "color");
    var muted = opt(options, "muted", cor("color-text-tertiary"));
    var chosen = opt(options, "chosen", cor("color-identity-primary"));
    if (previous) {
      var off = { duration: d, ease: ease.standard };
      off[property] = muted;
      tl.to(previous, off, at);
    }
    var on = { duration: d, ease: ease.standard };
    on[property] = chosen;
    tl.to(next, on, at + (previous ? d * 0.5 : 0));
    return at + d * (previous ? 1.5 : 1);
  }

  /** Tornar real: o laranja preenche do início ao fim e fica. Uma vez por peça. */
  function tornarReal(tl, fill, at, options) {
    var d = opt(options, "duration", dur.deliberate);
    tl.fromTo(fill, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: d, ease: ease.emphasis }, at);
    return at + d;
  }

  /** Trocar de voz: anima os eixos MONO e CASL da Recursive. O elemento usa --in-mo-mono e --in-mo-casl. */
  function trocarVoz(tl, el, at, options) {
    var from = T.voices[opt(options, "from", "rational")];
    var to = T.voices[opt(options, "to", "human")];
    var d = opt(options, "duration", dur.slow);
    var ceiling = T.voices.ceiling.CASL;
    tl.fromTo(
      el,
      { "--in-mo-mono": from.MONO, "--in-mo-casl": Math.min(from.CASL, ceiling) },
      { "--in-mo-mono": to.MONO, "--in-mo-casl": Math.min(to.CASL, ceiling), duration: d, ease: ease.standard },
      at
    );
    return at + d;
  }

  /** Contar: número em voz machine, algarismos tabulares, do valor inicial ao final. Nunca digitação. */
  function contar(tl, el, at, options) {
    var node = typeof el === "string" ? document.querySelector(el) : el;
    var from = opt(options, "from", 0);
    var to = opt(options, "to", Number(node && node.getAttribute("data-valor")) || 0);
    var decimals = opt(options, "decimals", 0);
    var locale = opt(options, "locale", "pt-BR");
    var prefix = opt(options, "prefix", "");
    var suffix = opt(options, "suffix", "");
    var d = opt(options, "duration", dur.slow);
    var state = { v: from };
    var format = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    function paint() { if (node) node.textContent = prefix + format.format(state.v) + suffix; }
    tl.fromTo(state, { v: from }, { v: to, duration: d, ease: ease.enter, onUpdate: paint, onStart: paint }, at);
    paint();
    return at + d;
  }

  /** Respirar: escurece para o canvas Obsidian (nunca preto), segura e volta. */
  function respirar(tl, veil, at, options) {
    var down = opt(options, "down", dur.normal);
    var stay = opt(options, "hold", 0.3);
    var up = opt(options, "up", dur.normal);
    tl.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: down, ease: ease.standard }, at);
    tl.to(veil, { opacity: 0, duration: up, ease: ease.standard }, at + down + stay);
    return at + down + stay + up;
  }

  /** Separa o texto de um elemento em palavras (span.in-mo-palavra), preservando espaços. */
  function palavras(el) {
    var node = typeof el === "string" ? document.querySelector(el) : el;
    if (!node) return [];
    if (node.getAttribute("data-in-mo-split") === "1") return Array.prototype.slice.call(node.querySelectorAll(".in-mo-palavra"));
    var parts = node.textContent.trim().split(/(\s+)/);
    node.textContent = "";
    var out = [];
    parts.forEach(function (part) {
      if (/^\s+$/.test(part)) { node.appendChild(document.createTextNode(" ")); return; }
      var span = document.createElement("span");
      span.className = "in-mo-palavra";
      span.textContent = part;
      node.appendChild(span);
      out.push(span);
    });
    node.setAttribute("data-in-mo-split", "1");
    return out;
  }

  /** Tempo parado que uma frase precisa: 0,5 s + 0,3 s por palavra; calm × 1,5; a última, 2 s no mínimo. */
  function segurar(text, options) {
    var words = String(text).trim().split(/\s+/).filter(Boolean).length;
    var factor = opt(options, "density", "focus") === "calm" ? T.hold.calm : T.hold.focus;
    var value = (T.hold.base + T.hold.perWord * words) * factor;
    if (opt(options, "last", false)) value = Math.max(value, T.hold.last);
    return Math.round(value * 100) / 100;
  }

  window.InteiroMotion = Object.freeze({
    tokens: T,
    ease: ease,
    dur: dur,
    bezier: bezier,
    cor: cor, coresDe,
    costurar: costurar,
    assentar: assentar,
    impacto: impacto,
    transformar: transformar,
    montar: montar,
    desmontar: desmontar,
    empurrar: empurrar,
    freada: freada,
    sair: sair,
    escolher: escolher,
    tornarReal: tornarReal,
    trocarVoz: trocarVoz,
    contar: contar,
    respirar: respirar,
    palavras: palavras,
    segurar: segurar,
  });
})();
