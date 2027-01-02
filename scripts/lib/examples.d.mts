export interface Examples {
  names: string[];
  render(name: string, locale?: string, seed?: string): string;
}
export declare function loadExamples(kind: "react" | "html"): Promise<Examples>;
export declare const htmlPlugin: import("esbuild").Plugin;
