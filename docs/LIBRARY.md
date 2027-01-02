# Componentes

O que tem em uma tecnologia tem em todas. Cada componente abaixo existe em três formas, com a mesma marcação, os mesmos estados e o mesmo comportamento:

| Seu projeto | Forma | De onde vem |
| --- | --- | --- |
| Página feita no servidor: Java, PHP, Python, htmx | HTML com `inteiro.js` | Copie o exemplo do site |
| Angular, Vue, Svelte | Função que devolve HTML, com `inteiro.js` | `@inteiro/design-system/html` |
| React, Next.js | Componente | `@inteiro/react` |

`tests/html-parity.test.ts` compara as formas a cada mudança. Todas pedem `@inteiro/tokens/css` e `@inteiro/design-system/css/components`; os gráficos de análise pedem também `@inteiro/design-system/css/charts` ([Gráficos](CHARTS.md)).

Em React, a peça avisa pelas propriedades, como `onChange`. Nas outras formas, ela manda um evento que sobe pela página, com o valor em `event.detail`. Como ligar em cada tecnologia: [Integrações](INTEGRATIONS.md).

Aplicativos nativos recebem só os tokens. O terminal tem [componentes próprios](terminal/README.md).

`DatePicker` e `TimePicker` usam os seletores do navegador, que variam por aparelho. Textos são propriedades traduzíveis.

## Tabelas

Uma tabela só, pronta para todos os momentos: cheia, com linhas escolhidas, carregando, vazia e com falha.

### DataTable

Tabela completa. Título com contagem, busca, filtro, seleção com ações, situação em etiqueta, números à direita e total. Clique no nome da coluna para ordenar.

```js
import { Button, Badge, DataTable, el } from "@inteiro/design-system/html";

const html = DataTable({
  title: "Despesas de janeiro",
  description: "4 de 24, na primeira quinzena",
  caption: "Despesas de janeiro",
  searchLabel: "Buscar",
  rowKey: "id",
  rows: [
    { id: "1", name: "Aluguel", status: "Paga", amount: 1250 },
    { id: "2", name: "Internet", status: "Atrasada", amount: 99.9 },
  ],
  columns: [
    { key: "name", label: "Despesa" },
    {
      key: "status",
      label: "Situação",
      render: (row) =>
        Badge({ severity: row.status === "Paga" ? "success" : "danger" }, row.status),
    },
    { key: "amount", label: "Valor" },
  ],
  selection: { selected: ["2"], onChange: true },
  bulkActions: Button({ variant: "secondary" }, "Marcar como pagas"),
  footer: [el("span", null, "Total"), el("span", null, "R$ 1.349,90")],
});

document.addEventListener("in-change", (event) => {
  // O valor vem em event.detail
});
document.addEventListener("in-page", (event) => {
  // O valor vem em event.detail
});
document.addEventListener("in-retry", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { Button, Badge, DataTable } from "@inteiro/react";

<DataTable
  title="Despesas de janeiro"
  description="4 de 24, na primeira quinzena"
  caption="Despesas de janeiro"
  searchLabel="Buscar"
  rowKey="id"
  rows={[
    { id: "1", name: "Aluguel", status: "Paga", amount: 1250 },
    { id: "2", name: "Internet", status: "Atrasada", amount: 99.9 },
  ]}
  columns={[
    { key: "name", label: "Despesa" },
    {
      key: "status",
      label: "Situação",
      render: (row) => (
        <Badge severity={row.status === "Paga" ? "success" : "danger"}>
          {row.status}
        </Badge>
      ),
    },
    { key: "amount", label: "Valor" },
  ]}
  selection={{ selected: ["2"], onChange: setSelected }}
  bulkActions={<Button variant="secondary">Marcar como pagas</Button>}
  footer={
    <>
      <span>Total</span>
      <span>R$ 1.349,90</span>
    </>
  }
/>
```

Eventos fora do React: `in-change`, `in-page`, `in-retry`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| rows | sim | `T[]` |
| columns | sim | `DataColumn<T>[]` |
| caption | sim | `string` |
| rowKey | sim | `keyof T` |
| pageSize | não | `number \| undefined` |
| searchLabel | não | `string \| undefined` |
| emptyMessage | não | `string \| undefined` |
| paginationLabels | não | `{ label?: string \| undefined; previousLabel?: string \| undefined; nextLabel?: string \| undefined; } \| undefined` |
| title | não | `string \| undefined` |
| description | não | `string \| undefined` |
| toolbar | não | `ReactNode` |
| selection | não | `{ selected: string[]; onChange: (keys: string[]) => void; } \| undefined` |
| bulkActions | não | `ReactNode` |
| footer | não | `ReactNode` |
| status | não | `"loading" \| "ready" \| "failed" \| undefined` |
| failureCause | não | `string \| undefined` |
| onRetry | não | `(() => void) \| undefined` |
| labels | não | `Partial<{ selectAll: string; bulkActions: string; selectRow: (name: string) => string; selected: (n: number) => ReactNode; clearSelection: string; noMatch: (query: string) => string; clearSearch: string; loading: string; failed: string; retry: string; }> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

## Botões

O que a pessoa aciona. Uma ação principal por tela.

### Button

Botão. Executa uma ação. A aparência diz o peso dela: principal, secundária, discreta ou perigosa.

```js
import { Button } from "@inteiro/design-system/html";

const html = Button({ variant: "outline", size: "md" }, "Revisar");
```

```tsx
import { Button } from "@inteiro/react";

<Button variant="outline" size="md">
  Revisar
</Button>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| variant | não | `"text" \| "primary" \| "commit" \| "danger" \| "secondary" \| "ghost" \| "quiet" \| "solid" \| "outline" \| undefined` |
| size | não | `"sm" \| "md" \| "lg" \| undefined` |
| loading | não | `boolean \| undefined` |
| flush | não | `boolean \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### IconButton

Botão de ícone. Ação conhecida em pouco espaço. O nome é obrigatório e vai para o leitor de tela.

```js
import { IconButton } from "@inteiro/design-system/html";

const html = IconButton({ label: "Favoritar" }, "☆");
```

```tsx
import { IconButton } from "@inteiro/react";

<IconButton label="Favoritar">☆</IconButton>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| variant | não | `"text" \| "primary" \| "commit" \| "danger" \| "secondary" \| "ghost" \| "quiet" \| "solid" \| "outline" \| undefined` |
| size | não | `"sm" \| "md" \| "lg" \| undefined` |
| loading | não | `boolean \| undefined` |
| flush | não | `boolean \| undefined` |
| label | sim | `string` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

## Formulários

Campos, escolhas e a montagem do formulário, com ajuda e erro junto do campo.

### Form

Formulário. Alinha os campos em colunas e põe as ações no lugar certo.

```js
import { Button, TextField, Form } from "@inteiro/design-system/html";

const html = Form(
  { onSubmit: true },
  TextField({ label: "Nome", required: true }),
  Button({ type: "submit" }, "Salvar"),
);
```

```tsx
import { Button, TextField, Form } from "@inteiro/react";

<Form onSubmit={save}>
  <TextField label="Nome" required />
  <Button type="submit">Salvar</Button>
</Form>
```

Atributos HTML nativos do elemento correspondente.

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### FormSection

Grupo de campos. Junta campos do mesmo assunto sob um título.

```js
import { TextField, FormSection } from "@inteiro/design-system/html";

const html = FormSection(
  { title: "Cobrança", description: "Aparece na fatura." },
  TextField({ label: "Valor" }),
  TextField({ label: "Vencimento" }),
);
```

```tsx
import { TextField, FormSection } from "@inteiro/react";

<FormSection title="Cobrança" description="Aparece na fatura.">
  <TextField label="Valor" />
  <TextField label="Vencimento" />
</FormSection>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| description | não | `string \| undefined` |
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### FormFooter

Rodapé do formulário. Guarda Descartar e Salvar, e avisa quando há alterações não salvas.

```js
import { Button, FormFooter } from "@inteiro/design-system/html";

const html = FormFooter(
  { dirty: true },
  Button({ variant: "ghost" }, "Descartar"),
  Button({ type: "submit" }, "Salvar"),
);
```

```tsx
import { Button, FormFooter } from "@inteiro/react";

<FormFooter dirty>
  <Button variant="ghost">Descartar</Button>
  <Button type="submit">Salvar</Button>
</FormFooter>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| dirty | não | `boolean \| undefined` |
| dirtyLabel | não | `string \| undefined` |
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### InlineEdit

Edição no lugar. Muda um valor sem sair da tela. Enter salva, Escape desiste.

```js
import { InlineEdit } from "@inteiro/design-system/html";

const html = InlineEdit({ label: "Nome", value: "Inteiro", onSave: true });

document.addEventListener("in-save", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { InlineEdit } from "@inteiro/react";

<InlineEdit label="Nome" value="Inteiro" onSave={setName} />
```

Eventos fora do React: `in-save`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| value | sim | `string` |
| onSave | sim | `(value: string) => void` |
| saveLabel | não | `string \| undefined` |
| cancelLabel | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### TextField

Campo de texto. Uma linha de texto, e-mail ou número.

```js
import { TextField } from "@inteiro/design-system/html";

const html = TextField({
  label: "E-mail",
  type: "email",
  error: "Informe um e-mail válido.",
});
```

```tsx
import { TextField } from "@inteiro/react";

<TextField label="E-mail" type="email" error="Informe um e-mail válido." />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| trailing | não | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Textarea

Texto longo. Várias linhas.

```js
import { Textarea } from "@inteiro/design-system/html";

const html = Textarea({ label: "Descrição", rows: 4 });
```

```tsx
import { Textarea } from "@inteiro/react";

<Textarea label="Descrição" rows={4} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Search

Busca. Procura dentro de uma lista ou tela.

```js
import { Search } from "@inteiro/design-system/html";

const html = Search({ label: "Pesquisar" });
```

```tsx
import { Search } from "@inteiro/react";

<Search label="Pesquisar" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| trailing | não | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Select

Lista de escolha. Uma opção entre várias.

```js
import { Select } from "@inteiro/design-system/html";

const html = Select({
  label: "Ambiente",
  options: [{ value: "prod", label: "Produção" }],
});
```

```tsx
import { Select } from "@inteiro/react";

<Select label="Ambiente" options={[{ value: "prod", label: "Produção" }]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| options | sim | `SelectOption[]` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### MultiSelect

Escolha múltipla. Várias opções da mesma lista.

```js
import { MultiSelect } from "@inteiro/design-system/html";

const html = MultiSelect({
  label: "Equipes",
  options: [{ value: "design", label: "Design" }],
});
```

```tsx
import { MultiSelect } from "@inteiro/react";

<MultiSelect label="Equipes" options={[{ value: "design", label: "Design" }]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| options | sim | `SelectOption[]` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Checkbox

Caixa de marcar. Liga ou desliga uma opção que só vale ao salvar.

```js
import { Checkbox } from "@inteiro/design-system/html";

const html = Checkbox({ label: "Aceito os termos" });
```

```tsx
import { Checkbox } from "@inteiro/react";

<Checkbox label="Aceito os termos" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Radio

Opção única. Uma opção entre poucas, todas à vista.

```js
import { Radio } from "@inteiro/design-system/html";

const html = Radio({ name: "density", value: "focus", label: "Focus" });
```

```tsx
import { Radio } from "@inteiro/react";

<Radio name="density" value="focus" label="Focus" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Switch

Interruptor. Liga ou desliga na hora.

```js
import { Switch } from "@inteiro/design-system/html";

const html = Switch({ label: "Receber avisos" });
```

```tsx
import { Switch } from "@inteiro/react";

<Switch label="Receber avisos" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### DatePicker

Data. Usa o calendário do próprio aparelho.

```js
import { DatePicker } from "@inteiro/design-system/html";

const html = DatePicker({ label: "Data", min: "2026-01-01" });
```

```tsx
import { DatePicker } from "@inteiro/react";

<DatePicker label="Data" min="2026-01-01" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| trailing | não | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### TimePicker

Horário. Usa o seletor de hora do próprio aparelho.

```js
import { TimePicker } from "@inteiro/design-system/html";

const html = TimePicker({ label: "Horário" });
```

```tsx
import { TimePicker } from "@inteiro/react";

<TimePicker label="Horário" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| trailing | não | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### FileField

Arquivo. Escolhe um arquivo e mostra o nome. Enviar e acompanhar o progresso ficam com o produto.

```js
import { FileField } from "@inteiro/design-system/html";

const html = FileField({
  label: "Planilha",
  accept: ".csv,.xlsx",
  helpText: "Até 20 MB.",
  onChange: true,
});
```

```tsx
import { FileField } from "@inteiro/react";

<FileField
  label="Planilha"
  accept=".csv,.xlsx"
  helpText="Até 20 MB."
  onChange={setFiles}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| onChange | não | `((files: File[]) => void) \| undefined` |
| labels | não | `Partial<{ choose: string; chooseMany: string; empty: string; }> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### PasswordField

Senha. Mostra ou esconde a senha e diz quais regras já foram atendidas.

```js
import { PasswordField } from "@inteiro/design-system/html";

const html = PasswordField({
  label: "Senha",
  name: "password",
  autoComplete: "current-password",
  required: true,
});
```

```tsx
import { PasswordField } from "@inteiro/react";

<PasswordField label="Senha" name="password" autoComplete="current-password" required />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| trailing | não | `ReactNode` |
| autoComplete | sim | `"current-password" \| "new-password"` |
| requirements | não | `PasswordRequirement[] \| undefined` |
| labels | não | `Partial<{ reveal: string; hide: string; revealName: string; hideName: string; met: string; unmet: string; }> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### CodeField

Código. Recebe o código enviado por mensagem. Aceita colar com espaço ou traço.

```js
import { CodeField } from "@inteiro/design-system/html";

const html = CodeField({ label: "Código", name: "code", required: true });
```

```tsx
import { CodeField } from "@inteiro/react";

<CodeField label="Código" name="code" required />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| trailing | não | `ReactNode` |
| length | não | `number \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### ThemeChoice

Escolha do tema. Claro, escuro, alto contraste ou igual ao aparelho.

```js
import { ThemeChoice } from "@inteiro/design-system/html";

const html = ThemeChoice();
```

```tsx
import { ThemeChoice } from "@inteiro/react";

<ThemeChoice />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| label | não | `string \| undefined` |
| contrast | não | `boolean \| undefined` |
| labels | não | `Partial<{ auto: string; light: string; dark: string; "contrast-light": string; "contrast-dark": string; }> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

## Avisos

O que aconteceu, o que está acontecendo e o que fazer quando algo falha.

### Alert

Aviso. Mensagem dentro da tela, perto do assunto.

```js
import { Alert } from "@inteiro/design-system/html";

const html = Alert(
  { title: "Não foi possível salvar", severity: "danger" },
  "Verifique a conexão.",
);

document.addEventListener("in-dismiss", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { Alert } from "@inteiro/react";

<Alert title="Não foi possível salvar" severity="danger">
  Verifique a conexão.
</Alert>
```

Eventos fora do React: `in-dismiss`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| children | não | `ReactNode` |
| severity | não | `Severity \| undefined` |
| onDismiss | não | `(() => void) \| undefined` |
| dismissLabel | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Failure

Falha com saída. Diz o que falhou, o que houve com o texto da pessoa e o que ela pode fazer.

```js
import { Failure } from "@inteiro/design-system/html";

const html = Failure({
  title: "Não foi possível salvar.",
  cause: "A conexão foi interrompida antes da confirmação.",
  attempts: 2,
  draft: "saved",
  onRetry: true,
  onExport: true,
  supportCode: "SV-1043",
});

document.addEventListener("in-retry", (event) => {
  // O valor vem em event.detail
});
document.addEventListener("in-export", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { Failure } from "@inteiro/react";

<Failure
  title="Não foi possível salvar."
  cause="A conexão foi interrompida antes da confirmação."
  attempts={2}
  draft="saved"
  onRetry={salvar}
  onExport={baixar}
  supportCode="SV-1043"
/>
```

Eventos fora do React: `in-retry`, `in-export`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| cause | não | `string \| undefined` |
| attempts | sim | `number` |
| draft | não | `"saved" \| "unsaved" \| undefined` |
| onRetry | sim | `() => void` |
| retrying | não | `boolean \| undefined` |
| onExport | não | `(() => void) \| undefined` |
| supportCode | não | `string \| undefined` |
| labels | não | `Partial<{ retry: string; export: string; attempts: (n: number) => string; saved: string; unsaved: string; support: string; }> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Banner

Faixa. Aviso que vale para o sistema inteiro.

```js
import { Banner } from "@inteiro/design-system/html";

const html = Banner({ title: "Manutenção programada" });
```

```tsx
import { Banner } from "@inteiro/react";

<Banner title="Manutenção programada" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| children | não | `ReactNode` |
| severity | não | `Severity \| undefined` |
| onDismiss | não | `(() => void) \| undefined` |
| dismissLabel | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Toast

Confirmação rápida. Confirma uma ação sem interromper.

```js
import { Toast } from "@inteiro/design-system/html";

const html = Toast({ title: "Alterações salvas", severity: "success" });
```

```tsx
import { Toast } from "@inteiro/react";

<Toast title="Alterações salvas" severity="success" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| children | não | `ReactNode` |
| severity | não | `Severity \| undefined` |
| onDismiss | não | `(() => void) \| undefined` |
| dismissLabel | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Progress

Progresso. Quanto falta para terminar uma tarefa em andamento.

```js
import { Progress } from "@inteiro/design-system/html";

const html = Progress({ label: "Upload", value: 40 });
```

```tsx
import { Progress } from "@inteiro/react";

<Progress label="Upload" value={40} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| value | não | `number \| undefined` |
| max | não | `number \| undefined` |
| label | sim | `string` |
| severity | não | `"danger" \| "warning" \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Spinner

Espera. Algo carregando, sem previsão de término.

```js
import { Spinner } from "@inteiro/design-system/html";

const html = Spinner({ label: "Carregando dados" });
```

```tsx
import { Spinner } from "@inteiro/react";

<Spinner label="Carregando dados" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Skeleton

Lugar guardado. Ocupa o espaço do conteúdo que ainda vem.

```js
import { Skeleton } from "@inteiro/design-system/html";

const html = Skeleton();
```

```tsx
import { Skeleton } from "@inteiro/react";

<Skeleton />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### EmptyState

Nada por aqui. Explica o vazio e mostra o primeiro passo.

```js
import { EmptyState } from "@inteiro/design-system/html";

const html = EmptyState({ description: "Crie o primeiro projeto." });
```

```tsx
import { EmptyState } from "@inteiro/react";

<EmptyState description="Crie o primeiro projeto." />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | não | `string \| undefined` |
| description | sim | `string` |
| action | não | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

## Janelas e dicas

O que aparece por cima da tela. O foco entra, fica e volta para onde estava.

### Dialog

Janela. Pede uma decisão antes de seguir. Escape fecha.

```js
import { Button, Dialog, el } from "@inteiro/design-system/html";

const botao = Button({ "data-in-open": "revisar" }, "Abrir");
const janela = Dialog(
  { id: "revisar", title: "Revisar" },
  el("p", null, "Confira as alterações."),
);
```

```tsx
import { Dialog } from "@inteiro/react";

<Dialog open onClose={() => setOpen(false)} title="Revisar">
  <p>Confira as alterações.</p>
</Dialog>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| id | não | `string \| undefined` |
| open | sim | `boolean` |
| title | sim | `string` |
| children | sim | `ReactNode` |
| onClose | sim | `() => void` |
| closeLabel | não | `string \| undefined` |
| className | não | `string \| undefined` |

Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.

Estados: rest, hover, focus-visible, disabled, error, loading.

### Drawer

Gaveta. Abre pela lateral, para filtros e detalhes.

```js
import { Button, Drawer } from "@inteiro/design-system/html";

const botao = Button({ "data-in-open": "filtros" }, "Abrir");
const janela = Drawer({ id: "filtros", title: "Filtros" }, "Conteúdo");
```

```tsx
import { Drawer } from "@inteiro/react";

<Drawer open onClose={() => setOpen(false)} title="Filtros">
  Conteúdo
</Drawer>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| id | não | `string \| undefined` |
| open | sim | `boolean` |
| title | sim | `string` |
| children | sim | `ReactNode` |
| onClose | sim | `() => void` |
| closeLabel | não | `string \| undefined` |
| className | não | `string \| undefined` |

Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.

Estados: rest, hover, focus-visible, disabled, error, loading.

### Popover

Painel flutuante. Opções presas a um botão. Fecha ao clicar fora.

```js
import { Popover } from "@inteiro/design-system/html";

const html = Popover({ label: "Filtros" }, "Opções");
```

```tsx
import { Popover } from "@inteiro/react";

<Popover label="Filtros">Opções</Popover>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| children | não | `ReactNode` |

Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.

Estados: rest, hover, focus-visible, disabled, error, loading.

### Tooltip

Dica. Explicação curta ao passar o cursor ou focar.

```js
import { Tooltip } from "@inteiro/design-system/html";

const html = Tooltip({ text: "Contexto adicional" }, "Ajuda");
```

```tsx
import { Tooltip } from "@inteiro/react";

<Tooltip text="Contexto adicional">Ajuda</Tooltip>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| text | sim | `string` |
| children | sim | `ReactNode` |

Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.

Estados: rest, hover, focus-visible, disabled, error, loading.

## Navegação

Onde a pessoa está e para onde pode ir.

### Navigation

Menu do topo. As áreas principais, em linha.

```js
import { Navigation } from "@inteiro/design-system/html";

const html = Navigation({ items: [{ href: "/", label: "Início", current: true }] });
```

```tsx
import { Navigation } from "@inteiro/react";

<Navigation items={[{ href: "/", label: "Início", current: true }]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `NavItem[]` |
| label | não | `string \| undefined` |
| className | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### SideNav

Menu lateral. As áreas do sistema, em coluna.

```js
import { SideNav } from "@inteiro/design-system/html";

const html = SideNav({ items: [{ href: "/", label: "Início" }] });
```

```tsx
import { SideNav } from "@inteiro/react";

<SideNav items={[{ href: "/", label: "Início" }]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `NavItem[]` |
| label | não | `string \| undefined` |
| className | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### SectionNav

Seções da página. Divide uma área grande. O que não cabe vai para “Mais”.

```js
import { SectionNav } from "@inteiro/design-system/html";

const html = SectionNav({
  label: "Seções de Dados",
  current: "fontes",
  items: [
    { id: "visao", label: "Visão geral", href: "/dados" },
    { id: "fontes", label: "Fontes", href: "/dados/fontes" },
  ],
});

document.addEventListener("in-change", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { SectionNav } from "@inteiro/react";

<SectionNav
  label="Seções de Dados"
  current="fontes"
  items={[
    { id: "visao", label: "Visão geral", href: "/dados" },
    { id: "fontes", label: "Fontes", href: "/dados/fontes" },
  ]}
/>
```

Eventos fora do React: `in-change`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `SectionItem[]` |
| current | sim | `string` |
| level | não | `1 \| 2 \| undefined` |
| label | sim | `string` |
| onChange | não | `((id: string) => void) \| undefined` |
| controls | não | `string \| undefined` |
| moreLabel | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Tabs

Abas. Troca o conteúdo no mesmo lugar. As setas do teclado andam entre elas.

```js
import { Tabs, el } from "@inteiro/design-system/html";

const html = Tabs({
  label: "Projeto",
  items: [{ id: "overview", label: "Visão geral", content: el("p", null, "Resumo") }],
});

document.addEventListener("in-change", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { Tabs } from "@inteiro/react";

<Tabs
  label="Projeto"
  items={[{ id: "overview", label: "Visão geral", content: <p>Resumo</p> }]}
/>
```

Eventos fora do React: `in-change`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `TabItem[]` |
| label | sim | `string` |
| orientation | não | `"horizontal" \| "vertical" \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Breadcrumbs

Caminho. Mostra o caminho até a página atual.

```js
import { Breadcrumbs } from "@inteiro/design-system/html";

const html = Breadcrumbs({ items: [{ href: "/", label: "Início" }] });
```

```tsx
import { Breadcrumbs } from "@inteiro/react";

<Breadcrumbs items={[{ href: "/", label: "Início" }]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `NavItem[]` |
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Pagination

Páginas. Anda por uma lista longa. Some quando há uma página só.

```js
import { Pagination } from "@inteiro/design-system/html";

const html = Pagination({ page: 1, pageCount: 4, onPageChange: true });

document.addEventListener("in-page", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { Pagination } from "@inteiro/react";

<Pagination page={1} pageCount={4} onPageChange={setPage} />
```

Eventos fora do React: `in-page`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| page | sim | `number` |
| pageCount | sim | `number` |
| onPageChange | sim | `(page: number) => void` |
| label | não | `string \| undefined` |
| previousLabel | não | `string \| undefined` |
| nextLabel | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

## Conteúdo

Cartões, etiquetas, pessoas e texto.

### Card

Cartão. Junta o que pertence ao mesmo assunto.

```js
import { Button, Card } from "@inteiro/design-system/html";

const html = Card({ title: "Projeto", footer: Button(null, "Revisar") }, "Conteúdo");
```

```tsx
import { Button, Card } from "@inteiro/react";

<Card title="Projeto" footer={<Button>Revisar</Button>}>
  Conteúdo
</Card>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | não | `string \| undefined` |
| footer | não | `ReactNode` |
| image | não | `{ src: string; alt: string; } \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### CardHeader

Topo do cartão. Título e ações do cartão.

```js
import { CardHeader } from "@inteiro/design-system/html";

const html = CardHeader({ title: "Projeto" });
```

```tsx
import { CardHeader } from "@inteiro/react";

<CardHeader title="Projeto" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### CardBody

Miolo do cartão. O conteúdo, com a margem certa.

```js
import { CardBody } from "@inteiro/design-system/html";

const html = CardBody(null, "Conteúdo");
```

```tsx
import { CardBody } from "@inteiro/react";

<CardBody>Conteúdo</CardBody>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### CardFooter

Rodapé do cartão. As ações que encerram o cartão.

```js
import { Button, CardFooter } from "@inteiro/design-system/html";

const html = CardFooter(null, Button(null, "Revisar"));
```

```tsx
import { Button, CardFooter } from "@inteiro/react";

<CardFooter>
  <Button>Revisar</Button>
</CardFooter>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### Panel

Painel. Uma área de trabalho com título.

```js
import { Panel } from "@inteiro/design-system/html";

const html = Panel({ title: "Detalhes" }, "Conteúdo");
```

```tsx
import { Panel } from "@inteiro/react";

<Panel title="Detalhes">Conteúdo</Panel>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | não | `string \| undefined` |
| footer | não | `ReactNode` |
| image | não | `{ src: string; alt: string; } \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### Grid

Grade. Distribui cartões conforme a largura da tela.

```js
import { Card, Grid } from "@inteiro/design-system/html";

const html = Grid(null, Card({ title: "Métrica" }, "12"));
```

```tsx
import { Card, Grid } from "@inteiro/react";

<Grid>
  <Card title="Métrica">12</Card>
</Grid>
```

Atributos HTML nativos do elemento correspondente.

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### Badge

Etiqueta de situação. Diz a situação em palavra e cor, nunca só em cor.

```js
import { Badge } from "@inteiro/design-system/html";

const html = Badge({ severity: "success" }, "Concluído");
```

```tsx
import { Badge } from "@inteiro/react";

<Badge severity="success">Concluído</Badge>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| severity | não | `Severity \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### Tag

Marcador. Classifica um item e pode ser removido.

```js
import { Tag } from "@inteiro/design-system/html";

const html = Tag({ onRemove: true }, "Design");

document.addEventListener("in-dismiss", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { Tag } from "@inteiro/react";

<Tag onRemove={remove}>Design</Tag>
```

Eventos fora do React: `in-dismiss`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |
| onRemove | não | `(() => void) \| undefined` |
| removeLabel | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### Avatar

Pessoa. Foto ou iniciais de alguém.

```js
import { Avatar } from "@inteiro/design-system/html";

const html = Avatar({ name: "Luiz Borges" });
```

```tsx
import { Avatar } from "@inteiro/react";

<Avatar name="Luiz Borges" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| name | sim | `string` |
| src | não | `string \| undefined` |
| size | não | `"sm" \| "md" \| "lg" \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### AvatarGroup

Grupo de pessoas. Várias pessoas em pouco espaço.

```js
import { Avatar, AvatarGroup } from "@inteiro/design-system/html";

const html = AvatarGroup(null, Avatar({ name: "Luiz Borges" }));
```

```tsx
import { Avatar, AvatarGroup } from "@inteiro/react";

<AvatarGroup>
  <Avatar name="Luiz Borges" />
</AvatarGroup>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### Heading

Título. Títulos na ordem certa para leitor de tela.

```js
import { Heading } from "@inteiro/design-system/html";

const html = Heading({ level: 2 }, "Detalhes");
```

```tsx
import { Heading } from "@inteiro/react";

<Heading level={2}>Detalhes</Heading>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| level | não | `1 \| 2 \| 3 \| 4 \| 5 \| 6 \| undefined` |
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### Text

Parágrafo. Texto corrido.

```js
import { Text } from "@inteiro/design-system/html";

const html = Text(null, "Descrição do projeto.");
```

```tsx
import { Text } from "@inteiro/react";

<Text>Descrição do projeto.</Text>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### List

Lista. Itens em sequência.

```js
import { List } from "@inteiro/design-system/html";

const html = List({ items: ["Primeiro", "Segundo"] });
```

```tsx
import { List } from "@inteiro/react";

<List items={["Primeiro", "Segundo"]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `ReactNode[]` |
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### Code

Código na frase. Comando ou nome técnico no meio do texto.

```js
import { Code } from "@inteiro/design-system/html";

const html = Code(null, "npm run build");
```

```tsx
import { Code } from "@inteiro/react";

<Code>npm run build</Code>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### CodeBlock

Bloco de código. Um trecho inteiro de código.

```js
import { CodeBlock } from "@inteiro/design-system/html";

const html = CodeBlock(null, "npm run build");
```

```tsx
import { CodeBlock } from "@inteiro/react";

<CodeBlock>{"npm run build"}</CodeBlock>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `string` |
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

## Números e leituras

Um número com a conta aberta, uma conclusão com o que a sustenta e o mês inteiro à vista.

### Kpi

Indicador. O número que importa, com a comparação ao lado.

```js
import { Kpi } from "@inteiro/design-system/html";

const html = Kpi({
  emphasis: true,
  label: "Saldo previsto",
  value: "R$ 2.140,00",
  mechanism: {
    rows: [
      { label: "Saldo de hoje", value: "R$ 5.340,00" },
      { label: "Contas a pagar", value: "− R$ 3.200,00" },
    ],
  },
});
```

```tsx
import { Kpi } from "@inteiro/react";

<Kpi
  emphasis
  label="Saldo previsto"
  value="R$ 2.140,00"
  mechanism={{
    rows: [
      { label: "Saldo de hoje", value: "R$ 5.340,00" },
      { label: "Contas a pagar", value: "− R$ 3.200,00" },
    ],
  }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| value | sim | `ReactNode` |
| total | não | `ReactNode` |
| detail | não | `ReactNode` |
| note | não | `ReactNode` |
| emphasis | não | `boolean \| undefined` |
| mechanism | não | `{ rows: MechanismRow[]; total?: MechanismRow \| undefined; label?: string \| undefined; note?: string \| undefined; defaultOpen?: boolean \| undefined; } \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Mechanism

De onde vem o número. Abre a conta: as parcelas, o total e o que ficou de fora.

```js
import { Mechanism } from "@inteiro/design-system/html";

const html = Mechanism({
  rows: [
    { label: "Contas fixas", value: "R$ 2.900" },
    { label: "Parcela nova", value: "R$ 250" },
  ],
  total: { label: "Previsto", value: "R$ 3.150" },
  note: "Não inclui viagens.",
});
```

```tsx
import { Mechanism } from "@inteiro/react";

<Mechanism
  rows={[
    { label: "Contas fixas", value: "R$ 2.900" },
    { label: "Parcela nova", value: "R$ 250" },
  ]}
  total={{ label: "Previsto", value: "R$ 3.150" }}
  note="Não inclui viagens."
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| rows | sim | `MechanismRow[]` |
| total | não | `MechanismRow \| undefined` |
| label | não | `string \| undefined` |
| note | não | `string \| undefined` |
| defaultOpen | não | `boolean \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### Reading

Leitura. Uma conclusão com a confiança, o que mudou e o que ainda não se sabe.

```js
import { Reading } from "@inteiro/design-system/html";

const html = Reading({
  conclusion: "A causa provável é o último deploy.",
  sources: { agree: 2, total: 3 },
  previous: { conclusion: "A suspeita era a rede", changed: "Chegou o log do deploy" },
  unknown: "Se o banco ficou lento",
  onDisagree: true,
});

document.addEventListener("in-disagree", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { Reading } from "@inteiro/react";

<Reading
  conclusion="A causa provável é o último deploy."
  sources={{ agree: 2, total: 3 }}
  previous={{ conclusion: "A suspeita era a rede", changed: "Chegou o log do deploy" }}
  unknown="Se o banco ficou lento"
  onDisagree={contestar}
/>
```

Eventos fora do React: `in-disagree`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| conclusion | sim | `string` |
| sources | sim | `{ agree: number; total: number; }` |
| level | não | `Confidence \| undefined` |
| previous | não | `{ conclusion: string; changed: string; } \| undefined` |
| unknown | não | `string \| undefined` |
| actions | não | `ReactNode` |
| onDisagree | não | `(() => void) \| undefined` |
| labels | não | `(Partial<Record<"previous" \| "changed" \| "unknown" \| "disagree", string>> & { confidence?: ((level: Confidence, agree: number, total: number) => string) \| undefined; }) \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### MonthCalendar

Calendário do mês. Os itens de cada dia. Em tela estreita vira lista.

```js
import { MonthCalendar } from "@inteiro/design-system/html";

const html = MonthCalendar({
  month: "2027-01",
  onMonthChange: true,
  items: [
    {
      id: "1",
      date: "2027-01-12",
      time: "18:00",
      label: "Vídeo novo",
      status: "Agendado",
      href: "/videos/1",
    },
  ],
});

document.addEventListener("in-month", (event) => {
  // O valor vem em event.detail
});
document.addEventListener("in-open", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { MonthCalendar } from "@inteiro/react";

<MonthCalendar
  month="2027-01"
  onMonthChange={setMonth}
  items={[
    {
      id: "1",
      date: "2027-01-12",
      time: "18:00",
      label: "Vídeo novo",
      status: "Agendado",
      href: "/videos/1",
    },
  ]}
/>
```

Eventos fora do React: `in-month`, `in-open`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| month | sim | `string` |
| items | sim | `CalendarItem[]` |
| onMonthChange | sim | `(month: string) => void` |
| onOpen | não | `((item: CalendarItem) => void) \| undefined` |
| weekStartsOn | não | `0 \| 1 \| undefined` |
| maxPerDay | não | `number \| undefined` |
| status | não | `"loading" \| "ready" \| "failed" \| undefined` |
| onRetry | não | `(() => void) \| undefined` |
| locale | não | `string \| undefined` |
| today | não | `string \| undefined` |
| labels | não | `Partial<{ previous: string; next: string; today: string; more: (count: number) => string; less: string; empty: string; list: string; grid: string; loading: string; failed: string; }> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

## Gráficos

Escolha pela pergunta que a tela responde. Todo gráfico traz a tabela com os mesmos números.

### Chart

Barras. Compara poucos valores. Para análise, prefira um dos tipos abaixo.

```js
import { Chart } from "@inteiro/design-system/html";

const html = Chart({
  title: "Entregas",
  kind: "bar",
  data: [{ label: "Outubro", value: 12 }],
});
```

```tsx
import { Chart } from "@inteiro/react";

<Chart title="Entregas" kind="bar" data={[{ label: "Outubro", value: 12 }]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| data | sim | `ChartPoint[]` |
| kind | não | `"line" \| "bar" \| "pie" \| undefined` |
| labels | não | `{ series: string; value: string; data: string; table?: string \| undefined; } \| undefined` |
| tableOpen | não | `boolean \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest, hover, focus-visible, disabled, error, loading.

### DotChart

Pontos. Como foi cada item, por grupo ou rodada. Poucos grupos e muitos itens. Com muitas opções de nome longo, use StripChart.

Em HTML: `data-in-chart="pontos"`, com `charts.css`.

```js
import { DotChart } from "@inteiro/design-system/html";

const html = DotChart({
  title: "Como foi cada vídeo?",
  description: "Um vídeo na rodada 1, com 34 visualizações.",
  columns: [{ id: "g1", label: "Rodada 1" }],
  items: [{ id: "v1", label: "V01", column: "g1", value: 34 }],
  table: { columns: ["Vídeo", "Visualizações"], rows: [["V01", 34]] },
});
```

```tsx
import { DotChart } from "@inteiro/react/charts";

<DotChart
  title="Como foi cada vídeo?"
  description="Um vídeo na rodada 1, com 34 visualizações."
  columns={[{ id: "g1", label: "Rodada 1" }]}
  items={[{ id: "v1", label: "V01", column: "g1", value: 34 }]}
  table={{ columns: ["Vídeo", "Visualizações"], rows: [["V01", 34]] }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `DotItem[]` |
| columns | não | `ChartBand[] \| undefined` |
| sort | não | `Sort \| undefined` |
| groups | não | `ChartGroup[] \| undefined` |
| reference | não | `Reference \| undefined` |
| minForReference | não | `number \| undefined` |
| id | não | `string \| undefined` |
| title | sim | `string` |
| summary | não | `string \| undefined` |
| description | sim | `string` |
| highlight | não | `string \| null \| undefined` |
| formatValue | não | `((n: number) => string) \| undefined` |
| scale | não | `"log" \| "linear" \| undefined` |
| domain | não | `Domain \| undefined` |
| note | não | `string \| undefined` |
| empty | não | `ChartEmpty \| undefined` |
| loading | não | `boolean \| undefined` |
| error | não | `string \| undefined` |
| table | sim | `ChartTable` |
| tableOpen | não | `boolean \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

### StripChart

Fileiras. Qual opção rendeu mais. Muitas opções com nome longo, uma fileira para cada. Mostra o que aconteceu; para saber se a diferença é firme, use IntervalChart.

Em HTML: `data-in-chart="fileiras"`, com `charts.css`.

```js
import { StripChart } from "@inteiro/design-system/html";

const html = StripChart({
  title: "O que rendeu mais?",
  description: "Pergunta direta, um vídeo com 34 visualizações.",
  rows: [{ id: "pergunta", label: "Pergunta direta" }],
  items: [{ id: "v1", label: "V01", row: "pergunta", value: 34 }],
  table: { columns: ["Vídeo", "Visualizações"], rows: [["V01", 34]] },
});
```

```tsx
import { StripChart } from "@inteiro/react/charts";

<StripChart
  title="O que rendeu mais?"
  description="Pergunta direta, um vídeo com 34 visualizações."
  rows={[{ id: "pergunta", label: "Pergunta direta" }]}
  items={[{ id: "v1", label: "V01", row: "pergunta", value: 34 }]}
  table={{ columns: ["Vídeo", "Visualizações"], rows: [["V01", 34]] }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `StripItem[]` |
| rows | não | `ChartBand[] \| undefined` |
| sort | não | `Sort \| undefined` |
| groups | não | `ChartGroup[] \| undefined` |
| reference | não | `Reference \| undefined` |
| minForReference | não | `number \| undefined` |
| id | não | `string \| undefined` |
| title | sim | `string` |
| summary | não | `string \| undefined` |
| description | sim | `string` |
| highlight | não | `string \| null \| undefined` |
| formatValue | não | `((n: number) => string) \| undefined` |
| scale | não | `"log" \| "linear" \| undefined` |
| domain | não | `Domain \| undefined` |
| note | não | `string \| undefined` |
| empty | não | `ChartEmpty \| undefined` |
| loading | não | `boolean \| undefined` |
| error | não | `string \| undefined` |
| table | sim | `ChartTable` |
| tableOpen | não | `boolean \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

### IntervalChart

Intervalos. A diferença é de verdade? Efeito com margem, contra a linha de igual. Recebe os números prontos; não calcula estatística.

Em HTML: `data-in-chart="intervalos"`, com `charts.css`.

```js
import { IntervalChart } from "@inteiro/design-system/html";

const html = IntervalChart({
  title: "Dá para confiar?",
  description: "Pergunta direta: 1,4 vez, de 0,7 a 2,6.",
  items: [
    {
      id: "pergunta",
      label: "Pergunta direta",
      effect: 1.4,
      low: 0.7,
      high: 2.6,
      verdict: "none",
    },
  ],
  table: {
    columns: ["Abertura", "Efeito", "De", "Até"],
    rows: [["Pergunta direta", 1.4, 0.7, 2.6]],
  },
});
```

```tsx
import { IntervalChart } from "@inteiro/react/charts";

<IntervalChart
  title="Dá para confiar?"
  description="Pergunta direta: 1,4 vez, de 0,7 a 2,6."
  items={[
    {
      id: "pergunta",
      label: "Pergunta direta",
      effect: 1.4,
      low: 0.7,
      high: 2.6,
      verdict: "none",
    },
  ]}
  table={{
    columns: ["Abertura", "Efeito", "De", "Até"],
    rows: [["Pergunta direta", 1.4, 0.7, 2.6]],
  }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `IntervalItem[]` |
| neutral | não | `number \| undefined` |
| unit | não | `"ratio" \| "difference" \| undefined` |
| summary | não | `string \| undefined` |
| table | sim | `ChartTable` |
| title | sim | `string` |
| id | não | `string \| undefined` |
| loading | não | `boolean \| undefined` |
| error | não | `string \| undefined` |
| note | não | `string \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |
| description | sim | `string` |
| highlight | não | `string \| null \| undefined` |
| formatValue | não | `((n: number) => string) \| undefined` |
| domain | não | `Domain \| undefined` |
| empty | não | `ChartEmpty \| undefined` |
| tableOpen | não | `boolean \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

### LineChart

Linhas. Como evoluiu. Até 3 séries, ou mais com uma em destaque e as outras neutras. Acima de 4 sem destaque, use SmallMultiples.

Em HTML: `data-in-chart="linhas"`, com `charts.css`.

```js
import { LineChart } from "@inteiro/design-system/html";

const html = LineChart({
  title: "O canal está melhorando?",
  description: "Subiu de 30 para 41.",
  series: [
    {
      id: "canal",
      label: "Canal",
      points: [
        { x: "G1", y: 30 },
        { x: "G2", y: 41 },
      ],
    },
  ],
  table: { columns: ["Rodada", "Canal"], rows: [["G1", 30]] },
});
```

```tsx
import { LineChart } from "@inteiro/react/charts";

<LineChart
  title="O canal está melhorando?"
  description="Subiu de 30 para 41."
  series={[
    {
      id: "canal",
      label: "Canal",
      points: [
        { x: "G1", y: 30 },
        { x: "G2", y: 41 },
      ],
    },
  ]}
  table={{ columns: ["Rodada", "Canal"], rows: [["G1", 30]] }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| forecastFrom | não | `string \| number \| undefined` |
| nowLabel | não | `string \| undefined` |
| step | não | `boolean \| undefined` |
| series | sim | `ChartSeries[]` |
| xType | não | `XType \| undefined` |
| formatX | não | `((x: string \| number) => string) \| undefined` |
| breaks | não | `ChartBreak[] \| undefined` |
| id | não | `string \| undefined` |
| title | sim | `string` |
| summary | não | `string \| undefined` |
| description | sim | `string` |
| highlight | não | `string \| null \| undefined` |
| formatValue | não | `((n: number) => string) \| undefined` |
| scale | não | `"log" \| "linear" \| undefined` |
| domain | não | `Domain \| undefined` |
| note | não | `string \| undefined` |
| empty | não | `ChartEmpty \| undefined` |
| loading | não | `boolean \| undefined` |
| error | não | `string \| undefined` |
| table | sim | `ChartTable` |
| tableOpen | não | `boolean \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

### EventTimeline

Linha do tempo. O que mudou depois de quê. Itens por data, com eventos numerados. Mostra sequência, não causa.

Em HTML: `data-in-chart="linha-do-tempo"`, com `charts.css`.

```js
import { EventTimeline } from "@inteiro/design-system/html";

const html = EventTimeline({
  title: "O que veio depois da mudança?",
  description: "Um vídeo antes da legenda maior.",
  items: [{ id: "v1", label: "V01", date: "2026-12-14", value: 34 }],
  events: [{ date: "2026-12-15", label: "Legenda maior", changes: ["De 42 para 56"] }],
  table: { columns: ["Vídeo", "Data", "Visualizações"], rows: [["V01", "14/12", 34]] },
});
```

```tsx
import { EventTimeline } from "@inteiro/react/charts";

<EventTimeline
  title="O que veio depois da mudança?"
  description="Um vídeo antes da legenda maior."
  items={[{ id: "v1", label: "V01", date: "2026-12-14", value: 34 }]}
  events={[{ date: "2026-12-15", label: "Legenda maior", changes: ["De 42 para 56"] }]}
  table={{ columns: ["Vídeo", "Data", "Visualizações"], rows: [["V01", "14/12", 34]] }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `TimelineItem[]` |
| events | não | `TimelineEvent[] \| undefined` |
| segmentReference | não | `"median" \| null \| undefined` |
| formatDate | não | `((ms: number) => string) \| undefined` |
| summary | não | `string \| undefined` |
| table | sim | `ChartTable` |
| title | sim | `string` |
| id | não | `string \| undefined` |
| loading | não | `boolean \| undefined` |
| error | não | `string \| undefined` |
| note | não | `string \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |
| groups | não | `ChartGroup[] \| undefined` |
| minForReference | não | `number \| undefined` |
| description | sim | `string` |
| highlight | não | `string \| null \| undefined` |
| formatValue | não | `((n: number) => string) \| undefined` |
| scale | não | `"log" \| "linear" \| undefined` |
| domain | não | `Domain \| undefined` |
| empty | não | `ChartEmpty \| undefined` |
| tableOpen | não | `boolean \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

### SmallMultiples

Quadros. O mesmo desenho por grupo, na mesma escala. Use acima de 4 séries. Escala própria (sharedScale={false}) só quando o formato importa mais que a altura.

Em HTML: `data-in-chart="quadros"`, com `charts.css`.

```js
import { SmallMultiples } from "@inteiro/design-system/html";

const html = SmallMultiples({
  title: "Como cada opção cresce?",
  description: "Um quadro por opção, na mesma escala.",
  series: [
    {
      id: "manha",
      label: "Manhã",
      points: [
        { x: "G1", y: 30 },
        { x: "G2", y: 41 },
      ],
    },
    {
      id: "noite",
      label: "Noite",
      points: [
        { x: "G1", y: 28 },
        { x: "G2", y: 26 },
      ],
    },
  ],
  table: { columns: ["Rodada", "Manhã", "Noite"], rows: [["G1", 30, 28]] },
});
```

```tsx
import { SmallMultiples } from "@inteiro/react/charts";

<SmallMultiples
  title="Como cada opção cresce?"
  description="Um quadro por opção, na mesma escala."
  series={[
    {
      id: "manha",
      label: "Manhã",
      points: [
        { x: "G1", y: 30 },
        { x: "G2", y: 41 },
      ],
    },
    {
      id: "noite",
      label: "Noite",
      points: [
        { x: "G1", y: 28 },
        { x: "G2", y: 26 },
      ],
    },
  ]}
  table={{ columns: ["Rodada", "Manhã", "Noite"], rows: [["G1", 30, 28]] }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| sharedScale | não | `boolean \| undefined` |
| series | sim | `ChartSeries[]` |
| xType | não | `XType \| undefined` |
| formatX | não | `((x: string \| number) => string) \| undefined` |
| breaks | não | `ChartBreak[] \| undefined` |
| id | não | `string \| undefined` |
| title | sim | `string` |
| summary | não | `string \| undefined` |
| description | sim | `string` |
| highlight | não | `string \| null \| undefined` |
| formatValue | não | `((n: number) => string) \| undefined` |
| scale | não | `"log" \| "linear" \| undefined` |
| domain | não | `Domain \| undefined` |
| note | não | `string \| undefined` |
| empty | não | `ChartEmpty \| undefined` |
| loading | não | `boolean \| undefined` |
| error | não | `string \| undefined` |
| table | sim | `ChartTable` |
| tableOpen | não | `boolean \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

### StageChart

Etapas. Em que etapa se perde. Cada etapa tem escala própria e faixa normal ao fundo. Até 6 opções.

Em HTML: `data-in-chart="etapas"`, com `charts.css`.

```js
import { StageChart } from "@inteiro/design-system/html";

const html = StageChart({
  title: "Onde se perde gente?",
  description: "Pergunta direta: 63% passam do início.",
  stages: [
    {
      id: "inicio",
      label: "Passaram do início",
      unit: "%",
      normal: { low: 55, high: 72 },
    },
  ],
  items: [{ id: "pergunta", label: "Pergunta direta", values: { inicio: 63 } }],
  table: { columns: ["Abertura", "Passaram do início"], rows: [["Pergunta direta", 63]] },
});
```

```tsx
import { StageChart } from "@inteiro/react/charts";

<StageChart
  title="Onde se perde gente?"
  description="Pergunta direta: 63% passam do início."
  stages={[
    {
      id: "inicio",
      label: "Passaram do início",
      unit: "%",
      normal: { low: 55, high: 72 },
    },
  ]}
  items={[{ id: "pergunta", label: "Pergunta direta", values: { inicio: 63 } }]}
  table={{ columns: ["Abertura", "Passaram do início"], rows: [["Pergunta direta", 63]] }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| stages | sim | `ChartStage[]` |
| items | sim | `StageItem[]` |
| summary | não | `string \| undefined` |
| table | sim | `ChartTable` |
| title | sim | `string` |
| id | não | `string \| undefined` |
| loading | não | `boolean \| undefined` |
| error | não | `string \| undefined` |
| note | não | `string \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |
| description | sim | `string` |
| highlight | não | `string \| null \| undefined` |
| formatValue | não | `((n: number) => string) \| undefined` |
| scale | não | `"log" \| "linear" \| undefined` |
| empty | não | `ChartEmpty \| undefined` |
| tableOpen | não | `boolean \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

### MatrixChart

Matriz. O que há em cada combinação de duas listas. quantity: quantos itens; coverage: o que falta testar; check: esperado contra obtido. A cor mostra quantidade, nunca resultado.

Em HTML: `data-in-chart="matriz"`, com `charts.css`.

```js
import { MatrixChart } from "@inteiro/design-system/html";

const html = MatrixChart({
  title: "O que já foi testado?",
  description: "Pergunta direta com narradora: 6 vídeos.",
  mode: "coverage",
  rows: [{ id: "pergunta", label: "Pergunta direta" }],
  columns: [{ id: "narradora", label: "Narradora" }],
  cells: [{ row: "pergunta", column: "narradora", count: 6 }],
  table: {
    columns: ["Abertura", "Voz", "Vídeos"],
    rows: [["Pergunta direta", "Narradora", 6]],
  },
});
```

```tsx
import { MatrixChart } from "@inteiro/react/charts";

<MatrixChart
  title="O que já foi testado?"
  description="Pergunta direta com narradora: 6 vídeos."
  mode="coverage"
  rows={[{ id: "pergunta", label: "Pergunta direta" }]}
  columns={[{ id: "narradora", label: "Narradora" }]}
  cells={[{ row: "pergunta", column: "narradora", count: 6 }]}
  table={{
    columns: ["Abertura", "Voz", "Vídeos"],
    rows: [["Pergunta direta", "Narradora", 6]],
  }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| rows | sim | `{ id: string; label: string; }[]` |
| columns | sim | `{ id: string; label: string; }[]` |
| cells | sim | `MatrixCell[]` |
| mode | não | `"quantity" \| "coverage" \| "check" \| undefined` |
| summary | não | `string \| undefined` |
| table | sim | `ChartTable` |
| title | sim | `string` |
| id | não | `string \| undefined` |
| loading | não | `boolean \| undefined` |
| error | não | `string \| undefined` |
| note | não | `string \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |
| description | sim | `string` |
| highlight | não | `string \| null \| undefined` |
| formatValue | não | `((n: number) => string) \| undefined` |
| empty | não | `ChartEmpty \| undefined` |
| tableOpen | não | `boolean \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

### ChanceBars

Chance. Qual a chance de cada opção, em linguagem comum: 7 em cada 10. Aceita antes e depois. Não use para resultado medido.

Em HTML: `data-in-chart="barras-chance"`, com `charts.css`.

```js
import { ChanceBars } from "@inteiro/design-system/html";

const html = ChanceBars({
  title: "Em qual opção apostar?",
  description: "Narradora, 7 em cada 10.",
  highlight: "narradora",
  items: [
    { id: "narradora", label: "Narradora", chance: 0.72 },
    { id: "narrador", label: "Narrador", chance: 0.28 },
  ],
  table: { columns: ["Voz", "Chance"], rows: [["Narradora", "72%"]] },
});
```

```tsx
import { ChanceBars } from "@inteiro/react/charts";

<ChanceBars
  title="Em qual opção apostar?"
  description="Narradora, 7 em cada 10."
  highlight="narradora"
  items={[
    { id: "narradora", label: "Narradora", chance: 0.72 },
    { id: "narrador", label: "Narrador", chance: 0.28 },
  ]}
  table={{ columns: ["Voz", "Chance"], rows: [["Narradora", "72%"]] }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `ChanceItem[]` |
| phrasing | não | `"in-ten" \| "percent" \| undefined` |
| summary | não | `string \| undefined` |
| table | sim | `ChartTable` |
| title | sim | `string` |
| id | não | `string \| undefined` |
| loading | não | `boolean \| undefined` |
| error | não | `string \| undefined` |
| note | não | `string \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |
| description | sim | `string` |
| highlight | não | `string \| null \| undefined` |
| formatValue | não | `((n: number) => string) \| undefined` |
| empty | não | `ChartEmpty \| undefined` |
| tableOpen | não | `boolean \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

### SampleProgress

Quanto falta. Quanto falta para concluir ou comparar. Casas até 12; acima disso, barra com a meta marcada. Para tarefa em andamento, use Progress.

Em HTML: `data-in-chart="progresso"`, com `charts.css`.

```js
import { SampleProgress } from "@inteiro/design-system/html";

const html = SampleProgress({
  title: "Quanto falta para comparar?",
  description: "Pergunta direta: 3 de 5.",
  items: [{ id: "pergunta", label: "Pergunta direta", current: 3, target: 5 }],
  table: {
    columns: ["Abertura", "Medidos", "Mínimo"],
    rows: [["Pergunta direta", 3, 5]],
  },
});
```

```tsx
import { SampleProgress } from "@inteiro/react/charts";

<SampleProgress
  title="Quanto falta para comparar?"
  description="Pergunta direta: 3 de 5."
  items={[{ id: "pergunta", label: "Pergunta direta", current: 3, target: 5 }]}
  table={{
    columns: ["Abertura", "Medidos", "Mínimo"],
    rows: [["Pergunta direta", 3, 5]],
  }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `ProgressItem[]` |
| form | não | `"bar" \| "slots" \| undefined` |
| summary | não | `string \| undefined` |
| table | sim | `ChartTable` |
| title | sim | `string` |
| id | não | `string \| undefined` |
| loading | não | `boolean \| undefined` |
| error | não | `string \| undefined` |
| note | não | `string \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |
| description | sim | `string` |
| highlight | não | `string \| null \| undefined` |
| formatValue | não | `((n: number) => string) \| undefined` |
| empty | não | `ChartEmpty \| undefined` |
| tableOpen | não | `boolean \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

### ScatterChart

Dispersão. Dois valores andam juntos? Um ponto por item, com o valor do meio dos dois lados e nome nos quatro cantos.

Em HTML: `data-in-chart="dispersao"`, com `charts.css`.

```js
import { ScatterChart } from "@inteiro/design-system/html";

const html = ScatterChart({
  title: "Quem apareceu muito foi assistido?",
  description: "V01: 34 visualizações, 58% assistidos.",
  x: { label: "Visualizações" },
  y: { label: "Quanto assistiram (%)" },
  items: [{ id: "v1", label: "V01", x: 34, y: 58 }],
  table: {
    columns: ["Vídeo", "Visualizações", "Assistiram (%)"],
    rows: [["V01", 34, 58]],
  },
});
```

```tsx
import { ScatterChart } from "@inteiro/react/charts";

<ScatterChart
  title="Quem apareceu muito foi assistido?"
  description="V01: 34 visualizações, 58% assistidos."
  x={{ label: "Visualizações" }}
  y={{ label: "Quanto assistiram (%)" }}
  items={[{ id: "v1", label: "V01", x: 34, y: 58 }]}
  table={{
    columns: ["Vídeo", "Visualizações", "Assistiram (%)"],
    rows: [["V01", 34, 58]],
  }}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `ScatterItem[]` |
| groups | não | `ChartGroup[] \| undefined` |
| x | sim | `ScatterAxis` |
| y | sim | `ScatterAxis` |
| dividers | não | `"median" \| null \| undefined` |
| minForReference | não | `number \| undefined` |
| corners | não | `[string, string, string, string] \| undefined` |
| summary | não | `string \| undefined` |
| table | sim | `ChartTable` |
| title | sim | `string` |
| id | não | `string \| undefined` |
| loading | não | `boolean \| undefined` |
| error | não | `string \| undefined` |
| note | não | `string \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |
| description | sim | `string` |
| highlight | não | `string \| null \| undefined` |
| formatValue | não | `((n: number) => string) \| undefined` |
| empty | não | `ChartEmpty \| undefined` |
| tableOpen | não | `boolean \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

### Sparkline

Faísca. Para onde vai, dentro de uma célula de tabela ou indicador. Sem eixo, com o último valor escrito. Para ler valores, use LineChart.

Em HTML: `data-in-chart="faisca"`, com `charts.css`.

```js
import { Sparkline } from "@inteiro/design-system/html";

const html = Sparkline({
  title: "Visualizações por rodada",
  description: "Subiu de 30 para 84.",
  series: [
    {
      id: "canal",
      label: "Canal",
      points: [
        { x: "G1", y: 30 },
        { x: "G2", y: 84 },
      ],
    },
  ],
});
```

```tsx
import { Sparkline } from "@inteiro/react/charts";

<Sparkline
  title="Visualizações por rodada"
  description="Subiu de 30 para 84."
  series={[
    {
      id: "canal",
      label: "Canal",
      points: [
        { x: "G1", y: 30 },
        { x: "G2", y: 84 },
      ],
    },
  ]}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| series | sim | `ChartSeries[]` |
| xType | não | `XType \| undefined` |
| table | não | `ChartTable \| undefined` |
| title | sim | `string` |
| id | não | `string \| undefined` |
| loading | não | `boolean \| undefined` |
| labels | não | `Partial<ChartLabels> \| undefined` |
| description | sim | `string` |
| formatValue | não | `((n: number) => string) \| undefined` |
| scale | não | `"log" \| "linear" \| undefined` |
| domain | não | `Domain \| undefined` |

Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.

Estados: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## Entrar e criar conta

As telas de acesso, prontas. Nenhuma fala com servidor: o produto recebe os dados e diz o que aconteceu.

### LoginTemplate

Entrar. E-mail e senha, com falha explicada e caminho para recuperar.

```js
import { LoginTemplate } from "@inteiro/design-system/html";

const html = LoginTemplate({
  onSubmit: true,
  brand: "Usina",
  description: "Use sua conta da Usina.",
  remember: true,
  forgotHref: "/esqueci",
});

document.addEventListener("in-provider", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { LoginTemplate } from "@inteiro/react";

<LoginTemplate
  onSubmit={authenticate}
  brand="Usina"
  description="Use sua conta da Usina."
  remember
  forgotHref="/esqueci"
/>
```

Eventos fora do React: `in-provider`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| onSubmit | sim | `(data: { email: string; password: string; remember: boolean; }) => Promise<void>` |
| title | não | `string \| undefined` |
| defaultEmail | não | `string \| undefined` |
| forgotHref | não | `string \| undefined` |
| signupHref | não | `string \| undefined` |
| remember | não | `boolean \| undefined` |
| providers | não | `{ id: string; label: string; icon?: ReactNode; onSelect: () => void; }[] \| undefined` |
| labels | não | `Partial<LoginLabels> \| undefined` |
| brand | não | `ReactNode` |
| description | não | `ReactNode` |
| aside | não | `ReactNode` |
| footer | não | `ReactNode` |
| form | não | `DetailedHTMLProps<FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> \| undefined` |
| fields | não | `ReactNode` |
| error | não | `string \| undefined` |
| failure | não | `LoginFailure \| undefined` |
| retryAt | não | `Date \| undefined` |
| supportCode | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### SignupTemplate

Criar conta. Diz as regras da senha enquanto a pessoa digita.

```js
import { SignupTemplate } from "@inteiro/design-system/html";

const html = SignupTemplate({ onSubmit: true, brand: "Usina", loginHref: "/entrar" });

document.addEventListener("in-provider", (event) => {
  // O valor vem em event.detail
});
document.addEventListener("in-leak", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { SignupTemplate } from "@inteiro/react";

<SignupTemplate onSubmit={createAccount} brand="Usina" loginHref="/entrar" />
```

Eventos fora do React: `in-provider`, `in-leak`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| brand | não | `ReactNode` |
| description | não | `ReactNode` |
| aside | não | `ReactNode` |
| footer | não | `ReactNode` |
| form | não | `DetailedHTMLProps<FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> \| undefined` |
| fields | não | `ReactNode` |
| error | não | `string \| undefined` |
| failure | não | `LoginFailure \| undefined` |
| retryAt | não | `Date \| undefined` |
| supportCode | não | `string \| undefined` |
| minLength | não | `number \| undefined` |
| checkLeak | não | `((password: string) => Promise<boolean>) \| undefined` |
| onSubmit | sim | `(data: { email: string; password: string; }) => Promise<void>` |
| title | não | `string \| undefined` |
| loginHref | não | `string \| undefined` |
| labels | não | `Partial<SignupLabels> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### ForgotPasswordTemplate

Esqueci a senha. Envia o link sem revelar se o e-mail existe.

```js
import { ForgotPasswordTemplate } from "@inteiro/design-system/html";

const html = ForgotPasswordTemplate({
  onSubmit: true,
  brand: "Usina",
  loginHref: "/entrar",
});
```

```tsx
import { ForgotPasswordTemplate } from "@inteiro/react";

<ForgotPasswordTemplate onSubmit={sendLink} brand="Usina" loginHref="/entrar" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| brand | não | `ReactNode` |
| description | não | `ReactNode` |
| aside | não | `ReactNode` |
| footer | não | `ReactNode` |
| form | não | `DetailedHTMLProps<FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> \| undefined` |
| fields | não | `ReactNode` |
| error | não | `string \| undefined` |
| failure | não | `LoginFailure \| undefined` |
| retryAt | não | `Date \| undefined` |
| supportCode | não | `string \| undefined` |
| onSubmit | sim | `(data: { email: string; }) => Promise<void>` |
| title | não | `string \| undefined` |
| loginHref | não | `string \| undefined` |
| sentTo | não | `string \| undefined` |
| resendAfter | não | `number \| undefined` |
| labels | não | `Partial<ForgotPasswordLabels> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### NewPasswordTemplate

Nova senha. Cria a senha nova a partir do link recebido.

```js
import { NewPasswordTemplate } from "@inteiro/design-system/html";

const html = NewPasswordTemplate({
  onSubmit: true,
  brand: "Usina",
  email: "ana@exemplo.com",
  loginHref: "/entrar",
});

document.addEventListener("in-leak", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { NewPasswordTemplate } from "@inteiro/react";

<NewPasswordTemplate
  onSubmit={savePassword}
  brand="Usina"
  email="ana@exemplo.com"
  loginHref="/entrar"
/>
```

Eventos fora do React: `in-leak`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| brand | não | `ReactNode` |
| description | não | `ReactNode` |
| aside | não | `ReactNode` |
| footer | não | `ReactNode` |
| form | não | `DetailedHTMLProps<FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> \| undefined` |
| fields | não | `ReactNode` |
| error | não | `string \| undefined` |
| failure | não | `LoginFailure \| undefined` |
| retryAt | não | `Date \| undefined` |
| supportCode | não | `string \| undefined` |
| minLength | não | `number \| undefined` |
| checkLeak | não | `((password: string) => Promise<boolean>) \| undefined` |
| onSubmit | sim | `(data: { password: string; }) => Promise<void>` |
| title | não | `string \| undefined` |
| email | não | `string \| undefined` |
| loginHref | não | `string \| undefined` |
| done | não | `boolean \| undefined` |
| labels | não | `Partial<NewPasswordLabels> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### VerifyCodeTemplate

Confirmar código. Confere o código e permite pedir outro depois da espera.

```js
import { VerifyCodeTemplate } from "@inteiro/design-system/html";

const html = VerifyCodeTemplate({ onSubmit: true, onResend: true, brand: "Usina" });

document.addEventListener("in-resend", (event) => {
  // O valor vem em event.detail
});
document.addEventListener("in-other", (event) => {
  // O valor vem em event.detail
});
```

```tsx
import { VerifyCodeTemplate } from "@inteiro/react";

<VerifyCodeTemplate onSubmit={confirmCode} onResend={sendCode} brand="Usina" />
```

Eventos fora do React: `in-resend`, `in-other`.

| Prop | Obrigatória | Tipo |
|---|---|---|
| brand | não | `ReactNode` |
| description | não | `ReactNode` |
| aside | não | `ReactNode` |
| footer | não | `ReactNode` |
| form | não | `DetailedHTMLProps<FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> \| undefined` |
| fields | não | `ReactNode` |
| error | não | `string \| undefined` |
| failure | não | `LoginFailure \| undefined` |
| retryAt | não | `Date \| undefined` |
| supportCode | não | `string \| undefined` |
| onSubmit | sim | `(data: { code: string; }) => Promise<void>` |
| title | não | `string \| undefined` |
| length | não | `number \| undefined` |
| onResend | não | `(() => Promise<void>) \| undefined` |
| resendAfter | não | `number \| undefined` |
| labels | não | `Partial<VerifyCodeLabels> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### AccessFrame

Moldura de acesso. A base das telas acima, para convite ou aceite.

```js
import { Button, Card, AccessFrame } from "@inteiro/design-system/html";

const html = AccessFrame(
  {
    brand: "Usina",
    title: "Aceitar convite",
    aside: Card({ title: "Projetos" }, "12 em andamento"),
  },
  Button(null, "Aceitar"),
);
```

```tsx
import { Button, Card, AccessFrame } from "@inteiro/react";

<AccessFrame
  brand="Usina"
  title="Aceitar convite"
  aside={<Card title="Projetos">12 em andamento</Card>}
>
  <Button>Aceitar</Button>
</AccessFrame>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| brand | não | `ReactNode` |
| description | não | `ReactNode` |
| aside | não | `ReactNode` |
| footer | não | `ReactNode` |
| form | não | `DetailedHTMLProps<FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> \| undefined` |
| fields | não | `ReactNode` |
| title | sim | `string` |
| step | não | `string \| boolean \| undefined` |
| pending | não | `boolean \| undefined` |
| children | não | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

## Telas prontas

A estrutura inteira de uma tela, para começar por ela.

### SystemShell

Estrutura do sistema. Menu lateral, contexto, conta e gaveta no celular.

```js
import { PageTemplate, SystemShell } from "@inteiro/design-system/html";

const html = SystemShell(
  {
    brand: "Usina",
    pageContext: { area: "Trabalho", title: "Filas" },
    groups: [
      { label: "Trabalho", items: [{ href: "/filas", label: "Filas", current: true }] },
    ],
  },
  PageTemplate({ title: "Filas" }, "Conteúdo"),
);
```

```tsx
import { PageTemplate, SystemShell } from "@inteiro/react";

<SystemShell
  brand="Usina"
  pageContext={{ area: "Trabalho", title: "Filas" }}
  groups={[
    { label: "Trabalho", items: [{ href: "/filas", label: "Filas", current: true }] },
  ]}
>
  <PageTemplate title="Filas">Conteúdo</PageTemplate>
</SystemShell>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| brand | sim | `string` |
| brandMark | não | `ReactNode` |
| brandHref | não | `string \| undefined` |
| context | não | `{ label: string; title: string; detail?: string \| undefined; } \| undefined` |
| primaryAction | não | `SystemAction \| undefined` |
| groups | sim | `SystemNavGroup[]` |
| notice | não | `ReactNode` |
| account | não | `{ name: string; detail?: string \| undefined; avatarSrc?: string \| undefined; action?: ReactNode; } \| undefined` |
| pageContext | sim | `{ area?: string \| undefined; title: string; }` |
| actions | não | `ReactNode` |
| rail | não | `boolean \| undefined` |
| children | sim | `ReactNode` |
| labels | não | `Partial<{ open: string; close: string; skip: string; navigation: string; }> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### AppShell

Estrutura simples. Topo e conteúdo, para sistemas pequenos.

```js
import { AppShell, el } from "@inteiro/design-system/html";

const html = AppShell(
  { title: "Inteiro", navigation: [{ href: "/", label: "Início" }] },
  el("h1", null, "Projeto"),
);
```

```tsx
import { AppShell } from "@inteiro/react";

<AppShell title="Inteiro" navigation={[{ href: "/", label: "Início" }]}>
  <h1>Projeto</h1>
</AppShell>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| navigation | sim | `NavItem[]` |
| children | sim | `ReactNode` |
| title | sim | `string` |
| footer | não | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### PageTemplate

Página. Título, ações e conteúdo.

```js
import { Card, PageTemplate } from "@inteiro/design-system/html";

const html = PageTemplate({ title: "Projeto" }, Card(null, "Conteúdo"));
```

```tsx
import { Card, PageTemplate } from "@inteiro/react";

<PageTemplate title="Projeto">
  <Card>Conteúdo</Card>
</PageTemplate>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| description | não | `string \| undefined` |
| children | sim | `ReactNode` |
| actions | não | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### DashboardTemplate

Painel de números. Indicadores e gráfico do período.

```js
import { DashboardTemplate } from "@inteiro/design-system/html";

const html = DashboardTemplate({
  title: "Operação",
  metrics: [
    {
      label: "Latência p95",
      value: "18 ms",
      mechanism: [{ label: "Comparado com", value: "20,5 ms nas 24h anteriores" }],
    },
    { label: "Fila", value: "0" },
  ],
  data: [{ label: "Hoje", value: 12 }],
});
```

```tsx
import { DashboardTemplate } from "@inteiro/react";

<DashboardTemplate
  title="Operação"
  metrics={[
    {
      label: "Latência p95",
      value: "18 ms",
      mechanism: [{ label: "Comparado com", value: "20,5 ms nas 24h anteriores" }],
    },
    { label: "Fila", value: "0" },
  ]}
  data={[{ label: "Hoje", value: 12 }]}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| metrics | sim | `{ label: string; value: string; mechanism?: MechanismRow[] \| undefined; }[]` |
| data | sim | `ChartPoint[]` |
| mechanismLabel | não | `string \| undefined` |
| chartTitle | não | `string \| undefined` |
| chartLabels | não | `{ series: string; value: string; data: string; table?: string \| undefined; } \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### MasterDetailTemplate

Lista e detalhe. A lista de um lado, o item escolhido do outro.

```js
import { Card, List, MasterDetailTemplate } from "@inteiro/design-system/html";

const html = MasterDetailTemplate({
  title: "Projetos",
  list: List({ items: ["Inteiro"] }),
  detail: Card(null, "Detalhes"),
});
```

```tsx
import { Card, List, MasterDetailTemplate } from "@inteiro/react";

<MasterDetailTemplate
  title="Projetos"
  list={<List items={["Inteiro"]} />}
  detail={<Card>Detalhes</Card>}
/>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| list | sim | `ReactNode` |
| detail | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### DataTemplate

Página de registros. Uma tela inteira para uma tabela.

```js
import { DataTemplate } from "@inteiro/design-system/html";

const html = DataTemplate({ rows: [{ id: "1", name: "Inteiro", status: "Ativo" }] });
```

```tsx
import { DataTemplate } from "@inteiro/react";

<DataTemplate rows={[{ id: "1", name: "Inteiro", status: "Ativo" }]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| rows | sim | `{ id: string; name: string; status: string; }[]` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### SettingsTemplate

Configurações. Preferências em grupos.

```js
import { Switch, SettingsTemplate } from "@inteiro/design-system/html";

const html = SettingsTemplate(null, Switch({ label: "Avisos" }));
```

```tsx
import { Switch, SettingsTemplate } from "@inteiro/react";

<SettingsTemplate>
  <Switch label="Avisos" />
</SettingsTemplate>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | não | `string \| undefined` |
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.

### ErrorTemplate

Página de erro. Diz o que houve e como voltar.

```js
import { ErrorTemplate } from "@inteiro/design-system/html";

const html = ErrorTemplate({ code: "404" });
```

```tsx
import { ErrorTemplate } from "@inteiro/react";

<ErrorTemplate code="404" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| code | não | `string \| undefined` |
| title | não | `string \| undefined` |
| description | não | `string \| undefined` |
| homeHref | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados: rest.
