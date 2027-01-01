import { createElement as h, type ReactNode } from "react";
import { Button } from "./components.ts";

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
  label?: string;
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
