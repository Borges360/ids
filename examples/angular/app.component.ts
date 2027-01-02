import { Component, inject, signal } from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser";
import { Badge, Button, DataTable } from "@inteiro/design-system/html";

const rows = [
  { id: "1", name: "Aluguel", status: "Paga", amount: 1250 },
  { id: "2", name: "Internet", status: "Atrasada", amount: 99.9 },
];

/* No angular.json: "styles" com os CSS do INTEIRO e "scripts" com o inteiro.js. */
@Component({
  selector: "app-root",
  standalone: true,
  template: `<main class="in-container in-stack">
    <h1>Despesas</h1>
    <div [innerHTML]="tabela" (in-change)="escolher($event)"></div>
    <p role="status">{{ escolhidas() }} na lista de pagamento</p>
  </main>`,
})
export class AppComponent {
  escolhidas = signal(0);
  // O INTEIRO já protege os textos; o aviso do Angular é só para HTML de fora.
  tabela = inject(DomSanitizer).bypassSecurityTrustHtml(
    String(
      DataTable({
        caption: "Despesas",
        rowKey: "id",
        rows,
        columns: [
          { key: "name", label: "Despesa" },
          {
            key: "status",
            label: "Situação",
            render: (row: (typeof rows)[number]) =>
              Badge({ severity: row.status === "Paga" ? "success" : "danger" }, row.status),
          },
          { key: "amount", label: "Valor" },
        ],
        selection: { selected: [], onChange: true },
        bulkActions: Button({ variant: "secondary" }, "Marcar como pagas"),
      }),
    ),
  );
  escolher(event: Event) {
    this.escolhidas.set((event as CustomEvent<string[]>).detail.length);
  }
}
