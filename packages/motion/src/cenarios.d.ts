type Texto = { pt: string; en: string };
export declare const gruposDeCenario: Readonly<Record<string, Texto>>;
export declare const cenarios: ReadonlyArray<{ id: string; grupo: string; nome: Texto; serve: Texto }>;
export declare const estadosDaCena: ReadonlyArray<{ id: string; nome: Texto; diz: Texto }>;
export declare const arquivosDoCenario3d: readonly string[];
export declare const usaCenario3d: (codigo: string) => boolean;
