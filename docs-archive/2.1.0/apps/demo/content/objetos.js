// Seções 3D e 2D da documentação: catálogo animado e guia de uso. Uma fonte para os dois idiomas.
// Os itens vêm de @inteiro/motion, pela cópia gerada objetos-data.js. A animação fica em ../objetos.js.
import { esc } from "./format.js";
import { arquivosDeObjeto, codigoDeObjeto, objetos, opcoesDeObjeto, slug, temasDeObjeto } from "./objetos-data.js";

const TEMAS_EN = { geral: "General", escrita: "Writing and storytelling", mercado: "Markets and statistics", tecnologia: "Hardware and AI" };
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
const temaNome = (t, id) => t(temasDeObjeto[id], TEMAS_EN[id]);

function catalogo(d, t) {
  const itens = objetos.filter((o) => o.dimensao === d);
  const temas = Object.keys(temasDeObjeto).map((tema) => {
    const doTema = itens.filter((o) => o.tema === tema);
    const categorias = [...new Set(doTema.map((o) => o.categoria))];
    return `<section class="obj-tema" data-obj-tema="${tema}"><h3 id="tema-${tema}">${temaNome(t, tema)} <span class="obj-total">${doTema.length}</span></h3>${categorias
      .map((c) => `<div class="obj-categoria" data-obj-categoria="${esc(c)}"><h4 id="${tema}-${slug(c)}" lang="pt-BR">${esc(c)}</h4><ul class="obj-grade">${doTema
        .filter((o) => o.categoria === c)
        .map((o) => `<li data-obj-item data-busca="${esc([o.nome, o.uso, o.movimento, o.categoria, o.id].join(" "))}"><button type="button" class="obj-cartao" data-obj="${o.id}" aria-haspopup="dialog" lang="pt-BR"><span class="obj-tela" aria-hidden="true"></span><span class="obj-nome">${esc(o.nome)}</span><span class="obj-movimento">${esc(o.movimento)}</span></button></li>`)
        .join("")}</ul></div>`)
      .join("")}</section>`;
  });
  return `<p>${t(
    `São ${itens.length} itens, todos animados. Abra um item para mudar texto, cores e ritmo e copiar o código já com as suas escolhas.`,
    `${itens.length} items, all animated. Open an item to change text, colors and pace, and copy the code with your choices applied. Item names are in Portuguese because they form the ids.`,
  )} <a href="#/${d}/usage">${t("Como usar", "How to use")}</a>.</p>
<div class="obj-catalogo" data-obj-catalogo="${d}">
  <div class="obj-filtros">
    <label class="in-field"><span class="in-field__label">${t("Buscar", "Search")}</span><input class="in-input" type="search" data-obj-busca autocomplete="off" /></label>
    <label class="in-field"><span class="in-field__label">${t("Tema", "Theme")}</span><select class="in-input" data-obj-filtro-tema><option value="">${t("Todos", "All")}</option>${Object.keys(temasDeObjeto).map((id) => `<option value="${id}">${temaNome(t, id)}</option>`).join("")}</select></label>
    <label class="in-field"><span class="in-field__label">${t("Paleta", "Palette")}</span><select class="in-input" data-obj-paleta><option value="papel">${t("Papel", "Paper")}</option><option value="noite">${t("Noite", "Night")}</option><option value="violeta">${t("Violeta", "Violet")}</option></select></label>
    <button type="button" class="in-button in-button--secondary" data-obj-pausa aria-pressed="false">${t("Pausar", "Pause")}</button>
  </div>
  <p class="obj-contagem" data-obj-contagem role="status"></p>
  <p class="in-field-help" data-obj-erro role="alert" hidden></p>
  ${temas.join("")}
  <p data-obj-vazio hidden>${t("Nenhum item com esse filtro. Tente outra palavra ou volte o tema para Todos.", "No items match. Try another word or set the theme back to All.")}</p>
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
    )}</p>${bloco(t, "HTML", c.importar)}<p>${t("Sem npm, baixe os arquivos por aqui e guarde na pasta assets, com os mesmos subcaminhos. As duas fontes vão em assets/fonts.", "Without npm, download the files here and keep them in the assets folder, with the same subpaths. The two fonts go in assets/fonts.")}</p><ul>${["inteiro-brand.css", ...arquivosDeObjeto[d]].map((a) => `<li><a href="/v/2.1.0/apps/demo/kit/${a}" download>${a}</a></li>`).join("")}${["recursive-latin-full-normal.woff2", "recursive-latin-ext-full-normal.woff2"].map((f) => `<li><a href="/packages/composition/fonts/${f}" download>fonts/${f}</a></li>`).join("")}</ul>` },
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
      "Nestes itens a cor descreve o objeto: laranja, verde e vermelho são material. Fora do desenho, na interface e nas cenas da marca, o laranja continua reservado à ação que torna real.",
      "In these items color describes the object: orange, green and red are material. Outside the drawing, in the interface and in brand scenes, orange stays reserved for the action that makes it real.",
    )}</li><li>${t(
      "Digitar, estourar, tremer e piscar existem aqui porque o item representa isso. Os textos e transições da marca seguem a linguagem de movimento, sem esses efeitos.",
      "Typing, bursting, shaking and blinking exist here because the item represents them. Brand text and transitions follow the motion language, without these effects.",
    )} <a href="#/motion/language">${t("Linguagem de movimento", "Motion language")}</a>.</li><li>${t(
      "Os números dos gráficos são de exemplo. Passe os seus em texto ou valor antes de publicar.",
      "Chart numbers are examples. Pass your own in texto or valor before publishing.",
    )}</li></ul>` },
  ];
}

const paginas = Object.keys(DIM).flatMap((d) => [
  { id: `${d}/catalog`, title: DIM[d].nome, sections: (t) => [{ id: "catalogo", title: t("Catálogo", "Catalog"), html: catalogo(d, t) }],
    lede: d === "3d"
      ? ["250 objetos animados, com contorno e sombra em degraus, para vídeo e página.", "250 animated objects, outlined and cel-shaded, for video and pages."]
      : ["250 elementos planos animados: texto, gráficos, esquemas, transições e fundos.", "250 animated flat elements: text, charts, diagrams, transitions and backgrounds."] },
  { id: `${d}/usage`, title: [`Usar ${DIM[d].nome[0].toLowerCase().replace("3d", "3D").replace("2d", "2D")}`, `Using ${DIM[d].nome[1]}`], sections: (t) => uso(d, t),
    lede: ["Importar, personalizar e implementar um item do catálogo, à mão ou por um agente.", "Import, customize and implement a catalog item, by hand or through an agent."] },
]);
const build = (en) => paginas.map((p) => p.sections((pt, ingles) => (en ? ingles : pt)));
const pt = build(false), en = build(true);

export const objetoPages = paginas.map((p, i) => ({ id: p.id, title: p.title[0], lede: p.lede[0], status: "novo", source: "@inteiro/motion · packages/motion/", keywords: ["objeto", "animação", "vídeo", "three.js", "svg", p.id.slice(0, 2)], sections: pt[i] }));
export const objetoEnglishSections = Object.fromEntries(paginas.map((p, i) => [p.id, en[i]]));
