// INTEIRO Objetos — paleta dos objetos 3D e 2D, dos cenários e dos personagens.
// "papel" é a referência clara; "noite" clareia o contorno para o desenho aparecer sobre Obsidian; "violeta" escurece o metal, que sumiria no lilás.
// Cada papel de cor tem três tons: o próprio nome é a base, e "<papel>-luz" e "<papel>-sombra" são os outros dois.
// O 3D usa só a base, porque a luz da cena cria os demais. O 2D e os personagens usam os três.
(function (g) {
  "use strict";
  const { temas, tons, castor, gente, recorte } = __CORES__;
  const base = temas.papel, PAPEIS = Object.keys(base);
  const mistura = (a, b, k) => { const n = (h) => parseInt(h.slice(1, 7), 16), A = n(a), B = n(b); return `#${[16, 8, 0].map((s) => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k).toString(16).padStart(2, "0")).join("")}`; };
  /** Os três tons de uma cor qualquer, com a mesma receita dos papéis. */
  const tresTons = (c) => (/^#[0-9a-f]{6}/i.test(c) ? { luz: mistura(c, temas.papel.branco, tons.luz), base: c, sombra: mistura(c, temas.papel.tinta, tons.sombra) } : { luz: c, base: c, sombra: c });
  const paleta = (tema, cores) => {
    if (tema && !temas[tema]) throw new Error(`INTEIRO Objetos: o tema "${tema}" não existe. Opções: ${Object.keys(temas).join(", ")}.`);
    const C = { ...temas[tema || "papel"] };
    Object.entries(cores || {}).forEach(([k, v]) => { if (!(k in base)) throw new Error(`INTEIRO Objetos: a cor "${k}" não existe. Opções: ${PAPEIS.join(", ")}.`); if (v) C[k] = v; });
    PAPEIS.forEach((k) => { const t = tresTons(C[k]); C[`${k}-luz`] = t.luz; C[`${k}-sombra`] = t.sombra; });
    return C;
  };
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // Tempo: tudo é função de t (segundos). p desacelera e para; l é linear; osc vai e volta; ac é acaso com semente.
  const tempo = {
    lim, l: (t, a, d) => lim((t - a) / d), p: (t, a = 0, d = 0.8) => 1 - Math.pow(1 - lim((t - a) / d), 3),
    io: (t, a, d) => { const x = lim((t - a) / d); return x * x * (3 - 2 * x); },
    osc: (t, per = 1, f = 0) => Math.sin((t / per + f) * Math.PI * 2), m: (a, b, e) => a + (b - a) * e,
    ac: (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); },
  };
  g.InteiroPaleta = Object.freeze({ temas, castor, gente, recorte, paleta, tresTons, mistura, tempo, papeis: PAPEIS });
})(typeof window === "undefined" ? globalThis : window);
