import { readFileSync, writeFileSync } from "node:fs";
import { COMPONENTS } from "../packages/agent-core/src/library.ts";
import { build, transform } from "esbuild";
import { format } from "prettier";
import { loadExamples } from "./lib/examples.mjs";
import { PAGES, WHEN_EN, WORDS_EN } from "./lib/catalog.mjs";
import ts from "typescript";
import { resolve } from "node:path";
const entries = [
  "packages/react/src/index.ts",
  "packages/react/src/charts/index.ts",
];
const program = ts.createProgram(entries, {
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
  allowImportingTsExtensions: true,
  noEmit: true,
  skipLibCheck: true,
  strict: true,
});
const checker = program.getTypeChecker();
const apiProps = {};
for (const [source, exported] of entries.flatMap((entry) => {
  const file = program.getSourceFile(resolve(entry));
  return checker
    .getExportsOfModule(checker.getSymbolAtLocation(file))
    .map((symbol) => [file, symbol]);
})) {
  const signature = checker
    .getTypeOfSymbolAtLocation(exported, source)
    .getCallSignatures()[0];
  const parameter = signature?.getParameters()[0];
  if (!parameter) continue;
  const type = checker.getTypeOfSymbolAtLocation(parameter, source);
  apiProps[exported.name] = type
    .getProperties()
    .filter((prop) =>
      prop.declarations?.some((d) =>
        d
          .getSourceFile()
          .fileName.replaceAll("\\", "/")
          .includes("/packages/react/src/"),
      ),
    )
    .map((prop) => ({
      name: prop.name,
      required: !(prop.flags & ts.SymbolFlags.Optional),
      type: checker.typeToString(
        checker.getTypeOfSymbolAtLocation(prop, source),
        undefined,
        ts.TypeFormatFlags.NoTruncation,
      ),
    }));
}
writeFileSync(
  "packages/agent-core/src/component-props.json",
  JSON.stringify(apiProps, null, 2) + "\n",
);
const components = COMPONENTS.map((c) => ({
  ...c,
  props: apiProps[c.name] ?? [],
}));
const table = (c) =>
  c.props.length
    ? "| Prop | Obrigatória | Tipo |\n|---|---|---|\n" +
      c.props
        .map(
          (p) =>
            `| ${p.name} | ${p.required ? "sim" : "não"} | \`${p.type.replaceAll("|", "\\|")}\` |`,
        )
        .join("\n")
    : "Atributos HTML nativos do elemento correspondente.";
const byName = new Map(components.map((c) => [c.name, c]));
const STATE_CODE = {
  DataTableSimple:
    '<DataTable caption="Despesas" rowKey="id" rows={[{id:"1",name:"Aluguel",amount:1250}]} columns={[{key:"name",label:"Despesa"},{key:"amount",label:"Valor"}]} />',
  DataTablePages:
    '<DataTable title="Despesas de janeiro" caption="Despesas de janeiro" searchLabel="Buscar" pageSize={2} rowKey="id" rows={[{id:"1",name:"Aluguel",amount:1250},{id:"2",name:"Internet",amount:99.9},{id:"3",name:"Mercado",amount:1480.35}]} columns={[{key:"name",label:"Despesa"},{key:"amount",label:"Valor"}]} />',
  DataTableLoading:
    '<DataTable title="Despesas de janeiro" caption="Despesas de janeiro" status="loading" rowKey="id" rows={[]} columns={[{key:"name",label:"Despesa"},{key:"amount",label:"Valor"}]} />',
  DataTableEmpty:
    '<DataTable title="Despesas de janeiro" caption="Despesas de janeiro" emptyMessage="Nenhuma despesa em janeiro." rowKey="id" rows={[]} columns={[{key:"name",label:"Despesa"},{key:"amount",label:"Valor"}]} />',
  DataTableFailed:
    '<DataTable title="Despesas de janeiro" caption="Despesas de janeiro" status="failed" failureCause="O servidor não respondeu." onRetry={carregar} rowKey="id" rows={[]} columns={[{key:"name",label:"Despesa"},{key:"amount",label:"Valor"}]} />',
};
const eventsOf = (name) =>
  ({ DataTableFailed: ["in-retry"], DataTablePages: ["in-page"] })[name] ??
  byName.get(name)?.html.events ??
  [];
const WORDS = [
  ...WORDS_EN,
  ["4 de 24, na primeira quinzena", "4 of 24, in the first half of the month"],
  ["Nenhuma despesa em janeiro.", "No expenses in January."],
  ["O servidor não respondeu.", "The server did not respond."],
  ["Despesas de janeiro", "January expenses"],
  ["Marcar como pagas", "Mark as paid"],
  ["R$ 1.349,90", "R$ 1,349.90"],
  ["Despesas", "Expenses"],
  ["Despesa", "Expense"],
  ["Situação", "Status"],
  ["Atrasada", "Overdue"],
  ["Paga", "Paid"],
  ["Aluguel", "Rent"],
  ["Mercado", "Groceries"],
  ["Buscar", "Search"],
  ["Valor", "Amount"],
  ["Cobrança", "Billing"],
  ["Aparece na fatura.", "Shown on the invoice."],
  ["Vencimento", "Due date"],
  ["Descartar", "Discard"],
  ["Planilha", "Spreadsheet"],
  ["Até 20 MB.", "Up to 20 MB."],
  ["Senha", "Password"],
  ["Código", "Code"],
  ["A conexão foi interrompida antes da confirmação.", "The connection was interrupted before confirmation."],
  ["Seções de Dados", "Data sections"],
  ["Fontes", "Sources"],
  ["Saldo previsto", "Expected balance"],
  ["Saldo de hoje", "Balance today"],
  ["Contas a pagar", "Bills due"],
  ["Contas fixas", "Fixed bills"],
  ["Parcela nova", "New installment"],
  ["Previsto", "Expected"],
  ["Não inclui viagens.", "Does not include travel."],
  ["A causa provável é o último deploy.", "The likely cause is the last deploy."],
  ["A suspeita era a rede", "The network was the suspect"],
  ["Chegou o log do deploy", "The deploy log arrived"],
  ["Se o banco ficou lento", "Whether the database slowed down"],
  ["Use sua conta da Usina.", "Use your Usina account."],
  ["ana@exemplo.com", "ana@example.com"],
  ["Aceitar convite", "Accept invitation"],
  ["12 em andamento", "12 in progress"],
  ["Aceitar", "Accept"],
  ["Trabalho", "Work"],
  ["Filas", "Queues"],
  ["Latência p95", "p95 latency"],
  ["Comparado com", "Compared with"],
  ["20,5 ms nas 24h anteriores", "20.5 ms in the previous 24h"],
  ["Fila", "Queue"],
  ["E-mail", "Email"],
].sort((a, b) => b[0].length - a[0].length);
// Só troca texto entre aspas ou entre tags; nome de função fica como está.
const english = (source) =>
  source.replace(/"[^"]*"|>[^<>{}]+</g, (piece) => {
    const text = piece.slice(1, -1);
    const exact = WORDS.find(([pt]) => pt.replaceAll('"', "") === text);
    if (exact) return piece[0] + exact[1].replaceAll('"', "") + piece.at(-1);
    let result = text;
    for (const [pt, en] of WORDS) if (pt.length > 7) result = result.replaceAll(pt, en);
    return piece[0] + result + piece.at(-1);
  });
const pretty = async (source, parser) =>
  (await format(source, { parser, printWidth: 90 })).trim();
const used = (source) =>
  components.map((c) => c.name).filter((name) => new RegExp(`\\b${name}\\b`).test(source));
const reactCode = async (source) => {
  const names = used(source.replace(/"[^"]*"/g, ""));
  const charts = names.filter((name) => byName.get(name).html.type);
  const parts = names.filter((name) => !charts.includes(name));
  const from = (list, path) => (list.length ? `import { ${list.join(", ")} } from "${path}";\n` : "");
  return `${from(parts, "@inteiro/react")}${from(charts, "@inteiro/react/charts")}\n${(await pretty(source, "babel")).replace(/;$/, "")}`;
};
/** O mesmo exemplo como chamada de função, que devolve HTML. `onAlgo` vira `true`: a peça avisa por evento. */
const jsCode = async (name, source, locale) => {
  const opener = { Dialog: "revisar", Drawer: "filtros" }[name];
  if (opener) source = source.replace(" open onClose={() => setOpen(false)}", ` id="${opener}"`);
  const compiled = await transform(source, {
    loader: "jsx",
    jsx: "transform",
    jsxFactory: "el",
    jsxFragment: '""',
    charset: "utf8",
  });
  const code = compiled.code.replaceAll("/* @__PURE__ */ ", "");
  const file = ts.createSourceFile("x.js", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const edits = [];
  const visit = (node) => {
    if (ts.isPropertyAssignment(node) && /^on[A-Z]/.test(node.name.getText())) {
      edits.push([node.initializer.getStart(), node.initializer.end, "true"]);
      return;
    }
    if (ts.isCallExpression(node) && node.expression.getText() === "el") {
      const [type, , ...rest] = node.arguments;
      if (ts.isIdentifier(type))
        edits.push([node.getStart(), node.arguments[1].getStart(), `${type.text}(`]);
      else if (type.getText() === '""') {
        edits.push([node.getStart(), rest[0].getStart(), "["]);
        edits.push([rest.at(-1).end, node.end, "]"]);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  let text = code;
  for (const [from, to, value] of edits.sort((a, b) => b[0] - a[0]))
    text = text.slice(0, from) + value + text.slice(to);
  text = text.replace(/\b([A-Z]\w+)\(null\)/g, "$1()");
  const names = used(text.replace(/"[^"]*"/g, ""));
  if (/\bel\(/.test(text)) names.push("el");
  const events = eventsOf(name).map(
    (event) =>
      `\ndocument.addEventListener("${event}", (event) => {\n  // ${locale === "en" ? "The value comes in" : "O valor vem em"} event.detail\n});`,
  );
  if (opener) names.unshift("Button");
  const body = opener
    ? `const ${locale === "en" ? "button" : "botao"} = Button({ "data-in-open": "${opener}" }, "${locale === "en" ? "Open" : "Abrir"}");\nconst ${locale === "en" ? "dialog" : "janela"} = ${text}`
    : `const html = ${text}`;
  return `import { ${names.join(", ")} } from "@inteiro/design-system/html";\n\n${await pretty(body, "babel")}${events.length ? `\n${events.join("")}` : ""}`;
};
const htmlExamples = await loadExamples("html");
const tidy = (html) =>
  html
    .replace(/(\sdata-in-[a-z-]+|\shidden|\sdisabled|\srequired|\schecked|\sselected|\smultiple)=""/g, "$1")
    .replaceAll(">​<", "><");
const codes = {};
for (const page of PAGES)
  for (const [name] of [...page.items, ...(page.states ?? [])]) {
    const source = STATE_CODE[name] ?? byName.get(name).example;
    const props = byName.get(name)?.props ?? [];
    const entry = { props: props.map((p) => [p.name, p.required, p.type]) };
    for (const locale of ["pt-BR", "en"]) {
      const text = locale === "en" ? english(source) : source;
      const [html, js, react] = await Promise.all([
        pretty(tidy(htmlExamples.render(name, locale, name.toLowerCase())), "html"),
        jsCode(name, text, locale),
        reactCode(text),
      ]);
      entry[locale] = { html, js, react };
    }
    codes[name] = entry;
  }
// Carregado só nas páginas de componentes, junto dos exemplos vivos.
writeFileSync(
  "apps/demo/examples/code.js",
  "// Gerado por scripts/generate-library-docs.mjs\nexport const codes = " +
    JSON.stringify(codes) +
    ";\n",
);

const esc = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const whenEn = new Map(WHEN_EN);
const purpose = (item, en) =>
  (en ? item[4] : item[3]) ?? (en ? whenEn.get(byName.get(item[0]).when) : byName.get(item[0]).when);
const missing = components.filter((c) => PAGES.flatMap((p) => p.items).filter(([name]) => name === c.name).length !== 1);
if (missing.length) throw new Error(`Cada componente aparece uma vez em scripts/lib/catalog.mjs: ${missing.map((c) => c.name)}`);
const block = (item, en, state) =>
  `<p>${esc(purpose(item, en))}</p>${state ? "" : `<p class="component-name"><code>${item[0]}</code></p>`}<div class="component-example" data-component-example="${item[0]}"></div><div class="component-code" data-component-code="${item[0]}"></div>`;
const count = components.length;
const snippet = (language, source) =>
  `<figure class="code"><figcaption><span class="in-voice-machine">${language}</span><button type="button" class="copy" data-copy>Copiar</button></figcaption><pre tabindex="0"><code>${esc(source)}</code></pre></figure>`;
const USE = {
  html: `<link rel="stylesheet" href="/vendor/inteiro/tokens.css">
<link rel="stylesheet" href="/vendor/inteiro/components.css">
<script src="/vendor/inteiro/inteiro.js" defer></script>

<button type="button" class="in-button in-button--primary in-button--md">Salvar</button>`,
  angular: `import { Component, inject } from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser";
import { DataTable } from "@inteiro/design-system/html";

@Component({
  selector: "app-despesas",
  template: \`<div [innerHTML]="tabela" (in-change)="escolher($event)"></div>\`,
})
export class Despesas {
  // O INTEIRO já protege os textos; o aviso do Angular é só para HTML de fora.
  tabela = inject(DomSanitizer).bypassSecurityTrustHtml(
    String(DataTable({ caption: "Despesas", rowKey: "id", rows, columns })),
  );
  escolher(event: Event) {
    console.log((event as CustomEvent).detail);
  }
}`,
  vue: `<script setup>
import { DataTable } from "@inteiro/design-system/html";
const tabela = String(DataTable({ caption: "Despesas", rowKey: "id", rows, columns }));
</script>

<template>
  <div v-html="tabela" @in-change="(event) => escolher(event.detail)" />
</template>`,
  svelte: `<script>
  import { DataTable } from "@inteiro/design-system/html";
  const tabela = String(DataTable({ caption: "Despesas", rowKey: "id", rows, columns }));
</script>

<div onin-change={(event) => escolher(event.detail)}>{@html tabela}</div>`,
  react: `import { DataTable } from "@inteiro/react";

<DataTable caption="Despesas" rowKey="id" rows={rows} columns={columns} />`,
};
const useEn = (text) =>
  text
    .replaceAll("O INTEIRO já protege os textos; o aviso do Angular é só para HTML de fora.", "INTEIRO already escapes text; Angular's warning is about outside HTML.")
    .replaceAll("app-despesas", "app-expenses").replaceAll("Despesas", "Expenses").replaceAll("tabela", "table").replaceAll("escolher", "choose").replaceAll("Salvar", "Save");
const overview = (en) => {
  const t = (pt, english) => (en ? english : pt);
  const code = (language, key) => {
    const html = snippet(language, en ? useEn(USE[key]) : USE[key]);
    return en ? html.replace(">Copiar</button>", ">Copy</button>") : html;
  };
  return [
    {
      id: "lista",
      title: t("Lista completa", "Full list"),
      html: PAGES.map(
        (page) =>
          `<h3 id="lista-${page.id}"><a href="#/components/${page.id}">${t(page.title, page.titleEn)}</a></h3><ul class="component-list">${page.items
            .map((item) => `<li><a href="#/components/${page.id}/${item[0].toLowerCase()}">${t(item[1], item[2])}</a> <code>${item[0]}</code></li>`)
            .join("")}</ul>`,
      ).join(""),
    },
    {
      id: "como-usar",
      title: t("Como usar na sua tecnologia", "How to use it with your technology"),
      html: `<p>${t(
        "Cada exemplo mostra o mesmo componente em três formas. Escolha a que serve ao seu projeto: o resultado na tela é o mesmo.",
        "Each example shows the same component in three forms. Pick the one that fits your project: the result on screen is the same.",
      )}</p><div class="table-wrap"><table><thead><tr><th>${t("Seu projeto", "Your project")}</th><th>${t("Forma", "Form")}</th></tr></thead><tbody>
<tr><td>${t("Página feita no servidor: Java, PHP, Python, htmx", "Server-rendered page: Java, PHP, Python, htmx")}</td><td>HTML</td></tr>
<tr><td>Angular, Vue, Svelte</td><td>${t("Função", "Function")}</td></tr>
<tr><td>React, Next.js</td><td>React</td></tr></tbody></table></div>
<h3 id="uso-html">HTML</h3><p>${t(
        "Copie a marcação do exemplo. O <code>inteiro.js</code> faz a peça funcionar, mesmo quando o HTML chega depois.",
        "Copy the example's markup. <code>inteiro.js</code> makes it work, even when the HTML arrives later.",
      )}</p>${code("html", "html")}
<h3 id="uso-angular">Angular</h3>${code("ts", "angular")}<h3 id="uso-vue">Vue</h3>${code("vue", "vue")}<h3 id="uso-svelte">Svelte</h3>${code("svelte", "svelte")}<h3 id="uso-react">React</h3>${code("tsx", "react")}`,
    },
    {
      id: "avisos",
      title: t("Como a peça avisa o sistema", "How a component tells your system"),
      html: `<p>${t(
        "Em React, use as propriedades, como <code>onChange</code>. Nas outras formas, a peça manda um evento que sobe pela página, e o valor vem em <code>event.detail</code>.",
        "In React, use properties such as <code>onChange</code>. In the other forms, the component sends an event that bubbles up the page, and the value comes in <code>event.detail</code>.",
      )}</p><div class="table-wrap"><table><thead><tr><th>${t("Evento", "Event")}</th><th>${t("Quando", "When")}</th></tr></thead><tbody>${[
        ["in-change", "A escolha mudou: linhas, aba ou seção", "The choice changed: rows, tab or section"],
        ["in-page", "Outra página da lista", "Another page of the list"],
        ["in-month", "Outro mês do calendário", "Another month of the calendar"],
        ["in-open", "Um item do calendário foi aberto", "A calendar item was opened"],
        ["in-save", "Um valor foi editado no lugar. <code>preventDefault()</code> recusa", "A value was edited inline. <code>preventDefault()</code> refuses it"],
        ["in-dismiss", "Um aviso ou marcador foi fechado", "A notice or tag was closed"],
        ["in-retry, in-export", "Pedido de tentar de novo ou baixar uma cópia", "Request to try again or download a copy"],
        ["in-disagree", "A pessoa discordou da leitura", "The person disagreed with the reading"],
        ["in-resend, in-other", "Pedido de outro código ou de outro caminho", "Request for another code or another way"],
        ["in-provider", "Entrada por outro serviço", "Sign-in through another service"],
        ["in-leak", "Pergunta se a senha vazou. Responda com <code>event.detail.reply()</code>", "Asks whether the password leaked. Answer with <code>event.detail.reply()</code>"],
      ]
        .map(([name, pt, english]) => `<tr><td><code>${name}</code></td><td>${t(pt, english)}</td></tr>`)
        .join("")}</tbody></table></div>`,
    },
    {
      id: "fora-da-web",
      title: t("Fora da web", "Outside the web"),
      html: `<p>${t(
        'Estes componentes são para telas web. Aplicativos nativos, como Flutter e Swift, recebem as cores, medidas e textos do INTEIRO como <a href="#/foundations/tokens">tokens</a>, e cada um monta as suas telas. O terminal tem <a href="#/terminal/components">componentes próprios</a>.',
        'These components are for web screens. Native apps, such as Flutter and Swift, receive INTEIRO colors, sizes and type as <a href="#/foundations/tokens">tokens</a>, and each builds its own screens. The terminal has <a href="#/terminal/components">its own components</a>.',
      )}</p>`,
    },
  ];
};
const sections = (page, en) => [
  ...page.items.map((item) => ({ id: item[0].toLowerCase(), title: en ? item[2] : item[1], html: block(item, en) })),
  ...(page.states ?? []).map((item) => ({ id: item[0].toLowerCase(), title: en ? item[2] : item[1], html: block(item, en, true) })),
  ...(page.access
    ? [{ id: "acessibilidade", title: en ? "Accessibility" : "Acessibilidade", html: `<p>${page.access[en ? 1 : 0]}</p>` }]
    : []),
];
const source = "docs/LIBRARY.md · packages/react/src · components.css";
const componentPages = [
  {
    id: "components/overview",
    title: "Visão geral",
    titleEn: "Overview",
    lede: `O mesmo INTEIRO em qualquer tecnologia: ${count} componentes com a mesma aparência, os mesmos estados e o mesmo comportamento em HTML, Angular, Vue, Svelte e React.`,
    ledeEn: `The same INTEIRO in any technology: ${count} components with the same look, states and behavior in HTML, Angular, Vue, Svelte and React.`,
    status: "implementado",
    source,
    sections: overview(false),
  },
  ...PAGES.map((page) => ({
    id: `components/${page.id}`,
    title: page.title,
    titleEn: page.titleEn,
    lede: page.lede,
    ledeEn: page.ledeEn,
    keywords: page.items.map(([name]) => name),
    status: "implementado",
    source,
    sections: sections(page, false),
  })),
];
const componentEnglishSections = {
  "components/overview": overview(true),
  ...Object.fromEntries(PAGES.map((page) => [`components/${page.id}`, sections(page, true)])),
};
const componentNav = componentPages.map(({ id, title, titleEn }) => ({ id, label: title, labelEn: titleEn }));
/** Endereço antigo de cada componente, da época em que ele aparecia em mais de uma página. */
const componentAddress = Object.fromEntries(
  PAGES.flatMap((page) => page.items.map(([name]) => [name.toLowerCase(), `components/${page.id}`])),
);
writeFileSync(
  "apps/demo/content/components.js",
  "// Gerado por scripts/generate-library-docs.mjs\n" +
    Object.entries({ componentPages, componentEnglishSections, componentNav, componentAddress })
      .map(([name, value]) => `export const ${name} = ${JSON.stringify(value, null, 2)};\n`)
      .join(""),
);

const intro = `# Componentes

O que tem em uma tecnologia tem em todas. Cada componente abaixo existe em três formas, com a mesma marcação, os mesmos estados e o mesmo comportamento:

| Seu projeto | Forma | De onde vem |
| --- | --- | --- |
| Página feita no servidor: Java, PHP, Python, htmx | HTML com \`inteiro.js\` | Copie o exemplo do site |
| Angular, Vue, Svelte | Função que devolve HTML, com \`inteiro.js\` | \`@inteiro/design-system/html\` |
| React, Next.js | Componente | \`@inteiro/react\` |

\`tests/html-parity.test.ts\` compara as formas a cada mudança. Todas pedem \`@inteiro/tokens/css\` e \`@inteiro/design-system/css/components\`; os gráficos de análise pedem também \`@inteiro/design-system/css/charts\` ([Gráficos](CHARTS.md)).

Em React, a peça avisa pelas propriedades, como \`onChange\`. Nas outras formas, ela manda um evento que sobe pela página, com o valor em \`event.detail\`. Como ligar em cada tecnologia: [Integrações](INTEGRATIONS.md).

Aplicativos nativos recebem só os tokens. O terminal tem [componentes próprios](terminal/README.md).

\`DatePicker\` e \`TimePicker\` usam os seletores do navegador, que variam por aparelho. Textos são propriedades traduzíveis.

`;
writeFileSync(
  "docs/LIBRARY.md",
  intro +
    PAGES.map(
      (page) =>
        `## ${page.title}\n\n${page.lede}\n\n` +
        page.items
          .map((item) => {
            const c = byName.get(item[0]);
            const code = codes[c.name]["pt-BR"];
            const events = eventsOf(c.name);
            return `### ${c.name}\n\n${item[1]}. ${purpose(item)}\n\n${c.html.type ? `Em HTML: \`data-in-chart="${c.html.type}"\`, com \`charts.css\`.\n\n` : ""}\`\`\`js\n${code.js}\n\`\`\`\n\n\`\`\`tsx\n${code.react}\n\`\`\`\n\n${events.length ? `Eventos fora do React: ${events.map((e) => `\`${e}\``).join(", ")}.\n\n` : ""}${table(c)}\n\n${c.accessibility.join(" ")}\n\nEstados: ${c.states.join(", ")}.\n`;
          })
          .join("\n"),
    ).join("\n"),
);

// Exemplos vivos: React e @inteiro/react num arquivo só, carregado apenas nas páginas que o usam.
await build({
  entryPoints: ["apps/demo/examples/components.jsx"],
  outfile: "apps/demo/examples/components.js",
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  jsx: "automatic",
  legalComments: "none",
  define: { "process.env.NODE_ENV": '"production"' },
  banner: { js: "// Gerado por scripts/generate-library-docs.mjs" },
});
// A imagem do site só serve components.css do design-system: o CSS dos gráficos vai junto dos exemplos.
writeFileSync(
  "apps/demo/examples/charts.css",
  "/* Gerado por scripts/generate-library-docs.mjs */\n" +
    readFileSync("packages/design-system/src/charts.css", "utf8").replaceAll(
      "\r\n",
      "\n",
    ),
);
