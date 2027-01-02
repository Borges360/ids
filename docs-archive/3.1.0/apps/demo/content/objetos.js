// Seções 3D e 2D da documentação: catálogo animado e guia de uso. Uma fonte para os dois idiomas.
// Os itens vêm de @inteiro/motion, pela cópia gerada objetos-data.js. A animação fica em ../objetos.js.
import { esc } from "./format.js";
import { arquivosDoObjeto, codigoDeObjeto as codigoCru, gruposDeTemas, objetos, opcoesDeObjeto, slug, temas, tracosDoObjeto } from "./objetos-data.js";
import { padroes } from "./objetos-padroes.js";

/** Código de um exemplo das páginas, sempre com os padrões reais do item. */
export const codigoDeObjeto = (id, opcoes) => { if (!padroes[id]) throw new Error(`Faltam os padrões de ${id}: inclua o item em scripts/generate-motion.mjs.`); return codigoCru(id, opcoes, padroes[id]); };

const OPCOES_EN = {
  texto: "Replaces the object's text. Lists use the same separator as the default value (/, ; or :).",
  valor: "Replaces the number: percentage, price, amount.",
  tema: "Background and outline. noite has a light outline, for dark backgrounds.",
  traco: "Drawing style. estudio, the default, has material, light and shadow; contorno is flat color with an outline (formerly liso, still accepted); castor goes from exact engraving to loose watercolor. Each item lists the ones it accepts.",
  cores: "Replaces palette colors by role: principal, destaque, apoio, ouro, azul, perigo, corpo, metal…",
  fundo: "false makes the background transparent, to overlay on video.",
  velocidade: "1 is the normal pace; 0.5 takes twice as long.",
  giro: "Rotates the object around the vertical axis.",
  inclinacao: "Camera height: 0 looks straight ahead, 60 looks from above.",
  aproximar: "1 frames the whole object; 1.5 moves closer.",
  proporcao: "Width divided by height: 16/9, 1, 9/16. The default is 4/3.",
  imagemA: "Image of the first scene, in transitions.",
  imagemB: "Image of the second scene, in transitions.",
  quem: "In objects with a person, picks who appears: luiz, bia, amina… With several people, it applies to the main one.",
  expressao: "In objects with a person, sets the face: neutro, alegria, orgulho, alivio, duvida, surpresa, medo, raiva or tristeza. Works in the estudio style.",
  traje: "In objects with a person, changes the outfit: camiseta, blazer, jaleco… Works in the estudio style.",
};
const TIPOS_EN = { "pessoa do elenco": "cast member", "expressão do elenco": "cast expression", "roupa do elenco": "cast outfit", texto: "text", "número": "number", graus: "degrees", "endereço": "URL", "verdadeiro | falso": "true | false", "objeto { papel: cor }": "object { role: color }" };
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
const POR_ENDERECO = new Map(objetos.map((o) => [enderecoDeObjeto(o), o]));
/** Item de um endereço como #/3d/castor/acenar, ou undefined. */
export const itemPorEndereco = (href) => POR_ENDERECO.get(href);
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
  const { exemplo } = DIM[d], c = codigoDeObjeto(exemplo), tresD = d === "3d";
  return [
    { id: "pagina", title: t("Usar numa página", "Use on a page"), html: `<p>${t(
      "Carregue um arquivo e escreva a tag. O arquivo busca sozinho o motor e o desenho do item, acompanha o tamanho do elemento, pausa fora da tela e respeita quem pediu menos movimento.",
      "Load one file and write the tag. The file fetches the engine and the item's drawing by itself, follows the element's size, pauses off screen and respects reduced motion.",
    )}</p>${bloco(t, "HTML", codigoDeObjeto(exemplo, { tema: "noite" }).componente)}<p>${t(
      `Os arquivos vêm da CLI, que os copia para o seu projeto. Nada é carregado de CDN. O pacote ainda não está no registro público: instale ${code("@inteiro/cli")} a partir do repositório do IDS.`,
      `The CLI copies the files into your project. Nothing loads from a CDN. The package is not on the public registry yet: install ${code("@inteiro/cli")} from the IDS repository.`,
    )} <a href="#/start/setup">${t("Como instalar", "How to install")}</a>.</p>${bloco(t, t("Terminal: só os objetos", "Terminal: objects only"), "npx inteiro motion init --out public --so-objetos")}` },
    { id: "personalizar", title: t("Personalizar pela lista de parâmetros", "Customize with the parameter list"), html: `<p>${t(
      "Quando preferir código, deixe tudo o que pode mudar numa lista no início e chame montar. O painel de cada item no catálogo já entrega esta lista com os valores dele e as suas escolhas.",
      "If you prefer code, keep everything that can change in a list at the top and call montar. Each item's panel in the catalog gives you this list with its values and your choices.",
    )}</p>${bloco(t, "HTML", c.pagina)}${tabela(
      [t("Parâmetro", "Parameter"), t("Tipo", "Type"), t("O que muda", "What it changes")],
      opcoesDeObjeto.filter((o) => o.em.includes(d)).map((o) => [`<span class="obj-opcao">${code(o.id)}</span>`, esc(t(o.tipo, TIPOS_EN[o.tipo] ?? o.tipo)), esc(t(o.para, OPCOES_EN[o.id]))]),
    )}<p>${t(
      `Na tag, os mesmos nomes viram atributos: ${code('cores="principal:teal;destaque:#FF9237"')}, ${code('imagem-a="foto.jpg"')}. O que você não informa fica no padrão do item. texto e valor só existem em itens que mostram texto ou número.`,
      `On the tag, the same names become attributes: ${code('cores="principal:teal;destaque:#FF9237"')}, ${code('imagem-a="photo.jpg"')}. Anything you leave out keeps the item's default. texto and valor only exist on items that show text or a number.`,
    )}</p><p>${t(
      `montar devolve o controle da cena: ${code("atualizar")}, ${code("tocar")}, ${code("pausar")}, ${code("ir")} e ${code("destruir")}. Mantenha um botão de pausa quando a animação passar de cinco segundos.`,
      `montar returns the scene's control: ${code("atualizar")}, ${code("tocar")}, ${code("pausar")}, ${code("ir")} and ${code("destruir")}. Keep a pause button when the animation runs longer than five seconds.`,
    )}</p>` },
    { id: "pacote", title: t("Usar com React, Vite ou outro empacotador", "Use with React, Vite or another bundler"), html: `<p>${t(
      `O pacote ${code("@inteiro/motion")} tem a mesma função, com tipos. Cada tema vira um pedaço separado, baixado só quando um item dele aparece. Importar o módulo também registra a tag.`,
      `The ${code("@inteiro/motion")} package has the same function, with types. Each theme becomes a separate chunk, downloaded only when one of its items appears. Importing the module also registers the tag.`,
    )}</p>${bloco(t, "JavaScript", c.pacote)}` },
    { id: "video", title: t("Usar num vídeo", "Use in a video"), html: `<p>${t(
      `Dois comandos: o primeiro cria o projeto de vídeo, o segundo cria a cena do item e a coloca no ${code("index.html")}, com os arquivos que ela usa. Mude o texto, o tema e o instante de entrada no próprio comando.`,
      `Two commands: the first creates the video project, the second creates the item's scene and places it in ${code("index.html")}, with the files it uses. Change the text, the theme and the start time in the command itself.`,
    )}</p>${bloco(t, "Terminal", c.cli)}<p>${t(
      `Cada item vira uma composição com nome próprio, então o mesmo vídeo pode ter vários. Com ${code('"fundo": false')} o item fica sobre a gravação. Com ${code('"repetir": true')} a animação recomeça até o fim da cena.`,
      `Each item becomes a composition with its own name, so one video can hold several. With ${code('"fundo": false')} the item sits over the footage. With ${code('"repetir": true')} the animation restarts until the scene ends.`,
    )}</p>` },
    { id: "avancado", title: t("Avançado: controlar cada quadro", "Advanced: control every frame"), html: `<p>${t(
      "Para um renderizador próprio, use o motor direto: criar monta o item e pintar desenha o instante que você pedir, em segundos. O mesmo instante dá sempre o mesmo quadro.",
      "For your own renderer, use the engine directly: criar builds the item and pintar draws the moment you ask for, in seconds. The same moment always gives the same frame.",
    )}</p>${bloco(t, "HTML", c.manual)}${bloco(t, t("Vídeo: colar à mão no index.html", "Video: paste by hand into index.html"), c.video)}<p>${t("Sem npm, baixe os arquivos por aqui e guarde na pasta assets, com os mesmos subcaminhos. As duas fontes vão em assets/fonts.", "Without npm, download the files here and keep them in the assets folder, with the same subpaths. The two fonts go in assets/fonts.")}</p><ul>${["inteiro-elemento.js", "inteiro-brand.css", ...arquivosDoObjeto(objetos.find((o) => o.id === exemplo))].map((a) => `<li><a href="/v/3.1.0/apps/demo/kit/${a}" download>${a}</a></li>`).join("")}${["recursive-latin-full-normal.woff2", "recursive-latin-ext-full-normal.woff2"].map((f) => `<li><a href="/packages/composition/fonts/${f}" download>fonts/${f}</a></li>`).join("")}</ul>` },
    { id: "mcp", title: t("Pedir pelo MCP", "Ask through MCP"), html: `<p>${t(
      "Agentes encontram e usam os itens pela ferramenta inteiro_get_objects. Primeiro a busca, depois o id.",
      "Agents find and use items through the inteiro_get_objects tool. Search first, then ask by id.",
    )}</p>${bloco(t, "inteiro_get_objects", `{ "query": "${tresD ? "memória" : "gráfico barras"}", "dimension": "${d}" }\n\n{ "id": "${exemplo}", "options": { "tema": "noite" } }`)}<p>${t(
      "A resposta por id traz as opções do item e o código pronto da página, do pacote e do vídeo, com as opções aplicadas.",
      "The answer by id brings the item's options and ready page, package and video code, with the options applied.",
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

// ---------- Castor, o mascote ----------
const TRACOS_NOMES = { castor: ["Castor", "Beaver", "Do exato ao solto: gravura, hachura e aquarela.", "From exact to loose: engraving, hatching and watercolor."], linha: ["Linha", "Line", "Só o contorno.", "Outline only."], nanquim: ["Nanquim", "Ink", "Pincel e massa preta.", "Brush and black mass."], esboco: ["Esboço", "Sketch", "Lápis solto, que respira.", "Loose pencil that breathes."], gravura: ["Gravura", "Engraving", "Linhas que seguem o volume.", "Lines that follow the volume."], hachura: ["Hachura", "Hatching", "Riscos cruzados.", "Crossed strokes."], relevo: ["Relevo", "Relief", "Curvas de nível no escuro.", "Contour lines on dark."], pontos: ["Pontos", "Dots", "Pontilhismo.", "Stippling."], aquarela: ["Aquarela", "Watercolor", "Cor lavada, quase sem linha.", "Washed color, almost no line."] };
const vivo = (id, extra, rotulo) => `<inteiro-objeto objeto="${id}"${extra} rotulo="${esc(rotulo)}"></inteiro-objeto>`;
const tracosDe = (d, t) => `<ul class="castor-tracos">${tracosDoObjeto({ id: `${d}-castor-acenar`, dimensao: d, tema: "castor" }).map((n) => `<li>${vivo(`${d}-castor-parado`, ` traco="${n}" parado`, t(`Castor ${d.toUpperCase()} no traço ${TRACOS_NOMES[n][0]}`, `${d.toUpperCase()} beaver, ${TRACOS_NOMES[n][1]} style`))}<strong>${t(TRACOS_NOMES[n][0], TRACOS_NOMES[n][1])}</strong> ${code(n)}<span>${t(TRACOS_NOMES[n][2], TRACOS_NOMES[n][3])}</span></li>`).join("")}</ul>`;
const castorAbertura = (t) => [
  { id: "mascote", title: t("O castor", "The beaver"), html: `<div class="castor-par" data-castor><figure>${vivo("3d-castor-acenar", "", t("Castor em 3D acenando", "3D beaver waving"))}<figcaption>3D</figcaption></figure><figure>${vivo("2d-castor-acenar", "", t("Castor em 2D acenando", "2D beaver waving"))}<figcaption>2D</figcaption></figure></div><p><button type="button" class="in-button in-button--secondary" data-castor-pausa aria-pressed="false">${t("Pausar", "Pause")}</button></p><p>${t(
    "O castor constrói junto: pega peças soltas e faz delas uma coisa inteira. O quadrado laranja nas mãos dele é a decisão que vira realidade. O corpo mostra a ideia da marca num desenho só, do traço exato da gravura à cor solta da aquarela.",
    "The beaver builds with you: it takes loose parts and makes one whole thing. The orange square in its hands is the decision that becomes real. Its body shows the brand idea in a single drawing, from the exact line of engraving to the loose color of watercolor.",
  )}</p><p>${t(
    "O 3D e o 2D usam o mesmo corpo e as mesmas poses. Você pode trocar um pelo outro sem mudar a animação.",
    "The 3D and 2D versions share the same body and the same poses. You can swap one for the other without changing the animation.",
  )}</p>` },
  { id: "animacoes", title: t("Animações", "Animations"), html: `<p>${t(`São ${doTema("3d", "castor").length}, iguais nas duas dimensões: presença, conversa, sentimentos, reações e ações. Escolha 3D ou 2D para abrir, personalizar e copiar o código.`, `There are ${doTema("3d", "castor").length}, the same in both dimensions: presence, conversation, feelings, reactions and actions. Choose 3D or 2D to open it, customize it and copy the code.`)}</p>${[...new Set(doTema("3d", "castor").map((o) => o.categoria))].map((c) => `<h3 class="obj-sub" lang="pt-BR">${esc(c)}</h3>${tabela(
    [t("Animação", "Animation"), t("Quando usar", "When to use"), t("Abrir", "Open")],
    doTema("3d", "castor").filter((o) => o.categoria === c).map((o) => [`<span lang="pt-BR">${esc(o.nome)}</span>`, `<span lang="pt-BR">${esc(o.uso)}</span>`, `<a href="${enderecoDeObjeto(o)}">3D</a> · <a href="${enderecoDeObjeto({ ...o, id: o.id.replace("3d-", "2d-"), dimensao: "2d" })}">2D</a>`]),
  )}`).join("")}` },
  { id: "tracos", title: t("Traços", "Drawing styles"), html: `<p>${t(`O traço ${code("castor")} foi criado para este personagem. Os outros servem a uma peça que já tem outra técnica.`, `The ${code("castor")} style was created for this character. The others suit a piece that already uses another technique.`)}</p><h3 class="obj-sub">3D</h3>${tracosDe("3d", t)}<h3 class="obj-sub">2D</h3>${tracosDe("2d", t)}` },
  { id: "cuidados-do-castor", title: t("Cuidados", "Guidelines"), html: `<ul><li>${t("Um castor por tela, com um motivo: receber, explicar, comemorar ou avisar.", "One beaver per screen, with a reason: to welcome, explain, celebrate or warn.")}</li><li>${t("Mantenha a cor do pelo. A paleta troca só o quadrado, os acessórios, a sombra violeta e o fundo.", "Keep the fur color. The palette only changes the square, the accessories, the violet shadow and the background.")}</li><li>${t("Não estique, não espelhe e não corte a cauda.", "Do not stretch it, mirror it or crop the tail.")}</li><li>${t("Num erro, use Errar ou Alertar junto do texto que explica o que fazer. O castor não substitui a mensagem.", "For an error, use Errar or Alertar next to the text that says what to do. The beaver does not replace the message.")}</li></ul>` },
];
const castorUso = (t) => {
  const a = codigoDeObjeto("3d-castor-acenar"), b = codigoDeObjeto("2d-castor-comemorar", { tema: "noite" }), v = codigoDeObjeto("2d-castor-falar", { fundo: false });
  return [
    { id: "castor-na-pagina", title: t("Numa página", "On a page"), html: `<p>${t("Um arquivo e uma tag. Troque o id para mudar de animação ou de dimensão.", "One file and one tag. Change the id to switch the animation or the dimension.")}</p>${bloco(t, "HTML 3D", a.componente)}${bloco(t, "HTML 2D", b.componente)}` },
    { id: "castor-parametros", title: t("Com a lista de parâmetros", "With the parameter list"), html: `${bloco(t, "HTML", a.pagina)}<p>${t("Para o castor reagir ao que acontece na página, troque só a animação:", "To make the beaver react to what happens on the page, change only the animation:")}</p>${bloco(t, "JavaScript", 'cena.atualizar({ objeto: "3d-castor-comemorar", rotulo: "Comemorar" });')}` },
    { id: "castor-no-pacote", title: t("Com empacotador", "With a bundler"), html: bloco(t, "JavaScript", a.pacote) },
    { id: "castor-no-video", title: t("Num vídeo", "In a video"), html: `<p>${t(`Com ${code("fundo")} em ${code("false")}, ele fica sobre a gravação.`, `With ${code("fundo")} set to ${code("false")}, it sits over the footage.`)}</p>${bloco(t, "Terminal", v.cli)}` },
    { id: "castor-no-mcp", title: t("Pelo MCP", "Through MCP"), html: bloco(t, "inteiro_get_objects", '{ "theme": "castor", "dimension": "3d" }\n\n{ "id": "3d-castor-acenar", "options": { "traco": "aquarela" } }') },
  ];
};

const NOME_EM = { "3d": ["em 3D", "in 3D"], "2d": ["em 2D", "in 2D"] };
const paginas = [
  { id: "castor/overview", menu: ["O mascote", "The mascot"], title: ["Castor", "Beaver"], sections: castorAbertura, lede: ["O mascote do kit de vídeo, em 3D e em 2D, com sentimentos, reações e ações.", "The video kit's mascot, in 3D and 2D, with feelings, reactions and actions."] },
  { id: "castor/usage", menu: ["Como usar", "How to use"], title: ["Usar o castor", "Using the beaver"], sections: castorUso, lede: ["Coloque o castor numa página, num projeto com empacotador ou num vídeo.", "Put the beaver on a page, in a bundled project or in a video."] },
  ...Object.keys(DIM).flatMap((d) => [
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
])];
const build = (en) => paginas.map((p) => p.sections((pt, ingles) => (en ? ingles : pt)));
const pt = build(false), en = build(true);

export const objetoPages = paginas.map((p, i) => ({ id: p.id, title: p.title[0], titleEn: p.title[1], lede: p.lede[0], ledeEn: p.lede[1], status: "novo", source: "@inteiro/motion · packages/motion/", keywords: ["objeto", "animação", "vídeo", "three.js", "svg", ...(p.id.includes("castor") ? ["castor", "mascote"] : []), p.id.slice(0, 2)], sections: pt[i] }));
export const objetoEnglishSections = Object.fromEntries(paginas.map((p, i) => [p.id, en[i]]));
/** Itens do menu de uma dimensão. `divisao` abre um subtítulo antes do primeiro tema de cada grupo. */
export const menuDeObjetos = (d) => {
  let atual = "";
  return paginas.filter((p) => p.id.startsWith(`${d}/`) && p.id !== `${d}/castor`).map((p) => {
    const g = p.grupo && p.grupo !== atual ? gruposDeTemas[p.grupo] : null;
    if (g) atual = p.grupo;
    return { id: p.id, label: p.menu[0], labelEn: p.menu[1], ...(g ? { divisao: g.nome, divisaoEn: g.en } : {}) };
  });
};
/** A seção do mascote junta a apresentação e as duas páginas do tema castor. */
export const menuDoCastor = ["castor/overview", "3d/castor", "2d/castor", "castor/usage"].map((id) => {
  const p = paginas.find((x) => x.id === id), d = id.slice(0, 2);
  return DIM[d] ? { id, label: `Animações ${NOME_EM[d][0]}`, labelEn: `${d.toUpperCase()} animations` } : { id, label: p.menu[0], labelEn: p.menu[1] };
});
