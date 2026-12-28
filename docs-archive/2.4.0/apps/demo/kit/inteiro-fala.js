// INTEIRO Motion — a narração como relógio: do instante de cada palavra sai o instante de cada animação.
// Não usa DOM nem GSAP. Aceita os arquivos do estúdio como estão:
//
//   const fala = InteiroFala.criar({ cues, palavras, desde: 0 });
//   fala.quando("c01s01f2:comando")       começo da palavra dita na frase c01s01f2
//   fala.quando("c01s01f2:laço#2+0,3")    segunda vez que ela aparece, 0,3 s depois
//   fala.quando("c01s01f2")               começo da frase        fala.fim("c01s01f2")  fim dela
//
// cues: [{ id, texto, inicio, fim }] ou o objeto que os contém; palavras: [{ texto, inicio, fim }] ou o objeto.
// O texto do roteiro manda na escrita e a transcrição manda no tempo: "contêineres" acha o instante de "containers".
(function (g) {
  "use strict";
  const erro = (m) => new Error(`INTEIRO Fala: ${m}`);
  const limpa = (s) => String(s).normalize("NFD").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const partes = (s) => String(s || "").trim().split(/\s+/).filter(Boolean);
  const campo = (o, nomes) => { for (const n of nomes) if (o[n] !== undefined && o[n] !== null) return o[n]; return undefined; };
  const INI = ["inicio", "ini", "start", "i", "s"], FIM = ["fim", "end", "f", "e"], TXT = ["texto", "text", "word", "w"];
  const listaDe = (v, chaves) => (Array.isArray(v) ? v : v ? campo(v, chaves) || [] : []);

  function ler(item, i, o) {
    // Em lista, o estúdio usa [texto, início, fim] para palavras e [início, fim, texto] para frases.
    const m = !Array.isArray(item) ? { texto: campo(item, TXT), ini: campo(item, INI), fim: campo(item, FIM), id: item.id }
      : typeof item[0] === "string" ? { texto: item[0], ini: item[1], fim: item[2] } : { ini: item[0], fim: item[1], texto: item[2] };
    const ini = Number(m.ini), fim = m.fim === undefined ? ini : Number(m.fim);
    if (m.ini === undefined || !Number.isFinite(ini) || !Number.isFinite(fim) || fim < ini) throw erro(`${o.nome} ${i + 1} está sem um tempo válido (início e fim, em segundos).`);
    return { id: m.id === undefined ? undefined : String(m.id), texto: String(m.texto === undefined ? "" : m.texto).trim(), ini: ini - o.desde, fim: fim - o.desde };
  }

  /** 2 = mesma palavra; 1 = grafias próximas da mesma palavra; 0 = outra. */
  function parecida(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 2;
    const menor = Math.min(a.length, b.length); let igual = 0;
    while (igual < menor && a[igual] === b[igual]) igual++;
    return igual >= 3 && igual >= menor * 0.5 ? 1 : 0;
  }
  /** Casa o roteiro com a transcrição, na ordem, mesmo com palavras a mais, a menos ou escritas de outro jeito. */
  function casar(roteiro, ditas) {
    const n = roteiro.length, m = ditas.length, P = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) { const s = parecida(limpa(roteiro[i]), limpa(ditas[j].texto)); P[i][j] = Math.max(P[i + 1][j], P[i][j + 1], s ? s + P[i + 1][j + 1] : 0); }
    const par = new Array(n).fill(-1);
    for (let i = 0, j = 0; i < n && j < m;) { const s = parecida(limpa(roteiro[i]), limpa(ditas[j].texto)); if (s && P[i][j] === s + P[i + 1][j + 1]) par[i++] = j++; else if (P[i][j] === P[i + 1][j]) i++; else j++; }
    return par;
  }
  /** Tempo de cada palavra do roteiro: o da transcrição quando casa. O que sobra entre duas casadas é o que foi ouvido ali: uma a uma se a conta bate ("contêineres" e "containers"), ou dividido pelo número de letras. */
  function alinhar(frase, ditas) {
    const roteiro = partes(frase.texto);
    if (!roteiro.length) return ditas.map((d) => ({ texto: d.texto, ini: Math.max(d.ini, frase.ini), fim: Math.max(d.fim, frase.ini) }));
    const par = casar(roteiro, ditas), saida = new Array(roteiro.length);
    for (let i = 0; i < par.length; i++) { if (par[i] >= 0) continue; let k = i; while (k < par.length && par[k] < 0) k++; let j = i ? par[i - 1] + 1 : 0; const q = (k < par.length ? par[k] : ditas.length) - j; if (q === k - i) for (; i < k; i++) par[i] = j++; i = k; }
    par.forEach((j, i) => { if (j >= 0) saida[i] = { texto: roteiro[i], ini: Math.max(ditas[j].ini, frase.ini), fim: Math.max(ditas[j].fim, frase.ini) }; });
    for (let i = 0; i < roteiro.length;) {
      if (saida[i]) { i++; continue; }
      let k = i; while (k < roteiro.length && !saida[k]) k++;
      const j0 = i ? par[i - 1] + 1 : 0, j1 = (k < roteiro.length ? par[k] : ditas.length) - 1, ouviu = j1 >= j0, a = Math.max(i ? saida[i - 1].fim : frase.ini, ouviu ? ditas[j0].ini : 0), b = Math.max(a, ouviu ? ditas[j1].fim : k < roteiro.length ? saida[k].ini : frase.fim), letras = roteiro.slice(i, k).reduce((s, p) => s + p.length, 0);
      for (let ja = 0; i < k; i++) { const de = a + ((b - a) * ja) / letras; ja += roteiro[i].length; saida[i] = { texto: roteiro[i], ini: de, fim: a + ((b - a) * ja) / letras }; }
    }
    saida.forEach((p, i) => { const q = saida[i + 1]; if (q) { q.ini = Math.max(q.ini, p.ini); q.fim = Math.max(q.fim, q.ini); p.fim = Math.min(p.fim, q.ini); } }); // uma palavra não invade a seguinte
    return saida;
  }

  // ---------- Legenda ----------
  const FRACAS = /^(e|o|a|os|as|de|do|da|dos|das|um|uma|que|em|no|na|nos|nas|por|para|com|ao|à|se|ou)$/i;
  /** Divide as palavras em blocos de até `linhas` linhas que passam em cabe(texto), preferindo a pontuação. */
  function blocos(palavras, o) {
    const junta = (p) => p.map((x) => x.texto).join(" "), max = o.linhas || 2;
    const quebra = (p) => {
      if (o.cabe(junta(p))) return [p];
      if (max < 2) return null;
      let melhor = null;
      for (let i = 1; i < p.length; i++) { const a = p.slice(0, i), b = p.slice(i); if (!o.cabe(junta(a)) || !o.cabe(junta(b))) continue; const m = Math.max(junta(a).length, junta(b).length) + custo(a, b); if (!melhor || m < melhor.m) melhor = { m, v: [a, b] }; }
      return melhor && melhor.v;
    };
    // "256 bits" não se separa; artigo e preposição não terminam linha.
    const custo = (a, b) => { const f = a[a.length - 1].texto; return (/[.!?…]$/.test(f) ? -14 : /[,:;]$/.test(f) ? -8 : 0) + (FRACAS.test(f) ? 9 : 0) + (/^\d[\d.,]*$/.test(f) && !/^\d/.test(b[0].texto) ? 14 : 0); };
    const faz = (p) => {
      const l = quebra(p), dura = p[p.length - 1].fim - p[0].ini;
      if (l && (dura <= 7 || p.length < 4)) return [l];
      if (p.length < 2) throw erro(`a palavra "${junta(p)}" não cabe numa linha da legenda. Diminua o tamanho do texto ou reescreva.`);
      let melhor = null;
      for (let i = 1; i < p.length; i++) { const a = p.slice(0, i), b = p.slice(i), m = Math.max(junta(a).length, junta(b).length) + custo(a, b); if (!melhor || m < melhor.m) melhor = { m, a, b }; }
      return [...faz(melhor.a), ...faz(melhor.b)];
    };
    return faz(palavras).map((l) => ({ linhas: l, ini: l[0][0].ini, fim: l[l.length - 1][l[l.length - 1].length - 1].fim }));
  }

  /** Cria o relógio. desde: instante do áudio em que a cena começa; os tempos passam a contar dali. */
  function criar(dados) {
    dados = dados || {};
    const desde = Number(dados.desde) || 0;
    const ditas = listaDe(dados.palavras || dados.words, ["palavras", "words"]).map((p, i) => ler(p, i, { nome: "a palavra", desde })).filter((p) => limpa(p.texto)).sort((a, b) => a.ini - b.ini);
    let frases = listaDe(dados.cues || dados.frases, ["cues", "frases"]).map((c, i) => ler(c, i, { nome: "a frase", desde }));
    if (!frases.length && ditas.length) frases = [{ texto: "", ini: ditas[0].ini, fim: ditas[ditas.length - 1].fim }]; // só a transcrição: uma frase única
    if (!frases.length) throw erro("faltam as frases (cues) ou as palavras com tempo.");
    const porId = new Map();
    frases.forEach((f, i) => { f.ditas = []; f.id = f.id === undefined ? String(i + 1) : f.id; if (porId.has(f.id)) throw erro(`a frase "${f.id}" aparece duas vezes.`); porId.set(f.id, f); });
    // Cada palavra vai para a frase em que mais se sobrepõe: a transcrição costuma adiantar a primeira.
    ditas.forEach((p) => { let melhor = frases[0], nota = -Infinity; for (const f of frases) { const s = Math.min(p.fim, f.fim) - Math.max(p.ini, f.ini); if (s > nota) { nota = s; melhor = f; } } melhor.ditas.push(p); });
    frases.forEach((f) => { f.palavras = alinhar(f, f.ditas); });
    const faltas = [];

    const frase = (ref) => { const f = porId.get(String(ref)) || (/^\d+$/.test(String(ref)) ? frases[Number(ref) - 1] : undefined); if (!f) throw erro(`a frase "${ref}" não existe. Existem: ${frases.slice(0, 12).map((x) => x.id).join(", ")}${frases.length > 12 ? "…" : ""}.`); return f; };
    const acha = (lista, alvo, vez) => {
      const testa = alvo instanceof RegExp ? (i) => { alvo.lastIndex = 0; return alvo.test(limpa(lista[i].texto)); } : null, q = testa ? null : partes(alvo).map(limpa).filter(Boolean);
      if (q && !q.length) return null;
      const em = (igual) => lista.filter((_, i) => (testa ? testa(i) : q.every((p, j) => lista[i + j] && (igual ? limpa(lista[i + j].texto) === p : limpa(lista[i + j].texto).startsWith(p)))))[vez - 1];
      return em(true) || (q ? em(false) : null) || null;
    };
    /** Começo de uma palavra (ou de várias seguidas) dentro da frase. o: vez (1 = primeira), senao (fração da frase se ela não for achada). */
    function palavra(ref, alvo, o) {
      o = o || {}; const f = frase(ref), vez = o.vez || 1, p = acha(f.palavras, alvo, vez) || acha(f.ditas, alvo, vez);
      if (p) return Math.max(p.ini, f.ini);
      const ouvido = (f.ditas.length ? f.ditas : f.palavras).map((x) => x.texto).join(" ");
      if (o.senao === undefined) throw erro(`"${alvo}"${vez > 1 ? ` (${vez}ª vez)` : ""} não está na frase "${f.id}". Foi ouvido: "${ouvido}".`);
      faltas.push({ frase: f.id, palavra: String(alvo), ouvido }); return fracao(ref, o.senao);
    }
    const fracao = (ref, r) => { const f = frase(ref); return f.ini + (f.fim - f.ini) * r; };
    /** Instante de uma referência: número, "frase", "frase:palavra", "frase:palavra#2", com +0,3 ou -0,3 no fim. */
    function quando(ref) {
      if (typeof ref === "number") { if (!Number.isFinite(ref)) throw erro("o instante não é um número."); return ref; }
      const s = String(ref).trim(); if (porId.has(s)) return porId.get(s).ini;
      const m = /^(.*?)(?:\s*([+-]\d+(?:[.,]\d+)?))?$/.exec(s), corpo = m[1], mais = m[2] ? Number(m[2].replace(",", ".")) : 0, i = corpo.indexOf(":");
      if (i < 0) return frase(corpo).ini + mais;
      const q = /^(.*?)(?:#(\d+))?$/.exec(corpo.slice(i + 1).trim());
      return palavra(corpo.slice(0, i).trim(), q[1], { vez: Number(q[2]) || 1 }) + mais;
    }
    return Object.freeze({
      frases: Object.freeze(frases.map((f) => Object.freeze({ id: f.id, texto: f.texto || f.ditas.map((x) => x.texto).join(" "), ini: f.ini, fim: f.fim }))),
      quando, palavra, fracao, fim: (ref) => frase(ref).fim, faltas,
      /** Palavras do roteiro com o tempo em que foram ditas. Sem frase, todas. */
      palavras: (ref) => (ref === undefined ? frases : [frase(ref)]).flatMap((f) => f.palavras.map((p) => ({ ...p }))),
      /** Instantes das palavras de uma frase, contados do começo dela, para a variável "tempos" da legenda. */
      tempos: (ref) => { const f = frase(ref); return f.palavras.map((p) => Math.round((p.ini - f.ini) * 100) / 100).join("; "); },
      /** Blocos de legenda. o: cabe(texto) → cabe numa linha; linhas (2); de, ate (só a parte da fala dentro da cena). */
      blocos: (o) => { const s = frases.filter((f) => f.palavras.length && f.fim > (o.de || 0) && (o.ate === undefined || f.ini < o.ate)).flatMap((f) => blocos(f.palavras, o)); s.forEach((b, i) => { const fica = b.fim + 0.25; b.fim = s[i + 1] ? (fica < s[i + 1].ini - 0.4 ? fica : Math.max(b.ini, s[i + 1].ini)) : fica; }); return s; },
    });
  }
  g.InteiroFala = Object.freeze({ criar, limpa });
})(typeof window === "undefined" ? globalThis : window);
