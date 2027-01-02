export type DemoLocale = "en" | "pt-BR";

export interface DemoSection {
  id: string;
  title: string;
  html: string;
}

export interface DemoPage {
  id: string;
  title: string;
  titleEn?: string;
  lede: string;
  ledeEn?: string;
  keywords?: string[];
  status: string;
  source: string;
  sections: DemoSection[];
}

export const pages: DemoPage[];
export const nav: Array<{
  id: string;
  label: string;
  items: Array<{ id: string; label: string; labelEn?: string; divisao?: string; divisaoEn?: string }>;
}>;
/** Novo endereço de um componente que mudou de página. */
export function movedComponent(page: string, anchor?: string): { page: string; anchor: string } | undefined;
export const pageById: Map<string, DemoPage>;
export function catalogErrors(): string[];
