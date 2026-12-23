import { allTokens } from "../catalog/index.ts";
import { formatCssValue, rawValue, resolveAll, THEMES } from "../resolve.ts";
import type { Appearance, TokenDef } from "../types.ts";
import { isAlias } from "../resolve.ts";

function selector(theme: Appearance): string {
  if (theme === "dark")
    return ':root:not([data-in-theme]), [data-in-theme="auto"], [data-in-theme="dark"]';
  if (theme === "light") return '[data-in-theme="light"]';
  if (theme === "contrast-dark") return '[data-in-theme="contrast-dark"]';
  return '[data-in-theme="contrast-light"]';
}

function colorScheme(theme: Appearance): "dark" | "light" {
  return theme === "light" || theme === "contrast-light" ? "light" : "dark";
}

function emitBlock(theme: Appearance, tokens: TokenDef[]): string {
  const resolved = resolveAll(theme);
  const lines: string[] = [
    `${selector(theme)} {`,
    `  color-scheme: ${colorScheme(theme)};`,
  ];
  for (const token of tokens) {
    const entry = resolved.get(token.id);
    if (!entry) continue;
    if (
      token.type === "typography" &&
      typeof entry.value === "object" &&
      entry.value &&
      "fontSize" in entry.value
    ) {
      lines.push(`  ${token.cssVar}: ${entry.css};`);
      continue;
    }
    lines.push(`  ${token.cssVar}: ${entry.css};`);
  }
  for (const token of tokens) {
    if (!token.density) continue;
    /* density variables emitted separately */
  }
  lines.push("}");
  return lines.join("\n");
}

export function emitDensityCss(): string {
  const tokens = allTokens().filter((t) => t.density);
  const blocks = (["calm", "focus"] as const).map((density) => {
    /* O bloco de tema em :root tem especificidade (0,2,0): sem o par em :root a densidade perderia. */
    const lines = [
      `:root[data-in-density="${density}"][data-in-density], [data-in-density="${density}"] {`,
    ];
    for (const token of tokens) {
      const value = token.density?.[density];
      if (value === undefined) continue;
      lines.push(
        `  ${token.cssVar}: ${isAlias(value) ? `var(--in-${value.slice(1, -1).replaceAll(".", "-")})` : formatCssValue(value)};`,
      );
    }
    lines.push("}");
    return lines.join("\n");
  });
  return blocks.join("\n\n");
}

/** Ponteiro preciso em janela larga: controles compactos só na densidade focus. Toque mantém 44 px. */
export function emitFinePointerCss(): string {
  const lines = allTokens()
    .filter((t) => t.fine)
    .map((t) => `    ${t.cssVar}: ${formatCssValue(t.fine!.focus)};`);
  return `@media (pointer: fine) and (min-width: 768px) {
  :root[data-in-density="focus"][data-in-density], [data-in-density="focus"] {
${lines.join("\n")}
  }
}`;
}

export function emitCss(theme?: Appearance): string {
  const tokens = allTokens();
  const header = `/* INTEIRO tokens — gerado. Não editar. Fonte: packages/tokens/source/catalog.json */\n`;
  if (theme) return header + emitBlock(theme, tokens) + "\n";
  const themeBlocks = THEMES.map((t) => emitBlock(t, tokens)).join("\n\n");
  const reduced = `@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}`;
  const auto = `@media (prefers-color-scheme: light) {\n${emitBlock("light", tokens).replace('[data-in-theme="light"]', ':root:not([data-in-theme]), [data-in-theme="auto"]')}\n}`;
  return (
    [
      header,
      themeBlocks,
      auto,
      emitDensityCss(),
      emitFinePointerCss(),
      reduced,
    ].join("\n\n") + "\n"
  );
}

export function emitScss(): string {
  const tokens = allTokens();
  const resolved = resolveAll("dark");
  const lines = ["// INTEIRO tokens — gerado. Não editar.", ""];
  for (const token of tokens) {
    const name = token.cssVar.replace(/^--/, "$");
    const entry = resolved.get(token.id);
    if (!entry) continue;
    lines.push(`${name}: ${entry.css};`);
  }
  lines.push("", "$in-tokens: (");
  for (const token of tokens) {
    const entry = resolved.get(token.id);
    if (entry)
      lines.push(`  "${token.id}": ${token.cssVar.replace(/^--/, "$")},`);
  }
  lines.push(");");
  return lines.join("\n") + "\n";
}

export { rawValue };
