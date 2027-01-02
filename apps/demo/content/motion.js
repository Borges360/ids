// Seção Motion da documentação: identidade INTEIRO em vídeo, motion graphics e transições.
// Uma fonte para os dois idiomas: cada seção é uma função de t(pt, en). Os números vêm de @inteiro/motion,
// pela cópia gerada motion-data.js: o site publicado só serve apps/demo.
import "../kit/objetos/paleta.js";
import "../kit/objetos/elenco.js";
import { esc } from "./format.js";
import { roteiro as roteiroDaCena } from "./cena-exemplo.js";
import { codigoDoExemplo, itensDaCena } from "./cena-catalogo.js";
import {
  FPS, UI_TO_VIDEO, durations, easings, formats, hold, holdFor, loudness, safety, seconds, stagger, typeContrast, typeFloor, typeLevels, typeScale, voices,
} from "./motion-data.js";

const UI_MS = { "motion.none": 0, "motion.snap": 90, "motion.fast": 140, "motion.normal": 200, "motion.deliberate": 320, "motion.slow": 480, "motion.ambient": 700 };
const num = (value, lang) => String(value).replace(".", lang === "en" ? "." : ",");

function codeBlock(t, language, source) {
  return `<figure class="code"><figcaption><span class="in-voice-machine">${esc(language)}</span><button type="button" class="copy" data-copy>${t("Copiar", "Copy")}</button></figcaption><pre tabindex="0"><code>${esc(source.trim())}</code></pre></figure>`;
}
function pair(t, good, bad) {
  return `<div class="pair"><article class="in-card" data-kind="reflection"><p class="pair__label">${t("Fazer", "Do")}</p>${good}</article><article class="in-card"><p class="pair__label pair__label--danger">${t("Evitar", "Avoid")}</p>${bad}</article></div>`;
}
function reflection(html) {
  return `<aside class="callout callout--reflection"><div class="callout__body in-voice-human">${html}</div></aside>`;
}
function decision(t, html) {
  return `<aside class="callout callout--commit"><p class="kicker">${t("Decisão", "Decision")}</p>${html}</aside>`;
}
function table(head, rows) {
  return `<div class="table-wrap"><table><thead><tr>${head.map((cell) => `<th>${cell}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
const m = (value) => `<span class="in-voice-machine">${value}</span>`;

/** Foto tirada do próprio kit por scripts/fotos-do-kit.mjs. */
const foto = (t, id, pt, en) => `<figure class="in-mo-foto"><img src="./assets/motion/${id}.jpg" alt="${esc(t(pt, en))}" loading="lazy" decoding="async"><figcaption>${esc(t(pt, en))}</figcaption></figure>`;
/** Pessoas do elenco, lidas do kit, e a descrição de cada uma em inglês. */
const PESSOAS = globalThis.InteiroElenco.pessoas;
const DESCRICOES = { bia: "voluminous curls", amina: "headscarf and long dress", caio: "quiff and square glasses", cida: "high bun and round glasses", davi: "shaved head and full beard", igor: "cap and hoodie", jonas: "side-parted gray hair, short beard and suit", lia: "high ponytail and freckles", malu: "long braids and blazer", nara: "knotted head wrap and hoops", otto: "bald, white mustache and suspenders", rafa: "tall hair with faded sides and jacket", raul: "deep hood and goatee; plays the villain", sofia: "long wavy hair, lab coat and stethoscope", teca: "child, two buns and dungarees", yuki: "bob with straight fringe", luiz: "short wavy hair, beard joined to the mustache and dark hoodie", iara: "very long straight hair, parted in the middle", zeca: "white coily hair and beard", nico: "child, straight hair with fringe" };
/** [foto, quando usar, quando usar em inglês, código] */
const GESTOS = [
  ["gesto-impacto", "O número ou a palavra que a pessoa precisa guardar. Chega de perto e para no tamanho certo.", "The number or word people must remember. It comes from close up and stops at the right size.", 'cena.impacto("graus", "f2:oitenta");'],
  ["gesto-transformar", "Uma coisa vira outra.", "One thing becomes another.", 'cena.transformar("senha", "chave", "f2:vira");'],
  ["gesto-montar", "As peças se juntam e formam o objeto.", "Parts come together and form the object.", 'cena.montar("placa", "f1");'],
  ["gesto-desmontar", "O objeto se abre em peças e sai.", "The object opens into parts and leaves.", 'cena.desmontar("placa", "f5");'],
  ["gesto-empurrar", "O novo toma o lugar do antigo.", "The new takes the place of the old.", 'cena.empurrar("depois", "antes", "f3:agora");'],
  ["gesto-mergulhar", "Ir para dentro, até a parte que importa.", "Go inside, down to the part that matters.", 'cena.esconder(["placa.carcaca", "placa.ventoinhas"], "f2");   // tira da frente\ncena.mergulhar("placa.chip", "f2:dentro");'],
  ["peca-rotular", "Dar nome a uma parte, com fio até ela.", "Name a part, with a line to it.", 'cena.rotular("placa.ventoinhas", { texto: "Ventoinha", apoio: "empurra o ar" }, "f4:ventoinhas");'],
  ["peca-medir", "Mostrar o valor de uma grandeza no lugar em que ela acontece.", "Show a reading at the place where it happens.", 'cena.medir("placa.chip", { valor: 83, unidade: "°C", de: 35, max: 110 }, "f3:calor");'],
  ["peca-fluir", "Ar, calor, água ou dado passando por um caminho.", "Air, heat, water or data moving along a path.", 'cena.fluir("ar", { por: [[140, 980], "placa.ventoinhas", [940, 90]], tipo: "ar" }, "f4:ar");'],
  ["peca-multidao", "Quantos são, e quantos deles importam.", "How many there are, and how many of them matter.", 'cena.multidao("gente", { x: 540, y: 800, objeto: "geral-pessoa-generica", quantidade: 200, destaque: 1 }, "f1");'],
];
const MODELOS = [["tecnologia-placa-de-video", "Placa de vídeo", "Graphics card"], ["tecnologia-processador", "Processador", "Processor"], ["tecnologia-cooler", "Cooler", "Cooler"], ["tecnologia-rack-de-servidor", "Rack de servidor", "Server rack"], ["tecnologia-mini-pc", "Mini PC", "Mini PC"], ["tecnologia-banco-de-dados", "Banco de dados", "Database"], ["geral-notebook", "Notebook", "Laptop"], ["geral-celular", "Celular", "Phone"], ["geral-janela-de-app", "Janela de aplicativo", "App window"], ["geral-cadeado", "Cadeado", "Padlock"], ["seguranca-chave-publica", "Chave", "Key"], ["seguranca-cofre-de-banco", "Cofre", "Safe"], ["seguranca-envelope-lacrado", "Envelope", "Envelope"], ["escrita-livro-fechado", "Livro", "Book"], ["escrita-lupa", "Lupa", "Magnifying glass"]];

/** Um quadro de vídeo em miniatura, sempre escuro, com pausa. */
function stage(t, { title, note, inner, cls = "", format, cycle }) {
  const attrs = [`class="in-mo-stage ${cls}"`, `data-in-theme="dark"`, `role="img"`, `aria-label="${esc(`${title}. ${note}`)}"`];
  if (format) attrs.push(`data-in-video-format="${format}"`);
  if (cycle) attrs.push(`style="--in-mo-cycle:${cycle}"`);
  return `<figure class="in-mo-figure"><div ${attrs.join(" ")}><div class="in-mo-frame" aria-hidden="true">${inner}</div></div><figcaption><span><strong>${title}</strong> · ${note}</span><button type="button" class="in-mo-toggle" data-mo-toggle aria-pressed="false" data-on="${t("Pausar", "Pause")}" data-off="${t("Reproduzir", "Play")}">${t("Pausar", "Pause")}</button></figcaption></figure>`;
}
/** Cena contínua tocando de verdade: o iframe isola as cores do vídeo do tema da página. */
const cenaAoVivo = (t, palco) => stage(t, { title: t(`Palco ${palco.toUpperCase()}`, `${palco.toUpperCase()} stage`), note: `cena-continua${palco === "3d" ? "-3d" : ""}.html · 14 s`, inner: `<iframe class="in-mo-cena" src="${new URL(`../kit/cena.html?palco=${palco}`, import.meta.url).href}" title="${t("Cena contínua", "Continuous scene")} ${palco.toUpperCase()}" tabindex="-1" loading="lazy"></iframe>` });
/** Um item do catálogo de cena. A prévia só é montada quando aparece na tela (apps/demo/cena.js). */
function cartaoDeCena(t, x) {
  const nome = t(x.nome.pt, x.nome.en), inicial = Math.max(0, x.exemplos.findIndex((s) => s.comObjetos)), e = x.exemplos[inicial], assunto = (s) => t(s.assunto.pt, s.assunto.en), modelo = x.grupo === "modelo";
  const verbos = Object.entries(x.verbos).map(([v, dados]) => `<li><code>${esc(v)}</code>${dados ? `: ${esc(dados)}` : ""}</li>`).join("");
  return `<article class="cena-cartao" data-cena-item="${x.item}"><h3 id="${x.item}">${nome}</h3><p>${t(x.descricao.pt, x.descricao.en)}</p>
<figure class="in-mo-figure"><div class="in-mo-stage" data-in-theme="dark" role="img" aria-label="${esc(`${nome}. ${t(x.descricao.pt, x.descricao.en)}`)}"><div class="in-mo-frame" aria-hidden="true" data-cena-palco></div></div><figcaption><span class="in-voice-machine">${x.item}</span><button type="button" class="in-mo-toggle" data-mo-toggle aria-pressed="false" aria-label="${esc(t(`Pausar ou reproduzir: ${nome}`, `Pause or play: ${nome}`))}" data-on="${t("Pausar", "Pause")}" data-off="${t("Reproduzir", "Play")}">${t("Pausar", "Pause")}</button></figcaption></figure>
<div class="cena-escolhas">${x.exemplos.length > 1 ? `<label class="in-field"><span class="in-field__label">${t("Assunto", "Subject")}</span><select class="in-input" data-cena-assunto>${x.exemplos.map((s, i) => `<option value="${i}"${i === inicial ? " selected" : ""}>${esc(assunto(s))}</option>`).join("")}</select></label>` : ""}<label class="in-field"><span class="in-field__label">${t("Palco", "Stage")}</span><select class="in-input" data-cena-dimensao><option value="2d">2D</option><option value="3d">3D</option></select></label></div>
<details><summary>${t("Código e opções", "Code and options")}</summary>${codeBlock(t, "js", codigoDoExemplo(e))}${t(`<p><strong>Quando usar</strong>: ${esc(x.quando)}</p>`, "")}<p><strong>${t("Recebe", "Takes")}</strong>: ${esc(x.opcoes)}</p><p><strong>${modelo ? t("Momentos que aceitam marco", "Moments you can time") : t("Verbos", "Verbs")}</strong></p><ul>${verbos}</ul></details></article>`;
}
const gradeDeCena = (t, grupo) => `<div class="cena-grade">${itensDaCena.filter((x) => x.grupo === grupo).map((x) => cartaoDeCena(t, x)).join("")}</div>`;
const totalDeCena = (grupo) => itensDaCena.filter((x) => x.grupo === grupo).length;
const trechoDaCena = roteiroDaCena.slice(roteiroDaCena.indexOf("// Frase 3"), roteiroDaCena.indexOf("// Frase 4")).trim();
const d = (seconds) => `style="--d:${seconds}s"`;
const words = (text, cls = "in-mo-word in-mo-anim in-mo-assentar", start = 0, step = 0.067) =>
  text.split(" ").map((word, index) => `<span class="${cls}" style="--d:${(start + index * step).toFixed(3)}s">${esc(word)}</span>`).join(" ");

// ---------- Espécimes ----------
const specimen = {
  abertura: (t, capa = false) => `<div class="in-mo-block"><span class="in-mo-seam${capa ? "" : " in-mo-anim in-mo-costurar"}"></span><div class="in-mo-kicker${capa ? "" : " in-mo-anim in-mo-assentar"}" ${d(0.3)}>INTEIRO MOTION · 01</div><div class="in-mo-display in-mo-gap-s">${capa ? t("Dar forma à tensão", "Give tension a form") : words(t("Dar forma à tensão", "Give tension a form"), undefined, 0.45)}</div><div class="in-mo-body in-mo-gap-m in-mo-anim in-mo-assentar" ${d(capa ? 0.3 : 0.9)}><span class="in-mo-anim in-mo-voz" ${d(capa ? 0.3 : 0.9)}>${t("O movimento só entra quando há algo a resolver.", "Motion only enters when something needs resolving.")}</span></div></div>`,
  costurar: (t) => `<div class="in-mo-block"><span class="in-mo-seam in-mo-anim in-mo-costurar"></span><div class="in-mo-heading in-mo-anim in-mo-assentar" ${d(0.4)}>${t("Duas verdades", "Two truths")}</div><div class="in-mo-body in-mo-human in-mo-gap-s in-mo-anim in-mo-assentar" ${d(0.55)}>${t("no mesmo sistema", "in one system")}</div></div>`,
  assentar: (t) => `<div class="in-mo-block" style="padding:0"><div class="in-mo-title">${words(t("Chega, desacelera e para.", "Arrives, slows, stops."))}</div><div class="in-mo-body in-mo-gap-s in-mo-anim in-mo-assentar" ${d(0.5)}>${t("Sem overshoot. Sem bounce.", "No overshoot. No bounce.")}</div></div>`,
  escolher: (t) => {
    const items = [t("Rascunho", "Draft"), t("Revisão", "Review"), t("Entrega", "Delivery")];
    return `<div style="position:absolute;left:calc(560*var(--u));top:calc(300*var(--u));width:calc(800*var(--u))"><div class="in-mo-anim in-mo-escolher" style="position:absolute;inset-inline:0;top:0;height:calc(120*var(--u));background:var(--in-color-identity-subtle);border-inline-start:max(2px,calc(2*var(--u))) solid var(--in-color-identity-primary);border-radius:0 calc(8*var(--u)) calc(8*var(--u)) 0"></div>${items.map((item, index) => `<div class="in-mo-heading" style="position:relative;height:calc(120*var(--u));margin-top:${index ? "calc(12*var(--u))" : "0"};display:flex;align-items:center;padding-inline-start:calc(40*var(--u))">${item}</div>`).join("")}</div>`;
  },
  tornarReal: (t) => `<div class="in-mo-block" style="padding:0"><div class="in-mo-heading in-mo-anim in-mo-assentar">${t("Publicar a aula 03", "Publish lesson 03")}</div><div class="in-mo-gap-m" style="position:relative;display:inline-block;overflow:hidden;border-radius:calc(8*var(--u))"><span class="in-mo-anim in-mo-tornar-real in-mo-commit" style="position:absolute;inset:0"></span><span class="in-mo-heading" style="position:relative;display:block;padding:calc(18*var(--u)) calc(36*var(--u));color:var(--in-color-text-inverse)">${t("Publicado", "Published")}</span></div></div>`,
  respirar: (t) => `<div class="in-mo-scene in-mo-scene--b">${t("Uma hora depois", "One hour later")}</div><div class="in-mo-cover in-mo-anim in-mo-respirar"></div><span class="in-mo-label">${t("canvas Obsidian, nunca preto", "Obsidian canvas, never black")}</span>`,
  duasVerdades: (t) => `<div class="in-mo-anim in-mo-lado-a" style="position:absolute;inset:0 50% 0 0;background:var(--in-color-background-canvas);display:grid;place-items:center"><span class="in-mo-heading">${t("Antes", "Before")}</span></div><div class="in-mo-anim in-mo-lado-b" style="position:absolute;inset:0 0 0 50%;background:var(--in-color-background-surface);display:grid;place-items:center"><span class="in-mo-heading">${t("Depois", "After")}</span></div><span class="in-mo-seam in-mo-anim in-mo-costurar" style="inset-inline-start:calc(50% - 1px)" ${d(0.9)}></span>`,
  voz: (t) => `<div class="in-mo-block" style="padding:0"><div class="in-mo-kicker">MONO 1 → MONO 0 → CASL 0.35</div><div class="in-mo-title in-mo-gap-s"><span class="in-mo-anim in-mo-voz" style="font-weight:500">${t("O dado vira leitura.", "Data becomes a reading.")}</span></div></div>`,
  peso: (t) => `<div class="in-mo-block" style="padding:0"><div class="in-mo-title" style="font-weight:400;color:var(--in-color-text-secondary)">${t("Um", "One")} <span class="in-mo-anim in-mo-peso">primary</span> ${t("por contexto.", "per context.")}</div></div>`,
  reflexao: (t) => `<div class="in-mo-block" style="left:calc(240*var(--u));width:calc(1400*var(--u))"><span class="in-mo-seam in-mo-anim in-mo-costurar"></span><div class="in-mo-title in-mo-reflection" style="font-weight:400;line-height:1.3">${words(t("Inteiro não é não ter partes em conflito.", "Whole does not mean having no parts in conflict."), undefined, 0.4, 0.1)}</div></div>`,
  contar: (t) => `<div class="in-mo-block" style="padding:0"><div class="in-mo-body">${t("Tempo até a primeira entrega", "Time to first delivery")}</div><div class="in-mo-display in-mo-machine in-mo-gap-s" style="font-weight:600"><span class="in-mo-count in-mo-anim in-mo-contar" style="--to:38"></span> min</div><div class="in-mo-gap-m" style="width:calc(900*var(--u));height:calc(8*var(--u));border-radius:calc(4*var(--u));background:var(--in-color-background-raised);overflow:hidden"><div class="in-mo-anim in-mo-barra" style="width:62%;height:100%;background:var(--in-color-identity-primary)"></div></div></div>`,
  capitulo: (t) => `<div class="in-mo-block" style="padding:0"><div class="in-mo-display in-mo-machine in-mo-anim in-mo-assentar" style="color:var(--in-color-text-tertiary)">02</div><span class="in-mo-seam in-mo-seam--inline in-mo-gap-m in-mo-anim in-mo-costurar-x" ${d(0.2)}></span><div class="in-mo-title in-mo-gap-m in-mo-anim in-mo-assentar" ${d(0.5)}>${t("Onde a estrutura cala", "Where structure goes quiet")}</div></div>`,
  lowerThird: (t) => `<div class="in-mo-scene in-mo-scene--a" style="font-size:calc(40*var(--u))">${t("gravação", "footage")}</div><div style="position:absolute;left:calc(160*var(--u));bottom:calc(140*var(--u))"><div class="in-mo-panel in-mo-anim in-mo-aparecer" style="position:relative;padding:calc(22*var(--u)) calc(36*var(--u)) calc(24*var(--u)) calc(40*var(--u))"><span class="in-mo-seam in-mo-anim in-mo-costurar"></span><div class="in-mo-heading in-mo-anim in-mo-assentar" ${d(0.2)}>${t("Nome da Pessoa", "Person's Name")}</div><div class="in-mo-human in-mo-anim in-mo-assentar" ${d(0.33)} style="margin-top:calc(8*var(--u));font-size:calc(30*var(--u));color:var(--in-color-text-secondary)">${t("Escreve sistemas e grava as aulas", "Writes systems and records the lessons")}</div></div></div>`,
  callout: (t, commit) => `<div style="position:absolute;inset:calc(110*var(--u)) calc(160*var(--u));border-radius:calc(12*var(--u));background:var(--in-color-background-surface)"></div><div style="position:absolute;left:28%;top:30%;width:44%;height:9%;border-radius:calc(8*var(--u));background:var(--in-color-background-raised)"></div><div style="position:absolute;left:28%;top:30%;width:44%;height:9%"><div class="in-mo-anim in-mo-aparecer" style="position:absolute;inset:calc(-12*var(--u));border-radius:calc(8*var(--u));box-shadow:0 0 0 9999px color-mix(in srgb, var(--in-color-background-canvas) 62%, transparent)"></div><div class="in-mo-anim in-mo-aparecer" ${d(0.1)} style="position:absolute;inset:calc(-12*var(--u));border:max(2px,calc(2*var(--u))) solid var(--in-color-identity-primary);border-radius:calc(8*var(--u))"></div>${commit ? `<div class="in-mo-anim in-mo-tornar-real" style="position:absolute;inset:calc(-12*var(--u));border:max(2px,calc(2*var(--u))) solid var(--in-color-identity-commit);background:color-mix(in srgb, var(--in-color-identity-commit) 16%, transparent);border-radius:calc(8*var(--u))"></div>` : ""}<div class="in-mo-anim in-mo-assentar" ${d(0.35)} style="position:absolute;left:calc(-12*var(--u));top:calc(100% + 28*var(--u));white-space:nowrap;padding:calc(14*var(--u)) calc(24*var(--u));background:var(--in-color-background-raised);border-inline-start:max(2px,calc(2*var(--u))) solid ${commit ? "var(--in-color-identity-commit)" : "var(--in-color-identity-primary)"};border-radius:0 calc(8*var(--u)) calc(8*var(--u)) 0;font-size:calc(34*var(--u));font-weight:600">${commit ? t("Publicar a aula", "Publish the lesson") : t("Escolha o projeto", "Choose the project")}</div></div>`,
  legenda: (t) => {
    const text = t("Um primary por contexto. O resto fica neutro.", "One primary per context. The rest stays neutral.").split(" ");
    return `<div class="in-mo-scene in-mo-scene--a" style="font-size:calc(40*var(--u))">${t("gravação", "footage")}</div><div style="position:absolute;left:50%;bottom:calc(72*var(--u));translate:-50% 0;padding:calc(14*var(--u)) calc(28*var(--u));border-radius:calc(8*var(--u));background:color-mix(in srgb, var(--in-color-background-canvas) 84%, transparent);font-size:calc(var(--in-video-type-legend)*var(--u));font-weight:500;color:var(--in-color-text-secondary);white-space:nowrap">${text.map((word, index) => `<span class="in-mo-word in-mo-anim in-mo-falada" style="--d:${(index * 0.3).toFixed(2)}s">${esc(word)}</span>`).join(" ")}</div>`;
  },
  encerramento: (t) => `<div class="in-mo-block"><span class="in-mo-seam in-mo-anim in-mo-costurar"></span><div class="in-mo-display in-mo-anim in-mo-assentar" ${d(0.2)} style="font-weight:800;font-variation-settings:var(--in-font-voice-rational)">INTEIRO</div><div class="in-mo-body in-mo-human in-mo-gap-m in-mo-anim in-mo-assentar" ${d(0.6)}>${t("Não eliminar a tensão. Dar forma a ela.", "Do not eliminate tension. Give it a form.")}</div><div class="in-mo-gap-l" style="position:relative;display:inline-block;overflow:hidden;border-radius:calc(8*var(--u))"><span class="in-mo-anim in-mo-tornar-real in-mo-commit" style="position:absolute;inset:0"></span><span style="position:relative;display:block;padding:calc(18*var(--u)) calc(32*var(--u));font-size:calc(36*var(--u));font-weight:650;color:var(--in-color-text-inverse)">${t("Ler a documentação", "Read the documentation")}</span></div></div>`,
};

const ab = (t) => `<div class="in-mo-scene in-mo-scene--a">A</div><div class="in-mo-scene in-mo-scene--b in-mo-anim in-mo-b-corte">B</div>`;
const transition = {
  corte: (t) => ab(t),
  costura: (t) => `${ab(t)}<div class="in-mo-cover in-mo-anim in-mo-tc-painel"></div><span class="in-mo-anim in-mo-tc-linha" style="position:absolute;inset-block:0;width:max(2px,calc(2*var(--u)));background:var(--in-color-identity-primary)"></span>`,
  encontro: (t) => `${ab(t)}<div class="in-mo-half in-mo-anim in-mo-te-cima" style="top:0;background:var(--in-color-background-canvas)"></div><div class="in-mo-half in-mo-anim in-mo-te-baixo" style="bottom:0;background:var(--in-color-background-raised)"></div><span class="in-mo-anim in-mo-te-costura" style="position:absolute;inset-inline:0;top:calc(50% - 1px);height:max(2px,calc(2*var(--u)));background:var(--in-color-identity-primary)"></span>`,
  respiro: (t) => `${ab(t)}<div class="in-mo-cover in-mo-anim in-mo-tr-veu"></div>`,
  compromisso: (t) => `${ab(t)}<div class="in-mo-cover in-mo-anim in-mo-tm-painel"><span class="in-mo-anim in-mo-tm-borda" style="position:absolute;inset-inline:0;top:0;height:calc(6*var(--u));background:var(--in-color-identity-commit)"></span></div>`,
};

function easingSvg(item) {
  const [x1, y1, x2, y2] = item.bezier;
  const p = (x, y) => `${(x * 100).toFixed(1)},${((1 - y) * 100).toFixed(1)}`;
  return `<svg viewBox="-6 -6 112 112" width="96" height="96" role="img" aria-label="cubic-bezier(${item.bezier.join(", ")})" style="display:block;overflow:visible"><rect x="0" y="0" width="100" height="100" fill="none" stroke="var(--in-color-border-subtle)"/><line x1="0" y1="100" x2="${(x1 * 100).toFixed(1)}" y2="${((1 - y1) * 100).toFixed(1)}" stroke="var(--in-color-border-interactive)" stroke-dasharray="2 3"/><line x1="100" y1="0" x2="${(x2 * 100).toFixed(1)}" y2="${((1 - y2) * 100).toFixed(1)}" stroke="var(--in-color-border-interactive)" stroke-dasharray="2 3"/><path d="M0,100 C${p(x1, y1)} ${p(x2, y2)} 100,0" fill="none" stroke="var(--in-color-identity-primary)" stroke-width="2.5"/></svg>`;
}

function safeArea(t, format) {
  const reserved = format.reserved
    ? `<div class="in-mo-reserved" style="top:0;height:${format.reserved.top * 100}%">${t("interface da plataforma", "platform interface")}</div><div class="in-mo-reserved" style="bottom:0;height:${format.reserved.bottom * 100}%">${t("interface da plataforma", "platform interface")}</div>`
    : "";
  return `<figure class="in-mo-figure"><div class="in-mo-stage" data-in-theme="dark" data-in-video-format="${format.id}" role="img" aria-label="${esc(`${format.ratio}: title safe ${Math.round(format.titleSafe * 100)}%`)}"><div class="in-mo-frame" aria-hidden="true">${reserved}<div class="in-mo-safe" style="--safe:${format.actionSafe}">action ${Math.round(format.actionSafe * 100)}%</div><div class="in-mo-safe" style="--safe:${format.titleSafe};--c:var(--in-color-identity-primary)">title ${Math.round(format.titleSafe * 100)}%</div></div></div><figcaption><span><strong>${format.ratio}</strong> · ${format.width}×${format.height}</span></figcaption></figure>`;
}

// ---------- Páginas ----------
const definitions = [
  {
    id: "motion/overview",
    title: ["INTEIRO Motion", "INTEIRO Motion"],
    lede: [
      "A identidade em movimento: vídeo, motion graphics e transições. O movimento só entra quando há tensão a resolver; o resto fica parado.",
      "The identity in motion: video, motion graphics and transitions. Motion only enters when there is tension to resolve; everything else stays still.",
    ],
    status: ["novo", "new"],
    keywords: ["motion", "vídeo", "video", "motion graphics", "hyperframes", "animação", "reel"],
    sections: [
      {
        id: "tese",
        title: ["A tese", "The thesis"],
        html: (t) => `<p>${t("Na interface, a pessoa provoca o movimento com um clique. No vídeo, ninguém clicou: o movimento precisa de um motivo visível. INTEIRO Motion estende as oito leis para o tempo: a estrutura continua silenciosa, a personalidade aparece na decisão e o sistema não performa inteligência.", "In an interface, a person causes motion with a click. In video nobody clicked, so motion needs a visible reason. INTEIRO Motion extends the eight laws into time: structure stays quiet, personality shows in decisions, and the system does not perform intelligence.")}</p>${stage(t, { title: t("Abertura", "Opening"), note: t("Costura, assentar e troca de voz", "Seam, settle and voice shift"), inner: specimen.abertura(t) })}${reflection(`<p>${t("Um título que pousou fica parado. O movimento passa para o próximo elemento.", "A title that has landed stays still. Motion moves on to the next element.")}</p>`)}`,
      },
      {
        id: "e-nao-e",
        title: ["O que é e o que não é", "What it is and is not"],
        html: (t) => `<p>${t("É uma linguagem de gestos com causa, tempos medidos em quadros e um kit de cenas que leva a marca para o estúdio de vídeo sem redesenhar o estilo a cada peça.", "It is a language of gestures with a cause, timing measured in frames, and a kit of scenes that takes the brand into the video studio without redesigning the style for each piece.")}</p>${pair(t, `<p>${t("Costura que se desenha e prende o texto. Corte seco na maioria das passagens. Laranja uma vez, quando algo se torna real.", "A seam that draws itself and holds the text. Hard cuts for most transitions. Orange once, when something becomes real.")}</p>`, `<p>${t("Glitch, neon, whoosh em toda troca, glow violeta, bounce, títulos que respiram em loop, texto “digitado” como terminal fake.", "Glitch, neon, a whoosh on every change, violet glow, bounce, titles that breathe in a loop, text “typed” like a fake terminal.")}</p>`)}`,
      },
      {
        id: "registros",
        title: ["Dois registros", "Two registers"],
        html: (t) => `<p>${t("As densidades da interface viram registros de vídeo. Mesma pessoa, ritmos diferentes.", "Interface densities become video registers. Same person, different rhythms.")}</p>${table(
          [t("Registro", "Register"), t("Para", "For"), t("Tempo parado", "Hold time"), t("Transições", "Transitions")],
          [
            [`<code>focus</code>`, t("Tutorial, demonstração, aula prática, lançamento.", "Tutorial, demo, hands-on lesson, launch."), `${t("leitura", "reading")} × ${num(hold.focus, t("pt", "en"))}`, t("Corte seco, Costura.", "Hard cut, Seam.")],
            [`<code>calm</code>`, t("Ensaio, reflexão, documentário, abertura de curso.", "Essay, reflection, documentary, course opening."), `${t("leitura", "reading")} × ${num(hold.calm, t("pt", "en"))}`, t("Respiro, Encontro.", "Breath, Meeting.")],
          ],
        )}<p>${t("A divisão segue a de motion produtivo e expressivo do IBM Carbon, com uma diferença: em INTEIRO o registro expressivo é mais lento, não mais exuberante.", "The split follows IBM Carbon's productive and expressive motion, with one difference: in INTEIRO the expressive register is slower, not more exuberant.")}</p>`,
      },
      {
        id: "pacote",
        title: ["O que vem no pacote", "What the package includes"],
        html: (t) => `${table(
          [t("Parte", "Part"), t("Caminho", "Path"), t("O que é", "What it is")],
          [
            [t("Vocabulário", "Vocabulary"), `<code>packages/motion/src/video-motion.js</code>`, t("Durações em quadros, easings do catálogo, intervalos, leitura, escala, formatos, acessibilidade, loudness. Fonte única.", "Durations in frames, catalog easings, staggers, reading time, scale, formats, accessibility, loudness. Single source.")],
            [t("Tokens de vídeo", "Video tokens"), `<code>packages/motion/css/video-tokens.css</code>`, t("Variáveis <code>--in-video-*</code>, geradas.", "Generated <code>--in-video-*</code> variables.")],
            [t("Espécimes", "Specimens"), `<code>packages/motion/css/specimens.css</code>`, t("As prévias desta seção, em CSS puro.", "This section's previews, in plain CSS.")],
            [t("Kit HyperFrames", "HyperFrames kit"), `<code>packages/motion/hyperframes/</code>`, t("9 cenas e sobreposições, 4 transições, runtime <code>InteiroMotion</code> e um reel de 43 s.", "9 scenes and overlays, 4 transitions, the <code>InteiroMotion</code> runtime and a 43 s reel.")],
          ],
        )}${codeBlock(t, "bash", "node scripts/generate-motion.mjs            # gera a partir dos tokens\nnode scripts/generate-motion.mjs --check    # CI: falha se estiver desatualizado\nnode scripts/generate-motion.mjs --to ../../edicao-videos/engines/hyperframes/inteiro")}<p>${t("Veja <a href=\"#/motion/language\">Linguagem</a> para os gestos e <a href=\"#/motion/graphics/kit\">o kit</a> para usar no estúdio.", "See <a href=\"#/motion/language\">Language</a> for the gestures and <a href=\"#/motion/graphics/kit\">the kit</a> to use it in the studio.")}</p>`,
      },
    ],
  },
  {
    id: "motion/language",
    title: ["Linguagem de movimento", "Motion language"],
    lede: [
      "Seis gestos de assinatura, tempos em quadros e os mesmos easings da interface. Cada movimento tem causa; o que não tem, fica parado.",
      "Six signature gestures, timing in frames and the same easings as the interface. Every motion has a cause; anything without one stays still.",
    ],
    status: ["novo", "new"],
    keywords: ["gesto", "gesture", "costura", "seam", "easing", "duração", "frames", "quadros", "ritmo"],
    sections: [
      {
        id: "gestos",
        title: ["Seis gestos", "Six gestures"],
        html: (t) => `<p>${t("Todo movimento de uma peça INTEIRO é um destes seis, ou um corte.", "Every motion in an INTEIRO piece is one of these six, or a cut.")}</p><div class="in-mo-grid">${[
          [t("Costurar", "Seam"), t("O traço de 2px se desenha no início lógico; o conteúdo se prende a ele. Entrada de assinatura.", "The 2px stroke draws at the logical start; content attaches to it. The signature entrance."), specimen.costurar(t)],
          [t("Assentar", "Settle"), t("Chega pelo eixo de bloco, 12 px a 1080, desacelera e para.", "Arrives along the block axis, 12 px at 1080, slows and stops."), specimen.assentar(t)],
          [t("Escolher", "Choose"), t("O violeta vai até o escolhido. Um escolhido por vez.", "Violet moves to the chosen item. One choice at a time."), specimen.escolher(t)],
          [t("Tornar real", "Make real"), t("O laranja preenche do início ao fim e fica. Uma vez por peça.", "Orange fills from start to end and stays. Once per piece."), specimen.tornarReal(t)],
          [t("Respirar", "Breathe"), t("Mergulha no canvas, segura, volta. Passagem de tempo.", "Dips to the canvas, holds, returns. Time passing."), specimen.respirar(t)],
          [t("Duas verdades", "Two truths"), t("Dois lados chegam de direções opostas e se encontram na Costura.", "Two sides arrive from opposite directions and meet at the seam."), specimen.duasVerdades(t)],
        ].map(([title, note, inner]) => stage(t, { title, note, inner })).join("")}</div>`,
      },
      {
        id: "tempo",
        title: ["Tempo em vídeo", "Timing in video"],
        html: (t) => `<p>${t(`Quem assiste não provocou o movimento e precisa de tempo para lê-lo. As durações de vídeo ficam perto de ${num(UI_TO_VIDEO, "pt")}× o token de UI, arredondadas a quadros inteiros a ${FPS} fps. A 60 fps, os quadros dobram.`, `Viewers did not cause the motion and need time to read it. Video durations sit near ${UI_TO_VIDEO}× the UI token, rounded to whole frames at ${FPS} fps. At 60 fps, frame counts double.`)}</p>${table(
          [t("Token de vídeo", "Video token"), "UI", `${t("Quadros", "Frames")} @30`, `${t("Quadros", "Frames")} @60`, t("Segundos", "Seconds"), t("Uso", "Use")],
          durations.map((item) => [
            `<code>--in-video-duration-${item.id}</code>`,
            m(`${UI_MS[item.ui]}ms`),
            m(item.frames),
            m(item.frames * 2),
            m(`${num(seconds(item.frames), t("pt", "en"))} s`),
            {
              cut: t("Corte seco. O padrão entre planos.", "Hard cut. The default between shots."),
              snap: t("Destaque da palavra falada, sublinhado.", "Spoken-word highlight, underline."),
              fast: t("Escolher, elementos pequenos, saída de legenda.", "Choose, small elements, caption exit."),
              normal: t("Assentar. Entrada padrão de texto.", "Settle. Default text entrance."),
              deliberate: t("Costurar, Tornar real, título.", "Seam, Make real, title."),
              slow: t("Transições de quadro inteiro, contagem, troca de voz.", "Full-frame transitions, counting, voice shift."),
              ambient: t("Só fundo. Nunca em texto.", "Background only. Never on text."),
            }[item.id],
          ]),
        )}`,
      },
      {
        id: "easing",
        title: ["Easing", "Easing"],
        html: (t) => `<p>${t("Os mesmos cinco easings da interface. O gerador falha se o vídeo divergir do catálogo. Nenhum passa de 1: não há overshoot, logo não há bounce.", "The same five easings as the interface. The generator fails if video diverges from the catalog. None exceeds 1: there is no overshoot, so there is no bounce.")}</p><div class="in-mo-grid">${easings.map((item) => `<figure class="in-mo-figure" style="flex-direction:row;align-items:center;gap:var(--in-space-400)">${easingSvg(item)}<figcaption style="flex-direction:column;align-items:flex-start"><span><strong>${item.id}</strong></span><span class="in-voice-machine">${item.bezier.join(", ")}</span><span>${{
          enter: t("Chegadas. Cauda longa.", "Arrivals. Long tail."),
          exit: t("Saídas. Acelera e some.", "Exits. Accelerates and leaves."),
          standard: t("Deslocamentos de quadro, Escolher, Respirar.", "Frame moves, Choose, Breathe."),
          emphasis: t("Costurar e Tornar real. Deliberado.", "Seam and Make real. Deliberate."),
          linear: t("Só progresso e velocidade constante.", "Progress and constant speed only."),
        }[item.id]}</span></figcaption></figure>`).join("")}</div>${codeBlock(t, "js", `const M = window.InteiroMotion;\ntl.fromTo("#titulo", { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: M.dur.normal, ease: M.ease.enter }, 0.4);`)}`,
      },
      {
        id: "ritmo",
        title: ["Ritmo e leitura", "Rhythm and reading"],
        html: (t) => {
          const lang = t("pt", "en");
          const sample = t("Um primary por contexto.", "One primary per context.");
          const last = t("Não eliminar a tensão. Dar forma a ela.", "Do not eliminate tension. Give it a form.");
          return `${table(
            [t("Regra", "Rule"), t("Valor", "Value")],
            [
              [t("Intervalo entre letras", "Letter stagger"), m(`${stagger.letter} ${t("quadro", "frame")}`)],
              [t("Intervalo entre palavras e itens", "Word and item stagger"), m(`${stagger.word} ${t("quadros", "frames")} · ${num(seconds(stagger.word), lang)} s`)],
              [t("Intervalo entre linhas", "Line stagger"), m(`${stagger.line} ${t("quadros", "frames")} · ${num(seconds(stagger.line), lang)} s`)],
              [t("Tempo parado de uma frase", "Hold for a sentence"), m(`${num(hold.base, lang)} s + ${num(hold.perWord, lang)} s × ${t("palavras", "words")}`)],
              [t("Última frase da peça", "Last sentence of the piece"), m(`≥ ${hold.last} s`)],
              [t("Saída", "Exit"), m(`${Math.round(0.6 * 100)}% ${t("da entrada", "of the entrance")}`)],
              [t("Sobreposição", "Overlap"), t("O próximo começa quando o anterior está entre 30% e 50% feito.", "The next starts when the previous is 30–50% done.")],
            ],
          )}<p>${t("Exemplos calculados por <code>holdFor()</code>:", "Examples computed by <code>holdFor()</code>:")} “${sample}” ${m(`${num(holdFor(sample), lang)} s`)} ${t("em focus", "in focus")}, ${m(`${num(holdFor(sample, { density: "calm" }), lang)} s`)} ${t("em calm", "in calm")}; “${last}” ${t("como fecho", "as the closing line")}: ${m(`${num(holdFor(last, { last: true }), lang)} s`)}.</p>`;
        },
      },
      {
        id: "regras",
        title: ["Regras", "Rules"],
        html: (t) => `<ul><li>${t("Um primary por contexto: um só elemento violeta ativo por quadro.", "One primary per context: a single active violet element per frame.")}</li><li>${t("Laranja só quando algo sai para o mundo: publicar, lançar, um resultado. Uma vez por peça.", "Orange only when something goes out into the world: publish, launch, a result. Once per piece.")}</li><li>${t("Título que pousou fica parado. Nada de escala lenta, flutuação ou pulsação depois que assentou.", "A landed title stays still. No slow scale, floating or pulsing after it settles.")}</li><li>${t("Texto entra pelo eixo de bloco; deslocamentos laterais são de quadro, não de palavra.", "Text enters along the block axis; lateral moves belong to frames, not words.")}</li><li>${t("A Costura fica no início lógico. Em peças RTL, espelha.", "The seam stays at the logical start. In RTL pieces it mirrors.")}</li><li>${t("Varie a entrada dentro de uma peça: nem toda cena assenta igual.", "Vary entrances within a piece: not every scene settles the same way.")}</li></ul>${decision(t, `<p>${t("Sem bounce, sem spring com overshoot, sem elastic. Os easings do catálogo não passam de 1 e o vídeo não abre exceção.", "No bounce, no overshooting spring, no elastic. Catalog easings never exceed 1 and video makes no exception.")}</p>`)}`,
      },
    ],
  },
  {
    id: "motion/typography",
    title: ["Tipografia cinética", "Kinetic typography"],
    lede: [
      "A Recursive anima o que nenhuma outra fonte da marca faria: a voz muda de machine para racional e humana sem trocar de família.",
      "Recursive animates what no other brand font could: the voice moves from machine to rational to human without changing family.",
    ],
    status: ["novo", "new"],
    keywords: ["tipografia", "typography", "recursive", "casl", "mono", "kinetic", "cinética", "voz"],
    sections: [
      {
        id: "vozes",
        title: ["A voz muda, a pessoa não", "The voice changes, the person does not"],
        html: (t) => `<p>${t("Os eixos MONO e CASL são o gesto tipográfico de assinatura. Um número em machine se torna uma frase racional e, quando vira interpretação, ganha a voz humana.", "The MONO and CASL axes are the signature typographic gesture. A number in machine voice becomes a rational sentence and, once it turns into interpretation, takes on the human voice.")}</p>${stage(t, { title: t("Troca de voz", "Voice shift"), note: "machine → rational → human", inner: specimen.voz(t), cycle: "5s" })}${table(
          [t("Voz", "Voice"), "MONO", "CASL", t("Em vídeo", "In video")],
          [
            ["machine", m(voices.machine.MONO), m(voices.machine.CASL), t("Números, códigos, rótulos, tempos.", "Numbers, codes, labels, timecodes.")],
            ["rational", m(voices.rational.MONO), m(voices.rational.CASL), t("Corpo e explicação.", "Body and explanation.")],
            ["signal", m(voices.signal.MONO), m(voices.signal.CASL), t("Títulos e decisões.", "Titles and decisions.")],
            ["human", m(voices.human.MONO), m(voices.human.CASL), t("Papel no lower third, leitura de um dado.", "Role in a lower third, reading a data point.")],
            ["reflection", m(voices.reflection.MONO), m(voices.reflection.CASL), t("Citação e reflexão.", "Quote and reflection.")],
          ],
        )}<p>${t(`Teto em vídeo: CASL ${voices.ceiling.CASL}. Acima disso a voz vira caricatura.`, `Video ceiling: CASL ${voices.ceiling.CASL}. Beyond it the voice becomes a caricature.`)}</p>`,
      },
      {
        id: "enfase",
        title: ["Ênfase por peso", "Emphasis by weight"],
        html: (t) => `<p>${t("A palavra que importa ganha peso e texto primário, no lugar. Não cresce, não pula, não muda de cor de marca.", "The word that matters gains weight and primary text color in place. It does not grow, jump or switch to a brand color.")}</p>${stage(t, { title: t("Ênfase", "Emphasis"), note: "400 → 650", inner: specimen.peso(t) })}`,
      },
      {
        id: "palavra",
        title: ["Palavra a palavra e números", "Word by word and numbers"],
        html: (t) => `<div class="in-mo-grid in-mo-grid--wide">${stage(t, { title: t("Reflexão", "Reflection"), note: t("palavra a palavra, CASL 0.40", "word by word, CASL 0.40"), inner: specimen.reflexao(t), cycle: "7s" })}${stage(t, { title: t("Contagem", "Count"), note: t("algarismos tabulares, voz machine", "tabular figures, machine voice"), inner: specimen.contar(t) })}</div>${pair(t, `<p>${t("Números contam do início ao valor final com algarismos tabulares, para a largura não tremer.", "Numbers count from the start to the final value with tabular figures, so the width does not jitter.")}</p>`, `<p>${t("Texto que aparece letra a letra com cursor piscando. É terminal fake.", "Text appearing letter by letter with a blinking cursor. That is a fake terminal.")}</p>`)}`,
      },
      {
        id: "escala",
        title: ["Escala para vídeo", "Scale for video"],
        html: (t) => `<p>${t(`Em px de quadro. O piso é ${typeFloor.landscape} px deitado e ${typeFloor.portrait} px em pé: abaixo disso o texto não é legível num telefone.`, `In frame pixels. The floor is ${typeFloor.landscape} px in landscape and ${typeFloor.portrait} px in portrait: below it text is not legible on a phone.`)}</p>${table(
          [t("Papel", "Role"), "16:9 · 1:1", "9:16 · 4:5"],
          Object.keys(typeScale.landscape).map((role) => [`<code>--in-video-type-${role}</code>`, m(`${typeScale.landscape[role]} px`), m(`${typeScale.portrait[role]} px`)]),
        )}`,
      },
      {
        id: "niveis",
        title: ["Cinco níveis de texto", "Five text levels"],
        html: (t) => `<p>${t(`O texto ocupa a largura livre dentro da faixa do nível. Se nem o menor tamanho couber, a peça dá erro e pede um texto mais curto: a letra nunca encolhe para caber. Entre o texto principal e o de apoio, o tamanho difere pelo menos ${String(typeContrast).replace(".", ",")} vez. O piso é ${typeFloor.landscape} px deitado e ${typeFloor.portrait} px em pé.`, `Text fills the free width within the range of its level. If even the smallest size does not fit, the piece fails and asks for shorter text: type never shrinks to fit. Main and supporting text differ by at least ${typeContrast} times. The floor is ${typeFloor.landscape} px in landscape and ${typeFloor.portrait} px in portrait.`)}</p>${table(
          [t("Nível", "Level"), t("Deitado", "Landscape"), t("Em pé", "Portrait"), t("Palavras", "Words")],
          Object.entries(typeLevels.portrait).map(([n, p]) => { const l = typeLevels.landscape[n], faixa = (x) => (x ? (x.min === x.max ? `${x.min} px` : `${x.min}–${x.max} px`) : "—"); return [`<code>${n}</code>`, m(faixa(l)), m(faixa(p)), t(`até ${p.palavras}`, `up to ${p.palavras}`)]; }),
        )}<div class="in-mo-fotos in-mo-fotos--par">${foto(t, "niveis-em-pe", "Os cinco níveis em pé", "The five levels in portrait")}${foto(t, "niveis-deitado", "Os quatro níveis deitado, em que a legenda sai em arquivo", "The four landscape levels, where captions ship as a file")}</div>`,
      },
    ],
  },
  {
    id: "motion/transitions",
    title: ["Transições", "Transitions"],
    lede: [
      "O corte seco é o padrão. Quatro transições de autoria existem para quatro causas diferentes, e cada uma diz por que está ali.",
      "The hard cut is the default. Four authored transitions exist for four different causes, and each one says why it is there.",
    ],
    status: ["novo", "new"],
    keywords: ["transição", "transition", "corte", "cut", "wipe", "costura", "respiro", "dip"],
    sections: [
      {
        id: "corte",
        title: ["Corte seco", "Hard cut"],
        html: (t) => `<p>${t("Pelo menos dois terços das passagens de uma peça são cortes. Corte no quadro mais rápido de um movimento, com a mesma direção dos dois lados.", "At least two thirds of a piece's transitions are cuts. Cut on the fastest frame of a move, with the same direction on both sides.")}</p>${stage(t, { title: t("Corte", "Cut"), note: t("0 quadros", "0 frames"), inner: transition.corte(t), cls: "in-mo-stage--transicao" })}`,
      },
      {
        id: "costura",
        title: ["Costura", "Seam"],
        html: (t) => `<p>${t("A costura atravessa o quadro levando a cena anterior e passa de novo entregando a próxima. Para troca de assunto.", "The seam crosses the frame taking the previous scene and crosses again delivering the next. For a change of subject.")} ${m(t("36 f · 1,2 s", "36 f · 1.2 s"))}</p>${stage(t, { title: t("Costura", "Seam"), note: t("troca de assunto", "change of subject"), inner: transition.costura(t), cls: "in-mo-stage--transicao" })}`,
      },
      {
        id: "encontro",
        title: ["Encontro", "Meeting"],
        html: (t) => `<p>${t("Duas metades chegam de lados opostos e se encontram na costura. Para contraste, antes e depois, mudança de interpretação.", "Two halves arrive from opposite sides and meet at the seam. For contrast, before and after, a change of interpretation.")} ${m(t("36 f · 1,2 s", "36 f · 1.2 s"))}</p>${stage(t, { title: t("Encontro", "Meeting"), note: t("contraste", "contrast"), inner: transition.encontro(t), cls: "in-mo-stage--transicao" })}`,
      },
      {
        id: "respiro",
        title: ["Respiro", "Breath"],
        html: (t) => `<p>${t("Mergulho no canvas Obsidian, pausa, volta. Para passagem de tempo e para dar fôlego em calm. Nunca preto puro.", "A dip to the Obsidian canvas, a pause, a return. For time passing and for breathing room in calm. Never pure black.")} ${m(t("39 f · 1,3 s", "39 f · 1.3 s"))}</p>${stage(t, { title: t("Respiro", "Breath"), note: t("passagem de tempo", "time passing"), inner: transition.respiro(t), cls: "in-mo-stage--transicao" })}`,
      },
      {
        id: "compromisso",
        title: ["Compromisso", "Commitment"],
        html: (t) => `<p>${t("A borda laranja preenche, o painel sobe e entrega a cena. Só quando algo se torna real, uma vez por peça, e nunca junto de um encerramento com ação.", "The orange edge fills, the panel rises and delivers the scene. Only when something becomes real, once per piece, and never alongside a closing with an action.")} ${m(t("36 f · 1,2 s", "36 f · 1.2 s"))}</p>${stage(t, { title: t("Compromisso", "Commitment"), note: t("algo se tornou real", "something became real"), inner: transition.compromisso(t), cls: "in-mo-stage--transicao" })}`,
      },
      {
        id: "escolher-transicao",
        title: ["Como escolher", "How to choose"],
        html: (t) => `${table(
          [t("Causa na tela", "Cause on screen"), t("Transição", "Transition"), t("Limite", "Limit")],
          [
            [t("Próximo plano da mesma ideia", "Next shot of the same idea"), t("Corte", "Cut"), t("≥ 2/3 das passagens", "≥ 2/3 of transitions")],
            [t("Novo assunto ou capítulo", "New subject or chapter"), t("Costura", "Seam"), "—"],
            [t("Contraste, antes e depois", "Contrast, before and after"), t("Encontro", "Meeting"), "—"],
            [t("Tempo passou; pausa reflexiva", "Time passed; reflective pause"), t("Respiro", "Breath"), "—"],
            [t("Algo foi publicado, lançado, concluído", "Something was published, launched, completed"), t("Compromisso", "Commitment"), t("1 por peça", "1 per piece")],
          ],
        )}${pair(t, `<p>${t("Três a cinco tipos numa peça, cada um causado por algo na tela.", "Three to five kinds in a piece, each caused by something on screen.")}</p>`, `<p>${t("Crossfade entre mundos, whoosh em cada troca, a mesma transição em todos os cortes.", "Crossfades between worlds, a whoosh on every change, the same transition on every cut.")}</p>`)}`,
      },
    ],
  },
  {
    id: "motion/graphics",
    title: ["Elementos gráficos", "Graphic elements"],
    lede: [
      "Abertura, capítulo, identificação, destaque de interface, métrica, duas verdades, reflexão, legenda e encerramento. Cada um existe no kit HyperFrames.",
      "Opening, chapter, identification, interface callout, metric, two truths, reflection, caption and closing. Each one exists in the HyperFrames kit.",
    ],
    status: ["novo", "new"],
    keywords: ["lower third", "título", "title", "callout", "legenda", "caption", "end card", "encerramento", "métrica", "kit", "cena contínua", "continuous scene", "InteiroCena", "seta", "câmera", "terminal"],
    sections: [
      {
        id: "abertura",
        title: ["Abertura e capítulo", "Opening and chapter"],
        html: (t) => `<p>${t("Na abertura, o quadro 0 já é a capa: título assentado, porque é a miniatura nas redes. Só o subtítulo entra e troca de voz. O capítulo usa o número em machine e a costura horizontal.", "In the opening, frame 0 is already the cover: the title has settled, because it is the thumbnail on social platforms. Only the subtitle enters and shifts voice. The chapter card uses a machine-voice number and a horizontal seam.")}</p><div class="in-mo-grid in-mo-grid--wide">${stage(t, { title: t("Abertura", "Opening"), note: t("abertura.html · 5 s · quadro 0 é capa", "abertura.html · 5 s · frame 0 is the cover"), inner: specimen.abertura(t, true) })}${stage(t, { title: t("Capítulo", "Chapter"), note: "capitulo.html · 3 s", inner: specimen.capitulo(t), cycle: "4s" })}</div>`,
      },
      {
        id: "identificacao",
        title: ["Identificação e destaque", "Identification and callout"],
        html: (t) => `<p>${t("O lower third fica acima da faixa de legenda e usa a costura como faixa. No destaque de interface, o violeta aponta a escolha; com <code>compromisso</code>, o laranja confirma que a ação teve efeito.", "The lower third sits above the caption band and uses the seam as its stripe. In an interface callout, violet points at the choice; with <code>compromisso</code>, orange confirms the action took effect.")}</p><div class="in-mo-grid in-mo-grid--wide">${stage(t, { title: "Lower third", note: "lower-third.html · 6 s", inner: specimen.lowerThird(t) })}${stage(t, { title: t("Destaque: escolha", "Callout: choice"), note: t("callout.html · 4,5 s", "callout.html · 4.5 s"), inner: specimen.callout(t, false) })}${stage(t, { title: t("Destaque: compromisso", "Callout: commitment"), note: "compromisso = true", inner: specimen.callout(t, true) })}</div>`,
      },
      {
        id: "dados",
        title: ["Métrica e duas verdades", "Metric and two truths"],
        html: (t) => `<p>${t("Dado primeiro, interpretação depois: o número conta em machine, a barra cresce em violeta e a leitura entra na voz humana com a costura.", "Data first, interpretation after: the number counts in machine voice, the bar grows in violet and the reading enters in the human voice with the seam.")}</p><div class="in-mo-grid in-mo-grid--wide">${stage(t, { title: t("Métrica", "Metric"), note: "metrica.html · 5 s", inner: specimen.contar(t) })}${stage(t, { title: t("Duas verdades", "Two truths"), note: "duas-verdades.html · 6 s", inner: specimen.duasVerdades(t) })}</div>`,
      },
      {
        id: "texto",
        title: ["Reflexão e legenda", "Reflection and caption"],
        html: (t) => `<p>${t(`Na legenda, a palavra falada ganha texto primário; nunca escala nem pula. Até ${safety.captionCharsPerLine} caracteres por linha, ${safety.captionLines} linhas, cerca de ${safety.captionCharsPerSecond} caracteres por segundo.`, `In captions, the spoken word takes primary text color; it never scales or jumps. Up to ${safety.captionCharsPerLine} characters per line, ${safety.captionLines} lines, about ${safety.captionCharsPerSecond} characters per second.`)}</p><div class="in-mo-grid in-mo-grid--wide">${stage(t, { title: t("Reflexão", "Reflection"), note: "reflexao.html · 7 s", inner: specimen.reflexao(t), cycle: "7s" })}${stage(t, { title: t("Legenda", "Caption"), note: "legenda.html", inner: specimen.legenda(t), cycle: "4s" })}</div>`,
      },
      {
        id: "encerramento",
        title: ["Encerramento", "Closing"],
        html: (t) => `<p>${t("Marca, tese em voz humana e, se houver, uma ação real em laranja: o único laranja da peça. Sem ação, sem laranja.", "Brand, thesis in the human voice and, if there is one, a real action in orange: the only orange in the piece. No action, no orange.")}</p>${stage(t, { title: t("Encerramento", "Closing"), note: "encerramento.html · 5 s", inner: specimen.encerramento(t) })}`,
      },
      {
        id: "cena",
        title: ["Cena contínua, 2D e 3D", "Continuous scene, 2D and 3D"],
        html: (t) => `<p>${t("Para explicar algo ao longo de uma narração. Os elementos têm nome, ficam na tela e guardam o próprio estado; cada gesto parte de onde eles estão e pode ser preso à palavra falada. A mesma cena roda em 2D e em 3D: muda só <code>dimensao</code>.", "For explaining something over a narration. Elements have names, stay on screen and keep their own state; each gesture starts from where they are and can be tied to the spoken word. The same scene runs in 2D and 3D: only <code>dimensao</code> changes.")}</p>${cenaAoVivo(t, "2d")}${cenaAoVivo(t, "3d")}<p>${t("As prévias rodam o exemplo do kit, sem som. A legenda acende cada palavra no instante em que ela seria dita: repare que a seta sai em “pede” e o X aparece em “recusado”.", "The previews run the kit example, without sound; the narration is in Portuguese. The caption lights each word when it would be spoken: notice the arrow leaving on “pede” (asks) and the X appearing on “recusado” (refused).")}</p><h3>${t("O trecho que faz isso", "The code behind it")}</h3>${codeBlock(t, "js", trechoDaCena)}<details><summary>${t("Ver o roteiro completo do exemplo", "See the full example script")}</summary>${codeBlock(t, "js", roteiroDaCena)}</details><ul><li>${t("<strong>Seta</strong>: poder é cheia, pedido é tracejado, recusa para antes do destino e termina em X. A forma diz o tipo sem depender da cor.", "<strong>Arrow</strong>: power is solid, request is dashed, refusal stops short and ends in an X. The shape tells the type without relying on color.")}</li><li>${t("<strong>Peças</strong>: caixa, ficha, rótulo, ponto que viaja, terminal, barra, contador, sinal de certo ou errado e qualquer objeto do catálogo, com tempo próprio.", "<strong>Pieces</strong>: box, chip, label, traveling dot, terminal, bar, counter, right or wrong mark and any catalog object, with its own clock.")}</li><li>${t("<strong>Câmera</strong>: enquadra um elemento, percorre uma seta ou lista e volta ao todo. No 3D, o giro vai de -40 a 40 graus: ela enquadra, não rodopia.", "<strong>Camera</strong>: frames an element, follows an arrow or list and returns to the whole. In 3D, rotation ranges from -40 to 40 degrees: it frames, it does not spin.")}</li><li>${t("<strong>Legenda falada</strong>: acende cada palavra no instante da transcrição, fora da câmera e acima da interface das plataformas no vertical.", "<strong>Spoken caption</strong>: lights each word at its transcript time, outside the camera and above the platform interface in vertical.")}</li></ul><p>${t("Para partir deste exemplo num vídeo:", "To start a video from this example:")}</p>${codeBlock(t, "bash", "npx inteiro motion add cena-continua --id minha-cena --out . --inserir   # ou cena-continua-3d")}`,
      },
      {
        id: "kit",
        title: ["Usar o kit", "Using the kit"],
        html: (t) => `<p>${t("O kit é um projeto HyperFrames completo. O gerador o entrega ao estúdio de vídeo com a Recursive embutida; depois, cada vídeo copia o kit para a pasta de trabalho do projeto.", "The kit is a complete HyperFrames project. The generator delivers it to the video studio with Recursive embedded; then each video copies the kit into the project's working folder.")}</p>${codeBlock(t, "powershell", "node scripts/generate-motion.mjs --to ..\\..\\edicao-videos\\engines\\hyperframes\\inteiro\n# no estúdio\nCopy-Item -Recurse engines\\hyperframes\\inteiro projetos\\<proj>\\06_trabalho\\hyperframes\\<nome>\n.\\vh.ps1 studio projetos\\<proj>\\06_trabalho\\hyperframes\\<nome>\n.\\vh.ps1 hf check --json")}${codeBlock(t, "html", `<div id="lower-third" data-composition-id="lower-third"\n  data-composition-src="compositions/lower-third.html"\n  data-start="8.4" data-duration="6" data-track-index="2"\n  data-variable-values='{"nome":"Nome da Pessoa","papel":"O que ela faz"}'></div>`)}${codeBlock(t, "js", `const M = window.InteiroMotion;\nconst tl = gsap.timeline({ paused: true });\nlet at = M.costurar(tl, "#costura", 0.2);\nat = M.assentar(tl, M.palavras("#titulo"), at);\nM.trocarVoz(tl, "#sub", at, { to: "human" });\nM.sair(tl, ["#titulo", "#sub"], 4.5);\nwindow.__timelines["minha-cena"] = tl;`)}<p>${t("O kit passa em <code>hf lint</code> e <code>hf check</code> sem erros; o único aviso esperado é a ausência de som. A tabela completa de cenas e variáveis está em <code>packages/motion/hyperframes/LEIAME.md</code>.", "The kit passes <code>hf lint</code> and <code>hf check</code> without errors; the only expected warning is the absence of sound. The full table of scenes and variables is in <code>packages/motion/hyperframes/LEIAME.md</code>.")}</p>`,
      },
    ],
  },
  {
    id: "motion/characters",
    title: ["Personagens", "Characters"],
    lede: [
      "Vinte pessoas de idades, corpos e jeitos diferentes, para dar rosto a quem pergunta, decide ou usa. Cor chapada, sem contorno: a luz corta cada pessoa em duas metades.",
      "Twenty people of different ages, bodies and looks, to give a face to whoever asks, decides or uses. Flat color, no outline: the light cuts each person into two halves.",
    ],
    status: ["novo", "new"],
    keywords: ["personagem", "pessoa", "elenco", "expressão", "emoção", "gesto", "roupa", "diálogo", "character", "people", "cast", "expression", "outfit", ...Object.values(PESSOAS).map((p) => p.nome)],
    sections: [
      {
        id: "elenco",
        title: ["Quem são", "Who they are"],
        html: (t) => `<p>${t("Escolha pelo papel que a pessoa tem na história, e mantenha a mesma do começo ao fim do vídeo.", "Choose by the role the person plays in the story, and keep the same one from start to end of the video.")}</p>${foto(t, "elenco", "As vinte pessoas do elenco", "The twenty people in the cast")}${table([t("Nome", "Name"), t("Idade", "Age"), t("Como é", "Looks"), t("No código", "In code")], Object.entries(PESSOAS).map(([id, p]) => [p.nome, String(p.idade), t(p.descricao, DESCRICOES[id]), `<code>${id}</code>`]))}`,
      },
      {
        id: "recorte",
        title: ["Como são desenhadas", "How they are drawn"],
        html: (t) => `<p>${t("A linha entre a luz e a sombra desce pela testa, contorna o nariz e a boca e acompanha o olhar. A sombra vai para o violeta e nunca fica tão escura que suma no fundo. As roupas têm cor apagada; o violeta aparece só na costura e em detalhes pequenos.", "The line between light and shadow runs down the forehead, around the nose and mouth, and follows the gaze. Shadow moves toward violet and never gets dark enough to vanish into the background. Clothes are muted; violet appears only on the seam and in small details.")}</p>`,
      },
      {
        id: "expressoes",
        title: ["Expressões", "Expressions"],
        html: (t) => `<p>${t("Sobrancelha, olho, boca, cabeça e ombros mudam juntos, para a emoção se ler no celular. De uma expressão para outra, o rosto passa por todos os meios-termos.", "Brows, eyes, mouth, head and shoulders change together, so the emotion reads on a phone. Between two expressions the face goes through every step in between.")}</p>${foto(t, "personagem-expressoes", "As nove expressões", "The nine expressions")}`,
      },
      {
        id: "gestos-do-personagem",
        title: ["Gestos", "Gestures"],
        html: (t) => `<p>${t("Um gesto por fala. Quem fala gesticula, quem escuta olha para quem fala. Com <code>segurar</code>, a mão recebe um de oito objetos.", "One gesture per line. The speaker gestures and the listener looks at the speaker. With <code>segurar</code>, the hand takes one of eight objects.")}</p>${foto(t, "personagem-gestos", "Os gestos de mão", "The hand gestures")}${foto(t, "personagem-objetos", "Os objetos que cabem na mão", "The objects that fit in the hand")}`,
      },
      {
        id: "roupas",
        title: ["Roupas e corpo inteiro", "Outfits and full body"],
        html: (t) => `<p>${t("Cada pessoa tem a própria roupa. Para mudar de contexto, qualquer uma veste as onze do guarda-roupa, na cor que a cena pedir. O corpo inteiro serve para quando a ação usa as pernas.", "Each person has their own outfit. To change context, anyone can wear the eleven in the wardrobe, in the color the scene needs. Full body is for actions that use the legs.")}</p>${foto(t, "personagem-roupas", "A mesma pessoa com cada roupa", "The same person in each outfit")}${foto(t, "personagem-corpo", "Corpo inteiro", "Full body")}`,
      },
      {
        id: "personagem-3d",
        title: ["Em 3D", "In 3D"],
        html: (t) => `<p>${t("As mesmas vinte pessoas existem com volume, com o rosto, o cabelo e a roupa do desenho. De frente, a luz divide o rosto do mesmo jeito; quando a pessoa vira, a linha acompanha o corpo.", "The same twenty people exist with volume, wearing the face, hair and outfit of the drawing. Seen from the front, light splits the face in the same way; when the person turns, the line follows the body.")}</p>${foto(t, "personagem-3d", "O elenco em 3D", "The cast in 3D")}${foto(t, "personagem-3d-giro", "A mesma pessoa girando", "The same person turning")}${foto(t, "personagem-3d-corpo", "Corpo inteiro em 3D", "Full body in 3D")}<p>${t("Nos objetos 3D com gente, <code>quem</code>, <code>expressao</code> e <code>traje</code> escolhem a pessoa principal, o rosto e a roupa. Os traços de contorno e de gravura usam um boneco mais simples, sem expressão nem roupa à escolha.", "In 3D objects with people, <code>quem</code>, <code>expressao</code> and <code>traje</code> pick the main person, the face and the outfit. The outline and engraving styles use a simpler figure, with no choice of expression or outfit.")}</p>${codeBlock(t, "js", 'cena.objeto("cliente", { x: 540, y: 820, w: 800, h: 900, objeto: "3d-geral-pessoa-generica", quem: "luiz", expressao: "duvida", traje: "blazer" });')}`,
      },
      {
        id: "usar-personagem",
        title: ["Usar no vídeo", "Using it in a video"],
        html: (t) => `<p>${t("Quatro composições usam o elenco: uma pessoa que fala, um diálogo, alguém trabalhando e um percurso a pé. Pessoa, expressão, gesto, roupa e cor são variáveis.", "Four compositions use the cast: one person speaking, a dialogue, someone at work and a walk through steps. Person, expression, gesture, outfit and color are variables.")}</p>${codeBlock(t, "bash", "npx inteiro motion show personagem\nnpx inteiro motion add personagem --id apresentadora --out . --inserir\nnpx inteiro motion add personagem-dialogo --id conversa --out . --inserir")}`,
      },
    ],
  },
  {
    id: "motion/scene",
    title: ["Catálogo de cena", "Scene catalog"],
    lede: [
      "Cenas prontas, mecanismos e gráficos que se combinam numa cena contínua. Tudo roda em 2D e em 3D, com os seus dados.",
      "Ready-made scenes, mechanisms and charts that combine in one continuous scene. Everything runs in 2D and 3D, with your data.",
    ],
    status: ["novo", "new"],
    keywords: ["cena", "cenário", "gesto", "impacto", "mergulhar", "montar", "mecanismo", "modelo", "explicação", "2d", "3d", "InteiroCena", ...itensDaCena.flatMap((x) => [x.nome.pt, x.nome.en])],
    sections: [
      {
        id: "modelos",
        title: ["Modelos", "Models"],
        html: (t) => `<p>${t(`${totalDeCena("modelo")} histórias que se repetem em qualquer assunto. O modelo recebe os textos e os números, monta a cena e a encaixa no quadro, na horizontal ou na vertical. Cada momento pode ser preso a uma palavra da narração.`, `${totalDeCena("modelo")} stories that recur in any subject. A model takes the text and numbers, builds the scene and fits it to the frame, horizontal or vertical. Each moment can be tied to a spoken word.`)}</p>${gradeDeCena(t, "modelo")}`,
      },
      {
        id: "cenarios",
        title: ["Cenários", "Scenery"],
        html: (t) => `<p>${t("Todo quadro tem luz, chão e profundidade. O cenário fica desfocado e mais escuro que o objeto, e se move devagar com a câmera. Sem escolher nenhum, vale <code>estudio</code>.", "Every frame has light, floor and depth. The scenery stays blurred and darker than the object, and moves slowly with the camera. When none is chosen, <code>estudio</code> applies.")}</p>${foto(t, "cenarios", "A mesma placa nos seis cenários", "The same card in all six sets")}${codeBlock(t, "js", 'cena.cenario("bancada");')}`,
      },
      {
        id: "gestos-da-cena",
        title: ["Gestos da cena, quadro a quadro", "Scene gestures, frame by frame"],
        html: (t) => `<p>${t("Cada gesto existe para um tipo de frase. Fora deles, a câmera respira: dois quadros seguidos nunca são iguais.", "Each gesture exists for one kind of line. Outside them the camera breathes: no two frames in a row are the same.")}</p>${GESTOS.map(([id, pt, en, codigo]) => `<h3><code>${id.replace(/^\w+-/, "")}</code></h3><p>${t(pt, en)}</p>${foto(t, id, `${id.replace(/^\w+-/, "")} em cinco quadros`, `${id.replace(/^\w+-/, "")} in five frames`)}${codeBlock(t, "js", codigo)}`).join("")}`,
      },
      {
        id: "objetos-na-cena",
        title: ["Objetos dentro da cena", "Objects inside the scene"],
        html: (t) => `<p>${t(`Os itens do <a href="#/3d/catalog">catálogo 3D</a> e do <a href="#/2d/catalog">catálogo 2D</a> entram nas cenas. Em ${itensDaCena.filter((x) => x.opcoes.includes("objetos (")).length} modelos e mecanismos, escolha um objeto pelo nome do item; todo modelo também aceita um personagem ao lado. Os 3D servem aos dois palcos. O objeto pode agir numa palavra da narração.`, `Items from the <a href="#/3d/catalog">3D catalog</a> and the <a href="#/2d/catalog">2D catalog</a> go into the scenes. In ${itensDaCena.filter((x) => x.opcoes.includes("objetos (")).length} models and mechanisms, pick an object by item name; every model also takes a character at its side. 3D objects work on both stages. An object can act on a spoken word.`)}</p>${codeBlock(t, "js", 'cena.modelo("ataque-e-defesa", {\n  alvo: "Conta", ataque: "senha roubada", defesa: "código",\n  objetos: { Conta: "3d-seguranca-cofre-de-banco", "senha roubada": "3d-seguranca-anzol-com-envelope" },\n  quem: "castor-apontar",\n}, { defesa: "f2:código" });\n\n// Um objeto solto também recebe seta, câmera e tempo.\ncena.objeto("celular", { x: 400, y: 540, objeto: "3d-seguranca-celular-com-codigo", nome: "seu celular", parado: true });\ncena.tocar("celular", "f2:código");')}<p>${t("Pelo MCP, passe a frase da narração em inteiro_get_motion: a resposta traz a cena, os objetos e o roteiro já combinado.", "Through MCP, pass the narration sentence to inteiro_get_motion: the answer brings the scene, the objects and the combined script.")}</p>`,
      },
      {
        id: "objetos-principais",
        title: ["Objetos principais", "Main objects"],
        html: (t) => `<p>${t("Quinze objetos têm material, sombra e partes com nome, que dá para rotular, tirar da frente e mergulhar. No catálogo eles aparecem como <code>completo</code>; os demais, como <code>simples</code>: prefira os completos para o objeto que é assunto da frase.", "Fifteen objects have materials, shadow and named parts you can label, take away and dive into. The catalog marks them <code>completo</code>; the others are <code>simples</code>: prefer complete ones for the object the line is about.")}</p><div class="in-mo-fotos in-mo-fotos--par">${MODELOS.map(([id, pt, en]) => foto(t, `modelo-${id}`, `${pt}: frente, lado e perto`, `${en}: front, side and close`)).join("")}</div>`,
      },
      {
        id: "mecanismos",
        title: ["Mecanismos", "Mechanisms"],
        html: (t) => `<p>${t(`${totalDeCena("mecanismo")} peças com partes e verbos próprios. Troque o assunto e veja a mesma peça contar outra coisa. As partes aceitam seta, câmera e realce, e dois ou mais mecanismos convivem na mesma cena.`, `${totalDeCena("mecanismo")} pieces with their own parts and verbs. Change the subject and watch the same piece tell something else. Parts accept arrows, camera and highlights, and several mechanisms can share a scene. Example text and option names are in Portuguese.`)}</p>${gradeDeCena(t, "mecanismo")}`,
      },
      {
        id: "graficos",
        title: ["Gráficos na cena", "Charts in the scene"],
        html: (t) => `<p>${t(`${totalDeCena("grafico")} gráficos que entram como mais uma peça: mudam de dados, destacam um item e recebem setas. Para um gráfico sozinho no quadro, continue usando as composições prontas do kit.`, `${totalDeCena("grafico")} charts that enter as one more piece: they change data, highlight an item and take arrows. For a chart alone in the frame, keep using the ready-made kit compositions.`)}</p>${gradeDeCena(t, "grafico")}`,
      },
      {
        id: "usar",
        title: ["Usar no vídeo", "Using it in a video"],
        html: (t) => `<p>${t("O nome embaixo de cada prévia é o mesmo na linha de comando e no MCP.", "The name under each preview is the same on the command line and in MCP.")}</p>${codeBlock(t, "bash", "npx inteiro motion show mecanismo-porta\nnpx inteiro motion add modelo-ataque-e-defesa --id minha-cena --out . --inserir\nnpx inteiro motion add mecanismo-fila --id fila --palco 3d --assunto 2 --out . --inserir")}`,
      },
    ],
  },
  {
    id: "motion/production",
    title: ["Produção e entrega", "Production and delivery"],
    lede: [
      "Formatos, áreas seguras, legendas, som, acessibilidade e o fluxo no estúdio. Mais as referências que deram forma a esta seção.",
      "Formats, safe areas, captions, sound, accessibility and the studio workflow. Plus the references that shaped this section.",
    ],
    status: ["novo", "new"],
    keywords: ["formato", "format", "9:16", "safe area", "loudness", "lufs", "legenda", "acessibilidade", "referências", "estúdio"],
    sections: [
      {
        id: "formatos",
        title: ["Formatos e áreas seguras", "Formats and safe areas"],
        html: (t) => `<p>${t("Texto fica dentro da área de título; ação importante, dentro da área de ação. No vertical, topo e base pertencem à interface das plataformas: a faixa amarela é orientação, não contrato, e muda de app para app.", "Text stays inside the title-safe area; important action, inside the action-safe area. In vertical, top and bottom belong to platform interfaces: the yellow band is guidance, not a contract, and varies by app.")}</p><div class="in-mo-grid">${formats.map((format) => safeArea(t, format)).join("")}</div>`,
      },
      {
        id: "legendas",
        title: ["Legendas", "Captions"],
        html: (t) => `<ul><li>${t(`Até ${safety.captionCharsPerLine} caracteres por linha, ${safety.captionLines} linhas, 1 a 7 s por bloco, cerca de ${safety.captionCharsPerSecond} caracteres por segundo.`, `Up to ${safety.captionCharsPerLine} characters per line, ${safety.captionLines} lines, 1–7 s per block, about ${safety.captionCharsPerSecond} characters per second.`)}</li><li>${t("Fundo canvas a 84% e texto secundário; a palavra falada vai a primário. Contraste mínimo de 4,5:1 sobre o fundo da faixa.", "Canvas background at 84% with secondary text; the spoken word goes to primary. Minimum 4.5:1 contrast against the band.")}</li><li>${t("Lower thirds e callouts ficam fora da faixa de legenda.", "Lower thirds and callouts stay out of the caption band.")}</li><li>${t("Os tempos vêm da transcrição (<code>words.json</code>), não de estimativa.", "Timing comes from the transcript (<code>words.json</code>), not from estimates.")}</li></ul>`,
      },
      {
        id: "som",
        title: ["Som", "Sound"],
        html: (t) => `<p>${t("O som segue a mesma lei da cor: silêncio estrutural, um sinal na decisão. Nada de whoosh em cada transição; um tom curto e grave pode marcar o Compromisso.", "Sound follows the same law as color: structural silence, one signal at the decision. No whoosh on every transition; a short low tone may mark the Commitment.")}</p>${table(
          [t("Destino", "Destination"), t("Loudness integrada", "Integrated loudness"), t("Pico verdadeiro", "True peak")],
          loudness.map((item) => [{ online: t("Plataformas online", "Online platforms"), aula: t("Aula, corporativo", "Lesson, corporate"), broadcast: "Broadcast (EBU R128)" }[item.id], m(`${item.lufs} LUFS`), m(`${item.truePeak} dBTP`)]),
        )}<p>${t("Toda música e efeito tem origem e licença anotadas em <code>03_assets/</code>.", "Every music track and effect has its source and license noted in <code>03_assets/</code>.")}</p>`,
      },
      {
        id: "acessibilidade",
        title: ["Acessibilidade", "Accessibility"],
        html: (t) => `<ul><li>${t(`No máximo ${safety.maxFlashesPerSecond} flashes por segundo (WCAG 2.3.1). Respiro e Compromisso não piscam.`, `At most ${safety.maxFlashesPerSecond} flashes per second (WCAG 2.3.1). Breath and Commitment do not flash.`)}</li><li>${t(`Zoom de interface até ${num(safety.maxZoom, "pt")}×; parallax e câmera girando ficam de fora. Na cena contínua, a câmera pode chegar a 2× para enquadrar um elemento e inclinar até 40° no 3D: um movimento por vez, com desaceleração, sem volta completa.`, `Interface zoom up to ${safety.maxZoom}×; parallax and spinning cameras stay out. In a continuous scene the camera may reach 2× to frame an element and tilt up to 40° in 3D: one move at a time, easing out, never a full turn.`)}</li><li>${t(`Texto sobre vídeo sempre num painel com contraste de ${num(safety.minTextContrast, "pt")}:1 ou mais.`, `Text over video always sits on a panel with ${safety.minTextContrast}:1 contrast or more.`)}</li><li>${t("Legendas em toda peça com fala. Informação nunca só no áudio nem só na cor.", "Captions on every piece with speech. Information never only in audio or only in color.")}</li><li>${t("Nesta documentação, as prévias param com o botão e respeitam <code>prefers-reduced-motion</code>, mostrando a peça composta.", "In this documentation, previews pause with the button and honor <code>prefers-reduced-motion</code>, showing the composed piece.")}</li></ul>`,
      },
      {
        id: "fluxo",
        title: ["No estúdio", "In the studio"],
        html: (t) => `<ol><li>${t("Briefing: registro (calm ou focus), formato, se há ação real (laranja).", "Briefing: register (calm or focus), format, whether there is a real action (orange).")}</li><li>${t("Narração antes da animação: os tempos de fala são o relógio.", "Narration before animation: speech timing is the clock.")}</li><li>${t("MakeMyClip limpa a gravação; o kit INTEIRO compõe por cima.", "MakeMyClip cleans the recording; the INTEIRO kit composes on top.")}</li><li>${t("Prévia curta, <code>hf check</code>, folha de contato.", "Short preview, <code>hf check</code>, contact sheet.")}</li><li>${t("Exportar com o preset da plataforma e inspecionar loudness.", "Export with the platform preset and inspect loudness.")}</li></ol>${table(
          [t("Antes de entregar", "Before delivery"), ""],
          [
            [t("Quadro 0 é capa?", "Is frame 0 a cover?"), "☐"],
            [t("Um primary por quadro? Laranja no máximo uma vez?", "One primary per frame? Orange at most once?"), "☐"],
            [t("≥ 2/3 das passagens são cortes?", "≥ 2/3 of transitions are cuts?"), "☐"],
            [t("Títulos parados depois de assentar?", "Titles still after they settle?"), "☐"],
            [t(`Texto ≥ ${typeFloor.landscape} px deitado, ≥ ${typeFloor.portrait} px em pé, e dentro da área de título?`, `Text ≥ ${typeFloor.landscape} px in landscape, ≥ ${typeFloor.portrait} px in portrait, and inside title-safe?`), "☐"],
            [t("Canvas Obsidian, nunca preto puro?", "Obsidian canvas, never pure black?"), "☐"],
            [t("Legendas, loudness e licenças conferidas?", "Captions, loudness and licenses checked?"), "☐"],
          ],
        )}`,
      },
      {
        id: "referencias",
        title: ["Referências", "References"],
        html: (t) => `<p>${t("O que se faz nesse tipo de trabalho, e o que INTEIRO tomou ou recusou de cada fonte.", "What this kind of work usually involves, and what INTEIRO took from or declined in each source.")}</p>${table(
          [t("Fonte", "Source"), t("O que se aproveitou", "What was used")],
          [
            [`<a href="https://carbondesignsystem.com/elements/motion/overview/" rel="noopener">IBM Carbon · Motion</a>`, t("Motion produtivo e expressivo, curvas distintas para entrada e saída. Virou focus e calm.", "Productive and expressive motion, distinct entrance and exit curves. Became focus and calm.")],
            [`<a href="https://m3.material.io/styles/motion/easing-and-duration" rel="noopener">Material 3 · Easing and duration</a>`, t("Durações e easings como tokens nomeados por papel.", "Durations and easings as tokens named by role.")],
            [`<a href="https://atlassian.design/foundations/motion/applying-motion" rel="noopener">Atlassian · Applying motion</a>`, t("Movimento com propósito; aplicar só onde explica.", "Purposeful motion; apply only where it explains.")],
            [`<a href="https://design.gitlab.com/brand-design/motion" rel="noopener">GitLab · Brand motion</a>`, t("Lower third com entrada, tempo em tela e saída definidos.", "Lower third with defined entrance, on-screen time and exit.")],
            [`<a href="https://brand.vevo.com/motion/" rel="noopener">Vevo · Motion</a>`, t("Texto entra pelo eixo vertical, sem animação extra.", "Text enters along the vertical axis, with no extra animation.")],
            [`<a href="https://brand.squareup.com/motion" rel="noopener">Square · Motion</a>`, t("Direção do movimento como decisão de marca.", "Direction of motion as a brand decision.")],
            [`<a href="https://brand.ucsd.edu/using-the-brand/video/index.html" rel="noopener">UC San Diego · Video</a>`, t("End card obrigatório, com animação mínima.", "Mandatory end card, with minimal animation.")],
            [`<a href="https://medium.com/fiverr-design/fiverr-motion-guidelines-b2195baaf814" rel="noopener">Fiverr · Motion guidelines</a>`, t("Kit de abertura e encerramento entregue a quem produz.", "Opening and closing kit handed to producers.")],
            [`<a href="https://codepen.io/thundernixon/pen/dyGQZbx" rel="noopener">Recursive · CodePen</a>, <a href="https://helpx.adobe.com/after-effects/using/variable-font-axes-support.html" rel="noopener">After Effects · Variable font axes</a>`, t("Animar eixos de fonte variável. Aqui, só MONO e CASL, com teto.", "Animating variable font axes. Here, only MONO and CASL, with a ceiling.")],
            [t("Referência de motion do HyperFrames (skill do estúdio)", "HyperFrames motion reference (studio skill)"), t("Chegar devagar e sair limpo, saídas 40–50% mais curtas, título parado depois de pousar, transição com causa.", "Arrive slow and leave clean, exits 40–50% shorter, titles still after landing, transitions with a cause.")],
            [`<a href="https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html" rel="noopener">WCAG 2.3.1</a>, <a href="https://tech.ebu.ch/publications/r128" rel="noopener">EBU R128</a>`, t("Limite de flashes e loudness de entrega.", "Flash limit and delivery loudness.")],
          ],
        )}${reflection(`<p>${t("Recusado de propósito: springs com overshoot, glitch, loops decorativos e qualquer coisa que pareça impressionante em cinco segundos.", "Declined on purpose: overshooting springs, glitch, decorative loops and anything that looks impressive for five seconds.")}</p>`)}`,
      },
    ],
  },
];

function build(lang) {
  const t = (pt, en) => (lang === "en" ? en : pt);
  return definitions.map((definition) => ({
    id: definition.id,
    sections: definition.sections.map((section) => ({ id: section.id, title: t(...section.title), html: section.html(t) })),
  }));
}

const portuguese = build("pt-BR");

/** Páginas da seção Motion em português (a língua de origem da documentação). */
export const motionPages = definitions.map((definition, index) => ({
  id: definition.id,
  title: definition.title[0],
  lede: definition.lede[0],
  status: definition.status[0],
  source: "@inteiro/motion · packages/motion/",
  keywords: definition.keywords,
  sections: portuguese[index].sections,
}));

/** Corpo em inglês, com as mesmas âncoras. */
export const motionEnglishSections = Object.fromEntries(build("en").map((page) => [page.id, page.sections]));

/** Título e lede em inglês, para language.js. */
export const motionEnglishPages = Object.fromEntries(definitions.map((definition) => [definition.id, [definition.title[1], definition.lede[1]]]));
