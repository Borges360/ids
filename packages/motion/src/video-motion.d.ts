// Tipos de packages/motion/src/video-motion.js (fonte única dos números de vídeo).

export type VideoEasingId = "enter" | "exit" | "standard" | "emphasis" | "linear";

export declare const FPS: number;
export declare const UI_TO_VIDEO: number;
export declare const durations: ReadonlyArray<{ id: string; ui: string; frames: number }>;
export declare const easings: ReadonlyArray<{ id: VideoEasingId; token: string; bezier: [number, number, number, number] }>;
export declare const stagger: Readonly<Record<"letter" | "word" | "item" | "line", number>>;
export declare const hold: Readonly<{ base: number; perWord: number; last: number; calm: number; focus: number }>;
export declare const exitRatio: number;
export declare const settleDistance: Readonly<{ text: number; block: number }>;
export declare const typeScale: Readonly<Record<"landscape" | "portrait", Readonly<Record<string, number>>>>;
export declare const formats: ReadonlyArray<{
  id: string;
  ratio: string;
  width: number;
  height: number;
  titleSafe: number;
  actionSafe: number;
  scale: "landscape" | "portrait";
  reserved?: { top: number; bottom: number };
}>;
export declare const gestures: ReadonlyArray<{ id: string; ease: VideoEasingId; frames: number; color: string | null }>;
export declare const transitions: ReadonlyArray<{ id: string; frames: number; limit: number | null }>;
export declare const voices: Readonly<Record<string, Readonly<Partial<Record<"MONO" | "CASL", number>>>>>;
export declare const safety: Readonly<{
  maxFlashesPerSecond: number;
  maxZoom: number;
  minTextContrast: number;
  captionCharsPerLine: number;
  captionLines: number;
  captionCharsPerSecond: number;
}>;
export declare const loudness: ReadonlyArray<{ id: string; lufs: number; truePeak: number }>;
export declare function seconds(frames: number, fps?: number): number;
export declare function holdFor(text: string, options?: { density?: "calm" | "focus"; last?: boolean }): number;
export declare function runtimeTokens(): {
  fps: number;
  duration: Record<string, number>;
  easing: Record<string, [number, number, number, number]>;
  stagger: Record<string, number>;
  hold: { base: number; perWord: number; last: number; calm: number; focus: number };
  exitRatio: number;
  settleDistance: { text: number; block: number };
  voices: Record<string, Partial<Record<"MONO" | "CASL", number>>>;
  safety: Record<string, number>;
};
