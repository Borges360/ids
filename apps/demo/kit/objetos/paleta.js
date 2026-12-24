// INTEIRO Objetos — paleta dos objetos 3D e 2D. Único arquivo desta pasta com cor literal.
// "papel" é a referência clara; "noite" troca o contorno por osso para o desenho aparecer sobre Obsidian; "violeta" escurece o metal, que sumiria no lilás.
(function (g) {
  "use strict";
  const base = {
    fundo: "#F2EDE5", contorno: "#10131B", tinta: "#10131B", papel: "#F2EDE5", branco: "#FFFFFF",
    base: "#222633", corpo: "#3D4357", metal: "#C9CDD6", principal: "#8B5CF6", destaque: "#FF9138",
    apoio: "#2F9E83", ouro: "#F2C66D", azul: "#72A7FF", perigo: "#E5484D", madeira: "#B98B5E", suave: "#D9CCFF",
  };
  const temas = {
    papel: base,
    noite: { ...base, fundo: "#111218", contorno: "#DEDAD0", base: "#2B2F3D", corpo: "#4A5168" },
    violeta: { ...base, fundo: "#D9CCFF", metal: "#A3A9BB" },
  };
  // Material do castor: pelo, barriga, cauda e bochecha. Não muda com o tema, porque é o personagem.
  const castor = { papel: "#F4F1EA", pelo: "#A86940", sombra: "#754630", barriga: "#F2D1A6", cauda: "#6B4538", bochecha: "#E66140", tinta: "#13121A", dente: "#FFFCF5", chao: "#B8A8DB" };
  const paleta = (tema, cores) => {
    if (tema && !temas[tema]) throw new Error(`INTEIRO Objetos: o tema "${tema}" não existe. Opções: ${Object.keys(temas).join(", ")}.`);
    const C = { ...temas[tema || "papel"] };
    Object.entries(cores || {}).forEach(([k, v]) => { if (!(k in base)) throw new Error(`INTEIRO Objetos: a cor "${k}" não existe. Opções: ${Object.keys(base).join(", ")}.`); if (v) C[k] = v; });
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
  g.InteiroPaleta = Object.freeze({ temas, castor, paleta, tempo, papeis: Object.keys(base) });
})(typeof window === "undefined" ? globalThis : window);
