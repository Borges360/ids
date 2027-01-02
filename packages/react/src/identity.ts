import { createElement as h, type ReactNode } from "react";
import { Button } from "./components.ts";
import { HTML } from "./markup.ts";

/* ---------- Mecanismo: a conta por trás de um valor ---------- */
export interface MechanismRow {
  label: string;
  value: ReactNode;
}
export function Mechanism({
  rows,
  total,
  label = "Como foi calculado",
  note,
  defaultOpen = false,
}: {
  rows: MechanismRow[];
  /** Resultado da conta, separado por uma linha. Só quando as linhas de fato somam. */
  total?: MechanismRow;
  label?: string | undefined;
  note?: string;
  defaultOpen?: boolean;
}) {
  // Sem linhas não há o que abrir.
  if (!rows.length) return null;
  return h(
    "details",
    { className: "in-mechanism", open: defaultOpen || undefined },
    h("summary", null, label),
    h(Pairs, { rows, total }),
    note && h("p", { className: "in-mechanism__note" }, note),
  );
}

function Pairs({
  rows,
  total,
}: {
  rows: MechanismRow[];
  total?: MechanismRow | undefined;
}) {
  return h(
    "dl",
    { className: "in-dl" },
    rows.map((row) =>
      h(
        "div",
        { key: row.label },
        h("dt", null, row.label),
        h("dd", null, row.value),
      ),
    ),
    total &&
      h(
        "div",
        { "data-total": "" },
        h("dt", null, total.label),
        h("dd", null, total.value),
      ),
  );
}

/* ---------- Leitura: uma conclusão que pode ser revista ---------- */
export type Confidence = "low" | "medium" | "high";

/** Cálculo padrão do nível. O produto pode informar outro em `level`. */
export function confidenceFrom(agree: number, total: number): Confidence {
  if (!(total > 0) || agree < 0 || agree > total)
    throw new RangeError(
      "Informe agree entre 0 e total, com total maior que zero.",
    );
  if (total >= 3 && agree === total) return "high";
  if (total >= 2 && agree / total >= 0.6) return "medium";
  return "low";
}

const LEVEL: Record<Confidence, string> = {
  low: "Confiança baixa",
  medium: "Confiança média",
  high: "Confiança alta",
};
const confidenceText = (level: Confidence, agree: number, total: number) =>
  `${LEVEL[level]}: ${agree} de ${total} ${total === 1 ? "fonte" : "fontes"}`;

export interface ReadingProps {
  /** A conclusão, em uma frase. */
  conclusion: string;
  /** Fontes que concordam e total consultado. */
  sources: { agree: number; total: number };
  /** Nível definido pelo produto. Sem ele, vale confidenceFrom. */
  level?: Confidence;
  /** A leitura que esta substituiu e o dado que a mudou. */
  previous?: { conclusion: string; changed: string };
  unknown?: string;
  actions?: ReactNode;
  onDisagree?: () => void;
  /** Textos em outro idioma. */
  labels?: Partial<
    Record<"previous" | "changed" | "unknown" | "disagree", string>
  > & {
    confidence?: (level: Confidence, agree: number, total: number) => string;
  };
}
export function Reading({
  conclusion,
  sources,
  level = confidenceFrom(sources.agree, sources.total),
  previous,
  unknown,
  actions,
  onDisagree,
  labels,
}: ReadingProps) {
  const step = (state: string, label: string, value: string) =>
    h(
      "div",
      { key: state, "data-step": state },
      h("dt", null, label),
      h("dd", null, value),
    );
  // Até cinco fontes, um traço para cada uma. Acima disso, só o texto.
  const ticks =
    sources.total <= 5
      ? Array.from({ length: sources.total }, (_, i) => i)
      : [];
  return h(
    "article",
    { className: "in-card in-reading", "data-kind": "reflection" },
    h(
      "p",
      { className: "in-reading__conclusion", "aria-live": "polite" },
      conclusion,
    ),
    h(
      "p",
      { className: "in-reading__confidence", "data-level": level },
      ticks.length > 0 &&
        h(
          "span",
          { className: "in-reading__meter", "aria-hidden": true },
          ticks.map((i) =>
            h("i", { key: i, "data-on": i < sources.agree ? "" : undefined }),
          ),
        ),
      (labels?.confidence ?? confidenceText)(
        level,
        sources.agree,
        sources.total,
      ),
    ),
    (previous || unknown) &&
      h(
        "dl",
        { className: "in-reading__trail" },
        previous &&
          step("previous", labels?.previous ?? "Antes", previous.conclusion),
        previous &&
          step("changed", labels?.changed ?? "O que mudou", previous.changed),
        unknown && step("unknown", labels?.unknown ?? "Falta saber", unknown),
      ),
    (actions || onDisagree) &&
      h(
        "footer",
        { className: "in-row" },
        actions,
        onDisagree &&
          h(
            Button,
            {
              variant: "ghost",
              onClick: onDisagree,
              ...(HTML && { "data-in-action": "disagree" }),
            },
            labels?.disagree ?? "Discordar",
          ),
      ),
  );
}

/* ---------- Falha: o erro que oferece outra saída ---------- */
const FAILURE_LABELS = {
  retry: "Tentar novamente",
  export: "Baixar uma cópia",
  attempts: (n: number) => `Foram ${n} tentativas.`,
  saved: "Seu texto está guardado neste navegador.",
  unsaved: "Seu texto ainda não foi guardado. Não feche esta página.",
  support: "Se continuar, informe este código ao suporte:",
};
/** Enquanto a falha estiver visível, o botão principal do formulário vira `secondary`. */
export interface FailureProps {
  /** O que não aconteceu: “Não foi possível salvar.” */
  title: string;
  /** Por quê. Omita quando não souber. */
  cause?: string;
  /** Falhas seguidas, contando a primeira. Volta a zero só quando a ação dá certo. */
  attempts: number;
  /** "saved" só depois de o produto confirmar a gravação do rascunho. */
  draft?: "saved" | "unsaved";
  onRetry: () => void;
  /** Bloqueia o botão durante a nova tentativa. */
  retrying?: boolean;
  /** Sem ela, “Baixar uma cópia” não aparece. */
  onExport?: () => void;
  /** Código que o suporte consegue localizar no log. */
  supportCode?: string;
  /** Textos em outro idioma. */
  labels?: Partial<typeof FAILURE_LABELS>;
}
export function Failure({
  title,
  cause,
  attempts,
  draft,
  onRetry,
  retrying = false,
  onExport,
  supportCode,
  labels,
}: FailureProps) {
  const text = { ...FAILURE_LABELS, ...labels };
  const repeated = attempts >= 2;
  // Texto em risco: salvar uma cópia vem primeiro. Nos outros casos, tentar de novo.
  const atRisk = repeated && draft === "unsaved" && Boolean(onExport);
  const retry = h(
    Button,
    {
      key: "retry",
      variant: atRisk ? "secondary" : "primary",
      // aria-disabled, e não disabled: o botão bloqueado continua com o foco.
      "aria-disabled": retrying || undefined,
      "aria-busy": retrying || undefined,
      onClick: retrying ? undefined : onRetry,
      ...(HTML && { "data-in-action": "retry" }),
    },
    text.retry,
  );
  const copy =
    repeated && onExport
      ? h(
          Button,
          {
            key: "copy",
            variant: atRisk ? "primary" : "secondary",
            onClick: onExport,
            ...(HTML && { "data-in-action": "export" }),
          },
          text.export,
        )
      : null;
  return h(
    "div",
    { className: "in-alert in-alert--danger in-failure", role: "alert" },
    h("strong", null, title),
    cause && h("p", null, cause),
    repeated &&
      draft &&
      h(
        "p",
        { className: "in-failure__draft", "data-draft": draft },
        text[draft],
      ),
    h("div", { className: "in-row" }, atRisk ? [copy, retry] : [retry, copy]),
    repeated &&
      h(
        "p",
        { className: "in-failure__support" },
        text.attempts(attempts),
        supportCode && [
          " ",
          text.support,
          " ",
          h(
            "span",
            { key: "code", className: "in-voice-machine" },
            supportCode,
          ),
        ],
      ),
  );
}
