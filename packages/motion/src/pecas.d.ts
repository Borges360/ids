export interface VariavelDePeca {
  id: string;
  type: "string" | "number" | "boolean" | "enum" | "color";
  label: string;
  default: unknown;
  min?: number;
  max?: number;
  maxLength?: number;
  options?: Array<{ value: string; label: string }>;
}
export interface Peca {
  id: string;
  categoria: string;
  segundos: number;
  descricao: string;
  quando: string;
  limites: string;
  variaveis: VariavelDePeca[];
  /** Ids que esta peça já teve. */
  substitui?: string[];
}
export interface CenaDeVideo {
  peca: Peca;
  id?: string;
  segundos?: number;
  valores?: Record<string, unknown>;
  inicio?: number;
  faixa?: number;
  /** Só em cena contínua: palco e ids do catálogo que ela usa. Sem isso, valem os do exemplo. */
  dimensao?: "2d" | "3d";
  objetos?: string[];
}
export interface CenaContinua extends Peca {
  categoria: "cena";
  dimensao: "2d" | "3d";
  objetos: string[];
}
export declare const categorias: ReadonlyArray<{ id: string; nome: string; descricao: string }>;
export declare const pecas: ReadonlyArray<Peca>;
export declare const arquivos: ReadonlyArray<string>;
export declare const cenasContinuas: ReadonlyArray<CenaContinua>;
export declare function arquivosDaCena(cena?: { dimensao?: "2d" | "3d"; objetos?: string[]; cenario3d?: boolean }): string[];
export declare function composicaoHtml(peca: Peca, id?: string): string;
export declare function indiceHtml(cenas: CenaDeVideo[], formato?: { width: number; height: number }): string;
