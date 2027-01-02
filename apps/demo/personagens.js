// Estúdio de personagens: a pessoa fica viva no palco, e cada escolha muda o desenho e o código ao mesmo tempo.
// O desenho vem do próprio kit (InteiroElenco em 2D, <inteiro-objeto> em 3D): o que aparece aqui é o que o código copiado faz.
import { esc } from "./content/format.js";

const KIT = new URL("./kit/", import.meta.url);
const TROCA = 0.5; // segundos entre uma expressão ou gesto e o seguinte
const PASSO = 1000 / 30;
const PARADO = 1; // instante mostrado a quem pediu menos movimento ou pausou

/** Nomes em português e inglês. A ordem é a da tela; os ids são os do kit. */
export const NOMES = {
  expressao: { neutro: ["Neutro", "Neutral"], alegria: ["Alegria", "Joy"], orgulho: ["Orgulho", "Pride"], alivio: ["Alívio", "Relief"], duvida: ["Dúvida", "Doubt"], surpresa: ["Surpresa", "Surprise"], medo: ["Medo", "Fear"], raiva: ["Raiva", "Anger"], tristeza: ["Tristeza", "Sadness"] },
  gesto: { repouso: ["Repouso", "At rest"], acenar: ["Acenar", "Wave"], apontar: ["Apontar", "Point"], mostrar: ["Mostrar", "Show"], segurar: ["Segurar", "Hold"], pensar: ["Pensar", "Think"], recusar: ["Recusar", "Refuse"], cobrir: ["Cobrir a boca", "Cover mouth"], comemorar: ["Comemorar", "Celebrate"] },
  segura: { celular: ["Celular", "Phone"], livro: ["Livro", "Book"], lampada: ["Lâmpada", "Light bulb"], cafe: ["Café", "Coffee"], chave: ["Chave", "Key"], moeda: ["Moeda", "Coin"], lupa: ["Lupa", "Magnifier"], caixa: ["Caixa", "Box"] },
  traje: { proprio: ["A própria", "Their own"], camiseta: ["Camiseta", "T-shirt"], listrada: ["Listrada", "Striped"], camisa: ["Camisa", "Shirt"], cardigan: ["Cardigã", "Cardigan"], sueter: ["Suéter", "Sweater"], moletom: ["Moletom", "Hoodie"], blazer: ["Blazer", "Blazer"], jaqueta: ["Jaqueta", "Jacket"], jaleco: ["Jaleco", "Lab coat"], suspensorio: ["Suspensório", "Suspenders"], jardineira: ["Jardineira", "Overalls"] },
  cor: { propria: ["A própria", "Their own"], principal: ["Violeta", "Violet"], apoio: ["Menta", "Mint"], azul: ["Azul", "Blue"], destaque: ["Âmbar", "Amber"], metal: ["Neutro", "Neutral"] },
  pele: { clara: ["Clara", "Light"], rosada: ["Rosada", "Rosy"], oliva: ["Oliva", "Olive"], parda: ["Parda", "Tan"], marrom: ["Marrom", "Brown"], escura: ["Escura", "Dark"] },
  cabelo: { preto: ["Preto", "Black"], castanho: ["Castanho", "Brown"], cacau: ["Cacau", "Cocoa"], cobre: ["Cobre", "Copper"], loiro: ["Loiro", "Blond"], grisalho: ["Grisalho", "Gray"] },
  penteado: { cachos: ["Cachos", "Curls"], crespo: ["Crespo", "Coils"], trancas: ["Tranças", "Braids"], ondas: ["Ondas", "Waves"], liso: ["Liso", "Straight"], chanel: ["Chanel", "Bob"], rabo: ["Rabo alto", "Ponytail"], chiquinhas: ["Chiquinhas", "Pigtails"], coque: ["Coque", "Bun"], alto: ["Alto", "High top"], topete: ["Topete", "Quiff"], lado: ["De lado", "Side part"], curto: ["Curto", "Short"], tigela: ["Tigela", "Bowl cut"], calvo: ["Calvo", "Bald"], barba: ["Raspado com barba", "Shaved, with beard"], bone: ["Boné", "Cap"], turbante: ["Turbante", "Head wrap"], veu: ["Véu", "Headscarf"], capuz: ["Capuz", "Hood"] },
  oculos: { sem: ["Sem óculos", "No glasses"], redondo: ["Redondos", "Round"], quadrado: ["Quadrados", "Square"] },
  brinco: { sem: ["Sem brinco", "No earrings"], ponto: ["Ponto", "Stud"], argola: ["Argola", "Hoop"] },
  costura: { escolha: ["Tensão: os dois convivem", "Tension: both live together"], perigo: ["Ruptura: os lados se soltam", "Rupture: the sides come loose"], real: ["Decisão: um lado vence", "Decision: one side wins"], ok: ["Resolução: os lados se encaixam", "Resolution: the sides fit"] },
  olhar: { frente: ["Para a frente", "Straight ahead"], esquerda: ["Para a esquerda", "Left"], direita: ["Para a direita", "Right"], cima: ["Para cima", "Up"], baixo: ["Para baixo", "Down"], ponteiro: ["Segue o ponteiro", "Follows the pointer"] },
};
const OLHAR = { frente: [0, 0], esquerda: [-1, 0], direita: [1, 0], cima: [0, -0.9], baixo: [0, 0.9], ponteiro: [0, 0] };
const COR_NO_VIDEO = { principal: "violeta", apoio: "menta", azul: "azul", destaque: "ambar", metal: "neutro" };
const TRACOS = ["pele", "cabelo", "penteado", "oculos", "brinco"];
/** Exemplos de uma pessoa com dois lados: nome, o lado de cá e o lado de lá. */
const LADOS = [
  ["mascara", ["Por fora e por dentro", "Outside and inside"], { expressao: "tristeza" }, { oExpressao: "alegria", costura: "escolha", solta: 0 }],
  ["trabalho", ["Em casa e no trabalho", "At home and at work"], { expressao: "neutro", traje: "moletom" }, { oExpressao: "orgulho", oTraje: "blazer", costura: "escolha", solta: 0 }],
  ["briga", ["Em briga consigo", "At odds with oneself"], { expressao: "medo" }, { oExpressao: "raiva", costura: "perigo", solta: 0.7 }],
  ["decide", ["Da dúvida à decisão", "From doubt to decision"], { expressao: "duvida" }, { oExpressao: "orgulho", costura: "real", solta: 0 }],
  ["encontro", ["Duas pessoas, um rosto", "Two people, one face"], { expressao: "alegria" }, { oQuem: "outra", oExpressao: "alegria", costura: "ok", solta: 0 }],
];
export const PADRAO = Object.freeze({ pele: "", cabelo: "", penteado: "", oculos: "", brinco: "", dois: false, oQuem: "", oExpressao: "alegria", oTraje: "", costura: "escolha", solta: 0, forma: "2d", quem: "bia", expressao: "alegria", gesto: "acenar", segura: "lampada", traje: "proprio", cor: "propria", lado: 1, olhar: "frente", fala: false, corpo: "meio", anda: false, movimento: true, giro: 0, inclinacao: 8, aproximar: 1.5 });

const js = (v) => JSON.stringify(v).replace(/"(\w+)":/g, " $1: ").replace(/,(?=\S)/g, ", ").replace(/,\s+/g, ", ").replace(/\}$/, " }").replace(/\{\s+/, "{ ");

/** "bia; penteado:coque": a pessoa e os traços trocados, no formato que o kit entende em 2D e em 3D. */
export const pessoaCom = (e) => [e.quem, ...TRACOS.filter((t) => e[t]).map((t) => `${t}:${e[t]}`)].join("; ");
const outroLado = (e) => ({ ...(e.oQuem && e.oQuem !== e.quem ? { quem: e.oQuem } : {}), expressao: e.oExpressao, ...(e.oTraje ? { traje: e.oTraje } : {}) });
/** Opções de InteiroElenco.desenhar para as escolhas da tela. Só entra o que muda o desenho. */
export function estadoDoDesenho(e) {
  return {
    expressao: e.expressao,
    ...(e.gesto !== "repouso" ? { gesto: e.gesto } : {}),
    ...(e.gesto === "segurar" ? { segura: e.segura } : {}),
    ...(e.gesto !== "repouso" && e.lado < 0 ? { lado: -1 } : {}),
    ...(e.traje !== "proprio" ? { traje: e.traje } : {}),
    ...(e.cor !== "propria" ? { roupa: e.cor } : {}),
    ...(OLHAR[e.olhar].some(Boolean) ? { olhar: OLHAR[e.olhar] } : {}),
    ...(e.corpo === "inteiro" ? { corpo: "inteiro" } : {}),
    ...(e.dois ? { outro: outroLado(e), ...(e.costura !== "escolha" ? { costura: e.costura } : {}), ...(e.solta ? { solta: e.solta } : {}) } : {}),
  };
}

/** Atributos de <inteiro-objeto> para as escolhas da tela. */
export function atributosDo3D(e, corDaRoupa) {
  return {
    objeto: "3d-geral-pessoa-generica", quem: pessoaCom(e), expressao: e.expressao,
    ...(e.traje !== "proprio" ? { traje: e.traje } : {}),
    ...(e.cor !== "propria" ? { cores: `${e.papel}:${corDaRoupa}` } : {}),
    tema: "noite", fundo: "false",
    ...(e.giro ? { giro: String(e.giro) } : {}), inclinacao: String(e.inclinacao), ...(e.aproximar !== 1 ? { aproximar: String(e.aproximar) } : {}),
    ...(e.movimento ? {} : { parado: "true" }),
  };
}

/** Código pronto para copiar: na página e no vídeo. */
export function codigoDoPersonagem(e, rotulo, corDaRoupa) {
  if (e.forma === "3d") {
    const at = Object.entries({ ...atributosDo3D(e, corDaRoupa), rotulo }).map(([n, v]) => `  ${n}="${v}"`).join("\n");
    return { pagina: `<script src="assets/inteiro-elemento.js"></script>\n\n<inteiro-objeto\n${at}\n></inteiro-objeto>`, video: comandoDeVideo(e) };
  }
  const estado = { id: "pessoa", ...estadoDoDesenho(e) }, segue = e.olhar === "ponteiro";
  const topo = `<script src="assets/objetos/paleta.js"></script>\n<script src="assets/objetos/elenco.js"></script>\n\n<svg id="pessoa" viewBox="0 0 600 ${e.corpo === "inteiro" ? 1500 : 760}" role="img" aria-label="${rotulo}"></svg>\n\n`;
  if (!e.movimento) return { pagina: `${topo}<script>\n  document.querySelector("#pessoa").innerHTML =\n    InteiroElenco.desenhar("${pessoaCom(e)}", ${js(estado)});\n</script>`, video: comandoDeVideo(e) };
  const vivos = ["vida: s", ...(e.fala ? ["fala: Math.abs(Math.sin(s * 9)) * 0.7"] : []), ...(e.corpo === "inteiro" && e.anda ? ["anda: s * 5"] : []), ...(segue ? ["olhar"] : [])];
  const ponteiro = segue ? `\n  let olhar = [0, 0];\n  addEventListener("pointermove", (e) => {\n    const r = pessoa.getBoundingClientRect(), lim = (v) => Math.max(-1, Math.min(1, v));\n    olhar = [lim((e.clientX - r.x - r.width / 2) / r.width), lim((e.clientY - r.y - r.height * 0.4) / r.height)];\n  });\n` : "";
  return { pagina: `${topo}<script>\n  const pessoa = document.querySelector("#pessoa");\n  const estado = ${js(estado)};\n  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;\n${ponteiro}\n  (function quadro(ms) {\n    const s = ms / 1000 + 1;\n    pessoa.innerHTML = InteiroElenco.desenhar("${pessoaCom(e)}", { ...estado, ${vivos.join(", ")} });\n    if (!calmo) requestAnimationFrame(quadro);\n  })(0);\n</script>`, video: comandoDeVideo(e) };
}

function comandoDeVideo(e) {
  if (e.forma === "3d") return `// no roteiro de uma cena contínua\ncena.objeto("pessoa", { x: 540, y: 820, w: 900, h: 900, objeto: "3d-geral-pessoa-generica",\n  quem: "${pessoaCom(e)}", expressao: "${e.expressao}"${e.traje !== "proprio" ? `, traje: "${e.traje}"` : ""}${e.giro ? `, giro: ${e.giro}` : ""}, inclinacao: ${e.inclinacao}${e.aproximar !== 1 ? `, aproximar: ${e.aproximar}` : ""} });`;
  const acao = e.fala && e.gesto !== "segurar" ? "falar" : e.gesto === "repouso" ? "parado" : e.gesto;
  const op = [["variante", e.quem], ["acao", acao], ["expressao", e.expressao], ...(acao === "segurar" ? [["objeto", e.segura]] : []), ...(e.traje !== "proprio" ? [["traje", e.traje]] : []), ...(COR_NO_VIDEO[e.cor] ? [["cor", COR_NO_VIDEO[e.cor]]] : []), ...(TRACOS.some((t) => e[t]) ? [["tracos", `"${pessoaCom(e).split("; ").slice(1).join("; ")}"`]] : []), ...(e.dois ? [["outro", `"${Object.entries(outroLado(e)).map((x) => x.join(":")).join("; ")}"`], ["costura", e.costura]] : [])];
  return `npx inteiro motion add personagem --id ${e.quem} --out . --inserir \\\n  ${op.map(([n, v], i) => `--${n} ${v}${i === op.length - 1 ? "" : i % 3 === 2 ? " \\\n  " : " "}`).join("")}`;
}

/** Estrutura do estúdio. Vai no texto da página; `bindPersonagens` dá vida a ela. */
export function estudioDePersonagens(t) {
  const aba = (id, nome, primeira) => `<button type="button" role="tab" id="per-aba-${id}" aria-controls="per-painel" aria-selected="${Boolean(primeira)}"${primeira ? "" : ' tabindex="-1"'} data-per-aba="${id}">${nome}</button>`;
  const codigo = (id, titulo, linguagem) => `<div><h3 class="obj-sub">${titulo}</h3><figure class="code"><figcaption><span class="in-voice-machine" data-per-linguagem="${id}">${linguagem}</span><button type="button" class="copy" data-copy>${t("Copiar", "Copy")}</button></figcaption><pre tabindex="0"><code data-per-codigo="${id}"></code></pre></figure></div>`;
  return `<div class="per-estudio" data-personagens>
<div class="per-palco"><div class="per-tela" data-per-tela></div><p class="per-legenda"><strong data-per-nome></strong><span data-per-sobre></span></p>
<div class="per-botoes"><button type="button" class="in-button in-button--secondary" data-per-toca></button><button type="button" class="in-button in-button--secondary" data-per-sorteia>${t("Sortear", "Shuffle")}</button><button type="button" class="in-button in-button--quiet" data-per-volta>${t("Voltar ao padrão", "Reset")}</button></div></div>
<div class="per-lado"><div class="per-formas" role="group" aria-label="${t("Forma", "Form")}"><button type="button" data-per-forma="2d" aria-pressed="true">${t("Desenho", "Drawing")}</button><button type="button" data-per-forma="3d" aria-pressed="false">${t("Em 3D", "In 3D")}</button></div>
<div class="in-tabs per-abas" role="tablist" aria-label="${t("O que mudar", "What to change")}">${aba("quem", t("Pessoa", "Person"), true)}${aba("tracos", t("Traços", "Features"))}${aba("dois", t("Dois lados", "Two sides"))}${aba("expressao", t("Expressão", "Expression"))}${aba("gesto", t("Gesto", "Gesture"))}${aba("segura", t("Na mão", "In hand"))}${aba("traje", t("Roupa", "Outfit"))}${aba("ajustes", t("Ajustes", "Settings"))}</div>
<div class="per-painel" id="per-painel" role="tabpanel" aria-labelledby="per-aba-quem" data-per-painel></div></div>
<p class="per-erro in-field-help" role="alert" data-per-erro hidden></p>
<div class="per-codigos">${codigo("pagina", t("Na sua página", "On your page"), "html")}${codigo("video", t("No vídeo", "In a video"), "bash")}</div></div>`;
}

const carregados = new Map();
function script(arquivo) {
  if (!carregados.has(arquivo)) carregados.set(arquivo, new Promise((ok, falha) => {
    const no = document.createElement("script");
    no.src = new URL(arquivo, KIT).href; no.onload = ok;
    no.onerror = () => { carregados.delete(arquivo); no.remove(); falha(new Error(arquivo)); };
    document.head.append(no);
  }));
  return carregados.get(arquivo);
}

let encerrar = null;
/** Liga o estúdio da página. A próxima chamada desliga a anterior. */
export function bindPersonagens(article, locale) {
  encerrar?.(); encerrar = null;
  const raiz = article.querySelector("[data-personagens]");
  if (!raiz) return;
  const t = (pt, en) => (locale === "en" ? en : pt), E = globalThis.InteiroElenco, RECORTE = globalThis.InteiroPaleta.recorte;
  const q = (s) => raiz.querySelector(s), tela = q("[data-per-tela]"), painel = q("[data-per-painel]"), toca = q("[data-per-toca]"), aviso = q("[data-per-erro]");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  const e = { ...PADRAO, movimento: !calmo.matches };
  let aba = "quem", svg = null, elemento = null, quadro = 0, ultimo = 0, visivel = true, mira = [0, 0], olho = [0, 0], relogio = PARADO;
  const passagem = { expressao: { de: e.expressao, em: -9 }, gesto: { de: "repouso", em: PARADO } };
  const nome = (grupo, id) => t(...NOMES[grupo][id]);
  const corDaRoupa = () => (e.cor[0] === "#" ? e.cor : RECORTE.roupa[e.cor]);
  const papel = () => E.pessoas[e.quem].roupa; // papel da paleta que o 3D troca para mudar a roupa desta pessoa
  const nomeDaPessoa = (id) => `${E.pessoas[id].nome}, ${E.pessoas[id].idade}`;
  const rotulo = () => `${E.pessoas[e.quem].nome}, ${nome("expressao", e.expressao).toLowerCase()}`;
  const desenho = (quem, estado, id) => E.desenhar(quem, { id, vida: PARADO, ...estado });

  // ---------- Palco ----------
  const suave = (x) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };
  function pinta2d() {
    const k = (p) => suave((relogio - p.em) / TROCA), s = relogio;
    const alvo = e.olhar === "ponteiro" ? mira : OLHAR[e.olhar];
    olho = olho.map((v, i) => (e.movimento ? v + (alvo[i] - v) * 0.2 : alvo[i]));
    svg.innerHTML = E.desenhar(pessoaCom(e), {
      id: "per-palco", ...estadoDoDesenho(e), lado: e.lado, antes: passagem.expressao.de, k: e.movimento ? k(passagem.expressao) : 1, gesto: e.gesto, gestoAntes: passagem.gesto.de, kg: e.movimento ? k(passagem.gesto) : 1,
      olhar: olho, vida: s, ...(e.fala && e.movimento ? { fala: Math.abs(Math.sin(s * 9)) * 0.7 } : {}), ...(e.corpo === "inteiro" && e.anda ? { anda: s * 5 } : {}),
    });
  }
  function passo(ms) {
    quadro = 0;
    if (!raiz.isConnected) return encerrar?.();
    if (!svg) return; // passou para 3D entre um quadro e outro
    if (!ultimo) ultimo = ms;
    if (ms - ultimo >= PASSO) { relogio += Math.min(0.1, (ms - ultimo) / 1000); ultimo = ms; pinta2d(); }
    anda();
  }
  function anda() { if (!quadro && visivel && e.movimento && e.forma === "2d") quadro = requestAnimationFrame(passo); }
  async function monta3d() {
    window.InteiroObjetoCarregador ??= script;
    await script("inteiro-elemento.js");
    if (e.forma !== "3d" || !raiz.isConnected) return;
    if (!elemento) {
      elemento = document.createElement("inteiro-objeto");
      elemento.addEventListener("erro", (x) => falhou(x.detail));
      tela.replaceChildren(elemento);
    }
    const at = { proporcao: (tela.clientWidth / tela.clientHeight).toFixed(3), ...atributosDo3D({ ...e, papel: papel() }, corDaRoupa()), rotulo: rotulo() };
    for (const { name } of [...elemento.attributes]) if (!(name in at) && !["style", "class"].includes(name)) elemento.removeAttribute(name);
    for (const [n, v] of Object.entries(at)) if (elemento.getAttribute(n) !== v) elemento.setAttribute(n, v);
  }
  function monta2d() {
    elemento = null;
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("role", "img");
    tela.replaceChildren(svg);
  }
  function falhou(erro) { console.error(erro); aviso.hidden = false; aviso.textContent = t("Não foi possível carregar a versão em 3D. Recarregue a página para tentar de novo.", "The 3D version could not be loaded. Reload the page to try again."); }

  // ---------- Painéis ----------
  const ROSTO = "64 40 472 472", BUSTO = "0 0 600 760";
  function cartoes(chave, itens, caixa) {
    return `<div class="per-grade${caixa === BUSTO ? " per-grade--busto" : ""}">${itens.map(([id, rotuloDoItem, quem, estado]) => `<button type="button" class="per-cartao" data-per-chave="${chave}" data-per-valor="${id}" aria-pressed="${e[chave] === id && (chave !== "segura" || e.gesto === "segurar")}"><svg viewBox="${caixa}" aria-hidden="true">${desenho(quem, estado, `per-${chave}-${id}`)}</svg><span>${esc(rotuloDoItem)}</span></button>`).join("")}</div>`;
  }
  const so2d = (aviso) => `<p class="per-nota">${aviso || t("Gestos e objetos na mão existem no desenho. Em 3D, a pessoa levanta os braços e volta.", "Gestures and hand objects exist in the drawing. In 3D, the person raises their arms and comes back.")}</p><button type="button" class="in-button in-button--secondary" data-per-forma="2d">${t("Ver no desenho", "See in the drawing")}</button>`;
  const campo = (titulo, controle) => `<label class="in-field"><span class="in-field__label">${titulo}</span>${controle}</label>`;
  const lista = (chave, pares) => `<select class="in-input" data-per-campo="${chave}">${pares.map(([v, n]) => `<option value="${v}"${String(e[chave]) === v ? " selected" : ""}>${n}</option>`).join("")}</select>`;
  const faixa = (chave, min, max, de) => `<input type="range" data-per-campo="${chave}" min="${min}" max="${max}" step="${de}" value="${e[chave]}" />`;
  const marca = (chave, titulo) => `<label class="obj-marca"><input type="checkbox" data-per-campo="${chave}"${e[chave] ? " checked" : ""} /> ${titulo}</label>`;
  function cores() {
    const livre = e.cor[0] === "#";
    return `<fieldset class="per-cores"><legend>${t("Cor da roupa", "Outfit color")}</legend>${Object.keys(NOMES.cor).map((c) => `<button type="button" data-per-chave="cor" data-per-valor="${c}" aria-pressed="${e.cor === c}"><i style="background:${c === "propria" ? (RECORTE.roupa[E.pessoas[e.quem].tom || E.pessoas[e.quem].roupa] || "") : RECORTE.roupa[c]}"></i>${nome("cor", c)}</button>`).join("")}<label class="per-livre"${livre ? " data-ligada" : ""}><input type="color" data-per-campo="cor" value="${livre ? e.cor : "#8478ae"}" />${t("Outra cor", "Other color")}</label></fieldset>`;
  }
  const amostras = (chave, titulo, tons) => `<fieldset class="per-cores"><legend>${titulo}</legend>${Object.keys(NOMES[chave]).map((c) => `<button type="button" data-per-chave="${chave}" data-per-valor="${c}" aria-pressed="${(e[chave] || E.pessoas[e.quem][chave]) === c}"><i style="background:${tons[c]}"></i>${nome(chave, c)}</button>`).join("")}</fieldset>`;
  const comProprio = (chave) => [["", t("Como no elenco", "As in the cast")], ...Object.keys(NOMES[chave]).map((c) => [c, nome(chave, c)])];
  function tracos() {
    const sem = { ...e, penteado: "" };
    return `<p class="per-nota">${t("Troque os traços e crie alguém que não está no elenco. O que você escolher vale no desenho e em 3D.", "Change the features and create someone who is not in the cast. Your choices apply to the drawing and to 3D.")}</p>${amostras("pele", t("Pele", "Skin"), RECORTE.pele)}${amostras("cabelo", t("Cor do cabelo", "Hair color"), RECORTE.cabelo)}<div class="per-campos">${campo(t("Óculos", "Glasses"), lista("oculos", comProprio("oculos")))}${campo(t("Brinco", "Earrings"), lista("brinco", comProprio("brinco")))}</div>${cartoes("penteado", Object.keys(NOMES.penteado).map((id) => [id, nome("penteado", id), pessoaCom({ ...sem, penteado: id }), { expressao: "orgulho" }]), ROSTO)}`;
  }
  const parDe = (quem) => E.nomes[(E.nomes.indexOf(quem) + 9) % E.nomes.length];
  const ladosDe = ([, , ca, la]) => ({ ...ca, ...la, oQuem: la.oQuem ? parDe(e.quem) : "", oTraje: la.oTraje || "" });
  function dois() {
    if (e.forma === "3d") return so2d(t("A pessoa de dois lados existe no desenho.", "The two-sided person exists in the drawing."));
    const exemplos = [["um", t("Um lado só", "One side only"), { ...e, dois: false }], ...LADOS.map((l) => [l[0], t(...l[1]), { ...e, traje: "proprio", ...ladosDe(l), dois: true }])];
    return `<p class="per-nota">${t("A linha que já divide o rosto em luz e sombra pode dividir a pessoa: um estado de cada lado, duas roupas, até duas pessoas. A cor da linha diz o que os lados vivem.", "The line that already splits the face into light and shadow can split the person: one state on each side, two outfits, even two people. The color of the line tells what the sides are living.")}</p><div class="per-grade per-grade--lados">${exemplos.map(([id, rot, x]) => `<button type="button" class="per-cartao" data-per-lados="${id}" aria-pressed="${id === "um" ? !e.dois : e.dois === id}"><svg viewBox="${BUSTO}" aria-hidden="true">${desenho(pessoaCom(x), { ...estadoDoDesenho({ ...x, gesto: "repouso", corpo: "meio", olhar: "frente" }) }, `per-l-${id}`)}</svg><span>${esc(rot)}</span></button>`).join("")}</div>${e.dois ? `<div class="per-campos">${campo(t("Expressão do outro lado", "Expression of the other side"), lista("oExpressao", Object.keys(NOMES.expressao).map((x) => [x, nome("expressao", x)])))}${campo(t("Quem é o outro lado", "Who the other side is"), lista("oQuem", [["", t("A mesma pessoa", "The same person")], ...E.nomes.map((x) => [x, nomeDaPessoa(x)])]))}${campo(t("Roupa do outro lado", "Outfit of the other side"), lista("oTraje", [["", t("A mesma", "The same")], ...Object.keys(NOMES.traje).filter((x) => x !== "proprio").map((x) => [x, nome("traje", x)])]))}${campo(t("O que a linha conta", "What the line tells"), lista("costura", Object.keys(NOMES.costura).map((x) => [x, nome("costura", x)])))}${campo(t("Afastar os lados", "Pull the sides apart"), faixa("solta", 0, 1, 0.1))}</div>` : ""}`;
  }
  function ajustes() {
    if (e.forma === "3d") return `<div class="per-campos">${campo(t("Girar a pessoa", "Turn the person"), faixa("giro", -180, 180, 5))}${campo(t("Altura da câmera", "Camera height"), faixa("inclinacao", -10, 60, 1))}${campo(t("Aproximação", "Zoom"), faixa("aproximar", 0.8, 3, 0.1))}</div>`;
    return `<div class="per-campos">${campo(t("Olhar", "Gaze"), lista("olhar", Object.keys(NOMES.olhar).map((o) => [o, nome("olhar", o)])))}${campo(t("Mão que faz o gesto", "Gesturing hand"), lista("lado", [["1", t("À direita de quem vê", "Viewer's right")], ["-1", t("À esquerda de quem vê", "Viewer's left")]]))}${campo(t("Enquadramento", "Framing"), lista("corpo", [["meio", t("Da cintura para cima", "Waist up")], ["inteiro", t("Corpo inteiro", "Full body")]]))}${marca("fala", t("Falando", "Speaking"))}${e.corpo === "inteiro" ? marca("anda", t("Andando", "Walking")) : ""}</div>`;
  }
  function mostraPainel() {
    const rosto = (x) => ({ ...(e.traje !== "proprio" ? { traje: e.traje } : {}), ...(e.cor !== "propria" ? { roupa: e.cor } : {}), ...x });
    const conteudo = {
      quem: () => cartoes("quem", E.nomes.map((id) => [id, nomeDaPessoa(id), id, { expressao: id === "raul" ? "neutro" : "orgulho" }]), ROSTO),
      expressao: () => cartoes("expressao", Object.keys(NOMES.expressao).map((id) => [id, nome("expressao", id), pessoaCom(e), rosto({ expressao: id })]), ROSTO),
      gesto: () => (e.forma === "3d" ? so2d() : cartoes("gesto", Object.keys(NOMES.gesto).map((id) => [id, nome("gesto", id), pessoaCom(e), rosto({ expressao: e.expressao, gesto: id, lado: e.lado, ...(id === "segurar" ? { segura: e.segura } : {}) })]), BUSTO)),
      segura: () => (e.forma === "3d" ? so2d() : cartoes("segura", Object.keys(NOMES.segura).map((id) => [id, nome("segura", id), pessoaCom(e), rosto({ expressao: e.expressao, gesto: "segurar", segura: id, lado: e.lado })]), BUSTO)),
      traje: () => cores() + cartoes("traje", Object.keys(NOMES.traje).map((id) => [id, nome("traje", id), pessoaCom(e), { expressao: e.expressao, traje: id, ...(e.cor !== "propria" ? { roupa: e.cor } : {}) }]), BUSTO),
      tracos, dois, ajustes,
    };
    painel.innerHTML = conteudo[aba]();
    painel.setAttribute("aria-labelledby", `per-aba-${aba}`);
  }

  // ---------- Escolhas ----------
  function mostra(tambemPainel = true) {
    const p = E.pessoas[e.quem];
    q("[data-per-nome]").textContent = TRACOS.some((x) => e[x]) ? t(`Pessoa nova, a partir de ${p.nome}`, `New person, based on ${p.nome}`) : `${p.nome}, ${p.idade} ${t("anos", "years old")}`;
    q("[data-per-sobre]").textContent = [nome("expressao", e.expressao), ...(e.forma === "2d" ? [e.gesto === "segurar" ? `${nome("gesto", "segurar")}: ${nome("segura", e.segura).toLowerCase()}` : nome("gesto", e.gesto)] : []), e.traje === "proprio" ? null : nome("traje", e.traje), e.dois && e.forma === "2d" ? t(`do outro lado, ${nome("expressao", e.oExpressao).toLowerCase()}`, `on the other side, ${nome("expressao", e.oExpressao).toLowerCase()}`) : null].filter(Boolean).join(" · ");
    toca.textContent = e.movimento ? t("Deixar parado", "Hold still") : t("Animar", "Animate");
    for (const b of raiz.querySelectorAll(".per-formas [data-per-forma]")) b.setAttribute("aria-pressed", String(b.dataset.perForma === e.forma));
    tela.toggleAttribute("data-inteiro", e.forma === "2d" && e.corpo === "inteiro");
    if (e.forma === "3d") { svg = null; monta3d().catch(falhou); }
    else {
      if (!svg) monta2d();
      svg.setAttribute("viewBox", e.corpo === "inteiro" ? "-60 0 720 1500" : "-40 0 680 760");
      svg.setAttribute("aria-label", rotulo());
      pinta2d(); anda();
    }
    const c = codigoDoPersonagem({ ...e, papel: papel() }, rotulo(), corDaRoupa());
    for (const no of raiz.querySelectorAll("[data-per-codigo]")) no.textContent = c[no.dataset.perCodigo];
    q('[data-per-linguagem="video"]').textContent = e.forma === "3d" ? "js" : "bash";
    if (tambemPainel) mostraPainel();
  }
  function muda(novo) {
    for (const chave of ["expressao", "gesto"]) if (novo[chave] && novo[chave] !== e[chave]) { passagem[chave] = { de: e[chave], em: relogio }; }
    Object.assign(e, novo);
  }
  function escolhe(chave, valor) { muda({ [chave]: valor, ...(chave === "quem" ? Object.fromEntries(TRACOS.map((x) => [x, ""])) : {}), ...(chave === "segura" ? { gesto: "segurar" } : {}) }); mostra(false); marcaEscolhas(); }
  /** Atualiza a marca sem redesenhar a grade: o foco do teclado fica onde está. */
  function marcaEscolhas() {
    const grade = { quem: ["quem"], expressao: ["expressao"], gesto: ["gesto"], segura: ["segura"], traje: ["traje", "cor"], tracos: TRACOS }[aba] || [];
    const foco = document.activeElement?.dataset?.perValor, chaveDoFoco = document.activeElement?.dataset?.perChave;
    if (["cor", "pele", "cabelo"].includes(chaveDoFoco)) { mostraPainel(); raiz.querySelector(`[data-per-chave="${chaveDoFoco}"][data-per-valor="${foco}"]`)?.focus(); return; }
    for (const b of painel.querySelectorAll("[data-per-chave]")) if (grade.includes(b.dataset.perChave)) b.setAttribute("aria-pressed", String(e[b.dataset.perChave] === b.dataset.perValor && (b.dataset.perChave !== "segura" || e.gesto === "segurar")));
  }
  const sorte = (x) => x[Math.floor(Math.random() * x.length)];

  raiz.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.perAba) return trocaAba(b.dataset.perAba);
    if (b.dataset.perLados) { const l = LADOS.find((x) => x[0] === b.dataset.perLados); muda(l ? { traje: "proprio", ...ladosDe(l), dois: l[0] } : { dois: false }); mostra(); return painel.querySelector(`[data-per-lados="${b.dataset.perLados}"]`)?.focus(); }
    if (b.dataset.perForma) { e.forma = b.dataset.perForma; aviso.hidden = true; return mostra(); }
    if (b.dataset.perChave) return escolhe(b.dataset.perChave, b.dataset.perValor);
    if (b === toca) { e.movimento = !e.movimento; ultimo = 0; return mostra(false); }
    if (b.hasAttribute("data-per-volta")) { muda({ ...PADRAO, forma: e.forma, movimento: !calmo.matches }); return mostra(); }
    if (b.hasAttribute("data-per-sorteia")) { muda({ quem: sorte(E.nomes), expressao: sorte(Object.keys(NOMES.expressao)), gesto: sorte(Object.keys(NOMES.gesto)), segura: sorte(Object.keys(NOMES.segura)), traje: sorte(Object.keys(NOMES.traje)), cor: sorte(Object.keys(NOMES.cor)), lado: sorte([1, -1]), pele: sorte(E.tracos.pele), cabelo: sorte(E.tracos.cabelo), penteado: sorte(E.tracos.penteado), oculos: sorte(["", ...E.tracos.oculos]), dois: Math.random() < 0.4, oQuem: "", oTraje: sorte(["", "blazer", "moletom", "jaleco"]), oExpressao: sorte(Object.keys(NOMES.expressao)), ...sorte([{ costura: "escolha", solta: 0 }, { costura: "perigo", solta: 0.7 }, { costura: "real", solta: 0 }, { costura: "ok", solta: 0 }]) }); return mostra(); }
  });
  raiz.addEventListener("input", (ev) => {
    const c = ev.target.closest("[data-per-campo]");
    if (!c) return;
    const chave = c.dataset.perCampo, valor = c.type === "checkbox" ? c.checked : c.type === "range" || chave === "lado" ? Number(c.value) : c.value;
    muda({ [chave]: valor });
    mostra(chave === "corpo");
    if (chave === "corpo") painel.querySelector('[data-per-campo="corpo"]')?.focus();
  });
  painel.addEventListener("change", (ev) => { if (ev.target.type === "color") mostraPainel(); });
  const abas = [...raiz.querySelectorAll("[data-per-aba]")];
  function trocaAba(id, foca) {
    aba = id;
    for (const b of abas) { const sim = b.dataset.perAba === id; b.setAttribute("aria-selected", String(sim)); b.tabIndex = sim ? 0 : -1; if (sim && foca) b.focus(); }
    mostraPainel();
  }
  q('[role="tablist"]').addEventListener("keydown", (ev) => {
    const i = abas.indexOf(ev.target), ir = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[ev.key];
    if (i < 0 || ir === undefined) return;
    ev.preventDefault(); trocaAba(abas[(ir + abas.length) % abas.length].dataset.perAba, true);
  });
  const segue = (ev) => {
    if (e.olhar !== "ponteiro" || !svg) return;
    const r = svg.getBoundingClientRect(), lim = (v) => Math.max(-1, Math.min(1, v));
    mira = [lim((ev.clientX - r.x - r.width / 2) / r.width), lim((ev.clientY - r.y - r.height * 0.4) / r.height)];
    if (!e.movimento) pinta2d();
  };
  addEventListener("pointermove", segue, { passive: true });
  // No celular o palco acompanha a rolagem logo abaixo do cabeçalho, que também fica preso no alto.
  const topo = document.querySelector(".topbar"), altura = new ResizeObserver(() => raiz.style.setProperty("--topo-da-pagina", `${topo.offsetHeight}px`));
  if (topo) altura.observe(topo);
  const janela = new IntersectionObserver((v) => { visivel = v.at(-1).isIntersecting; ultimo = 0; anda(); });
  janela.observe(tela);
  encerrar = () => { encerrar = null; cancelAnimationFrame(quadro); janela.disconnect(); altura.disconnect(); removeEventListener("pointermove", segue); };
  mostra();
}
