import { createElement as h, type ReactNode } from "react";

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
