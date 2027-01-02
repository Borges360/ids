// Anima o catálogo 3D e 2D: só o que está na tela, com um relógio único e orçamento de tempo por quadro.
import { arquivosDeObjeto, codigoDeObjeto, objetos, opcoesDeObjeto, tracosDoObjeto } from "./content/objetos-data.js";
import { buscaObjetos, cartoesDeObjeto, enderecoDeObjeto, nomeNoEndereco } from "./content/objetos.js";
import { esc } from "./content/format.js";

const KIT = new URL("./kit/", import.meta.url);
const ORCAMENTO = 9; // ms de desenho por quadro; o que não couber fica para o próximo
const PARADO = 2.4; // instante mostrado a quem pediu menos movimento
const PROPORCOES = [["4/3", 4 / 3], ["16/9", 16 / 9], ["1/1", 1], ["9/16", 9 / 16]];
const carregados = new Map();
let encerrar = null;

function script(arquivo) {
  if (!carregados.has(arquivo)) {
    carregados.set(arquivo, new Promise((resolve, reject) => {
      const no = document.createElement("script");
      no.src = new URL(arquivo, KIT).href;
      no.onload = resolve;
      no.onerror = () => { carregados.delete(arquivo); no.remove(); reject(new Error(arquivo)); };
      document.head.append(no);
    }));
  }
  return carregados.get(arquivo);
}
/** Liga os castores vivos da página do mascote. Usa a mesma tag que a documentação ensina, com os arquivos já carregados pelo catálogo. */
async function ligaElementos(article, locale) {
  const nos = [...article.querySelectorAll("inteiro-objeto")];
  if (!nos.length) return;
  window.InteiroObjetoCarregador = script; // antes da tag existir: os arquivos do catálogo não são baixados duas vezes
  await script("inteiro-elemento.js");
  const pausa = article.querySelector("[data-castor-pausa]"), pares = [...article.querySelectorAll("[data-castor] inteiro-objeto")];
  let tocando = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rotulo = () => { pausa.textContent = locale === "en" ? (tocando ? "Pause" : "Play") : tocando ? "Pausar" : "Reproduzir"; pausa.setAttribute("aria-pressed", String(!tocando)); };
  if (!pausa) return;
  pausa.hidden = !tocando;
  pausa.addEventListener("click", () => { tocando = !tocando; for (const no of pares) no.controle?.[tocando ? "tocar" : "pausar"](); rotulo(); });
  rotulo();
}
const POR_ID = new Map(objetos.map((o) => [o.id, o]));
const deTema = (arquivo) => /objetos\/[23]d-/.test(arquivo);
/** Motor da dimensão, sem os desenhos: cada tema tem o seu arquivo, carregado quando um item dele aparece. */
async function motor(d) {
  for (const arquivo of arquivosDeObjeto[d].filter((a) => !deTema(a))) await script(arquivo);
  const m = d === "3d" ? window.InteiroObjetos3D : window.InteiroObjetos2D;
  await m.fontes;
  return m;
}

const temasProntos = new Set();
async function carregaTema(d, tema) {
  await script(arquivosDeObjeto[d].find((a) => a.endsWith(`/${d}-${tema}.js`)));
  temasProntos.add(`${d}-${tema}`);
}
const temaPronto = (id) => temasProntos.has(`${POR_ID.get(id).dimensao}-${POR_ID.get(id).tema}`);

/** Superfície de desenho: canvas no 3D, um nó com SVG no 2D. */
function superficie(d, pai, proporcao = 4 / 3) {
  const no = document.createElement(d === "3d" ? "canvas" : "div");
  pai.replaceChildren(no);
  if (d === "3d") {
    const w = Math.max(160, pai.clientWidth), escala = Math.min(1.5, window.devicePixelRatio || 1);
    no.width = Math.round(w * escala);
    no.height = Math.round((w / proporcao) * escala);
  }
  return no;
}

/** Liga a página do catálogo; a próxima chamada desliga a anterior. Devolve a função que abre um item pelo nome no endereço. */
export function bindObjetos(article, locale) {
  encerrar?.();
  encerrar = null;
  const raiz = article.querySelector("[data-obj-catalogo]");
  ligaElementos(article, locale).catch(console.error);
  if (!raiz) return () => false;
  const d = raiz.dataset.objCatalogo, tema = raiz.dataset.objTema, t = (pt, en) => (locale === "en" ? en : pt);
  const busca = raiz.querySelector("[data-obj-busca]"), paleta = raiz.querySelector("[data-obj-paleta]");
  const pausa = raiz.querySelector("[data-obj-pausa]"), contagem = raiz.querySelector("[data-obj-contagem]"), vazio = raiz.querySelector("[data-obj-vazio]"), aviso = raiz.querySelector("[data-obj-erro]");
  const itens = objetos.filter((o) => o.dimensao === d && (!tema || o.tema === tema)), resultados = raiz.querySelector("[data-obj-resultados]"), quadroDeTemas = raiz.querySelector("[data-obj-temas]");
  const vivos = new Map(), visiveis = new Set();
  let m = null, tocando = !matchMedia("(prefers-reduced-motion: reduce)").matches, relogio = 0, antes = 0, quadro = 0, fila = 0, detalhe = null;

  const falhou = (erro) => {
    console.error(erro);
    aviso.hidden = false;
    aviso.textContent = t("Não foi possível carregar as animações. Recarregue a página para tentar de novo.", "The animations could not be loaded. Reload the page to try again.");
  };
  const solta = (cartao) => { vivos.get(cartao)?.objeto.destruir(); vivos.delete(cartao); };
  const pedidos = new Set();
  function pedeTema(id) {
    const o = POR_ID.get(id);
    if (pedidos.has(o.tema)) return;
    pedidos.add(o.tema);
    carregaTema(o.dimensao, o.tema).then(pede).catch(falhou); // Sem nova tentativa aqui: o relógio pediria o arquivo a cada quadro.
  }
  function monta(cartao) {
    if (!temaPronto(cartao.dataset.objVivo)) return pedeTema(cartao.dataset.objVivo);
    const pai = cartao.querySelector(".obj-tela");
    const item = { objeto: m.criar(cartao.dataset.objVivo, { tema: paleta.value }), alvo: superficie(d, pai) };
    vivos.set(cartao, item);
    m.pintar(item.alvo, item.objeto, tocando ? relogio % item.objeto.duracao : PARADO);
  }
  const observador = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      if (isIntersecting) visiveis.add(target);
      else { visiveis.delete(target); solta(target); }
    }
    pede();
  }, { rootMargin: "120px 0px" });

  function passo(agora) {
    quadro = 0;
    if (!raiz.isConnected) return encerrar?.();
    if (tocando && antes) relogio += Math.min(0.1, (agora - antes) / 1000);
    antes = agora;
    const limite = performance.now() + ORCAMENTO;
    let falta = false;
    if (m && !detalhe) {
      const lista = [...visiveis];
      // Rodízio: começa de onde o quadro anterior parou, para nenhum cartão ficar sem vez.
      for (let i = 0; i < lista.length; i += 1) {
        if (performance.now() > limite) { falta = true; fila += i; break; }
        const cartao = lista[(fila + i) % lista.length], item = vivos.get(cartao);
        if (!item) monta(cartao);
        else if (tocando) m.pintar(item.alvo, item.objeto, relogio % item.objeto.duracao);
      }
    }
    detalhe?.passo(agora);
    if (falta || tocando || detalhe) pede();
  }
  function pede() { if (!quadro && m) quadro = requestAnimationFrame(passo); }

  /** Troca os cartões de uma grade e passa a observar os novos. */
  function preenche(grade, lista, opcoes) {
    for (const c of grade.querySelectorAll("[data-obj-vivo]")) { observador.unobserve(c); visiveis.delete(c); solta(c); }
    grade.innerHTML = cartoesDeObjeto(lista, opcoes);
    for (const c of grade.querySelectorAll("[data-obj-vivo]")) observador.observe(c);
  }
  function filtra() {
    const texto = busca.value.trim(), achados = buscaObjetos(texto, itens);
    if (tema) {
      for (const secao of raiz.querySelectorAll("[data-obj-categoria]")) {
        const lista = achados.filter((o) => o.categoria === secao.dataset.objCategoria);
        preenche(secao.querySelector(".obj-grade"), lista);
        secao.hidden = !lista.length;
      }
    } else {
      preenche(resultados, texto ? achados : [], { comTema: true, locale });
      resultados.hidden = !texto || !achados.length;
      quadroDeTemas.hidden = Boolean(texto);
    }
    vazio.hidden = achados.length > 0;
    contagem.textContent = texto ? t(`${achados.length} de ${itens.length} itens`, `${achados.length} of ${itens.length} items`) : t(`${itens.length} itens`, `${itens.length} items`);
    pede();
  }
  function rotuloPausa() {
    pausa.textContent = tocando ? t("Pausar", "Pause") : t("Reproduzir", "Play");
    pausa.setAttribute("aria-pressed", String(!tocando));
  }

  // ---------- Painel de um item ----------
  function abre(id) {
    const info = POR_ID.get(id), dialogo = document.createElement("dialog"), base = m.criar(id);
    base[d === "3d" ? "pose" : "svg"](1);
    const padroes = base.k.padroes, giroPadrao = Math.round(base.giro ?? 0), C = base.k.C, usadas = [...base.k.usadas], tracos = tracosDoObjeto(info), inclinacaoPadrao = info.tema === "castor" || id === "3d-geral-mascote" ? 6 : 22;
    const doItem = { ...padroes, ...(d === "3d" ? { giro: giroPadrao } : {}), cores: Object.fromEntries(usadas.map((c) => [c, C[c]])) };
    base.destruir();
    const ops = { tema: paleta.value }, tem = (o) => opcoesDeObjeto.some((x) => x.id === o && x.em.includes(d));
    const campo = (rotulo, controle, extra = "") => `<label class="in-field ${extra}"><span class="in-field__label">${rotulo}</span>${controle}</label>`;
    const faixa = (nome, min, max, passoDe, valor) => `<input type="range" data-op="${nome}" min="${min}" max="${max}" step="${passoDe}" value="${valor}" />`;
    const trecho = (chave, titulo) => `<section><h3 class="obj-sub">${titulo}</h3><figure class="code"><figcaption><span class="in-voice-machine">${chave === "mcp" ? "inteiro_get_objects" : chave === "cli" ? "Terminal" : chave === "pacote" || chave === "cena" ? "JavaScript" : "HTML"}</span><button type="button" class="copy" data-copy>${t("Copiar", "Copy")}</button></figcaption><pre tabindex="0"><code data-obj-codigo="${chave}"></code></pre></figure></section>`;
    dialogo.className = "in-dialog obj-painel";
    dialogo.setAttribute("aria-labelledby", "obj-titulo");
    dialogo.innerHTML = `<div class="obj-topo"><div><h2 id="obj-titulo" lang="pt-BR">${esc(info.nome)}</h2><p lang="pt-BR">${esc(info.uso)} · ${esc(info.movimento)}</p><p class="in-voice-machine obj-id">${esc(id)} <button type="button" class="copy" data-copy-text="${esc(id)}">${t("Copiar id", "Copy id")}</button> <button type="button" class="copy" data-copy-text="${esc(new URL(enderecoDeObjeto(info), location.href).href)}">${t("Copiar link", "Copy link")}</button></p></div><button type="button" class="in-button in-button--secondary" data-obj-fecha>${t("Fechar", "Close")}</button></div>
<div class="obj-palco"><div class="obj-tela obj-tela--grande" role="img" aria-label="${esc(info.nome)}"></div><div class="obj-tempo"><button type="button" class="in-button in-button--secondary" data-obj-toca></button><label><span class="visually-hidden">${t("Instante", "Time")}</span><input type="range" data-obj-instante min="0" max="4" step="0.01" value="0" /></label><output class="in-voice-machine" data-obj-relogio>0,0 s</output></div></div>
<div class="obj-lado"><h3 class="obj-sub">${t("Personalizar", "Customize")}</h3><div class="obj-campos">
${padroes.texto !== undefined ? campo(t("Texto", "Text"), `<input class="in-input" type="text" data-op="texto" lang="pt-BR" value="${esc(padroes.texto)}" />`, "obj-largo") : ""}
${padroes.valor !== undefined ? campo(t("Número", "Number"), `<input class="in-input" type="number" step="any" data-op="valor" value="${padroes.valor}" />`) : ""}
${campo(t("Tema", "Theme"), `<select class="in-input" data-op="tema">${[["papel", t("Papel", "Paper")], ["noite", t("Noite", "Night")], ["violeta", t("Violeta", "Violet")]].map(([v, n]) => `<option value="${v}"${v === ops.tema ? " selected" : ""}>${n}</option>`).join("")}</select>`)}
${tracos.length > 1 ? campo(t("Traço", "Drawing style"), `<select class="in-input" data-op="traco">${tracos.map((n) => `<option value="${n}">${n}</option>`).join("")}</select>`) : ""}
${tem("proporcao") ? campo(t("Proporção", "Aspect ratio"), `<select class="in-input" data-op="proporcao">${PROPORCOES.map(([n], i) => `<option value="${i}">${n}</option>`).join("")}</select>`) : ""}
${campo(t("Velocidade", "Speed"), faixa("velocidade", 0.25, 2, 0.05, 1))}
${tem("giro") ? campo(t("Giro", "Rotation"), faixa("giro", -180, 180, 1, giroPadrao)) + campo(t("Altura da câmera", "Camera height"), faixa("inclinacao", -10, 80, 1, inclinacaoPadrao)) + campo(t("Aproximação", "Zoom"), faixa("aproximar", 0.6, 2, 0.05, 1)) : ""}
${[["principal", t("Cor principal", "Main color")], ["destaque", t("Cor de destaque", "Accent color")], ["apoio", t("Cor de apoio", "Support color")], ["ouro", t("Cor ouro", "Gold color")], ["azul", t("Cor azul", "Blue color")], ["perigo", t("Cor de perigo", "Danger color")], ["madeira", t("Cor de madeira", "Wood color")]].filter(([c]) => usadas.includes(c) && /^#[0-9a-f]{6}$/i.test(C[c])).map(([c, n]) => campo(n, `<input type="color" data-cor="${c}" value="${C[c].toLowerCase()}" />`)).join("")}
<label class="obj-marca"><input type="checkbox" data-op="fundo" checked /> ${t("Mostrar fundo", "Show background")}</label></div><p class="in-field-help" data-obj-aviso role="alert"></p><button type="button" class="in-button in-button--secondary" data-obj-padrao>${t("Voltar ao padrão", "Reset")}</button></div>
<div class="obj-codigos"><section class="obj-na-cena"><h3 class="obj-sub">${t("Numa cena narrada", "In a narrated scene")}</h3><p>${t("O objeto entra na cena contínua, age na hora marcada e pode ficar dentro de um modelo ou mecanismo.", "The object enters the continuous scene, acts at the set moment and can sit inside a model or mechanism.")} <a href="#/motion/scene">${t("Ver as cenas", "See the scenes")}</a></p><figure class="in-mo-figure"><div class="in-mo-stage" data-in-theme="dark" role="img" aria-label="${esc(t(`${info.nome} numa cena`, `${info.nome} in a scene`))}"><div class="in-mo-frame" aria-hidden="true"><iframe class="in-mo-cena" tabindex="-1" loading="lazy" title="${esc(info.nome)}" src="${new URL(`./kit/cena.html?palco=${d}&objeto=${id}`, import.meta.url).href}"></iframe></div></div><figcaption><span class="in-voice-machine">${t("Palco", "Stage")} ${d.toUpperCase()}</span><button type="button" class="in-mo-toggle" data-mo-toggle aria-pressed="false" data-on="${t("Pausar", "Pause")}" data-off="${t("Reproduzir", "Play")}">${t("Pausar", "Pause")}</button></figcaption></figure></section>${trecho("cena", t("Roteiro da cena", "Scene script"))}${trecho("componente", t("Numa página: a tag", "On a page: the tag"))}${trecho("pagina", t("Numa página: a lista de parâmetros", "On a page: the parameter list"))}${trecho("pacote", t("Com React, Vite ou outro empacotador", "With React, Vite or another bundler"))}${trecho("cli", t("Num vídeo", "In a video"))}${trecho("mcp", t("Pelo MCP", "Through MCP"))}<details><summary>${t("Avançado: controlar cada quadro", "Advanced: control every frame")}</summary>${trecho("manual", t("Página, com o motor direto", "Page, using the engine directly"))}${trecho("video", t("Vídeo, colando à mão", "Video, pasting by hand"))}</details></div>`;
    article.append(dialogo);
    const q = (s) => dialogo.querySelector(s), palco = q(".obj-tela--grande"), toca = q("[data-obj-toca]"), instante = q("[data-obj-instante]"), saida = q("[data-obj-relogio]"), avisoPainel = q("[data-obj-aviso]");
    let objeto = null, alvo = null, agoraT = tocando ? 0 : PARADO, toca1 = tocando, ultimo = 0;
    const segundos = (v) => `${v.toFixed(1).replace(".", locale === "en" ? "." : ",")} s`;
    const pinta = () => { m.pintar(alvo, objeto, agoraT); instante.value = String(agoraT); saida.textContent = segundos(agoraT); };
    const rotulo = () => { toca.textContent = toca1 ? t("Pausar", "Pause") : t("Reproduzir", "Play"); };
    function escolhas() {
      const o = {}, cores = {};
      for (const c of dialogo.querySelectorAll("[data-op]")) {
        const nome = c.dataset.op, bruto = c.type === "checkbox" ? c.checked : c.value;
        if (nome === "texto" && bruto !== String(padroes.texto) && bruto !== "") o.texto = bruto;
        if (nome === "valor" && bruto !== "" && Number(bruto) !== padroes.valor) o.valor = Number(bruto);
        if (nome === "tema" && bruto !== "papel") o.tema = bruto;
        if (nome === "traco" && bruto !== tracos[0]) o.traco = bruto;
        if (nome === "proporcao" && bruto !== "0") o.proporcao = Math.round(PROPORCOES[Number(bruto)][1] * 1000) / 1000;
        if (nome === "fundo" && !bruto) o.fundo = false;
        const padrao = { velocidade: 1, giro: giroPadrao, inclinacao: inclinacaoPadrao, aproximar: 1 }[nome];
        if (padrao !== undefined && Number(bruto) !== padrao) o[nome] = Number(bruto);
      }
      for (const c of dialogo.querySelectorAll("[data-cor]")) if (c.value.toLowerCase() !== C[c.dataset.cor].toLowerCase()) cores[c.dataset.cor] = c.value;
      if (Object.keys(cores).length) o.cores = cores;
      return o;
    }
    function aplica() {
      const o = escolhas();
      let novo;
      try {
        novo = m.criar(id, o);
        novo[d === "3d" ? "pose" : "svg"](1);
      } catch (erro) {
        avisoPainel.textContent = t("Este valor não serve para o item. Mantenha o formato do padrão.", "This value does not fit the item. Keep the default's format.");
        console.warn(erro);
        return;
      }
      avisoPainel.textContent = "";
      objeto?.destruir();
      objeto = novo;
      palco.toggleAttribute("data-transparente", o.fundo === false);
      const p = d === "2d" ? (o.proporcao ?? 4 / 3) : 4 / 3;
      palco.style.aspectRatio = String(p);
      if (!alvo || d === "2d") alvo = superficie(d, palco, p);
      instante.max = String(objeto.duracao);
      agoraT = Math.min(agoraT, objeto.duracao);
      pinta();
      const c = codigoDeObjeto(id, o, doItem);
      const mcp = JSON.stringify({ id, ...(Object.keys(o).length ? { options: o } : {}) }, null, 2);
      for (const no of dialogo.querySelectorAll("[data-obj-codigo]")) no.textContent = no.dataset.objCodigo === "mcp" ? mcp : c[no.dataset.objCodigo];
    }
    dialogo.addEventListener("input", (e) => {
      if (e.target === instante) { toca1 = false; rotulo(); agoraT = Number(instante.value); pinta(); } else aplica();
    });
    dialogo.addEventListener("submit", (e) => e.preventDefault());
    toca.addEventListener("click", () => { toca1 = !toca1; ultimo = 0; rotulo(); });
    q("[data-obj-fecha]").addEventListener("click", () => dialogo.close());
    q("[data-obj-padrao]").addEventListener("click", () => {
      for (const c of dialogo.querySelectorAll("[data-op], [data-cor]")) {
        if (c.tagName === "SELECT") c.selectedIndex = 0;
        else if (c.type === "checkbox") c.checked = c.defaultChecked;
        else c.value = c.defaultValue;
      }
      aplica();
    });
    dialogo.addEventListener("click", (e) => { if (e.target === dialogo) dialogo.close(); });
    dialogo.addEventListener("close", () => { objeto?.destruir(); detalhe = null; dialogo.remove(); if (raiz.isConnected) endereco(""); antes = 0; pede(); });
    detalhe = { passo(agora) { if (toca1 && ultimo) { agoraT = (agoraT + Math.min(0.1, (agora - ultimo) / 1000)) % objeto.duracao; pinta(); } ultimo = agora; }, fecha: () => dialogo.close() };
    rotulo();
    dialogo.showModal();
    endereco(`/${nomeNoEndereco(info)}`);
    aplica();
    pede();
  }

  /** Na página do tema, o endereço acompanha o painel, sem criar entrada no histórico. */
  function endereco(final) { if (tema && location.hash.startsWith(`#/${d}/${tema}`)) history.replaceState(null, "", `#/${d}/${tema}${final}`); }
  const pronto = motor(d).then((x) => { m = x; });
  /** Abre o painel assim que o motor e o desenho do item estiverem carregados. */
  function abrePronto(id) {
    pronto.then(() => carregaTema(d, POR_ID.get(id).tema)).then(() => { if (raiz.isConnected && !detalhe) abre(id); }).catch(falhou);
  }

  raiz.addEventListener("click", (e) => { const cartao = e.target.closest("[data-obj]"); if (cartao) abrePronto(cartao.dataset.obj); });
  let espera = 0;
  busca.addEventListener("input", () => { clearTimeout(espera); espera = setTimeout(filtra, 120); });
  paleta.addEventListener("change", () => { for (const c of [...vivos.keys()]) solta(c); pede(); });
  pausa.addEventListener("click", () => { tocando = !tocando; antes = 0; rotuloPausa(); pede(); });
  encerrar = () => {
    encerrar = null;
    clearTimeout(espera);
    cancelAnimationFrame(quadro);
    observador.disconnect();
    detalhe?.fecha();
    for (const c of [...vivos.keys()]) solta(c);
  };
  filtra();
  rotuloPausa();
  for (const c of raiz.querySelectorAll("a[data-obj-vivo]")) observador.observe(c);
  pronto.then(pede).catch(falhou);
  return (nome) => {
    const o = itens.find((x) => tema && nomeNoEndereco(x) === nome);
    if (o) abrePronto(o.id);
    return Boolean(o);
  };
}
