// Lista, valor a valor, o que difere do contrato 1.1.0. Não aprova: quem aprova preenche "approval".
import { readFileSync, writeFileSync } from "node:fs";
import * as tokens from "../packages/tokens/src/index.ts";
const file = "packages/tokens/source/visual-changes.json";
const release = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(release ?? ""))
  throw new Error("Uso: node scripts/declare-visual-changes.mjs <x.y.z>");
const historical = JSON.parse(
  readFileSync("tests/fixtures/inteiro-1.1.0-contract.json", "utf8"),
);
const changes = {};
for (const token of historical.tokens)
  for (const [theme, before] of Object.entries(token.values)) {
    const now = tokens.formatCssValue(tokens.resolveToken(token.id, theme).value);
    if (now !== before) (changes[token.id] ??= {})[theme] = now;
  }
writeFileSync(
  file,
  JSON.stringify(
    { schemaVersion: "1.0", release, approval: null, tokens: changes },
    null,
    2,
  ) + "\n",
);
console.log(`${Object.keys(changes).length} tokens mudam em ${release}; aprovação pendente.`);
