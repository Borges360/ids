// Temas INTEIRO para o Pi (gerados dos tokens por scripts/generate-pi-theme.mjs).
import contrastDark from "@inteiro/pi-theme/themes/inteiro-contrast-dark.json" with { type: "json" };
import contrastLight from "@inteiro/pi-theme/themes/inteiro-contrast-light.json" with { type: "json" };
import dark from "@inteiro/pi-theme/themes/inteiro-dark.json" with { type: "json" };
import light from "@inteiro/pi-theme/themes/inteiro-light.json" with { type: "json" };

const PI_THEMES = {
  "inteiro-dark": dark,
  "inteiro-light": light,
  "inteiro-contrast-dark": contrastDark,
  "inteiro-contrast-light": contrastLight,
} as const;

export type PiThemeName = keyof typeof PI_THEMES;
export const PI_THEME_NAMES = Object.keys(PI_THEMES) as PiThemeName[];

/** Aceita "inteiro-dark" ou "pi:dark"/"pi:inteiro-dark". */
export function resolvePiThemeName(name: string): PiThemeName | undefined {
  const bare = name.trim().toLowerCase().replace(/^pi:/, "");
  const candidate = bare.startsWith("inteiro-") ? bare : `inteiro-${bare}`;
  return candidate in PI_THEMES ? (candidate as PiThemeName) : undefined;
}

export function getPiTheme(name: string) {
  const resolved = resolvePiThemeName(name);
  if (!resolved) throw new Error(`Tema do Pi desconhecido: ${name}. Use ${PI_THEME_NAMES.join(", ")}.`);
  return {
    name: resolved,
    target: "pi",
    package: "@inteiro/pi-theme",
    install: "Extensões com @inteiro/terminal/pi chamam registerInteiroPiThemes(pi); PI_DESIGN_THEMES=off desliga.",
    spec: "docs/terminal/pi-theme.md",
    theme: PI_THEMES[resolved],
  };
}
