// Galeria de cenários: um palco vivo, o que a cena vive, e um mural em que cada lugar aparece numa combinação diferente.
// O palco usa o próprio kit (InteiroCenarios): o que aparece aqui é o que o código copiado faz.
import { arquivosDoCenario3d, cenarios, estadosDaCena, gruposDeCenario } from "./content/cenarios-data.js";
import { esc } from "./content/format.js";

const ARQUIVOS = ["inteiro-motion.tokens.js", "inteiro-motion.js", "inteiro-pecas.js", "inteiro-cenarios.js", "inteiro-cenarios-planos.js", "inteiro-cenarios-mundos.js", "inteiro-cenarios-historias.js"];
const DESENHO_DA_PESSOA = ["objetos/paleta.js", "objetos/elenco.js"];
const HISTORIA = "tensao@0; ruptura@3; decisao@6; resolucao@9", CICLO = 12.5;
/** O que a cena vive, mais a passagem pelos quatro momentos. */
const ESTADOS = [...estadosDaCena, { id: "historia", nome: { pt: "A história toda", en: "The whole story" }, diz: { pt: "O fundo passa pelos quatro momentos, na hora que você marcar.", en: "The background goes through all four moments, at the times you set." } }];
export const OPCOES = {
  lados: [["luz", "Luz e sombra", "Light and shadow"], ["dia-e-noite", "Dia e noite", "Day and night"], ["cor-e-traco", "Cor e traço", "Color and line"], ["traco", "Tudo em traço", "All in line"]],
  costura: [["inclinada", "Inclinada", "Slanted"], ["reta", "Reta", "Straight"], ["degraus", "Em degraus", "Stepped"], ["perfil", "Perfil de um rosto", "Profile of a face"]],
  paleta: [["inteiro", "Da casa", "House palette"], ["colorida", "Colorida", "Colorful"]],
  animacao: [["viva", "Animado", "Animated"], ["calma", "Calmo", "Calm"], ["parada", "Parado", "Still"]],
  tom: [["escuro", "Escuro", "Dark"], ["claro", "Claro", "Light"]],
  quadro: [["deitado", "Deitado", "Landscape"], ["em-pe", "Em pé", "Portrait"]],
  frente: [["nada", "Só o cenário", "Scene only"], ["pessoa", "Com uma pessoa", "With a person"], ["texto", "Com um título", "With a title"]],
};
const ROTULOS = { lados: ["O que há de cada lado", "What is on each side"], costura: ["Por onde passa a Costura", "Path of the Seam"], paleta: ["Cores", "Colors"], animacao: ["Animação", "Animation"], tom: ["Tom", "Tone"], quadro: ["Formato", "Format"], frente: ["Na frente", "In front"] };
export const PADRAO = Object.freeze({ nome: "3d-ilhas", estado: "tensao", lados: "dia-e-noite", costura: "perfil", paleta: "inteiro", animacao: "viva", tom: "escuro", quadro: "deitado", frente: "nada", giro: 0 });
// A pessoa na frente vive o mesmo que o lugar.
const NA_FRENTE = { inteiro: { expressao: "neutro" }, tensao: { expressao: "duvida", outro: { expressao: "alegria" } }, ruptura: { expressao: "medo", outro: { expressao: "raiva" }, costura: "perigo", solta: 0.6 }, decisao: { expressao: "duvida", outro: { expressao: "orgulho" }, costura: "real" }, resolucao: { expressao: "alegria", outro: {}, costura: "ok" }, historia: { expressao: "orgulho" } };
// Combinações do mural: vizinhos nunca repetem a mesma.
const MISTURA = [["tensao", "dia-e-noite", "perfil"], ["ruptura", "luz", "inclinada"], ["resolucao", "cor-e-traco", "reta"], ["decisao", "luz", "degraus"], ["tensao", "luz", "inclinada", "claro"], ["decisao", "dia-e-noite", "inclinada"], ["tensao", "cor-e-traco", "perfil"], ["inteiro", "luz", "inclinada"], ["ruptura", "dia-e-noite", "degraus"], ["resolucao", "luz", "perfil"], ["tensao", "traco", "reta"]];
export const combinacao = (i) => { const [estado, lados, costura, tom = "escuro"] = MISTURA[i % MISTURA.length]; return { estado, lados, costura, tom }; };

/** Opções de cena.cenario para as escolhas da tela. Só entra o que difere do padrão do kit. */
export function opcoesDoCenario(e) {
  const divide = e.estado !== "inteiro", pede = divide && (["dia-e-noite", "cor-e-traco"].includes(e.lados) || e.costura !== "inclinada");
  return {
    ...(e.estado === "historia" ? { estado: HISTORIA } : divide && !(e.estado === "tensao" && pede) ? { estado: e.estado } : {}),
    ...(e.lados !== "luz" && (divide || e.lados === "traco") ? { lados: e.lados } : {}), ...(divide && e.costura !== "inclinada" ? { costura: e.costura } : {}),
    ...(e.paleta !== "inteiro" ? { paleta: e.paleta } : {}), ...(e.tom === "claro" && !(divide && e.lados === "dia-e-noite") ? { claro: true } : {}), ...(e.animacao !== "viva" ? { animacao: e.animacao } : {}), ...(e.nome.startsWith("3d-") && e.giro ? { giro: e.giro } : {}),
  };
}
const js = (o) => `{ ${Object.entries(o).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ")} }`;
export function codigoDoCenario(e) {
  const o = opcoesDoCenario(e), tem = Object.keys(o).length, [L, A] = e.quadro === "em-pe" ? [1080, 1920] : [1920, 1080], arquivos = [...ARQUIVOS.filter((a) => !/mundos|historias/.test(a) || !e.nome.startsWith("3d-")), ...(e.nome.startsWith("3d-") ? arquivosDoCenario3d : [])];
  return {
    video: `cena.cenario("${e.nome}"${tem ? `, ${js(o)}` : ""});`,
    pagina: `<link rel="stylesheet" href="assets/inteiro-brand.css">\n${arquivos.map((a) => `<script src="assets/${a}"></script>`).join("\n")}\n\n<div id="fundo" style="position:relative;width:${L}px;height:${A}px"></div>\n\n<script>\n  const cenario = InteiroCenarios.criar(document.querySelector("#fundo"), ${js({ nome: e.nome, ...o })});\n${e.animacao === "parada" ? "" : "  (function quadro(ms) {\n    cenario.pintar({ t: ms / 1000 });\n    requestAnimationFrame(quadro);\n  })(0);\n"}</script>`,
  };
}

export function galeriaDeCenarios(t) {
  const lista = (k) => `<label class="in-field"><span class="in-field__label">${t(...ROTULOS[k])}</span><select class="in-input" data-cen-campo="${k}">${OPCOES[k].map(([v, pt, en]) => `<option value="${v}">${t(pt, en)}</option>`).join("")}</select></label>`;
  const codigo = (id, titulo, l) => `<div><h3 class="obj-sub">${titulo}</h3><figure class="code"><figcaption><span class="in-voice-machine">${l}</span><button type="button" class="copy" data-copy>${t("Copiar", "Copy")}</button></figcaption><pre tabindex="0"><code data-cen-codigo="${id}"></code></pre></figure></div>`;
  return `<div class="cen" data-cenarios><span class="in-mo-kit-cores" data-cen-cores hidden></span>
<div class="cen-estados" role="group" aria-label="${t("O que a cena vive", "What the scene is living")}">${ESTADOS.map(({ id, nome }) => `<button type="button" data-cen-estado="${id}"><i aria-hidden="true"></i>${t(nome.pt, nome.en)}</button>`).join("")}</div>
<p class="cen-motivo" data-cen-motivo aria-live="polite"></p>
<div class="cen-palco" data-cen-palco></div>
<div class="cen-linha"><p class="cen-nome"><strong data-cen-nome></strong><span data-cen-serve></span></p><div class="per-botoes"><button type="button" class="in-button in-button--secondary" data-cen-sorteia>${t("Sortear", "Shuffle")}</button><button type="button" class="in-button in-button--quiet" data-cen-volta>${t("Voltar ao padrão", "Reset")}</button></div></div>
<div class="cen-campos">${Object.keys(OPCOES).map(lista).join("")}<label class="in-field" data-cen-giro><span class="in-field__label">${t("Girar a câmera", "Turn the camera")}</span><input type="range" min="-60" max="60" step="5" value="0" data-cen-campo="giro" /></label></div>
<p class="in-field-help" role="alert" data-cen-erro hidden></p>
<div class="per-codigos">${codigo("pagina", t("Na sua página", "On your page"), "html")}${codigo("video", t("Na cena do vídeo", "In the video scene"), "js")}</div>
<h3>${t("Lugares", "Places")} <span class="obj-total">${cenarios.length}</span></h3><p>${t("Cada lugar aparece aqui numa combinação diferente. Escolha um para levá-lo ao palco do jeito que está.", "Each place appears here in a different combination. Pick one to bring it to the stage as it is.")}</p>
<div class="cen-filtro" role="group" aria-label="${t("Filtrar lugares", "Filter places")}"><button type="button" data-cen-grupo="" aria-pressed="true">${t("Todos", "All")}</button>${Object.entries(gruposDeCenario).map(([g, n]) => `<button type="button" data-cen-grupo="${g}" aria-pressed="false">${esc(t(n.pt, n.en))}</button>`).join("")}</div>
<div class="cen-mural">${cenarios.map(({ id, nome, serve, grupo }, i) => `<button type="button" class="cen-cartao" data-cen-lugar="${id}" data-cen-i="${i}" data-cen-do="${grupo}"><span class="cen-mini" data-cen-mini></span><b>${esc(t(nome.pt, nome.en))}</b><small>${esc(t(serve.pt, serve.en))}</small></button>`).join("")}</div></div>`;
}

const carregados = new Map();
function script(kit, arquivo) {
  if (!carregados.has(arquivo)) carregados.set(arquivo, new Promise((ok, falha) => { const no = document.createElement("script"); no.src = new URL(arquivo, kit).href; no.onload = ok; no.onerror = () => { carregados.delete(arquivo); no.remove(); falha(new Error(arquivo)); }; document.head.append(no); }));
  return carregados.get(arquivo);
}

let encerrar = null;
/** Liga a galeria da página. A próxima chamada desliga a anterior. */
export function bindCenarios(article, locale, kit = new URL("./kit/", import.meta.url)) {
  encerrar?.(); encerrar = null;
  const raiz = article.querySelector("[data-cenarios]"); if (!raiz) return;
  const t = (pt, en) => (locale === "en" ? en : pt), q = (s) => raiz.querySelector(s), qq = (s) => [...raiz.querySelectorAll(s)], palco = q("[data-cen-palco]"), calmo = matchMedia("(prefers-reduced-motion: reduce)"), e = { ...PADRAO }, vivas = new Map();
  let cena = null, inicio = performance.now(), quadro = 0, ultimo = 0, vez = 0, visivel = true, anterior = null, pedido = 0;
  const falhou = (x) => { console.error(x); const a = q("[data-cen-erro]"); a.hidden = false; a.textContent = t("Não foi possível carregar os cenários. Recarregue a página para tentar de novo.", "The scenes could not be loaded. Reload the page to try again."); };
  const prepara = async (tresD) => { const jaTem = { "inteiro-pecas.js": "InteiroPecas", "inteiro-motion.js": "InteiroMotion", "vendor/three.min.js": "THREE" }; for (const a of [...ARQUIVOS, ...(tresD ? arquivosDoCenario3d : [])]) if (!(jaTem[a] && window[jaTem[a]])) await script(kit, a); window.InteiroMotion.coresDe(q("[data-cen-cores]")); };
  const encaixa = (no, L) => { const c = no.firstElementChild; if (c) c.style.transform = `scale(${no.clientWidth / L})`; };
  const base = () => (e.quadro === "em-pe" ? [720, 1280] : [1280, 720]);

  async function monta(passa) {
    const meu = ++pedido; await prepara(e.nome.startsWith("3d-")); if (e.frente === "pessoa" && !window.InteiroElenco) for (const a of DESENHO_DA_PESSOA) await script(kit, a); if (meu !== pedido || !raiz.isConnected) return;
    const [W, H] = base(), no = document.createElement("div"), op = opcoesDoCenario(e), S = { tensao: "escolha", ruptura: "perigo", decisao: "real", resolucao: "ok", inteiro: "escolha" };
    no.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0`; palco.style.aspectRatio = `${W} / ${H}`; palco.toggleAttribute("data-em-pe", H > W);
    // Ao trocar de estado, o palco mostra a passagem de um para o outro.
    if (passa && anterior && anterior !== "historia" && e.estado !== "historia" && e.animacao !== "parada") Object.assign(op, { estado: `${anterior}@0; ${e.estado}@0.25`, sinal: S[e.estado] });
    cena?.destruir(); palco.replaceChildren(no); cena = window.InteiroCenarios.criar(no, { nome: e.nome, largura: W, altura: H, ...op });
    if (e.frente !== "nada") { const f = document.createElement("div"); f.className = `cen-frente cen-frente--${e.frente}`; if (e.frente === "texto") { f.textContent = t("E se os dois lados tiverem razão?", "What if both sides are right?"); f.dataset.tom = e.tom; } else f.innerHTML = `<svg viewBox="-40 0 680 760" role="img" aria-label="${t("Uma pessoa do elenco", "A person from the cast")}">${window.InteiroElenco.desenhar("malu", { id: "cen-pessoa", vida: 1, ...NA_FRENTE[e.estado] })}</svg>`; no.append(f); }
    encaixa(palco, W); inicio = performance.now(); cena.pintar({ t: 0 }); anda();
  }
  function mostra(passa) {
    const { nome, serve } = cenarios.find((c) => c.id === e.nome), { diz } = ESTADOS.find((x) => x.id === e.estado); q("[data-cen-nome]").textContent = t(nome.pt, nome.en); q("[data-cen-serve]").textContent = t(serve.pt, serve.en); q("[data-cen-motivo]").textContent = t(diz.pt, diz.en);
    for (const b of qq("[data-cen-estado]")) b.setAttribute("aria-pressed", String(b.dataset.cenEstado === e.estado)); for (const b of qq("[data-cen-lugar]")) b.setAttribute("aria-pressed", String(b.dataset.cenLugar === e.nome));
    for (const c of qq("[data-cen-campo]")) c.value = String(e[c.dataset.cenCampo]); q("[data-cen-giro]").hidden = !e.nome.startsWith("3d-"); q('[data-cen-campo="costura"]').disabled = e.estado === "inteiro"; q('[data-cen-campo="tom"]').disabled = e.estado !== "inteiro" && e.lados === "dia-e-noite";
    const c = codigoDoCenario(e); for (const no of qq("[data-cen-codigo]")) no.textContent = c[no.dataset.cenCodigo]; monta(passa).catch(falhou); anterior = e.estado;
  }
  const tempo = (agora) => { const s = (agora - inicio) / 1000; return e.estado === "historia" ? s % CICLO : s; };
  function passo(agora) {
    quadro = 0; if (!raiz.isConnected) return encerrar?.();
    if (agora - ultimo >= 32) { ultimo = agora; vez++; if (cena && visivel && e.animacao !== "parada") cena.pintar({ t: tempo(agora) }); let i = 0; const limite = performance.now() + 8; vivas.forEach((v) => { if ((vez + i++) % (v.tresD ? 6 : 3) === 0 && performance.now() < limite) v.cena.pintar({ t: agora / 1000 }); }); }
    anda();
  }
  function anda() { if (!quadro && !calmo.matches) quadro = requestAnimationFrame(passo); }
  async function pinta(mini) {
    const b = mini.parentElement, nome = b.dataset.cenLugar, tresD = nome.startsWith("3d-"); await prepara(tresD); if (!mini.dataset.visto || vivas.has(mini)) return;
    const no = document.createElement("div"); no.style.cssText = "position:absolute;left:0;top:0;width:640px;height:360px;transform-origin:0 0"; mini.replaceChildren(no);
    vivas.set(mini, { tresD, cena: window.InteiroCenarios.criar(no, { nome, largura: 640, altura: 360, ...opcoesDoCenario({ ...PADRAO, nome, ...combinacao(Number(b.dataset.cenI)) }) }) }); encaixa(mini, 640); anda();
  }
  const solta = (mini) => { delete mini.dataset.visto; vivas.get(mini)?.cena.destruir(); vivas.delete(mini); mini.replaceChildren(); };
  const vigia = new IntersectionObserver((xs) => { for (const { target, isIntersecting } of xs) { if (!isIntersecting) solta(target); else if (!target.dataset.visto) { target.dataset.visto = "1"; pinta(target).catch(falhou); } } }, { rootMargin: "80px" });
  const janela = new IntersectionObserver((v) => { visivel = v.at(-1).isIntersecting; }), medida = new ResizeObserver((xs) => { for (const { target } of xs) encaixa(target, target === palco ? base()[0] : 640); });
  for (const m of qq("[data-cen-mini]")) { vigia.observe(m); medida.observe(m); } janela.observe(palco); medida.observe(palco);
  const sorte = (x) => x[Math.floor(Math.random() * x.length)];
  raiz.addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.cenEstado) { e.estado = b.dataset.cenEstado; return mostra(true); }
    if (b.dataset.cenLugar) { Object.assign(e, { nome: b.dataset.cenLugar, paleta: "inteiro" }, combinacao(Number(b.dataset.cenI))); anterior = null; mostra(); return q("[data-cen-palco]").scrollIntoView({ block: "center", behavior: calmo.matches ? "auto" : "smooth" }); }
    if (b.dataset.cenGrupo !== undefined) { for (const x of qq("[data-cen-grupo]")) x.setAttribute("aria-pressed", String(x === b)); for (const c of qq("[data-cen-lugar]")) c.hidden = Boolean(b.dataset.cenGrupo) && c.dataset.cenDo !== b.dataset.cenGrupo; return; }
    if (b.hasAttribute("data-cen-volta")) { Object.assign(e, PADRAO); anterior = null; return mostra(); }
    if (b.hasAttribute("data-cen-sorteia")) { Object.assign(e, { nome: sorte(cenarios).id, estado: sorte(ESTADOS).id, lados: sorte(OPCOES.lados)[0], costura: sorte(OPCOES.costura)[0], tom: sorte(OPCOES.tom)[0] }); anterior = null; mostra(); }
  });
  raiz.addEventListener("change", (ev) => { const c = ev.target.closest("[data-cen-campo]"); if (!c) return; e[c.dataset.cenCampo] = c.type === "range" ? Number(c.value) : c.value; anterior = null; mostra(); });
  encerrar = () => { encerrar = null; pedido++; cancelAnimationFrame(quadro); [vigia, janela, medida].forEach((o) => o.disconnect()); cena?.destruir(); [...vivas.keys()].forEach(solta); };
  mostra();
}
