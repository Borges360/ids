// Gerado por scripts/generate-motion.mjs a partir de packages/motion/src/objetos.js. Não editar.
// Catálogo de objetos 3D e elementos 2D: ids, arquivos, opções e código pronto. Os itens ficam em objetos-itens.js.
import { linhas, temas } from "./objetos-itens.js";

export { gruposDeTemas, temas } from "./objetos-itens.js";
/** Nome de cada tema em português. */
export const temasDeObjeto = Object.freeze(Object.fromEntries(Object.entries(temas).map(([id, tema]) => [id, tema.nome])));

export const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Lista plana: { id, dimensao, tema, categoria, nome, uso, movimento }. */
export const objetos = Object.freeze(
  Object.entries(linhas).flatMap(([dimensao, temas]) =>
    Object.entries(temas).flatMap(([tema, categorias]) =>
      Object.entries(categorias).flatMap(([categoria, itens]) =>
        itens.map(([nome, uso, movimento]) => Object.freeze({ id: `${dimensao}-${tema}-${slug(nome)}`, dimensao, tema, categoria, nome, uso, movimento })),
      ),
    ),
  ),
);

/** Ordem de carga dos arquivos de cada dimensão, a partir de assets/. */
export const arquivosDeObjeto = Object.freeze({
  "3d": ["vendor/three.min.js", "objetos/paleta.js", "objetos/mapas.js", "objetos/motor-3d.js", "objetos/modelos-3d.js", "objetos/modelos-tema-3d.js", ...Object.keys(temasDeObjeto).map((t) => `objetos/3d-${t}.js`)],
  "2d": ["objetos/paleta.js", "objetos/mapas.js", "objetos/motor-2d.js", "objetos/modelos-2d.js", ...Object.keys(temasDeObjeto).map((t) => `objetos/2d-${t}.js`)],
});

/** Opções aceitas por criar(id, opcoes). `em` diz em qual dimensão a opção vale. */
export const opcoesDeObjeto = Object.freeze([
  { id: "texto", tipo: "texto", em: ["3d", "2d"], para: "Troca o texto do objeto. Listas usam o mesmo separador do valor padrão (/, ; ou :)." },
  { id: "valor", tipo: "número", em: ["3d", "2d"], para: "Troca o número: porcentagem, preço, quantidade." },
  { id: "tema", tipo: "papel | noite | violeta", em: ["3d", "2d"], para: "Fundo e contorno. noite tem contorno claro, para fundo escuro." },
  { id: "cores", tipo: "objeto { papel: cor }", em: ["3d", "2d"], para: "Troca cores da paleta por papel: principal, destaque, apoio, ouro, azul, perigo, corpo, metal…" },
  { id: "fundo", tipo: "verdadeiro | falso", em: ["3d", "2d"], para: "falso deixa o fundo transparente, para sobrepor a um vídeo." },
  { id: "velocidade", tipo: "número", em: ["3d", "2d"], para: "1 é o ritmo normal; 0.5 leva o dobro do tempo." },
  { id: "giro", tipo: "graus", em: ["3d"], para: "Gira o objeto em torno do eixo vertical." },
  { id: "inclinacao", tipo: "graus", em: ["3d"], para: "Altura da câmera: 0 olha de frente, 60 olha de cima." },
  { id: "aproximar", tipo: "número", em: ["3d"], para: "1 enquadra o objeto inteiro; 1.5 aproxima." },
  { id: "proporcao", tipo: "número", em: ["2d"], para: "Largura dividida pela altura: 16/9, 1, 9/16. O padrão é 4/3." },
  { id: "imagemA", tipo: "endereço", em: ["3d", "2d"], para: "Imagem da primeira cena, nas transições." },
  { id: "imagemB", tipo: "endereço", em: ["3d", "2d"], para: "Imagem da segunda cena, nas transições." },
]);

/** Peça HyperFrames que carrega qualquer objeto da dimensão. */
export const pecaDeObjeto = Object.freeze({ "3d": "objeto-3d", "2d": "elemento-2d" });

const literal = (opcoes) => {
  const pares = Object.entries(opcoes ?? {}).filter(([, v]) => v !== undefined && v !== "" && v !== null);
  return pares.length ? `, ${JSON.stringify(Object.fromEntries(pares), null, 1).replace(/\n\s*/g, " ")}` : "";
};
/** Opções no formato das variáveis de vídeo: cores viram texto "papel:cor; papel:cor". */
export const variaveisDeObjeto = (opcoes) =>
  Object.fromEntries(Object.entries(opcoes ?? {}).filter(([k, v]) => k !== "proporcao" && v !== undefined && v !== "" && v !== null).map(([k, v]) =>
    [k, k === "cores" && typeof v === "object" ? Object.entries(v).map((par) => par.join(":")).join("; ") : ["valor", "giro", "inclinacao"].includes(k) ? String(v) : v]));

/** Opções da CLI sem JSON: funcionam igual no PowerShell e no bash. O que não couber com segurança entre aspas fica só no index.html. */
const opcoesDaCli = (valores) =>
  Object.entries(valores).filter(([, v]) => !/["`$\\!%\r\n]/.test(String(v))).map(([k, v]) =>
    String(v).startsWith("-") ? (String(v).includes("=") ? "" : ` "--${k}=${v}"`) : ` --${k} ${/^[\w.]+$/.test(String(v)) ? v : `"${v}"`}`).join("");

/** Trechos prontos para um objeto: importar, implementar na página, implementar no vídeo e pedir pela CLI. */
export function codigoDeObjeto(id, opcoes) {
  const o = objetos.find((item) => item.id === id);
  if (!o) throw new Error(`O objeto "${id}" não existe.`);
  const d = o.dimensao, tresD = d === "3d", api = tresD ? "InteiroObjetos3D" : "InteiroObjetos2D", nome = id.slice(3), escolhas = variaveisDeObjeto(opcoes);
  const arquivos = arquivosDeObjeto[d].filter((a) => !/objetos\/[23]d-/.test(a) || a.endsWith(`/${d}-${o.tema}.js`));
  const importar = [`<link rel="stylesheet" href="assets/inteiro-brand.css" />`, ...arquivos.map((a) => `<script src="assets/${a}"></script>`)].join("\n");
  const pagina = `${tresD ? `<canvas id="cena" width="960" height="720"></canvas>` : `<div id="cena" style="width: 100%; max-width: 960px"></div>`}
<script>
  const alvo = document.getElementById("cena");
  const objeto = ${api}.criar("${id}"${literal(opcoes)});
  const inicio = performance.now();
  function quadro(agora) {
    const t = ((agora - inicio) / 1000) % objeto.duracao;
    ${api}.pintar(alvo, objeto, t);
    requestAnimationFrame(quadro);
  }
  ${tresD ? "objeto.pronto" : `${api}.fontes`}.then(() => {
    // Quem pediu menos movimento vê um quadro parado.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) ${api}.pintar(alvo, objeto, objeto.duracao * 0.6);
    else requestAnimationFrame(quadro);
  });
</script>`;
  const valores = JSON.stringify({ objeto: id, ...escolhas }).replaceAll("&", "&amp;").replaceAll("'", "&#39;");
  const video = `<!-- no <head> do index.html -->
${["inteiro-motion.tokens.js", "inteiro-motion.js", "inteiro-pecas.js", ...arquivos, "inteiro-objetos.js"].map((a) => `<script src="assets/${a}"></script>`).join("\n")}

<!-- na linha do tempo; a composição é criada por inteiro motion add -->
<div id="${nome}" data-composition-id="${nome}" data-composition-src="compositions/${nome}.html"
  data-start="0" data-duration="4" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"
  data-variable-values='${valores}'></div>`;
  const cli = `npx inteiro motion init --out meu-video\nnpx inteiro motion add ${id} --id ${nome} --out meu-video${opcoesDaCli(escolhas)}`;
  return { importar, pagina, video, cli, arquivos: ["inteiro-brand.css", ...arquivos] };
}
