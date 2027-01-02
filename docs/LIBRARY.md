# Biblioteca React e templates

Instale `@inteiro/react` e importe `@inteiro/tokens/css` e `@inteiro/design-system/css/components`. Envolva a aplicação em `InteiroProvider`. Componentes usam elementos nativos, CSS lógico, quatro temas e duas densidades.

`DatePicker` e `TimePicker` usam seletores nativos do navegador; o calendário e as interações variam por plataforma. `MultiSelect` usa select múltiplo nativo. Labels e conteúdos são props traduzíveis.

Os gráficos de análise vêm de `@inteiro/react/charts` e pedem também `@inteiro/design-system/css/charts`. Escolha, HTML e fórmulas em [Gráficos](CHARTS.md).

A API completa de props usa atributos HTML nativos e os tipos publicados em `@inteiro/react`. Execute `npm run storybook` para controles, variantes e exemplos interativos.

## Button

Categoria: actions.

```tsx
import { Button } from "@inteiro/react";
<Button variant="outline" size="md">Revisar</Button>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| variant | não | `"text" \| "primary" \| "commit" \| "danger" \| "secondary" \| "ghost" \| "quiet" \| "solid" \| "outline" \| undefined` |
| size | não | `"sm" \| "md" \| "lg" \| undefined` |
| loading | não | `boolean \| undefined` |
| flush | não | `boolean \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## IconButton

Categoria: actions.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## TextField

Categoria: forms.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## PasswordField

Categoria: forms.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## CodeField

Categoria: forms.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Textarea

Categoria: forms.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Select

Categoria: forms.

```tsx
import { Select } from "@inteiro/react";
<Select label="Ambiente" options={[{value:"prod",label:"Produção"}]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| options | sim | `SelectOption[]` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## MultiSelect

Categoria: forms.

```tsx
import { MultiSelect } from "@inteiro/react";
<MultiSelect label="Equipes" options={[{value:"design",label:"Design"}]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| options | sim | `SelectOption[]` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Search

Categoria: forms.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Checkbox

Categoria: forms.

```tsx
import { Checkbox } from "@inteiro/react";
<Checkbox label="Aceito os termos" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Radio

Categoria: forms.

```tsx
import { Radio } from "@inteiro/react";
<Radio name="density" value="focus" label="Focus" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Switch

Categoria: forms.

```tsx
import { Switch } from "@inteiro/react";
<Switch label="Receber avisos" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## FileField

Categoria: forms.

```tsx
import { FileField } from "@inteiro/react";
<FileField label="Planilha" accept=".csv,.xlsx" helpText="Até 20 MB." onChange={setFiles} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| error | não | `string \| undefined` |
| helpText | não | `string \| undefined` |
| onChange | não | `((files: File[]) => void) \| undefined` |
| labels | não | `Partial<{ choose: string; chooseMany: string; empty: string; }> \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## ThemeChoice

Categoria: forms.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## DatePicker

Categoria: forms.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## TimePicker

Categoria: forms.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Form

Categoria: forms.

```tsx
import { Form } from "@inteiro/react";
<Form onSubmit={save}><TextField label="Nome" required /><Button type="submit">Salvar</Button></Form>
```

Atributos HTML nativos do elemento correspondente.

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## FormSection

Categoria: forms.

```tsx
import { FormSection } from "@inteiro/react";
<FormSection title="Cobrança" description="Aparece na fatura."><TextField label="Valor" /><TextField label="Vencimento" /></FormSection>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| description | não | `string \| undefined` |
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## FormFooter

Categoria: forms.

```tsx
import { FormFooter } from "@inteiro/react";
<FormFooter dirty={changed}><Button variant="ghost">Descartar</Button><Button type="submit">Salvar</Button></FormFooter>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| dirty | não | `boolean \| undefined` |
| dirtyLabel | não | `string \| undefined` |
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## InlineEdit

Categoria: forms.

```tsx
import { InlineEdit } from "@inteiro/react";
<InlineEdit label="Nome" value={name} onSave={setName} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| value | sim | `string` |
| onSave | sim | `(value: string) => void` |
| saveLabel | não | `string \| undefined` |
| cancelLabel | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Badge

Categoria: display.

```tsx
import { Badge } from "@inteiro/react";
<Badge severity="success">Concluído</Badge>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| severity | não | `Severity \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## Tag

Categoria: display.

```tsx
import { Tag } from "@inteiro/react";
<Tag onRemove={remove}>Design</Tag>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |
| onRemove | não | `(() => void) \| undefined` |
| removeLabel | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## Avatar

Categoria: display.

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

Estados aplicáveis à categoria: rest.

## AvatarGroup

Categoria: display.

```tsx
import { AvatarGroup } from "@inteiro/react";
<AvatarGroup><Avatar name="Luiz Borges" /></AvatarGroup>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## Card

Categoria: display.

```tsx
import { Card } from "@inteiro/react";
<Card title="Projeto" footer={<Button>Revisar</Button>}>Conteúdo</Card>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | não | `string \| undefined` |
| footer | não | `ReactNode` |
| image | não | `{ src: string; alt: string; } \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## CardHeader

Categoria: display.

```tsx
import { CardHeader } from "@inteiro/react";
<CardHeader title="Projeto" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## CardBody

Categoria: display.

```tsx
import { CardBody } from "@inteiro/react";
<CardBody>Conteúdo</CardBody>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## CardFooter

Categoria: display.

```tsx
import { CardFooter } from "@inteiro/react";
<CardFooter><Button>Revisar</Button></CardFooter>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## Panel

Categoria: display.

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

Estados aplicáveis à categoria: rest.

## Heading

Categoria: display.

```tsx
import { Heading } from "@inteiro/react";
<Heading level={2}>Detalhes</Heading>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| level | não | `1 \| 2 \| 3 \| 4 \| 5 \| 6 \| undefined` |
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## Text

Categoria: display.

```tsx
import { Text } from "@inteiro/react";
<Text>Descrição do projeto.</Text>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## Code

Categoria: display.

```tsx
import { Code } from "@inteiro/react";
<Code>npm run build</Code>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## CodeBlock

Categoria: display.

```tsx
import { CodeBlock } from "@inteiro/react";
<CodeBlock>{"npm run build"}</CodeBlock>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| children | sim | `string` |
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## List

Categoria: display.

```tsx
import { List } from "@inteiro/react";
<List items={["Primeiro", "Segundo"]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `ReactNode[]` |
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## Grid

Categoria: display.

```tsx
import { Grid } from "@inteiro/react";
<Grid><Card title="Métrica">12</Card></Grid>
```

Atributos HTML nativos do elemento correspondente.

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## Dialog

Categoria: overlays.

```tsx
import { Dialog } from "@inteiro/react";
<Dialog open={open} onClose={() => setOpen(false)} title="Revisar"><p>Confira as alterações.</p></Dialog>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| open | sim | `boolean` |
| title | sim | `string` |
| children | sim | `ReactNode` |
| onClose | sim | `() => void` |
| closeLabel | não | `string \| undefined` |
| className | não | `string \| undefined` |

Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Drawer

Categoria: overlays.

```tsx
import { Drawer } from "@inteiro/react";
<Drawer open={open} onClose={() => setOpen(false)} title="Filtros">Conteúdo</Drawer>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| open | sim | `boolean` |
| title | sim | `string` |
| children | sim | `ReactNode` |
| onClose | sim | `() => void` |
| closeLabel | não | `string \| undefined` |
| className | não | `string \| undefined` |

Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Tooltip

Categoria: overlays.

```tsx
import { Tooltip } from "@inteiro/react";
<Tooltip text="Contexto adicional">Ajuda</Tooltip>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| text | sim | `string` |
| children | sim | `ReactNode` |

Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Popover

Categoria: overlays.

```tsx
import { Popover } from "@inteiro/react";
<Popover label="Filtros">Opções</Popover>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | sim | `string` |
| children | não | `ReactNode` |

Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Alert

Categoria: feedback.

```tsx
import { Alert } from "@inteiro/react";
<Alert title="Não foi possível salvar" severity="danger">Verifique a conexão.</Alert>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| children | não | `ReactNode` |
| severity | não | `Severity \| undefined` |
| onDismiss | não | `(() => void) \| undefined` |
| dismissLabel | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Banner

Categoria: feedback.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Toast

Categoria: feedback.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Failure

Categoria: feedback.

```tsx
import { Failure } from "@inteiro/react";
<Failure title="Não foi possível salvar." cause="A conexão foi interrompida antes da confirmação." attempts={2} draft="saved" onRetry={salvar} onExport={baixar} supportCode="SV-1043" />
```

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Progress

Categoria: feedback.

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Spinner

Categoria: feedback.

```tsx
import { Spinner } from "@inteiro/react";
<Spinner label="Carregando dados" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Skeleton

Categoria: feedback.

```tsx
import { Skeleton } from "@inteiro/react";
<Skeleton />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Navigation

Categoria: navigation.

```tsx
import { Navigation } from "@inteiro/react";
<Navigation items={[{href:"/",label:"Início",current:true}]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `NavItem[]` |
| label | não | `string \| undefined` |
| className | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## SideNav

Categoria: navigation.

```tsx
import { SideNav } from "@inteiro/react";
<SideNav items={[{href:"/",label:"Início"}]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `NavItem[]` |
| label | não | `string \| undefined` |
| className | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## SectionNav

Categoria: navigation.

```tsx
import { SectionNav } from "@inteiro/react";
<SectionNav label="Seções de Dados" current="fontes" items={[{id:"visao",label:"Visão geral",href:"/dados"},{id:"fontes",label:"Fontes",href:"/dados/fontes"}]} />
```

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Breadcrumbs

Categoria: navigation.

```tsx
import { Breadcrumbs } from "@inteiro/react";
<Breadcrumbs items={[{href:"/",label:"Início"}]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `NavItem[]` |
| label | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Tabs

Categoria: navigation.

```tsx
import { Tabs } from "@inteiro/react";
<Tabs label="Projeto" items={[{id:"overview",label:"Visão geral",content:<p>Resumo</p>}]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| items | sim | `TabItem[]` |
| label | sim | `string` |
| orientation | não | `"horizontal" \| "vertical" \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Pagination

Categoria: navigation.

```tsx
import { Pagination } from "@inteiro/react";
<Pagination page={1} pageCount={4} onPageChange={setPage} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| page | sim | `number` |
| pageCount | sim | `number` |
| onPageChange | sim | `(page: number) => void` |
| label | não | `string \| undefined` |
| previousLabel | não | `string \| undefined` |
| nextLabel | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Kpi

Categoria: data.

```tsx
import { Kpi } from "@inteiro/react";
<Kpi emphasis label="Saldo previsto" value="R$ 2.140,00" mechanism={{rows:[{label:"Saldo de hoje",value:"R$ 5.340,00"},{label:"Contas a pagar",value:"− R$ 3.200,00"}]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Mechanism

Categoria: data.

```tsx
import { Mechanism } from "@inteiro/react";
<Mechanism rows={[{label:"Contas fixas",value:"R$ 2.900"},{label:"Parcela nova",value:"R$ 250"}]} total={{label:"Previsto",value:"R$ 3.150"}} note="Não inclui viagens." />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| rows | sim | `MechanismRow[]` |
| total | não | `MechanismRow \| undefined` |
| label | não | `string \| undefined` |
| note | não | `string \| undefined` |
| defaultOpen | não | `boolean \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Reading

Categoria: data.

```tsx
import { Reading } from "@inteiro/react";
<Reading conclusion="A causa provável é o último deploy." sources={{agree:2,total:3}} previous={{conclusion:"A suspeita era a rede",changed:"Chegou o log do deploy"}} unknown="Se o banco ficou lento" onDisagree={contestar} />
```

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## DataTable

Categoria: data.

```tsx
import { DataTable } from "@inteiro/react";
<DataTable title="Projetos" caption="Projetos" rows={[{id:"1",name:"Inteiro",items:12}]} rowKey="id" columns={[{key:"name",label:"Nome"},{key:"items",label:"Itens"}]} selection={{selected,onChange:setSelected}} bulkActions={<Button variant="secondary">Arquivar</Button>} status="ready" />
```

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## MonthCalendar

Categoria: data.

```tsx
import { MonthCalendar } from "@inteiro/react";
<MonthCalendar month="2027-01" onMonthChange={setMonth} items={[{id:"1",date:"2027-01-12",time:"18:00",label:"Vídeo novo",status:"Agendado",href:"/videos/1"}]} />
```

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

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## Chart

Categoria: data.

```tsx
import { Chart } from "@inteiro/react";
<Chart title="Entregas" kind="bar" data={[{label:"Outubro",value:12}]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| data | sim | `ChartPoint[]` |
| kind | não | `"line" \| "bar" \| "pie" \| undefined` |
| labels | não | `{ series: string; value: string; data: string; table?: string \| undefined; } \| undefined` |
| tableOpen | não | `boolean \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest, hover, focus-visible, disabled, error, loading.

## DotChart

Categoria: data.

Quando usar: Como foi cada item, por grupo ou rodada. Poucos grupos e muitos itens. Com muitas opções de nome longo, use StripChart.

Em HTML: `data-in-chart="pontos"`, com `charts.css`.

```tsx
import { DotChart } from "@inteiro/react/charts";
<DotChart title="Como foi cada vídeo?" description="Um vídeo na rodada 1, com 34 visualizações." columns={[{id:"g1",label:"Rodada 1"}]} items={[{id:"v1",label:"V01",column:"g1",value:34}]} table={{columns:["Vídeo","Visualizações"],rows:[["V01",34]]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## StripChart

Categoria: data.

Quando usar: Qual opção rendeu mais. Muitas opções com nome longo, uma fileira para cada. Mostra o que aconteceu; para saber se a diferença é firme, use IntervalChart.

Em HTML: `data-in-chart="fileiras"`, com `charts.css`.

```tsx
import { StripChart } from "@inteiro/react/charts";
<StripChart title="O que rendeu mais?" description="Pergunta direta, um vídeo com 34 visualizações." rows={[{id:"pergunta",label:"Pergunta direta"}]} items={[{id:"v1",label:"V01",row:"pergunta",value:34}]} table={{columns:["Vídeo","Visualizações"],rows:[["V01",34]]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## IntervalChart

Categoria: data.

Quando usar: A diferença é de verdade? Efeito com margem, contra a linha de igual. Recebe os números prontos; não calcula estatística.

Em HTML: `data-in-chart="intervalos"`, com `charts.css`.

```tsx
import { IntervalChart } from "@inteiro/react/charts";
<IntervalChart title="Dá para confiar?" description="Pergunta direta: 1,4 vez, de 0,7 a 2,6." items={[{id:"pergunta",label:"Pergunta direta",effect:1.4,low:0.7,high:2.6,verdict:"none"}]} table={{columns:["Abertura","Efeito","De","Até"],rows:[["Pergunta direta",1.4,0.7,2.6]]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## LineChart

Categoria: data.

Quando usar: Como evoluiu. Até 3 séries, ou mais com uma em destaque e as outras neutras. Acima de 4 sem destaque, use SmallMultiples.

Em HTML: `data-in-chart="linhas"`, com `charts.css`.

```tsx
import { LineChart } from "@inteiro/react/charts";
<LineChart title="O canal está melhorando?" description="Subiu de 30 para 41." series={[{id:"canal",label:"Canal",points:[{x:"G1",y:30},{x:"G2",y:41}]}]} table={{columns:["Rodada","Canal"],rows:[["G1",30]]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## EventTimeline

Categoria: data.

Quando usar: O que mudou depois de quê. Itens por data, com eventos numerados. Mostra sequência, não causa.

Em HTML: `data-in-chart="linha-do-tempo"`, com `charts.css`.

```tsx
import { EventTimeline } from "@inteiro/react/charts";
<EventTimeline title="O que veio depois da mudança?" description="Um vídeo antes da legenda maior." items={[{id:"v1",label:"V01",date:"2026-12-14",value:34}]} events={[{date:"2026-12-15",label:"Legenda maior",changes:["De 42 para 56"]}]} table={{columns:["Vídeo","Data","Visualizações"],rows:[["V01","14/12",34]]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## SmallMultiples

Categoria: data.

Quando usar: O mesmo desenho por grupo, na mesma escala. Use acima de 4 séries. Escala própria (sharedScale={false}) só quando o formato importa mais que a altura.

Em HTML: `data-in-chart="quadros"`, com `charts.css`.

```tsx
import { SmallMultiples } from "@inteiro/react/charts";
<SmallMultiples title="Como cada opção cresce?" description="Um quadro por opção, na mesma escala." series={[{id:"manha",label:"Manhã",points:[{x:"G1",y:30},{x:"G2",y:41}]},{id:"noite",label:"Noite",points:[{x:"G1",y:28},{x:"G2",y:26}]}]} table={{columns:["Rodada","Manhã","Noite"],rows:[["G1",30,28]]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## StageChart

Categoria: data.

Quando usar: Em que etapa se perde. Cada etapa tem escala própria e faixa normal ao fundo. Até 6 opções.

Em HTML: `data-in-chart="etapas"`, com `charts.css`.

```tsx
import { StageChart } from "@inteiro/react/charts";
<StageChart title="Onde se perde gente?" description="Pergunta direta: 63% passam do início." stages={[{id:"inicio",label:"Passaram do início",unit:"%",normal:{low:55,high:72}}]} items={[{id:"pergunta",label:"Pergunta direta",values:{inicio:63}}]} table={{columns:["Abertura","Passaram do início"],rows:[["Pergunta direta",63]]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## MatrixChart

Categoria: data.

Quando usar: O que há em cada combinação de duas listas. quantity: quantos itens; coverage: o que falta testar; check: esperado contra obtido. A cor mostra quantidade, nunca resultado.

Em HTML: `data-in-chart="matriz"`, com `charts.css`.

```tsx
import { MatrixChart } from "@inteiro/react/charts";
<MatrixChart title="O que já foi testado?" description="Pergunta direta com narradora: 6 vídeos." mode="coverage" rows={[{id:"pergunta",label:"Pergunta direta"}]} columns={[{id:"narradora",label:"Narradora"}]} cells={[{row:"pergunta",column:"narradora",count:6}]} table={{columns:["Abertura","Voz","Vídeos"],rows:[["Pergunta direta","Narradora",6]]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## ChanceBars

Categoria: data.

Quando usar: Qual a chance de cada opção, em linguagem comum: 7 em cada 10. Aceita antes e depois. Não use para resultado medido.

Em HTML: `data-in-chart="barras-chance"`, com `charts.css`.

```tsx
import { ChanceBars } from "@inteiro/react/charts";
<ChanceBars title="Em qual opção apostar?" description="Narradora, 7 em cada 10." highlight="narradora" items={[{id:"narradora",label:"Narradora",chance:0.72},{id:"narrador",label:"Narrador",chance:0.28}]} table={{columns:["Voz","Chance"],rows:[["Narradora","72%"]]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## SampleProgress

Categoria: data.

Quando usar: Quanto falta para concluir ou comparar. Casas até 12; acima disso, barra com a meta marcada. Para tarefa em andamento, use Progress.

Em HTML: `data-in-chart="progresso"`, com `charts.css`.

```tsx
import { SampleProgress } from "@inteiro/react/charts";
<SampleProgress title="Quanto falta para comparar?" description="Pergunta direta: 3 de 5." items={[{id:"pergunta",label:"Pergunta direta",current:3,target:5}]} table={{columns:["Abertura","Medidos","Mínimo"],rows:[["Pergunta direta",3,5]]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## ScatterChart

Categoria: data.

Quando usar: Dois valores andam juntos? Um ponto por item, com o valor do meio dos dois lados e nome nos quatro cantos.

Em HTML: `data-in-chart="dispersao"`, com `charts.css`.

```tsx
import { ScatterChart } from "@inteiro/react/charts";
<ScatterChart title="Quem apareceu muito foi assistido?" description="V01: 34 visualizações, 58% assistidos." x={{label:"Visualizações"}} y={{label:"Quanto assistiram (%)"}} items={[{id:"v1",label:"V01",x:34,y:58}]} table={{columns:["Vídeo","Visualizações","Assistiram (%)"],rows:[["V01",34,58]]}} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## Sparkline

Categoria: data.

Quando usar: Para onde vai, dentro de uma célula de tabela ou indicador. Sem eixo, com o último valor escrito. Para ler valores, use LineChart.

Em HTML: `data-in-chart="faisca"`, com `charts.css`.

```tsx
import { Sparkline } from "@inteiro/react/charts";
<Sparkline title="Visualizações por rodada" description="Subiu de 30 para 84." series={[{id:"canal",label:"Canal",points:[{x:"G1",y:30},{x:"G2",y:84}]}]} />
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

Estados aplicáveis à categoria: rest, hover, focus-visible, active, selected, provisional, excluded, empty, loading, error.

## PageTemplate

Categoria: templates.

```tsx
import { PageTemplate } from "@inteiro/react";
<PageTemplate title="Projeto"><Card>Conteúdo</Card></PageTemplate>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| description | não | `string \| undefined` |
| children | sim | `ReactNode` |
| actions | não | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## AppShell

Categoria: templates.

```tsx
import { AppShell } from "@inteiro/react";
<AppShell title="Inteiro" navigation={[{href:"/",label:"Início"}]}><h1>Projeto</h1></AppShell>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| navigation | sim | `NavItem[]` |
| children | sim | `ReactNode` |
| title | sim | `string` |
| footer | não | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## SystemShell

Categoria: templates.

```tsx
import { SystemShell } from "@inteiro/react";
<SystemShell brand="Usina" pageContext={{area:"Trabalho",title:"Filas"}} groups={[{label:"Trabalho",items:[{href:"/filas",label:"Filas",current:true}]}]}><PageTemplate title="Filas">Conteúdo</PageTemplate></SystemShell>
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

Estados aplicáveis à categoria: rest.

## LoginTemplate

Categoria: templates.

```tsx
import { LoginTemplate } from "@inteiro/react";
<LoginTemplate onSubmit={authenticate} brand="Usina" description="Use sua conta da Usina." failure={failure} remember forgotHref="/esqueci" />
```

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
| error | não | `string \| undefined` |
| failure | não | `LoginFailure \| undefined` |
| retryAt | não | `Date \| undefined` |
| supportCode | não | `string \| undefined` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## SignupTemplate

Categoria: templates.

```tsx
import { SignupTemplate } from "@inteiro/react";
<SignupTemplate onSubmit={createAccount} brand="Usina" loginHref="/entrar" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| brand | não | `ReactNode` |
| description | não | `ReactNode` |
| aside | não | `ReactNode` |
| footer | não | `ReactNode` |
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

Estados aplicáveis à categoria: rest.

## ForgotPasswordTemplate

Categoria: templates.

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

Estados aplicáveis à categoria: rest.

## NewPasswordTemplate

Categoria: templates.

```tsx
import { NewPasswordTemplate } from "@inteiro/react";
<NewPasswordTemplate onSubmit={savePassword} brand="Usina" email={email} loginHref="/entrar" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| brand | não | `ReactNode` |
| description | não | `ReactNode` |
| aside | não | `ReactNode` |
| footer | não | `ReactNode` |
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

Estados aplicáveis à categoria: rest.

## VerifyCodeTemplate

Categoria: templates.

```tsx
import { VerifyCodeTemplate } from "@inteiro/react";
<VerifyCodeTemplate onSubmit={confirmCode} onResend={sendCode} brand="Usina" />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| brand | não | `ReactNode` |
| description | não | `ReactNode` |
| aside | não | `ReactNode` |
| footer | não | `ReactNode` |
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

Estados aplicáveis à categoria: rest.

## AccessFrame

Categoria: templates.

```tsx
import { AccessFrame } from "@inteiro/react";
<AccessFrame brand="Usina" title="Aceitar convite" aside={<Card title="Projetos">12 em andamento</Card>}><Button>Aceitar</Button></AccessFrame>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| brand | não | `ReactNode` |
| description | não | `ReactNode` |
| aside | não | `ReactNode` |
| footer | não | `ReactNode` |
| title | sim | `string` |
| step | não | `string \| boolean \| undefined` |
| pending | não | `boolean \| undefined` |
| children | não | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## DashboardTemplate

Categoria: templates.

```tsx
import { DashboardTemplate } from "@inteiro/react";
<DashboardTemplate title="Operação" metrics={[{label:"Latência p95",value:"18 ms",mechanism:[{label:"Comparado com",value:"20,5 ms nas 24h anteriores"}]},{label:"Fila",value:"0"}]} data={[{label:"Hoje",value:12}]} />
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

Estados aplicáveis à categoria: rest.

## MasterDetailTemplate

Categoria: templates.

```tsx
import { MasterDetailTemplate } from "@inteiro/react";
<MasterDetailTemplate title="Projetos" list={<List items={["Inteiro"]} />} detail={<Card>Detalhes</Card>} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | sim | `string` |
| list | sim | `ReactNode` |
| detail | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## SettingsTemplate

Categoria: templates.

```tsx
import { SettingsTemplate } from "@inteiro/react";
<SettingsTemplate><Switch label="Avisos" /></SettingsTemplate>
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| title | não | `string \| undefined` |
| children | sim | `ReactNode` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## DataTemplate

Categoria: templates.

```tsx
import { DataTemplate } from "@inteiro/react";
<DataTemplate rows={[{id:"1",name:"Inteiro",status:"Ativo"}]} />
```

| Prop | Obrigatória | Tipo |
|---|---|---|
| rows | sim | `{ id: string; name: string; status: string; }[]` |

Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir="rtl".

Estados aplicáveis à categoria: rest.

## EmptyState

Categoria: templates.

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

Estados aplicáveis à categoria: rest.

## ErrorTemplate

Categoria: templates.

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

Estados aplicáveis à categoria: rest.
