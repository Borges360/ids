export interface TextoBilingue { pt: string; en: string }
export interface ExemploDeCena {
  assunto: TextoBilingue;
  segundos: number;
  /** Monta o exemplo numa cena do InteiroCena. */
  montar: (cena: any) => unknown;
  /** O exemplo usa objetos do catálogo 3D ou 2D. */
  comObjetos?: true;
}
export interface ItemDeCena {
  id: string;
  nome: TextoBilingue;
  descricao: TextoBilingue;
  quando: string;
  opcoes: string;
  /** Mecanismos e gráficos: verbos de cena.fazer e o que recebem. Modelos: momentos que aceitam marco. */
  verbos: Record<string, string>;
  exemplos: ExemploDeCena[];
}
export interface ItemDoCatalogoDeCena extends ItemDeCena {
  grupo: "modelo" | "mecanismo" | "grafico";
  /** Nome no MCP, no site e em `inteiro motion add`. */
  item: string;
  /** Palavras do assunto que levam a ele na busca. */
  termos: string;
  /** Aceita objetos do catálogo nos itens, ou um personagem ao lado. */
  recebeObjetos: boolean;
  quadro: { largura: number; altura: number };
}
export declare const quadroDosExemplos: Readonly<{ largura: number; altura: number }>;
export declare const quadroDosModelos: Readonly<{ largura: number; altura: number }>;
export declare const mecanismos: ItemDeCena[];
export declare const verbosDosGraficos: Record<string, string>;
export declare const graficosDaCena: ItemDeCena[];
export declare const modelosDeCena: ItemDeCena[];
export declare const itensDaCena: ItemDoCatalogoDeCena[];
export declare function objetosDoCodigo(codigo: string, dimensao?: "2d" | "3d"): string[];
export declare function codigoDoExemplo(exemplo: ExemploDeCena): string;
export declare function composicaoDoItem(item: ItemDoCatalogoDeCena, opcoes?: { id?: string; dimensao?: "2d" | "3d"; assunto?: number }): string;
