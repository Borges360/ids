// Gerado por scripts/generate-motion.mjs a partir dos tokens e de packages/motion/src/paleta.fonte.js. Não editar.
// INTEIRO Objetos — paleta dos objetos 3D e 2D, dos cenários e dos personagens.
// "papel" é a referência clara; "noite" clareia o contorno para o desenho aparecer sobre Obsidian; "violeta" escurece o metal, que sumiria no lilás.
// Cada papel de cor tem três tons: o próprio nome é a base, e "<papel>-luz" e "<papel>-sombra" são os outros dois.
// O 3D usa só a base, porque a luz da cena cria os demais. O 2D e os personagens usam os três.
(function (g) {
  "use strict";
  const { temas, tons, castor, gente, recorte } = {
    "temas": {
      "papel": {
        "fundo": "#f4f1ea",
        "contorno": "#16141a",
        "tinta": "#16141a",
        "papel": "#f4f1ea",
        "branco": "#faf8f4",
        "base": "#2f2e43",
        "corpo": "#4b446b",
        "metal": "#d2d6db",
        "principal": "#a78bfa",
        "destaque": "#ff9a56",
        "apoio": "#4fd1b5",
        "ouro": "#f2c66d",
        "azul": "#72a7ff",
        "perigo": "#ff6b7a",
        "madeira": "#b0724d",
        "suave": "#ddd2ff"
      },
      "noite": {
        "fundo": "#111218",
        "contorno": "#dfdcd6",
        "tinta": "#16141a",
        "papel": "#f4f1ea",
        "branco": "#faf8f4",
        "base": "#2f2e43",
        "corpo": "#564d7c",
        "metal": "#d2d6db",
        "principal": "#a78bfa",
        "destaque": "#ff9a56",
        "apoio": "#4fd1b5",
        "ouro": "#f2c66d",
        "azul": "#72a7ff",
        "perigo": "#ff6b7a",
        "madeira": "#b0724d",
        "suave": "#ddd2ff"
      },
      "violeta": {
        "fundo": "#ddd2ff",
        "contorno": "#16141a",
        "tinta": "#16141a",
        "papel": "#f4f1ea",
        "branco": "#faf8f4",
        "base": "#2f2e43",
        "corpo": "#4b446b",
        "metal": "#abacb3",
        "principal": "#a78bfa",
        "destaque": "#ff9a56",
        "apoio": "#4fd1b5",
        "ouro": "#f2c66d",
        "azul": "#72a7ff",
        "perigo": "#ff6b7a",
        "madeira": "#b0724d",
        "suave": "#ddd2ff"
      }
    },
    "tons": {
      "luz": 0.45,
      "sombra": 0.42
    },
    "castor": {
      "papel": "#F4F1EA",
      "pelo": "#A86940",
      "sombra": "#754630",
      "barriga": "#F2D1A6",
      "cauda": "#6B4538",
      "bochecha": "#E66140",
      "tinta": "#13121A",
      "dente": "#FFFCF5",
      "chao": "#B8A8DB"
    },
    "gente": {
      "pele": {
        "clara": "#F0C3A0",
        "rosada": "#E8AE8C",
        "oliva": "#D09A6B",
        "parda": "#B9784D",
        "marrom": "#8D5636",
        "escura": "#5F3A28"
      },
      "cabelo": {
        "preto": "#211A1D",
        "castanho": "#4A2C20",
        "cacau": "#6E4028",
        "cobre": "#A4522B",
        "loiro": "#D9A95C",
        "grisalho": "#C9C5CF"
      },
      "rubor": "#FF7A6B",
      "boca": "#4A1720",
      "lingua": "#E5727C",
      "iris": "#3A2418"
    },
    "recorte": {
      "papel": "#f4f1ea",
      "tinta": "#17131f",
      "tintaNoite": "#0f0c18",
      "branco": "#fbf7ef",
      "brancoNoite": "#c9bfd6",
      "violeta": "#a78bfa",
      "noite": "#2a1a52",
      "reflexo": "#8577bd",
      "fundo": "#2c1a46",
      "lume": "#ffe3c4",
      "mecha": "#c79a7a",
      "ouro": "#c9a25c",
      "cinza": "#8b8496",
      "grafite": "#3d3947",
      "gravata": "#5b4d86",
      "cafe": "#6a4634",
      "calca": "#625c6e",
      "brim": "#55688f",
      "boca": "#3b0f1e",
      "lingua": "#c4565f",
      "labio": "#5a1426",
      "labioClaro": "#c98a80",
      "agua": "#9cc2ff",
      "aguaNoite": "#7fa6ee",
      "grisalhoDia": "#8d8790",
      "grisalhoNoite": "#a49fc0",
      "pele": {
        "clara": "#f1c4a0",
        "rosada": "#eab08d",
        "oliva": "#d39e6f",
        "parda": "#be7e53",
        "marrom": "#955e3d",
        "escura": "#6a4430"
      },
      "cabelo": {
        "preto": "#3d3033",
        "castanho": "#56372a",
        "cacau": "#6E4028",
        "cobre": "#A4522B",
        "loiro": "#D9A95C",
        "grisalho": "#c6c0c6"
      },
      "roupa": {
        "principal": "#8478ae",
        "apoio": "#5e8d84",
        "azul": "#6f8bb0",
        "indigo": "#5d6f98",
        "destaque": "#b5805a",
        "perigo": "#a8656d",
        "ouro": "#b0935c",
        "metal": "#8b8496",
        "base": "#77727f",
        "papel": "#d7d0c6",
        "areia": "#cbbda4",
        "corpo": "#4f4a5a"
      }
    }
  };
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
