import { readFileSync } from "node:fs";

/** Versão única do IDS: a do package.json da raiz (scripts/sync-version.mjs propaga). */
export const IDS_VERSION: string = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")).version;
