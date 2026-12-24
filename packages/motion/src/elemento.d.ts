import type { OpcoesDeObjeto } from "./objetos.js";

export interface ParametrosDeObjeto extends OpcoesDeObjeto {
  /** Id do catálogo, como 3d-geral-lampada ou 2d-castor-acenar. */
  objeto: string;
  /** false toca uma vez e para no último quadro. */
  repetir?: boolean;
  /** true começa parado. */
  parado?: boolean;
  /** Texto para leitores de tela. Sem ele, o desenho é tratado como decoração. */
  rotulo?: string;
}
export interface ControleDeObjeto {
  /** Resolve quando o primeiro quadro está na tela. */
  pronto: Promise<void>;
  readonly duracao: number;
  /** Troca só os parâmetros informados. */
  atualizar(parametros: Partial<ParametrosDeObjeto>): Promise<void>;
  tocar(): void;
  pausar(): void;
  /** Para num instante exato, em segundos. */
  ir(segundos: number): void;
  destruir(): void;
}
/** Monta um item do catálogo dentro de um elemento. Importar este módulo também registra a tag <inteiro-objeto>. */
export declare function montar(alvo: string | Element, parametros: ParametrosDeObjeto): ControleDeObjeto;
/** Arquivos que um item usa, na ordem de carga. */
export declare function arquivos(id: string): string[];
