// Seções 3D e 2D da documentação: catálogo animado e guia de uso. Uma fonte para os dois idiomas.
// Os itens vêm de @inteiro/motion, pela cópia gerada objetos-data.js. A animação fica em ../objetos.js.
import { esc } from "./format.js";
import { arquivosDeObjeto, codigoDeObjeto, gruposDeTemas, objetos, opcoesDeObjeto, slug, temas } from "./objetos-data.js";

const OPCOES_EN = {
  texto: "Replaces the object's text. Lists use the same separator as the default value (/, ; or :).",
  valor: "Replaces the number: percentage, price, amount.",
  tema: "Background and outline. noite has a light outline, for dark backgrounds.",
  cores: "Replaces palette colors by role: principal, destaque, apoio, ouro, azul, perigo, corpo, metal…",
  fundo: "false makes the background transparent, to overlay on video.",
  velocidade: "1 is the normal pace; 0.5 takes twice as long.",
  giro: "Rotates the object around the vertical axis.",
  inclinacao: "Camera height: 0 looks straight ahead, 60 looks from above.",
  aproximar: "1 frames the whole object; 1.5 moves closer.",
  proporcao: "Width divided by height: 16/9, 1, 9/16. The default is 4/3.",
  imagemA: "Image of the first scene, in transitions.",
  imagemB: "Image of the second scene, in transitions.",
};
const TIPOS_EN = { texto: "text", "número": "number", graus: "degrees", "endereço": "URL", "verdadeiro | falso": "true | false", "objeto { papel: cor }": "object { role: color }" };
const code = (value) => `<span class="in-voice-machine">${esc(value)}</span>`;

const bloco = (t, titulo, fonte) =>
  `<figure class="code"><figcaption><span class="in-voice-machine">${esc(titulo)}</span><button type="button" class="copy" data-copy>${t("Copiar", "Copy")}</button></figcaption><pre tabindex="0"><code>${esc(fonte.trim())}</code></pre></figure>`;
const tabela = (cabeca, linhas) =>
  `<div class="table-wrap"><table><thead><tr>${cabeca.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${linhas.map((l) => `<tr>${l.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

const DIM = {
  "3d": { nome: ["Objetos 3D", "3D objects"], exemplo: "3d-tecnologia-pente-de-memoria", um: ["objeto 3D", "3D object"] },
  "2d": { nome: ["Elementos 2D", "2D elements"], exemplo: "2d-geral-barras-verticais", um: ["elemento 2D", "2D element"] },
};
const doTema = (d, tema) => objetos.filter((o) => o.dimensao === d && o.tema === tema);
/** Nome curto do item no endereço: #/3d/fisica/pendulo-de-newton abre o painel dele. */
export const nomeNoEndereco = (o) => o.id.slice(o.dimensao.length + o.tema.length + 2);
export const enderecoDeObjeto = (o) => `#/${o.dimensao}/${o.tema}/${nomeNoEndereco(o)}`;
export const temaDaPagina = (locale, tema) => (locale === "en" ? temas[tema].en : temas[tema].nome);

const simples = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const PALHA = new Map(objetos.map((o) => [o.id, { nome: simples(o.nome), tudo: simples([o.nome, o.uso, o.movimento, o.categoria, temas[o.tema].nome, temas[o.tema].en, o.id].join(" ")) }]));
/** Itens que têm todas as palavras da busca; quem tem no nome vem primeiro. */
export function buscaObjetos(texto, itens = objetos) {
  const palavras = simples(texto).split(/\s+/).filter(Boolean);
  if (!palavras.length) return [...itens];
  const noNome = (o) => palavras.filter((p) => PALHA.get(o.id).nome.includes(p)).length;
  return itens.filter((o) => palavras.every((p) => PALHA.get(o.id).tudo.includes(p))).map((o) => [o, noNome(o)]).sort((a, b) => b[1] - a[1]).map(([o]) => o);
}

/** Cartões de uma lista de itens. A página os cria ao abrir, para o HTML da documentação não crescer com o catálogo. */
export const cartoesDeObjeto = (itens, { comTema = false, locale = "pt-BR" } = {}) => itens
  .map((o) => `<li><button type="button" class="obj-cartao" data-obj="${o.id}" data-obj-vivo="${o.id}" aria-haspopup="dialog"><span class="obj-tela" aria-hidden="true"></span><span class="obj-nome" lang="pt-BR">${esc(o.nome)}</span><span class="obj-movimento" lang="pt-BR">${esc(o.movimento)}</span>${comTema ? `<span class="obj-origem">${esc(temaDaPagina(locale, o.tema))}</span>` : ""}</button></li>`)
  .join("");

const barra = (t, rotulo) => `<div class="obj-filtros">
    <label class="in-field"><span class="in-field__label">${rotulo}</span><input class="in-input" type="search" data-obj-busca autocomplete="off" /></label>
    <label class="in-field"><span class="in-field__label">${t("Paleta", "Palette")}</span><select class="in-input" data-obj-paleta><option value="papel">${t("Papel", "Paper")}</option><option value="noite">${t("Noite", "Night")}</option><option value="violeta">${t("Violeta", "Violet")}</option></select></label>
    <button type="button" class="in-button in-button--secondary" data-obj-pausa aria-pressed="false">${t("Pausar", "Pause")}</button>
  </div>
  <p class="obj-contagem" data-obj-contagem role="status"></p>
  <p class="in-field-help" data-obj-erro role="alert" hidden></p>`;

/** Índice da dimensão: temas agrupados, com capa animada, e busca em todos eles. */
function indice(d, t) {
  const total = objetos.filter((o) => o.dimensao === d).length;
  const grupos = Object.entries(gruposDeTemas).map(([grupo, g]) => `<section class="obj-grupo"><h3 id="grupo-${grupo}">${t(g.nome, g.en)}</h3><ul class="obj-grade obj-grade--temas">${Object.entries(temas)
    .filter(([, tema]) => tema.grupo === grupo)
    .map(([id, tema]) => {
      const itens = doTema(d, id);
      return `<li><a class="obj-cartao" href="#/${d}/${id}" data-obj-vivo="${d}-${id}-${tema.capa[d]}"><span class="obj-tela" aria-hidden="true"></span><span class="obj-nome">${t(tema.nome, tema.en)} <span class="obj-total">${itens.length}</span></span><span class="obj-movimento" lang="pt-BR">${esc([...new Set(itens.map((o) => o.categoria))].join(", "))}</span></a></li>`;
    })
    .join("")}</ul></section>`);
  return `<p>${t(
    `São ${total} itens animados em ${Object.keys(temas).length} temas. Escolha um tema ou busque em todos. Cada item abre um painel para mudar texto, cores e ritmo e copiar o código já com as suas escolhas.`,
    `${total} animated items in ${Object.keys(temas).length} themes. Pick a theme or search them all. Each item opens a panel to change text, colors and pace, and copy the code with your choices applied. Item names are in Portuguese because they form the ids.`,
  )} <a href="#/${d}/usage">${t("Como usar", "How to use")}</a>.</p>
<div class="obj-catalogo" data-obj-catalogo="${d}">
  ${barra(t, t("Buscar em todos os temas", "Search all themes"))}
  <ul class="obj-grade" data-obj-resultados hidden></ul>
  <p data-obj-vazio hidden>${t("Nenhum item com essa busca. Tente outra palavra ou apague a busca para ver os temas.", "No items match. Try another word, or clear the search to see the themes.")}</p>
  <div class="obj-temas" data-obj-temas>${grupos.join("")}</div>
</div>`;
}

/** Página de um tema: uma grade por categoria, preenchida ao abrir. */
function paginaDeTema(d, tema, t) {
  const categorias = [...new Set(doTema(d, tema).map((o) => o.categoria))];
  return `<div class="obj-catalogo" data-obj-catalogo="${d}" data-obj-tema="${tema}">
  ${barra(t, t("Buscar neste tema", "Search this theme"))}
  ${categorias.map((c) => `<section class="obj-categoria" data-obj-categoria="${esc(c)}"><h3 id="categoria-${slug(c)}" lang="pt-BR">${esc(c)}</h3><ul class="obj-grade"></ul></section>`).join("")}
  <p data-obj-vazio hidden>${t("Nenhum item deste tema com essa busca.", "No items in this theme match.")}</p>
  <p><a href="#/${d}/catalog">${t("Buscar em todos os temas", "Search all themes")}</a></p>
</div>`;
}

function uso(d, t) {
  const { exemplo } = DIM[d], c = codigoDeObjeto(exemplo), tresD = d === "3d", api = tresD ? "InteiroObjetos3D" : "InteiroObjetos2D";
  return [
    { id: "importar", title: t("Importar", "Import"), html: `<p>${t(
      "A CLI copia para o seu projeto os motores, os desenhos, a fonte Recursive e, no 3D, a cópia fixada do Three.js. Nada é carregado de CDN. O pacote ainda não está no registro público: instale @inteiro/cli a partir do repositório do IDS.",
      "The CLI copies the engines, the drawings, the Recursive font and, for 3D, the pinned copy of Three.js into your project. Nothing loads from a CDN. The package is not on the public registry yet: install @inteiro/cli from the IDS repository.",
    )} <a href="#/start/setup">${t("Como instalar", "How to install")}</a>.</p>${bloco(t, t("Terminal: só os objetos", "Terminal: objects only"), "npx inteiro motion init --out public --so-objetos")}<p>${t(
      "Depois, carregue os arquivos nesta ordem. Do catálogo, basta o arquivo do tema que você usa.",
      "Then load the files in this order. From the catalog, you only need the file for the theme you use.",
    )}</p>${bloco(t, "HTML", c.importar)}<p>${t("Sem npm, baixe os arquivos por aqui e guarde na pasta assets, com os mesmos subcaminhos. As duas fontes vão em assets/fonts.", "Without npm, download the files here and keep them in the assets folder, with the same subpaths. The two fonts go in assets/fonts.")}</p><ul>${["inteiro-brand.css", ...arquivosDeObjeto[d]].map((a) => `<li><a href="/apps/demo/kit/${a}" download>${a}</a></li>`).join("")}${["recursive-latin-full-normal.woff2", "recursive-latin-ext-full-normal.woff2"].map((f) => `<li><a href="/packages/composition/fonts/${f}" download>fonts/${f}</a></li>`).join("")}</ul>` },
    { id: "personalizar", title: t("Personalizar", "Customize"), html: `<p>${t(
      "As escolhas vão no segundo argumento de criar. O que você não informa fica no padrão do item.",
      "Your choices go in the second argument of criar. Anything you leave out keeps the item's default.",
    )}</p>${bloco(t, "JavaScript", `const objeto = ${api}.criar("${exemplo}", {\n  ${tresD ? 'texto: "16 GB",\n  tema: "noite",\n  giro: -40,' : 'texto: "20;45;80",\n  tema: "noite",\n  proporcao: 16 / 9,'}\n  velocidade: 0.8,\n  cores: { principal: "teal" },\n});`)}${tabela(
      [t("Opção", "Option"), t("Tipo", "Type"), t("O que muda", "What it changes")],
      opcoesDeObjeto.filter((o) => o.em.includes(d)).map((o) => [`<span class="obj-opcao">${code(o.id)}</span>`, esc(t(o.tipo, TIPOS_EN[o.tipo] ?? o.tipo)), esc(t(o.para, OPCOES_EN[o.id]))]),
    )}<p>${t(
      "texto e valor só existem em itens que mostram texto ou número. O painel de cada item no catálogo mostra o valor padrão e o que ele aceita.",
      "texto and valor only exist on items that show text or a number. Each item's panel in the catalog shows its default value and what it accepts.",
    )}</p>` },
    { id: "pagina", title: t("Implementar numa página", "Use on a page"), html: `<p>${t(
      "criar monta o item uma vez. pintar desenha o instante que você pedir, em segundos: o mesmo instante dá sempre o mesmo quadro.",
      "criar builds the item once. pintar draws the moment you ask for, in seconds: the same moment always gives the same frame.",
    )}</p>${bloco(t, "HTML", c.pagina)}<p>${t(
      `Ao tirar o item da página, chame ${code("objeto.destruir()")}. Mantenha um botão de pausa quando a animação passar de cinco segundos.`,
      `When you remove the item from the page, call ${code("objeto.destruir()")}. Keep a pause button when the animation runs longer than five seconds.`,
    )}</p>` },
    { id: "video", title: t("Implementar num vídeo", "Use in a video"), html: `<p>${t(
      "No kit HyperFrames, cada item vira uma composição com nome próprio, então o mesmo vídeo pode ter vários.",
      "In the HyperFrames kit, each item becomes a composition with its own name, so one video can hold several.",
    )}</p>${bloco(t, "Terminal", c.cli)}${bloco(t, "index.html", c.video)}<p>${t(
      `Com ${code('"fundo": false')} o item fica sobre a gravação. Com ${code('"repetir": true')} a animação recomeça a cada quatro segundos até o fim da cena.`,
      `With ${code('"fundo": false')} the item sits over the footage. With ${code('"repetir": true')} the animation restarts every four seconds until the scene ends.`,
    )}</p>` },
    { id: "mcp", title: t("Pedir pelo MCP", "Ask through MCP"), html: `<p>${t(
      "Agentes encontram e usam os itens pela ferramenta inteiro_get_objects. Primeiro a busca, depois o id.",
      "Agents find and use items through the inteiro_get_objects tool. Search first, then ask by id.",
    )}</p>${bloco(t, "inteiro_get_objects", `{ "query": "${tresD ? "memória" : "gráfico barras"}", "dimension": "${d}" }\n\n{ "id": "${exemplo}", "options": { "tema": "noite" } }`)}<p>${t(
      "A resposta por id traz as opções do item e o código de importar, da página e do vídeo, com as opções aplicadas.",
      "The answer by id brings the item's options and the import, page and video code, with the options applied.",
    )}</p>` },
    { id: "cuidados", title: t("Cuidados", "Guidelines"), html: `<ul><li>${t(
      "Violeta marca o ponto de atenção e laranja, a ação que torna real; o resto fica neutro. Outras cores aparecem só quando informam (risco, bandeira, certo e errado) ou são o material real do objeto. Ao trocar cores, mantenha esses papéis.",
      "Violet marks the point of attention and orange the action that makes it real; everything else stays neutral. Other colors appear only when they inform (risk, flags, right and wrong) or are the object's real material. Keep these roles when you change colors.",
    )}</li><li>${t(
      "Digitar, estourar, tremer e piscar existem aqui porque o item representa isso. Os textos e transições da marca seguem a linguagem de movimento, sem esses efeitos.",
      "Typing, bursting, shaking and blinking exist here because the item represents them. Brand text and transitions follow the motion language, without these effects.",
    )} <a href="#/motion/language">${t("Linguagem de movimento", "Motion language")}</a>.</li><li>${t(
      "Os números dos gráficos são de exemplo. Passe os seus em texto ou valor antes de publicar.",
      "Chart numbers are examples. Pass your own in texto or valor before publishing.",
    )}</li></ul>` },
  ];
}

const NOME_EM = { "3d": ["em 3D", "in 3D"], "2d": ["em 2D", "in 2D"] };
const paginas = Object.keys(DIM).flatMap((d) => [
  { id: `${d}/catalog`, menu: ["Catálogo", "Catalog"], title: DIM[d].nome, sections: (t) => [{ id: "temas", title: t("Temas", "Themes"), html: indice(d, t) }],
    lede: d === "3d"
      ? ["Objetos animados, com contorno e sombra em degraus, para vídeo e página.", "Animated objects, outlined and cel-shaded, for video and pages."]
      : ["Elementos planos animados para vídeo e página: texto, gráficos, esquemas, transições e fundos.", "Animated flat elements for video and pages: text, charts, diagrams, transitions and backgrounds."] },
  { id: `${d}/usage`, menu: ["Como usar", "How to use"], title: [`Usar ${DIM[d].nome[0].toLowerCase().replace("3d", "3D").replace("2d", "2D")}`, `Using ${DIM[d].nome[1]}`], sections: (t) => uso(d, t),
    lede: ["Importar, personalizar e implementar um item do catálogo, à mão ou por um agente.", "Import, customize and implement a catalog item, by hand or through an agent."] },
  ...Object.entries(temas).map(([tema, info]) => {
    const n = doTema(d, tema).length;
    return { id: `${d}/${tema}`, menu: [info.nome, info.en], grupo: info.grupo, title: [`${info.nome} ${NOME_EM[d][0]}`, `${info.en} ${NOME_EM[d][1]}`], sections: (t) => [{ id: "itens", title: t("Itens", "Items"), html: paginaDeTema(d, tema, t) }],
      lede: [`${n} ${d === "3d" ? "objetos animados" : "elementos animados"}. Abra um item para personalizar e copiar o código.`, `${n} animated ${d === "3d" ? "objects" : "elements"}. Open an item to customize it and copy the code.`] };
  }),
]);
const build = (en) => paginas.map((p) => p.sections((pt, ingles) => (en ? ingles : pt)));
const pt = build(false), en = build(true);

export const objetoPages = paginas.map((p, i) => ({ id: p.id, title: p.title[0], titleEn: p.title[1], lede: p.lede[0], ledeEn: p.lede[1], status: "novo", source: "@inteiro/motion · packages/motion/", keywords: ["objeto", "animação", "vídeo", "three.js", "svg", p.id.slice(0, 2)], sections: pt[i] }));
export const objetoEnglishSections = Object.fromEntries(paginas.map((p, i) => [p.id, en[i]]));
/** Itens do menu de uma dimensão. `divisao` abre um subtítulo antes do primeiro tema de cada grupo. */
export const menuDeObjetos = (d) => {
  let atual = "";
  return paginas.filter((p) => p.id.startsWith(`${d}/`)).map((p) => {
    const g = p.grupo && p.grupo !== atual ? gruposDeTemas[p.grupo] : null;
    if (g) atual = p.grupo;
    return { id: p.id, label: p.menu[0], labelEn: p.menu[1], ...(g ? { divisao: g.nome, divisaoEn: g.en } : {}) };
  });
};
