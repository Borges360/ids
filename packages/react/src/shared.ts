import { createContext, useEffect, useLayoutEffect } from "react";

/** Dentro de uma casca já existe um `main`: a página vira `section`. */
export const ShellContext = createContext(false);

/** Mede antes de pintar. No servidor não há o que medir. */
export const useMeasure =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Seta, Home e End numa lista de abas. Devolve o destino, ou nada se a tecla não é dela. */
export function nextTab(
  event: React.KeyboardEvent<HTMLElement>,
  ids: string[],
  id: string,
  vertical = false,
): string | undefined {
  const rtl = Boolean(event.currentTarget.closest('[dir="rtl"]'));
  const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
  const previous = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
  const index = ids.indexOf(id);
  const target =
    event.key === next
      ? (index + 1) % ids.length
      : event.key === previous
        ? (index - 1 + ids.length) % ids.length
        : event.key === "Home"
          ? 0
          : event.key === "End"
            ? ids.length - 1
            : -1;
  if (target < 0) return;
  event.preventDefault();
  return ids[target];
}
