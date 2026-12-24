export type DimensaoDeObjeto = "3d" | "2d";
export type TemaDeObjeto = "geral" | "escrita" | "mercado" | "tecnologia";
export interface Objeto {
  id: string;
  dimensao: DimensaoDeObjeto;
  tema: TemaDeObjeto;
  categoria: string;
  nome: string;
  uso: string;
  movimento: string;
}
export interface OpcoesDeObjeto {
  texto?: string;
  valor?: number | string;
  tema?: "papel" | "noite" | "violeta";
  cores?: Record<string, string>;
  fundo?: boolean;
  velocidade?: number;
  giro?: number;
  inclinacao?: number;
  aproximar?: number;
  proporcao?: number;
  imagemA?: string;
  imagemB?: string;
}
export interface CodigoDeObjeto {
  importar: string;
  pagina: string;
  video: string;
  cli: string;
  arquivos: string[];
}
export declare const temasDeObjeto: Readonly<Record<TemaDeObjeto, string>>;
export declare const objetos: ReadonlyArray<Objeto>;
export declare const arquivosDeObjeto: Readonly<Record<DimensaoDeObjeto, string[]>>;
export declare const opcoesDeObjeto: ReadonlyArray<{ id: keyof OpcoesDeObjeto; tipo: string; em: DimensaoDeObjeto[]; para: string }>;
export declare const pecaDeObjeto: Readonly<Record<DimensaoDeObjeto, string>>;
export declare function slug(texto: string): string;
export declare function variaveisDeObjeto(opcoes?: OpcoesDeObjeto): Record<string, unknown>;
export declare function codigoDeObjeto(id: string, opcoes?: OpcoesDeObjeto): CodigoDeObjeto;
