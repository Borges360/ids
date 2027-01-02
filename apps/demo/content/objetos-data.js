// Gerado por scripts/generate-motion.mjs a partir de packages/motion/src/objetos.js. Não editar.
// Catálogo de objetos 3D e elementos 2D: ids, arquivos, opções e código pronto. Os itens ficam em objetos-itens.js.
import { linhas, temas } from "./objetos-itens.js";

export { gruposDeTemas, temas } from "./objetos-itens.js";
/** Nome de cada tema em português. */
export const temasDeObjeto = Object.freeze(Object.fromEntries(Object.entries(temas).map(([id, tema]) => [id, tema.nome])));

export const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Lista plana: { id, dimensao, tema, categoria, nome, uso, movimento, substitui? }. */
export const objetos = Object.freeze(
  Object.entries(linhas).flatMap(([dimensao, temas]) =>
    Object.entries(temas).flatMap(([tema, categorias]) =>
      Object.entries(categorias).flatMap(([categoria, itens]) =>
        itens.map(([nome, uso, movimento, substitui]) => Object.freeze({ id: `${dimensao}-${tema}-${slug(nome)}`, dimensao, tema, categoria, nome, uso, movimento, ...(substitui ? { substitui } : {}) })),
      ),
    ),
  ),
);

const BASE = {
  "3d": ["vendor/three.min.js", "objetos/paleta.js", "objetos/elenco.js", "objetos/mapas.js", "objetos/traco-3d.js", "objetos/motor-3d.js", "objetos/gente-3d.js", "objetos/modelos-3d.js", "objetos/modelos-tema-3d.js", "objetos/principais-3d.js"],
  "2d": ["objetos/paleta.js", "objetos/elenco.js", "objetos/mapas.js", "objetos/traco-2d.js", "objetos/motor-2d.js", "objetos/modelos-2d.js"],
};
const DO_CASTOR = { "3d": ["objetos/castor-poses.js", "objetos/castor-gestos.js", "objetos/castor.js"], "2d": ["objetos/castor-poses.js", "objetos/castor-gestos.js"] };
/** Todos os arquivos de cada dimensão, em ordem de carga, a partir de assets/. */
export const arquivosDeObjeto = Object.freeze(Object.fromEntries(["3d", "2d"].map((d) => [d, [...BASE[d], ...DO_CASTOR[d], ...Object.keys(temasDeObjeto).map((t) => `objetos/${d}-${t}.js`)]])));
/** Só os arquivos que um item usa. */
export const arquivosDoObjeto = (o) => [...BASE[o.dimensao], ...(o.tema === "castor" || o.id === "3d-geral-mascote" ? DO_CASTOR[o.dimensao] : []), `objetos/${o.dimensao}-${o.tema}.js`];

const TRACOS_3D = ["castor", "linha", "nanquim", "esboco", "gravura", "hachura", "relevo", "pontos", "aquarela"];
/** O castor é um personagem pronto: aparece no tema castor e no item Mascote. */
const ehCastor = (o) => o.tema === "castor" || o.id === "3d-geral-mascote";
/** Traços que o item aceita; o primeiro é o padrão dele. */
export const tracosDoObjeto = (o) => {
  if (ehCastor(o)) return o.dimensao === "3d" ? TRACOS_3D : ["castor", "linha", "gravura", "aquarela"];
  return o.dimensao === "3d" ? ["estudio", "contorno", ...TRACOS_3D] : ["estudio", "contorno", "castor"];
};
/** Nome atual de um traço. "inteiro" é o nome antigo de "castor" e continua valendo. */
export const tracoAtual = (nome) => (nome === "inteiro" ? "castor" : nome);

/** Opções aceitas por criar(id, opcoes). `em` diz em qual dimensão a opção vale. */
export const opcoesDeObjeto = Object.freeze([
  { id: "texto", tipo: "texto", em: ["3d", "2d"], para: "Troca o texto do objeto. Listas usam o mesmo separador do valor padrão (/, ; ou :)." },
  { id: "valor", tipo: "número", em: ["3d", "2d"], para: "Troca o número: porcentagem, preço, quantidade." },
  { id: "tema", tipo: "papel | noite | violeta", em: ["3d", "2d"], para: "Fundo e contorno. noite tem contorno claro, para fundo escuro." },
  { id: "traco", tipo: "estudio | contorno | castor | linha | gravura | aquarela…", em: ["3d", "2d"], para: "Jeito de desenhar. estudio, o padrão, tem material, luz e sombra; contorno é a cor chapada com fio em volta (antes se chamava liso, que continua valendo); castor vai da gravura exata à aquarela solta. A lista de cada item vem em tracos." },
  { id: "cores", tipo: "objeto { papel: cor }", em: ["3d", "2d"], para: "Troca cores da paleta por papel: principal, destaque, apoio, ouro, azul, perigo, corpo, metal…" },
  { id: "fundo", tipo: "verdadeiro | falso", em: ["3d", "2d"], para: "falso deixa o fundo transparente, para sobrepor a um vídeo." },
  { id: "velocidade", tipo: "número", em: ["3d", "2d"], para: "1 é o ritmo normal; 0.5 leva o dobro do tempo." },
  { id: "giro", tipo: "graus", em: ["3d"], para: "Gira o objeto em torno do eixo vertical." },
  { id: "inclinacao", tipo: "graus", em: ["3d"], para: "Altura da câmera: 0 olha de frente, 60 olha de cima." },
  { id: "aproximar", tipo: "número", em: ["3d"], para: "1 enquadra o objeto inteiro; 1.5 aproxima." },
  { id: "proporcao", tipo: "número", em: ["2d"], para: "Largura dividida pela altura: 16/9, 1, 9/16. O padrão é 4/3." },
  { id: "imagemA", tipo: "endereço", em: ["3d", "2d"], para: "Imagem da primeira cena, nas transições." },
  { id: "imagemB", tipo: "endereço", em: ["3d", "2d"], para: "Imagem da segunda cena, nas transições." },
  { id: "quem", tipo: "pessoa do elenco", em: ["3d"], para: "Em objeto com pessoa, escolhe quem aparece: luiz, bia, amina… Com várias pessoas, vale para a principal. Aceita outros traços: bia; pele:escura; penteado:coque; cabelo:cobre; oculos:redondo." },
  { id: "expressao", tipo: "expressão do elenco", em: ["3d"], para: "Em objeto com pessoa, fixa o rosto: neutro, alegria, orgulho, alivio, duvida, surpresa, medo, raiva ou tristeza. Vale no traço estudio." },
  { id: "traje", tipo: "roupa do elenco", em: ["3d"], para: "Em objeto com pessoa, troca a roupa: camiseta, blazer, jaleco… Vale no traço estudio." },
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

/** Só cores iguais em todos os temas: fixar corpo, base ou metal na lista impediria a troca de tema. */
const CORES_DE_PARAMETRO = ["principal", "destaque", "apoio", "ouro", "azul", "perigo", "madeira", "suave"];
/**
 * Lista completa de parâmetros de um item, com os valores em uso: o que você escolheu ou o padrão dele.
 * `padroes` vem do catálogo: texto, valor, giro e cores (papel → cor) que o item usa.
 */
export function parametrosDoObjeto(id, opcoes = {}, padroes = {}) {
  const o = objetos.find((item) => item.id === id), tresD = o.dimensao === "3d", tracos = tracosDoObjeto(o), linhas = [["objeto", id, "id no catálogo"]];
  const poe = (nome, padrao, nota) => { const v = opcoes[nome] ?? padrao; if (v !== undefined) linhas.push([nome, v, nota]); };
  poe("texto", padroes.texto, "o que está escrito; mantenha os separadores");
  poe("valor", padroes.valor, "o número mostrado");
  poe("tema", "papel", "papel, noite ou violeta");
  poe("traco", tracos[0], tracos.join(", "));
  const usadas = Object.fromEntries(CORES_DE_PARAMETRO.filter((c) => padroes.cores?.[c]).map((c) => [c, padroes.cores[c]])), cores = { ...usadas, ...opcoes.cores };
  if (Object.keys(cores).length) linhas.push(["cores", cores, "só as que este item usa"]);
  poe("fundo", true, "false deixa transparente");
  poe("velocidade", 1, "0.5 leva o dobro do tempo");
  if (tresD) { poe("giro", padroes.giro ?? -22, "graus"); poe("inclinacao", ehCastor(o) ? 6 : 22, "altura da câmera, em graus"); poe("aproximar", 1, "1.5 chega mais perto"); }
  poe("proporcao", 1.333, "largura ÷ altura: 1.778 é 16:9, 0.5625 é 9:16");
  poe("imagemA", padroes.imagens ? "" : undefined, "imagem da primeira cena"); poe("imagemB", padroes.imagens ? "" : undefined, "imagem da segunda cena");
  poe("quem", padroes.pessoas ? "" : undefined, "pessoa do elenco: luiz, bia, amina…"); poe("expressao", padroes.pessoas ? "" : undefined, "neutro, alegria, duvida…"); poe("traje", padroes.pessoas ? "" : undefined, "camiseta, blazer, jaleco…");
  linhas.push(["repetir", true, "false toca uma vez e para no fim"], ["rotulo", o.nome, "lido em voz alta por leitores de tela"]);
  return linhas;
}

/** Trechos prontos para um objeto: a tag, a lista de parâmetros, o pacote, o vídeo, a CLI e o controle manual do tempo. */
export function codigoDeObjeto(id, opcoes, padroes) {
  const o = objetos.find((item) => item.id === id);
  if (!o) throw new Error(`O objeto "${id}" não existe.`);
  const d = o.dimensao, tresD = d === "3d", api = tresD ? "InteiroObjetos3D" : "InteiroObjetos2D", nome = id.slice(3), escolhas = variaveisDeObjeto(opcoes);
  const arquivos = arquivosDoObjeto(o), lista = parametrosDoObjeto(id, opcoes, padroes);
  // Um "</script>" no texto fecharia o bloco da página.
  const seguro = (v) => JSON.stringify(v).replaceAll("</", "<\\/"), chave = (v) => (typeof v === "object" ? `{ ${Object.entries(v).map(([k, x]) => `${k}: ${seguro(x)}`).join(", ")} }` : seguro(v));
  const objetoJs = `const parametros = {\n${lista.map(([k, v, nota]) => `  ${k}: ${chave(v)}, // ${nota}`).join("\n")}\n};`;
  const atributos = Object.entries({ ...escolhas, ...(opcoes?.proporcao ? { proporcao: opcoes.proporcao } : {}) }).map(([k, v]) => ` ${k.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`)}="${String(v).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")}"`).join("");
  const importar = `<script src="assets/inteiro-elemento.js"></script>`;
  const componente = `${importar}\n\n<inteiro-objeto objeto="${id}"${atributos}></inteiro-objeto>`;
  const pagina = `<div id="cena"></div>

${importar}
<script>
${objetoJs.replace(/^/gm, "  ")}

  const cena = InteiroObjeto.montar("#cena", parametros);
  // Depois: cena.atualizar({ tema: "noite" }), cena.pausar(), cena.tocar(), cena.ir(1.5), cena.destruir()
</script>`;
  const pacote = `import { montar } from "@inteiro/motion/elemento";\n\n${objetoJs}\n\nconst cena = montar(document.getElementById("cena"), parametros);`;
  const manual = `<link rel="stylesheet" href="assets/inteiro-brand.css" />
${arquivos.map((a) => `<script src="assets/${a}"></script>`).join("\n")}

${tresD ? `<canvas id="cena" width="960" height="720"></canvas>` : `<div id="cena" style="width: 100%; max-width: 960px"></div>`}
<script>
  const alvo = document.getElementById("cena");
  const objeto = ${api}.criar("${id}"${literal(opcoes).replaceAll("</", "<\\/")});
  // O mesmo instante, em segundos, dá sempre o mesmo quadro.
  ${tresD ? "objeto.pronto" : `${api}.fontes`}.then(() => ${api}.pintar(alvo, objeto, 1.5));
</script>`;
  const valores = JSON.stringify({ objeto: id, ...escolhas }).replaceAll("&", "&amp;").replaceAll("'", "&#39;");
  const video = `<!-- no <head> do index.html -->
${["inteiro-motion.tokens.js", "inteiro-motion.js", "inteiro-pecas.js", ...arquivos, "inteiro-objetos.js"].map((a) => `<script src="assets/${a}"></script>`).join("\n")}

<!-- na linha do tempo; a composição é criada por inteiro motion add -->
<div id="${nome}" data-composition-id="${nome}" data-composition-src="compositions/${nome}.html"
  data-start="0" data-duration="4" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"
  data-variable-values='${valores}'></div>`;
  const curto = nome.split("-").slice(1).join("-") || nome, naCena = Object.entries({ tema: opcoes?.tema, traco: opcoes?.traco, texto: opcoes?.texto, valor: opcoes?.valor, cores: opcoes?.cores, giro: opcoes?.giro, inclinacao: opcoes?.inclinacao, aproximar: opcoes?.aproximar, imagemA: opcoes?.imagemA, imagemB: opcoes?.imagemB, quem: opcoes?.quem, expressao: opcoes?.expressao, traje: opcoes?.traje }).filter(([, v]) => v !== undefined && v !== "" && v !== null).map(([k, v]) => `, ${k}: ${seguro(v)}`).join("");
  const cena = `// No roteiro de uma cena contínua (InteiroCena). ${tresD ? "Vale nos palcos 2D e 3D." : "Vale no palco 2D; no 3D, acrescente fixo: true."}
cena.objeto("${curto}", { x: cena.largura / 2, y: cena.altura * 0.46, w: 640, h: 640, objeto: "${id}", nome: ${seguro(o.nome)}, parado: true${naCena} });
cena.mostrar("${curto}", 0.3);
cena.tocar("${curto}", 1.2); // age na palavra: troque 1.2 por "f1:palavra"

// Dentro de um mecanismo ou modelo, pelo nome do item:
// objetos: { "nome do item": "${id}" }`;
  const cli = `npx inteiro motion init --out meu-video\nnpx inteiro motion add ${id} --id ${nome} --out meu-video --inserir --inicio 0${opcoesDaCli(escolhas)}`;
  return { cena, importar, componente, pagina, pacote, video, cli, manual, parametros: Object.fromEntries(lista.map(([k, v]) => [k, v])), arquivos: ["inteiro-elemento.js", "inteiro-brand.css", ...arquivos] };
}
