export type DimensaoDeObjeto = "3d" | "2d";
export type GrupoDeTema = "trabalho" | "ciencias" | "mundo" | "mascote";
export type TemaDeObjeto =
  | "geral" | "escrita" | "mercado" | "tecnologia" | "seguranca" | "matematica" | "fisica"
  | "quimica" | "biologia" | "corpo" | "astronomia" | "ambiente" | "geografia" | "historia" | "castor";
/** "liso" e "inteiro" são os nomes antigos de "contorno" e "castor". */
export type TracoDeObjeto = "castor" | "linha" | "nanquim" | "esboco" | "gravura" | "hachura" | "relevo" | "pontos" | "aquarela" | "estudio" | "contorno" | "liso" | "inteiro";
export interface Objeto {
  id: string;
  dimensao: DimensaoDeObjeto;
  tema: TemaDeObjeto;
  categoria: string;
  nome: string;
  uso: string;
  movimento: string;
  /** Ids que esta peça já teve. */
  substitui?: string[];
}
export interface OpcoesDeObjeto {
  texto?: string;
  valor?: number | string;
  tema?: "papel" | "noite" | "violeta";
  /** Ver tracosDoObjeto: o primeiro é o padrão do item. */
  traco?: TracoDeObjeto;
  cores?: Record<string, string>;
  fundo?: boolean;
  velocidade?: number;
  giro?: number;
  inclinacao?: number;
  aproximar?: number;
  proporcao?: number;
  imagemA?: string;
  imagemB?: string;
  /** Em objeto 3D com pessoa: id do elenco, expressão e roupa da pessoa principal. */
  quem?: string;
  expressao?: string;
  traje?: string;
}
export interface CodigoDeObjeto {
  /** Linhas para o roteiro de uma cena contínua: o objeto aparece e age na hora marcada. */
  cena: string;
  /** Uma linha: o único arquivo que a página carrega. */
  importar: string;
  /** A tag <inteiro-objeto>. */
  componente: string;
  /** Lista de parâmetros no início e montar(). */
  pagina: string;
  /** O mesmo, importado do pacote por um empacotador. */
  pacote: string;
  video: string;
  cli: string;
  /** Motor de baixo nível, para quem controla o tempo quadro a quadro. */
  manual: string;
  parametros: Record<string, unknown>;
  arquivos: string[];
}
export declare const gruposDeTemas: Readonly<Record<GrupoDeTema, { nome: string; en: string }>>;
/** `capa` é o nome do item que representa o tema em cada dimensão. */
export declare const temas: Readonly<Record<TemaDeObjeto, { nome: string; en: string; grupo: GrupoDeTema; capa: Record<DimensaoDeObjeto, string> }>>;
export declare const temasDeObjeto: Readonly<Record<TemaDeObjeto, string>>;
export declare const objetos: ReadonlyArray<Objeto>;
export declare const arquivosDeObjeto: Readonly<Record<DimensaoDeObjeto, string[]>>;
export declare function arquivosDoObjeto(objeto: Pick<Objeto, "id" | "dimensao" | "tema">): string[];
export declare function tracosDoObjeto(objeto: Pick<Objeto, "id" | "dimensao" | "tema">): TracoDeObjeto[];
/** Nome atual de um traço, para quem ainda usa o antigo. */
export declare function tracoAtual(nome: TracoDeObjeto): TracoDeObjeto;
/** Padrões de um item, como estão em objetos.catalog.json. */
export interface PadroesDeObjeto { texto?: string; valor?: number; giro?: number; cores?: Record<string, string>; imagens?: boolean; /** Tem pessoa do elenco: aceita quem, expressao e traje. */ pessoas?: boolean; /** completo: modelo com três níveis de detalhe. simples: forma básica, com a mesma luz. */ detalhe?: "completo" | "simples"; /** Partes com nome: aceitam rotular, medir, mergulhar, separar e seta, como "placa.chip". */ partes?: string[] }
export declare function parametrosDoObjeto(id: string, opcoes?: OpcoesDeObjeto, padroes?: PadroesDeObjeto): Array<[nome: string, valor: unknown, nota: string]>;
export declare const opcoesDeObjeto: ReadonlyArray<{ id: keyof OpcoesDeObjeto; tipo: string; em: DimensaoDeObjeto[]; para: string }>;
export declare const pecaDeObjeto: Readonly<Record<DimensaoDeObjeto, string>>;
export declare function slug(texto: string): string;
export declare function variaveisDeObjeto(opcoes?: OpcoesDeObjeto): Record<string, unknown>;
export declare function codigoDeObjeto(id: string, opcoes?: OpcoesDeObjeto, padroes?: PadroesDeObjeto): CodigoDeObjeto;
