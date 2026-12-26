// Busca por assunto: a mesma regra para cenas e objetos. Compara raízes de palavras, então "senhas" acha
// "senha" e "roubada" acha "roubo", mas "senha" não acha "desenha".

/** Sem acento, minúsculo, hífen e sublinhado como espaço. */
export const fold = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[-_\s]+/g, " ").trim();

const STOP = new Set("a o e as os um uma uns umas de do da dos das em no na nos nas ao aos por pelo pela para pra com sem que se ou mas mais menos muito ja nao sim eu ele ela eles elas voce seu sua seus suas meu minha isso isto este esta esse essa aquele aquela quando como onde porque qual quais quem ser e foi era sao esta estao tem ter ha vai vao pode podem so ate entre sobre depois antes entao agora ainda tambem cada todo toda todos todas outro outra mesmo mesma alguem algo liga diz dizendo disse fala chama pede faz fazer fica ficar the of and to in".split(" "));

const root = (word: string) => {
  const single = word.length > 4 ? word.replace(/s$/, "") : word;
  const cut = single.length < 5 ? single : single.replace(/(acoe|acao|(?<=[csx])(?:oe|ao)|ando|endo|indo|ada|ida|ado|ido|mente|ar|er|ir|ou|am|em|[aeo])$/, "");
  return cut.length < 4 ? single : cut;
};
const split = (value: string) => fold(value).split(/[^\p{L}\p{N}:]+/u).filter(Boolean);

/** Palavras que dizem o assunto. Se só houver palavras de ligação, ficam todas. */
export function subjectWords(query: string): string[] {
  const all = [...new Set(split(query))], useful = all.filter((word) => word.length > 1 && !STOP.has(word));
  return useful.length ? useful : all;
}

export interface Haystack { words: string[]; roots: Set<string> }
export const haystack = (...values: unknown[]): Haystack => {
  const words = split(values.map((value) => String(value ?? "")).join(" "));
  return { words, roots: new Set(words.map(root)) };
};
export const matchesWord = (hay: Haystack, word: string) => hay.roots.has(root(word)) || (word.length > 2 && hay.words.some((item) => item.startsWith(word)));
/** Todas as palavras do assunto estão ali. */
export const matchesAll = (query: string, ...values: unknown[]) => {
  const hay = haystack(...values);
  return subjectWords(query).every((word) => matchesWord(hay, word));
};

export interface Ranked<T> { item: T; hits: string[]; score: number }
/** Ordena por assunto. Palavra rara pesa mais que palavra comum; campo com peso maior também. */
export function rank<T>(docs: ReadonlyArray<{ item: T; fields: ReadonlyArray<readonly [weight: number, hay: Haystack]> }>, words: readonly string[]): Ranked<T>[] {
  const found = docs.map(({ item }) => ({ item, hits: [] as string[], score: 0 }));
  for (const word of words) {
    const weights = docs.map(({ fields }) => Math.max(0, ...fields.map(([weight, hay]) => (matchesWord(hay, word) ? weight : 0))));
    const total = weights.filter(Boolean).length;
    weights.forEach((weight, i) => { if (weight) { found[i]!.hits.push(word); found[i]!.score += weight * Math.log(1 + docs.length / total); } });
  }
  return found.filter(({ hits }) => hits.length).sort((a, b) => b.score - a.score);
}
