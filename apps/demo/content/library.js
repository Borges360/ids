// Gerado por scripts/generate-library-docs.mjs
export const libraryPages = [
  {
    "id": "components/library",
    "title": "Biblioteca React",
    "lede": "85 componentes e templates implementados. Exemplos, imports e acessibilidade.",
    "status": "implementado",
    "source": "@inteiro/react · docs/LIBRARY.md",
    "sections": [
      {
        "id": "button",
        "title": "Button",
        "html": "<div class=\"component-example\" data-component-example=\"Button\"></div><p>actions · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Button } from \"@inteiro/react\";\n&lt;Button variant=\"outline\" size=\"md\"&gt;Revisar&lt;/Button&gt;</code></pre>"
      },
      {
        "id": "iconbutton",
        "title": "IconButton",
        "html": "<div class=\"component-example\" data-component-example=\"IconButton\"></div><p>actions · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { IconButton } from \"@inteiro/react\";\n&lt;IconButton label=\"Favoritar\"&gt;☆&lt;/IconButton&gt;</code></pre>"
      },
      {
        "id": "textfield",
        "title": "TextField",
        "html": "<div class=\"component-example\" data-component-example=\"TextField\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { TextField } from \"@inteiro/react\";\n&lt;TextField label=\"E-mail\" type=\"email\" error=\"Informe um e-mail válido.\" /&gt;</code></pre>"
      },
      {
        "id": "passwordfield",
        "title": "PasswordField",
        "html": "<div class=\"component-example\" data-component-example=\"PasswordField\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { PasswordField } from \"@inteiro/react\";\n&lt;PasswordField label=\"Senha\" name=\"password\" autoComplete=\"current-password\" required /&gt;</code></pre>"
      },
      {
        "id": "codefield",
        "title": "CodeField",
        "html": "<div class=\"component-example\" data-component-example=\"CodeField\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { CodeField } from \"@inteiro/react\";\n&lt;CodeField label=\"Código\" name=\"code\" required /&gt;</code></pre>"
      },
      {
        "id": "textarea",
        "title": "Textarea",
        "html": "<div class=\"component-example\" data-component-example=\"Textarea\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Textarea } from \"@inteiro/react\";\n&lt;Textarea label=\"Descrição\" rows={4} /&gt;</code></pre>"
      },
      {
        "id": "select",
        "title": "Select",
        "html": "<div class=\"component-example\" data-component-example=\"Select\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Select } from \"@inteiro/react\";\n&lt;Select label=\"Ambiente\" options={[{value:\"prod\",label:\"Produção\"}]} /&gt;</code></pre>"
      },
      {
        "id": "multiselect",
        "title": "MultiSelect",
        "html": "<div class=\"component-example\" data-component-example=\"MultiSelect\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { MultiSelect } from \"@inteiro/react\";\n&lt;MultiSelect label=\"Equipes\" options={[{value:\"design\",label:\"Design\"}]} /&gt;</code></pre>"
      },
      {
        "id": "search",
        "title": "Search",
        "html": "<div class=\"component-example\" data-component-example=\"Search\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Search } from \"@inteiro/react\";\n&lt;Search label=\"Pesquisar\" /&gt;</code></pre>"
      },
      {
        "id": "checkbox",
        "title": "Checkbox",
        "html": "<div class=\"component-example\" data-component-example=\"Checkbox\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Checkbox } from \"@inteiro/react\";\n&lt;Checkbox label=\"Aceito os termos\" /&gt;</code></pre>"
      },
      {
        "id": "radio",
        "title": "Radio",
        "html": "<div class=\"component-example\" data-component-example=\"Radio\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Radio } from \"@inteiro/react\";\n&lt;Radio name=\"density\" value=\"focus\" label=\"Focus\" /&gt;</code></pre>"
      },
      {
        "id": "switch",
        "title": "Switch",
        "html": "<div class=\"component-example\" data-component-example=\"Switch\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Switch } from \"@inteiro/react\";\n&lt;Switch label=\"Receber avisos\" /&gt;</code></pre>"
      },
      {
        "id": "filefield",
        "title": "FileField",
        "html": "<div class=\"component-example\" data-component-example=\"FileField\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { FileField } from \"@inteiro/react\";\n&lt;FileField label=\"Planilha\" accept=\".csv,.xlsx\" helpText=\"Até 20 MB.\" onChange={setFiles} /&gt;</code></pre>"
      },
      {
        "id": "themechoice",
        "title": "ThemeChoice",
        "html": "<div class=\"component-example\" data-component-example=\"ThemeChoice\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { ThemeChoice } from \"@inteiro/react\";\n&lt;ThemeChoice /&gt;</code></pre>"
      },
      {
        "id": "datepicker",
        "title": "DatePicker",
        "html": "<div class=\"component-example\" data-component-example=\"DatePicker\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { DatePicker } from \"@inteiro/react\";\n&lt;DatePicker label=\"Data\" min=\"2026-01-01\" /&gt;</code></pre>"
      },
      {
        "id": "timepicker",
        "title": "TimePicker",
        "html": "<div class=\"component-example\" data-component-example=\"TimePicker\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { TimePicker } from \"@inteiro/react\";\n&lt;TimePicker label=\"Horário\" /&gt;</code></pre>"
      },
      {
        "id": "form",
        "title": "Form",
        "html": "<div class=\"component-example\" data-component-example=\"Form\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Form } from \"@inteiro/react\";\n&lt;Form onSubmit={save}&gt;&lt;TextField label=\"Nome\" required /&gt;&lt;Button type=\"submit\"&gt;Salvar&lt;/Button&gt;&lt;/Form&gt;</code></pre>"
      },
      {
        "id": "formsection",
        "title": "FormSection",
        "html": "<div class=\"component-example\" data-component-example=\"FormSection\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { FormSection } from \"@inteiro/react\";\n&lt;FormSection title=\"Cobrança\" description=\"Aparece na fatura.\"&gt;&lt;TextField label=\"Valor\" /&gt;&lt;TextField label=\"Vencimento\" /&gt;&lt;/FormSection&gt;</code></pre>"
      },
      {
        "id": "formfooter",
        "title": "FormFooter",
        "html": "<div class=\"component-example\" data-component-example=\"FormFooter\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { FormFooter } from \"@inteiro/react\";\n&lt;FormFooter dirty={changed}&gt;&lt;Button variant=\"ghost\"&gt;Descartar&lt;/Button&gt;&lt;Button type=\"submit\"&gt;Salvar&lt;/Button&gt;&lt;/FormFooter&gt;</code></pre>"
      },
      {
        "id": "inlineedit",
        "title": "InlineEdit",
        "html": "<div class=\"component-example\" data-component-example=\"InlineEdit\"></div><p>forms · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { InlineEdit } from \"@inteiro/react\";\n&lt;InlineEdit label=\"Nome\" value={name} onSave={setName} /&gt;</code></pre>"
      },
      {
        "id": "badge",
        "title": "Badge",
        "html": "<div class=\"component-example\" data-component-example=\"Badge\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Badge } from \"@inteiro/react\";\n&lt;Badge severity=\"success\"&gt;Concluído&lt;/Badge&gt;</code></pre>"
      },
      {
        "id": "tag",
        "title": "Tag",
        "html": "<div class=\"component-example\" data-component-example=\"Tag\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Tag } from \"@inteiro/react\";\n&lt;Tag onRemove={remove}&gt;Design&lt;/Tag&gt;</code></pre>"
      },
      {
        "id": "avatar",
        "title": "Avatar",
        "html": "<div class=\"component-example\" data-component-example=\"Avatar\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Avatar } from \"@inteiro/react\";\n&lt;Avatar name=\"Luiz Borges\" /&gt;</code></pre>"
      },
      {
        "id": "avatargroup",
        "title": "AvatarGroup",
        "html": "<div class=\"component-example\" data-component-example=\"AvatarGroup\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { AvatarGroup } from \"@inteiro/react\";\n&lt;AvatarGroup&gt;&lt;Avatar name=\"Luiz Borges\" /&gt;&lt;/AvatarGroup&gt;</code></pre>"
      },
      {
        "id": "card",
        "title": "Card",
        "html": "<div class=\"component-example\" data-component-example=\"Card\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Card } from \"@inteiro/react\";\n&lt;Card title=\"Projeto\" footer={&lt;Button&gt;Revisar&lt;/Button&gt;}&gt;Conteúdo&lt;/Card&gt;</code></pre>"
      },
      {
        "id": "cardheader",
        "title": "CardHeader",
        "html": "<div class=\"component-example\" data-component-example=\"CardHeader\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { CardHeader } from \"@inteiro/react\";\n&lt;CardHeader title=\"Projeto\" /&gt;</code></pre>"
      },
      {
        "id": "cardbody",
        "title": "CardBody",
        "html": "<div class=\"component-example\" data-component-example=\"CardBody\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { CardBody } from \"@inteiro/react\";\n&lt;CardBody&gt;Conteúdo&lt;/CardBody&gt;</code></pre>"
      },
      {
        "id": "cardfooter",
        "title": "CardFooter",
        "html": "<div class=\"component-example\" data-component-example=\"CardFooter\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { CardFooter } from \"@inteiro/react\";\n&lt;CardFooter&gt;&lt;Button&gt;Revisar&lt;/Button&gt;&lt;/CardFooter&gt;</code></pre>"
      },
      {
        "id": "panel",
        "title": "Panel",
        "html": "<div class=\"component-example\" data-component-example=\"Panel\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Panel } from \"@inteiro/react\";\n&lt;Panel title=\"Detalhes\"&gt;Conteúdo&lt;/Panel&gt;</code></pre>"
      },
      {
        "id": "heading",
        "title": "Heading",
        "html": "<div class=\"component-example\" data-component-example=\"Heading\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Heading } from \"@inteiro/react\";\n&lt;Heading level={2}&gt;Detalhes&lt;/Heading&gt;</code></pre>"
      },
      {
        "id": "text",
        "title": "Text",
        "html": "<div class=\"component-example\" data-component-example=\"Text\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Text } from \"@inteiro/react\";\n&lt;Text&gt;Descrição do projeto.&lt;/Text&gt;</code></pre>"
      },
      {
        "id": "code",
        "title": "Code",
        "html": "<div class=\"component-example\" data-component-example=\"Code\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Code } from \"@inteiro/react\";\n&lt;Code&gt;npm run build&lt;/Code&gt;</code></pre>"
      },
      {
        "id": "codeblock",
        "title": "CodeBlock",
        "html": "<div class=\"component-example\" data-component-example=\"CodeBlock\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { CodeBlock } from \"@inteiro/react\";\n&lt;CodeBlock&gt;{\"npm run build\"}&lt;/CodeBlock&gt;</code></pre>"
      },
      {
        "id": "list",
        "title": "List",
        "html": "<div class=\"component-example\" data-component-example=\"List\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { List } from \"@inteiro/react\";\n&lt;List items={[\"Primeiro\", \"Segundo\"]} /&gt;</code></pre>"
      },
      {
        "id": "grid",
        "title": "Grid",
        "html": "<div class=\"component-example\" data-component-example=\"Grid\"></div><p>display · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Grid } from \"@inteiro/react\";\n&lt;Grid&gt;&lt;Card title=\"Métrica\"&gt;12&lt;/Card&gt;&lt;/Grid&gt;</code></pre>"
      },
      {
        "id": "dialog",
        "title": "Dialog",
        "html": "<div class=\"component-example\" data-component-example=\"Dialog\"></div><p>overlays · Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.</p><pre tabindex=\"0\"><code>import { Dialog } from \"@inteiro/react\";\n&lt;Dialog open={open} onClose={() =&gt; setOpen(false)} title=\"Revisar\"&gt;&lt;p&gt;Confira as alterações.&lt;/p&gt;&lt;/Dialog&gt;</code></pre>"
      },
      {
        "id": "drawer",
        "title": "Drawer",
        "html": "<div class=\"component-example\" data-component-example=\"Drawer\"></div><p>overlays · Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.</p><pre tabindex=\"0\"><code>import { Drawer } from \"@inteiro/react\";\n&lt;Drawer open={open} onClose={() =&gt; setOpen(false)} title=\"Filtros\"&gt;Conteúdo&lt;/Drawer&gt;</code></pre>"
      },
      {
        "id": "tooltip",
        "title": "Tooltip",
        "html": "<div class=\"component-example\" data-component-example=\"Tooltip\"></div><p>overlays · Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.</p><pre tabindex=\"0\"><code>import { Tooltip } from \"@inteiro/react\";\n&lt;Tooltip text=\"Contexto adicional\"&gt;Ajuda&lt;/Tooltip&gt;</code></pre>"
      },
      {
        "id": "popover",
        "title": "Popover",
        "html": "<div class=\"component-example\" data-component-example=\"Popover\"></div><p>overlays · Dialog e Drawer usam dialog.showModal: foco contido nativo, Escape, restauração de foco. Tooltip abre em foco/hover, fecha por Escape; Popover fecha por Escape ou clique externo.</p><pre tabindex=\"0\"><code>import { Popover } from \"@inteiro/react\";\n&lt;Popover label=\"Filtros\"&gt;Opções&lt;/Popover&gt;</code></pre>"
      },
      {
        "id": "alert",
        "title": "Alert",
        "html": "<div class=\"component-example\" data-component-example=\"Alert\"></div><p>feedback · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Alert } from \"@inteiro/react\";\n&lt;Alert title=\"Não foi possível salvar\" severity=\"danger\"&gt;Verifique a conexão.&lt;/Alert&gt;</code></pre>"
      },
      {
        "id": "banner",
        "title": "Banner",
        "html": "<div class=\"component-example\" data-component-example=\"Banner\"></div><p>feedback · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Banner } from \"@inteiro/react\";\n&lt;Banner title=\"Manutenção programada\" /&gt;</code></pre>"
      },
      {
        "id": "toast",
        "title": "Toast",
        "html": "<div class=\"component-example\" data-component-example=\"Toast\"></div><p>feedback · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Toast } from \"@inteiro/react\";\n&lt;Toast title=\"Alterações salvas\" severity=\"success\" /&gt;</code></pre>"
      },
      {
        "id": "failure",
        "title": "Failure",
        "html": "<div class=\"component-example\" data-component-example=\"Failure\"></div><p>feedback · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Failure } from \"@inteiro/react\";\n&lt;Failure title=\"Não foi possível salvar.\" cause=\"A conexão foi interrompida antes da confirmação.\" attempts={2} draft=\"saved\" onRetry={salvar} onExport={baixar} supportCode=\"SV-1043\" /&gt;</code></pre>"
      },
      {
        "id": "progress",
        "title": "Progress",
        "html": "<div class=\"component-example\" data-component-example=\"Progress\"></div><p>feedback · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Progress } from \"@inteiro/react\";\n&lt;Progress label=\"Upload\" value={40} /&gt;</code></pre>"
      },
      {
        "id": "spinner",
        "title": "Spinner",
        "html": "<div class=\"component-example\" data-component-example=\"Spinner\"></div><p>feedback · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Spinner } from \"@inteiro/react\";\n&lt;Spinner label=\"Carregando dados\" /&gt;</code></pre>"
      },
      {
        "id": "skeleton",
        "title": "Skeleton",
        "html": "<div class=\"component-example\" data-component-example=\"Skeleton\"></div><p>feedback · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Skeleton } from \"@inteiro/react\";\n&lt;Skeleton /&gt;</code></pre>"
      },
      {
        "id": "navigation",
        "title": "Navigation",
        "html": "<div class=\"component-example\" data-component-example=\"Navigation\"></div><p>navigation · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Navigation } from \"@inteiro/react\";\n&lt;Navigation items={[{href:\"/\",label:\"Início\",current:true}]} /&gt;</code></pre>"
      },
      {
        "id": "sidenav",
        "title": "SideNav",
        "html": "<div class=\"component-example\" data-component-example=\"SideNav\"></div><p>navigation · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { SideNav } from \"@inteiro/react\";\n&lt;SideNav items={[{href:\"/\",label:\"Início\"}]} /&gt;</code></pre>"
      },
      {
        "id": "sectionnav",
        "title": "SectionNav",
        "html": "<div class=\"component-example\" data-component-example=\"SectionNav\"></div><p>navigation · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { SectionNav } from \"@inteiro/react\";\n&lt;SectionNav label=\"Seções de Dados\" current=\"fontes\" items={[{id:\"visao\",label:\"Visão geral\",href:\"/dados\"},{id:\"fontes\",label:\"Fontes\",href:\"/dados/fontes\"}]} /&gt;</code></pre>"
      },
      {
        "id": "breadcrumbs",
        "title": "Breadcrumbs",
        "html": "<div class=\"component-example\" data-component-example=\"Breadcrumbs\"></div><p>navigation · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Breadcrumbs } from \"@inteiro/react\";\n&lt;Breadcrumbs items={[{href:\"/\",label:\"Início\"}]} /&gt;</code></pre>"
      },
      {
        "id": "tabs",
        "title": "Tabs",
        "html": "<div class=\"component-example\" data-component-example=\"Tabs\"></div><p>navigation · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Tabs } from \"@inteiro/react\";\n&lt;Tabs label=\"Projeto\" items={[{id:\"overview\",label:\"Visão geral\",content:&lt;p&gt;Resumo&lt;/p&gt;}]} /&gt;</code></pre>"
      },
      {
        "id": "pagination",
        "title": "Pagination",
        "html": "<div class=\"component-example\" data-component-example=\"Pagination\"></div><p>navigation · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Pagination } from \"@inteiro/react\";\n&lt;Pagination page={1} pageCount={4} onPageChange={setPage} /&gt;</code></pre>"
      },
      {
        "id": "kpi",
        "title": "Kpi",
        "html": "<div class=\"component-example\" data-component-example=\"Kpi\"></div><p>data · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Kpi } from \"@inteiro/react\";\n&lt;Kpi emphasis label=\"Saldo previsto\" value=\"R$ 2.140,00\" mechanism={{rows:[{label:\"Saldo de hoje\",value:\"R$ 5.340,00\"},{label:\"Contas a pagar\",value:\"− R$ 3.200,00\"}]}} /&gt;</code></pre>"
      },
      {
        "id": "mechanism",
        "title": "Mechanism",
        "html": "<div class=\"component-example\" data-component-example=\"Mechanism\"></div><p>data · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Mechanism } from \"@inteiro/react\";\n&lt;Mechanism rows={[{label:\"Contas fixas\",value:\"R$ 2.900\"},{label:\"Parcela nova\",value:\"R$ 250\"}]} total={{label:\"Previsto\",value:\"R$ 3.150\"}} note=\"Não inclui viagens.\" /&gt;</code></pre>"
      },
      {
        "id": "reading",
        "title": "Reading",
        "html": "<div class=\"component-example\" data-component-example=\"Reading\"></div><p>data · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Reading } from \"@inteiro/react\";\n&lt;Reading conclusion=\"A causa provável é o último deploy.\" sources={{agree:2,total:3}} previous={{conclusion:\"A suspeita era a rede\",changed:\"Chegou o log do deploy\"}} unknown=\"Se o banco ficou lento\" onDisagree={contestar} /&gt;</code></pre>"
      },
      {
        "id": "datatable",
        "title": "DataTable",
        "html": "<div class=\"component-example\" data-component-example=\"DataTable\"></div><p>data · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { DataTable } from \"@inteiro/react\";\n&lt;DataTable title=\"Projetos\" caption=\"Projetos\" rows={[{id:\"1\",name:\"Inteiro\",items:12}]} rowKey=\"id\" columns={[{key:\"name\",label:\"Nome\"},{key:\"items\",label:\"Itens\"}]} selection={{selected,onChange:setSelected}} bulkActions={&lt;Button variant=\"secondary\"&gt;Arquivar&lt;/Button&gt;} status=\"ready\" /&gt;</code></pre>"
      },
      {
        "id": "monthcalendar",
        "title": "MonthCalendar",
        "html": "<div class=\"component-example\" data-component-example=\"MonthCalendar\"></div><p>data · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { MonthCalendar } from \"@inteiro/react\";\n&lt;MonthCalendar month=\"2027-01\" onMonthChange={setMonth} items={[{id:\"1\",date:\"2027-01-12\",time:\"18:00\",label:\"Vídeo novo\",status:\"Agendado\",href:\"/videos/1\"}]} /&gt;</code></pre>"
      },
      {
        "id": "chart",
        "title": "Chart",
        "html": "<div class=\"component-example\" data-component-example=\"Chart\"></div><p>data · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { Chart } from \"@inteiro/react\";\n&lt;Chart title=\"Entregas\" kind=\"bar\" data={[{label:\"Outubro\",value:12}]} /&gt;</code></pre>"
      },
      {
        "id": "dotchart",
        "title": "DotChart",
        "html": "<div class=\"component-example\" data-component-example=\"DotChart\"></div><p><strong>Quando usar:</strong> Como foi cada item, por grupo ou rodada. Poucos grupos e muitos itens. Com muitas opções de nome longo, use StripChart.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { DotChart } from \"@inteiro/react/charts\";\n&lt;DotChart title=\"Como foi cada vídeo?\" description=\"Um vídeo na rodada 1, com 34 visualizações.\" columns={[{id:\"g1\",label:\"Rodada 1\"}]} items={[{id:\"v1\",label:\"V01\",column:\"g1\",value:34}]} table={{columns:[\"Vídeo\",\"Visualizações\"],rows:[[\"V01\",34]]}} /&gt;</code></pre>"
      },
      {
        "id": "stripchart",
        "title": "StripChart",
        "html": "<div class=\"component-example\" data-component-example=\"StripChart\"></div><p><strong>Quando usar:</strong> Qual opção rendeu mais. Muitas opções com nome longo, uma fileira para cada. Mostra o que aconteceu; para saber se a diferença é firme, use IntervalChart.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { StripChart } from \"@inteiro/react/charts\";\n&lt;StripChart title=\"O que rendeu mais?\" description=\"Pergunta direta, um vídeo com 34 visualizações.\" rows={[{id:\"pergunta\",label:\"Pergunta direta\"}]} items={[{id:\"v1\",label:\"V01\",row:\"pergunta\",value:34}]} table={{columns:[\"Vídeo\",\"Visualizações\"],rows:[[\"V01\",34]]}} /&gt;</code></pre>"
      },
      {
        "id": "intervalchart",
        "title": "IntervalChart",
        "html": "<div class=\"component-example\" data-component-example=\"IntervalChart\"></div><p><strong>Quando usar:</strong> A diferença é de verdade? Efeito com margem, contra a linha de igual. Recebe os números prontos; não calcula estatística.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { IntervalChart } from \"@inteiro/react/charts\";\n&lt;IntervalChart title=\"Dá para confiar?\" description=\"Pergunta direta: 1,4 vez, de 0,7 a 2,6.\" items={[{id:\"pergunta\",label:\"Pergunta direta\",effect:1.4,low:0.7,high:2.6,verdict:\"none\"}]} table={{columns:[\"Abertura\",\"Efeito\",\"De\",\"Até\"],rows:[[\"Pergunta direta\",1.4,0.7,2.6]]}} /&gt;</code></pre>"
      },
      {
        "id": "linechart",
        "title": "LineChart",
        "html": "<div class=\"component-example\" data-component-example=\"LineChart\"></div><p><strong>Quando usar:</strong> Como evoluiu. Até 3 séries, ou mais com uma em destaque e as outras neutras. Acima de 4 sem destaque, use SmallMultiples.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { LineChart } from \"@inteiro/react/charts\";\n&lt;LineChart title=\"O canal está melhorando?\" description=\"Subiu de 30 para 41.\" series={[{id:\"canal\",label:\"Canal\",points:[{x:\"G1\",y:30},{x:\"G2\",y:41}]}]} table={{columns:[\"Rodada\",\"Canal\"],rows:[[\"G1\",30]]}} /&gt;</code></pre>"
      },
      {
        "id": "eventtimeline",
        "title": "EventTimeline",
        "html": "<div class=\"component-example\" data-component-example=\"EventTimeline\"></div><p><strong>Quando usar:</strong> O que mudou depois de quê. Itens por data, com eventos numerados. Mostra sequência, não causa.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { EventTimeline } from \"@inteiro/react/charts\";\n&lt;EventTimeline title=\"O que veio depois da mudança?\" description=\"Um vídeo antes da legenda maior.\" items={[{id:\"v1\",label:\"V01\",date:\"2026-12-14\",value:34}]} events={[{date:\"2026-12-15\",label:\"Legenda maior\",changes:[\"De 42 para 56\"]}]} table={{columns:[\"Vídeo\",\"Data\",\"Visualizações\"],rows:[[\"V01\",\"14/12\",34]]}} /&gt;</code></pre>"
      },
      {
        "id": "smallmultiples",
        "title": "SmallMultiples",
        "html": "<div class=\"component-example\" data-component-example=\"SmallMultiples\"></div><p><strong>Quando usar:</strong> O mesmo desenho por grupo, na mesma escala. Use acima de 4 séries. Escala própria (sharedScale={false}) só quando o formato importa mais que a altura.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { SmallMultiples } from \"@inteiro/react/charts\";\n&lt;SmallMultiples title=\"Como cada opção cresce?\" description=\"Um quadro por opção, na mesma escala.\" series={[{id:\"manha\",label:\"Manhã\",points:[{x:\"G1\",y:30},{x:\"G2\",y:41}]},{id:\"noite\",label:\"Noite\",points:[{x:\"G1\",y:28},{x:\"G2\",y:26}]}]} table={{columns:[\"Rodada\",\"Manhã\",\"Noite\"],rows:[[\"G1\",30,28]]}} /&gt;</code></pre>"
      },
      {
        "id": "stagechart",
        "title": "StageChart",
        "html": "<div class=\"component-example\" data-component-example=\"StageChart\"></div><p><strong>Quando usar:</strong> Em que etapa se perde. Cada etapa tem escala própria e faixa normal ao fundo. Até 6 opções.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { StageChart } from \"@inteiro/react/charts\";\n&lt;StageChart title=\"Onde se perde gente?\" description=\"Pergunta direta: 63% passam do início.\" stages={[{id:\"inicio\",label:\"Passaram do início\",unit:\"%\",normal:{low:55,high:72}}]} items={[{id:\"pergunta\",label:\"Pergunta direta\",values:{inicio:63}}]} table={{columns:[\"Abertura\",\"Passaram do início\"],rows:[[\"Pergunta direta\",63]]}} /&gt;</code></pre>"
      },
      {
        "id": "matrixchart",
        "title": "MatrixChart",
        "html": "<div class=\"component-example\" data-component-example=\"MatrixChart\"></div><p><strong>Quando usar:</strong> O que há em cada combinação de duas listas. quantity: quantos itens; coverage: o que falta testar; check: esperado contra obtido. A cor mostra quantidade, nunca resultado.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { MatrixChart } from \"@inteiro/react/charts\";\n&lt;MatrixChart title=\"O que já foi testado?\" description=\"Pergunta direta com narradora: 6 vídeos.\" mode=\"coverage\" rows={[{id:\"pergunta\",label:\"Pergunta direta\"}]} columns={[{id:\"narradora\",label:\"Narradora\"}]} cells={[{row:\"pergunta\",column:\"narradora\",count:6}]} table={{columns:[\"Abertura\",\"Voz\",\"Vídeos\"],rows:[[\"Pergunta direta\",\"Narradora\",6]]}} /&gt;</code></pre>"
      },
      {
        "id": "chancebars",
        "title": "ChanceBars",
        "html": "<div class=\"component-example\" data-component-example=\"ChanceBars\"></div><p><strong>Quando usar:</strong> Qual a chance de cada opção, em linguagem comum: 7 em cada 10. Aceita antes e depois. Não use para resultado medido.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { ChanceBars } from \"@inteiro/react/charts\";\n&lt;ChanceBars title=\"Em qual opção apostar?\" description=\"Narradora, 7 em cada 10.\" highlight=\"narradora\" items={[{id:\"narradora\",label:\"Narradora\",chance:0.72},{id:\"narrador\",label:\"Narrador\",chance:0.28}]} table={{columns:[\"Voz\",\"Chance\"],rows:[[\"Narradora\",\"72%\"]]}} /&gt;</code></pre>"
      },
      {
        "id": "sampleprogress",
        "title": "SampleProgress",
        "html": "<div class=\"component-example\" data-component-example=\"SampleProgress\"></div><p><strong>Quando usar:</strong> Quanto falta para concluir ou comparar. Casas até 12; acima disso, barra com a meta marcada. Para tarefa em andamento, use Progress.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { SampleProgress } from \"@inteiro/react/charts\";\n&lt;SampleProgress title=\"Quanto falta para comparar?\" description=\"Pergunta direta: 3 de 5.\" items={[{id:\"pergunta\",label:\"Pergunta direta\",current:3,target:5}]} table={{columns:[\"Abertura\",\"Medidos\",\"Mínimo\"],rows:[[\"Pergunta direta\",3,5]]}} /&gt;</code></pre>"
      },
      {
        "id": "scatterchart",
        "title": "ScatterChart",
        "html": "<div class=\"component-example\" data-component-example=\"ScatterChart\"></div><p><strong>Quando usar:</strong> Dois valores andam juntos? Um ponto por item, com o valor do meio dos dois lados e nome nos quatro cantos.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { ScatterChart } from \"@inteiro/react/charts\";\n&lt;ScatterChart title=\"Quem apareceu muito foi assistido?\" description=\"V01: 34 visualizações, 58% assistidos.\" x={{label:\"Visualizações\"}} y={{label:\"Quanto assistiram (%)\"}} items={[{id:\"v1\",label:\"V01\",x:34,y:58}]} table={{columns:[\"Vídeo\",\"Visualizações\",\"Assistiram (%)\"],rows:[[\"V01\",34,58]]}} /&gt;</code></pre>"
      },
      {
        "id": "sparkline",
        "title": "Sparkline",
        "html": "<div class=\"component-example\" data-component-example=\"Sparkline\"></div><p><strong>Quando usar:</strong> Para onde vai, dentro de uma célula de tabela ou indicador. Sem eixo, com o último valor escrito. Para ler valores, use LineChart.</p><p>data · Figura nomeada pelo título, com resumo para leitor de tela e tabela com os mesmos números. Uma parada de Tab: setas, Home e End andam entre as marcas; Enter abre o link; Esc fecha a dica. Grupo pela forma, não pela cor; null é “sem dado”, nunca zero.</p><pre tabindex=\"0\"><code>import { Sparkline } from \"@inteiro/react/charts\";\n&lt;Sparkline title=\"Visualizações por rodada\" description=\"Subiu de 30 para 84.\" series={[{id:\"canal\",label:\"Canal\",points:[{x:\"G1\",y:30},{x:\"G2\",y:84}]}]} /&gt;</code></pre>"
      },
      {
        "id": "pagetemplate",
        "title": "PageTemplate",
        "html": "<div class=\"component-example\" data-component-example=\"PageTemplate\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { PageTemplate } from \"@inteiro/react\";\n&lt;PageTemplate title=\"Projeto\"&gt;&lt;Card&gt;Conteúdo&lt;/Card&gt;&lt;/PageTemplate&gt;</code></pre>"
      },
      {
        "id": "appshell",
        "title": "AppShell",
        "html": "<div class=\"component-example\" data-component-example=\"AppShell\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { AppShell } from \"@inteiro/react\";\n&lt;AppShell title=\"Inteiro\" navigation={[{href:\"/\",label:\"Início\"}]}&gt;&lt;h1&gt;Projeto&lt;/h1&gt;&lt;/AppShell&gt;</code></pre>"
      },
      {
        "id": "systemshell",
        "title": "SystemShell",
        "html": "<div class=\"component-example\" data-component-example=\"SystemShell\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { SystemShell } from \"@inteiro/react\";\n&lt;SystemShell brand=\"Usina\" pageContext={{area:\"Trabalho\",title:\"Filas\"}} groups={[{label:\"Trabalho\",items:[{href:\"/filas\",label:\"Filas\",current:true}]}]}&gt;&lt;PageTemplate title=\"Filas\"&gt;Conteúdo&lt;/PageTemplate&gt;&lt;/SystemShell&gt;</code></pre>"
      },
      {
        "id": "logintemplate",
        "title": "LoginTemplate",
        "html": "<div class=\"component-example\" data-component-example=\"LoginTemplate\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { LoginTemplate } from \"@inteiro/react\";\n&lt;LoginTemplate onSubmit={authenticate} brand=\"Usina\" description=\"Use sua conta da Usina.\" failure={failure} remember forgotHref=\"/esqueci\" /&gt;</code></pre>"
      },
      {
        "id": "signuptemplate",
        "title": "SignupTemplate",
        "html": "<div class=\"component-example\" data-component-example=\"SignupTemplate\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { SignupTemplate } from \"@inteiro/react\";\n&lt;SignupTemplate onSubmit={createAccount} brand=\"Usina\" loginHref=\"/entrar\" /&gt;</code></pre>"
      },
      {
        "id": "forgotpasswordtemplate",
        "title": "ForgotPasswordTemplate",
        "html": "<div class=\"component-example\" data-component-example=\"ForgotPasswordTemplate\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { ForgotPasswordTemplate } from \"@inteiro/react\";\n&lt;ForgotPasswordTemplate onSubmit={sendLink} brand=\"Usina\" loginHref=\"/entrar\" /&gt;</code></pre>"
      },
      {
        "id": "newpasswordtemplate",
        "title": "NewPasswordTemplate",
        "html": "<div class=\"component-example\" data-component-example=\"NewPasswordTemplate\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { NewPasswordTemplate } from \"@inteiro/react\";\n&lt;NewPasswordTemplate onSubmit={savePassword} brand=\"Usina\" email={email} loginHref=\"/entrar\" /&gt;</code></pre>"
      },
      {
        "id": "verifycodetemplate",
        "title": "VerifyCodeTemplate",
        "html": "<div class=\"component-example\" data-component-example=\"VerifyCodeTemplate\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { VerifyCodeTemplate } from \"@inteiro/react\";\n&lt;VerifyCodeTemplate onSubmit={confirmCode} onResend={sendCode} brand=\"Usina\" /&gt;</code></pre>"
      },
      {
        "id": "accessframe",
        "title": "AccessFrame",
        "html": "<div class=\"component-example\" data-component-example=\"AccessFrame\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { AccessFrame } from \"@inteiro/react\";\n&lt;AccessFrame brand=\"Usina\" title=\"Aceitar convite\" aside={&lt;Card title=\"Projetos\"&gt;12 em andamento&lt;/Card&gt;}&gt;&lt;Button&gt;Aceitar&lt;/Button&gt;&lt;/AccessFrame&gt;</code></pre>"
      },
      {
        "id": "dashboardtemplate",
        "title": "DashboardTemplate",
        "html": "<div class=\"component-example\" data-component-example=\"DashboardTemplate\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { DashboardTemplate } from \"@inteiro/react\";\n&lt;DashboardTemplate title=\"Operação\" metrics={[{label:\"Latência p95\",value:\"18 ms\",mechanism:[{label:\"Comparado com\",value:\"20,5 ms nas 24h anteriores\"}]},{label:\"Fila\",value:\"0\"}]} data={[{label:\"Hoje\",value:12}]} /&gt;</code></pre>"
      },
      {
        "id": "masterdetailtemplate",
        "title": "MasterDetailTemplate",
        "html": "<div class=\"component-example\" data-component-example=\"MasterDetailTemplate\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { MasterDetailTemplate } from \"@inteiro/react\";\n&lt;MasterDetailTemplate title=\"Projetos\" list={&lt;List items={[\"Inteiro\"]} /&gt;} detail={&lt;Card&gt;Detalhes&lt;/Card&gt;} /&gt;</code></pre>"
      },
      {
        "id": "settingstemplate",
        "title": "SettingsTemplate",
        "html": "<div class=\"component-example\" data-component-example=\"SettingsTemplate\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { SettingsTemplate } from \"@inteiro/react\";\n&lt;SettingsTemplate&gt;&lt;Switch label=\"Avisos\" /&gt;&lt;/SettingsTemplate&gt;</code></pre>"
      },
      {
        "id": "datatemplate",
        "title": "DataTemplate",
        "html": "<div class=\"component-example\" data-component-example=\"DataTemplate\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { DataTemplate } from \"@inteiro/react\";\n&lt;DataTemplate rows={[{id:\"1\",name:\"Inteiro\",status:\"Ativo\"}]} /&gt;</code></pre>"
      },
      {
        "id": "emptystate",
        "title": "EmptyState",
        "html": "<div class=\"component-example\" data-component-example=\"EmptyState\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { EmptyState } from \"@inteiro/react\";\n&lt;EmptyState description=\"Crie o primeiro projeto.\" /&gt;</code></pre>"
      },
      {
        "id": "errortemplate",
        "title": "ErrorTemplate",
        "html": "<div class=\"component-example\" data-component-example=\"ErrorTemplate\"></div><p>templates · Usar nome acessível e HTML semântico. Foco visível, textos dinâmicos e suporte a dir=\"rtl\".</p><pre tabindex=\"0\"><code>import { ErrorTemplate } from \"@inteiro/react\";\n&lt;ErrorTemplate code=\"404\" /&gt;</code></pre>"
      }
    ]
  }
];
