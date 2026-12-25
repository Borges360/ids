/** Formas centradas em (0,0) com a mesma área (78,5 px²), para nenhuma parecer maior. */
export const SHAPES = {
  circle: "M-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0z",
  square: "M-4.43-4.43h8.86v8.86h-8.86z",
  triangle: "M0-7.77L6.73 3.89H-6.73z",
  diamond: "M0-6.27L6.27 0 0 6.27-6.27 0z",
  cross: "M-2-5.9h4v3.9h3.9v4h-3.9v3.9h-4v-3.9h-3.9v-4h3.9z",
  ring: "M-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0zM-3.8 0a3.8 3.8 0 1 1 7.6 0a3.8 3.8 0 1 1-7.6 0zM-1.85 0a1.85 1.85 0 1 0 3.7 0a1.85 1.85 0 1 0-3.7 0z",
} as const;
export type ShapeName = keyof typeof SHAPES;
export const SHAPE_ORDER = Object.keys(SHAPES) as ShapeName[];
/** Risco do item fora da conta. */
export const STRIKE = "M-7 7L7-7";
