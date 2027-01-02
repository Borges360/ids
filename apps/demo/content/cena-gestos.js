// Gestos da cena e objetos principais, ao vivo na página Catálogo de cena. O código mostrado é o mesmo que toca na prévia (kit/cena.html).
const quadro = { largura: 1200, altura: 675 };
const gesto = (id, pt, en, segundos, montar) => ({ item: `gesto-${id}`, grupo: "gesto", nome: { pt: id, en: id }, descricao: { pt, en }, quadro, exemplos: [{ assunto: { pt: id, en: id }, segundos, montar }] });

export const gestosDaCena = Object.freeze([
  gesto("impacto", "O número ou a palavra que a pessoa precisa guardar. Chega de perto e para no tamanho certo.", "The number or word people must remember. It comes from close up and stops at the right size.", 4, (cena) => {
    cena.contador("senhas", { x: 600, y: 337, valor: 83, sufixo: "%", f: 200, rotulo: "das senhas se repetem" });
    cena.impacto("senhas", 0.8);
  }),
  gesto("transformar", "Uma coisa vira outra.", "One thing becomes another.", 5, (cena) => {
    cena.caixa("senha", { x: 600, y: 337, w: 420, h: 180, titulo: "Senha", texto: "fácil de copiar", visivel: true });
    cena.caixa("chave", { x: 600, y: 337, w: 420, h: 180, titulo: "Chave", texto: "fica no aparelho", cor: "ok" });
    cena.transformar("senha", "chave", 1.8);
  }),
  gesto("montar", "As peças se juntam e formam o objeto.", "Parts come together and form the object.", 5, (cena) => {
    cena.registro("cracha", { x: 600, y: 337, w: 560, titulo: "Crachá", campos: { quem: "ana", pode: "ler", "válido até": "10:05" } });
    cena.montar("cracha", 0.8);
  }),
  gesto("desmontar", "O objeto se abre em peças e sai.", "The object opens into parts and leaves.", 5, (cena) => {
    cena.registro("cracha", { x: 600, y: 337, w: 560, titulo: "Crachá", campos: { quem: "ana", pode: "ler", "válido até": "10:05" } });
    cena.mostrar("cracha", 0);
    cena.desmontar("cracha", 2);
  }),
  gesto("empurrar", "O novo toma o lugar do antigo.", "The new takes the place of the old.", 5, (cena) => {
    cena.caixa("antes", { x: 600, y: 337, w: 480, h: 200, titulo: "Antes", texto: "um dia inteiro", visivel: true });
    cena.caixa("depois", { x: 600, y: 337, w: 480, h: 200, titulo: "Depois", texto: "dez minutos", cor: "ok" });
    cena.empurrar("depois", "antes", 1.8);
  }),
  gesto("mergulhar", "Ir para dentro, até a parte que importa.", "Go inside, down to the part that matters.", 6, (cena) => {
    cena.grafo("loja", { x: 600, y: 337, nos: { Banco: [], Estoque: ["Banco"], Pedidos: ["Banco"], Site: ["Estoque", "Pedidos"] } });
    cena.mostrar("loja", 0);
    cena.realcar("loja.pedidos", 1.4);
    cena.mergulhar("loja.pedidos", 2);
  }),
  gesto("rotular", "Dar nome a uma parte, com fio até ela.", "Name a part, with a line to it.", 5, (cena) => {
    cena.registro("cracha", { x: 600, y: 337, w: 560, titulo: "Crachá", campos: { quem: "ana", pode: "ler", "válido até": "10:05" } });
    cena.mostrar("cracha", 0);
    cena.rotular("cracha.valido-ate", { texto: "Prazo", apoio: "depois disso, não abre" }, 1);
  }),
  gesto("medir", "Mostrar o valor de uma grandeza no lugar em que ela acontece.", "Show a reading at the place where it happens.", 5, (cena) => {
    cena.grafo("rede", { x: 600, y: 400, nos: { Site: [], Servidor: ["Site"], Banco: ["Servidor"] } });
    cena.mostrar("rede", 0);
    cena.medir("rede.servidor", { valor: 83, unidade: "%", de: 20, max: 100, apoio: "de uso" }, 1);
  }),
  gesto("fluir", "Ar, calor, água ou dado passando por um caminho.", "Air, heat, water or data moving along a path.", 6, (cena) => {
    cena.caixa("celular", { x: 220, y: 337, w: 240, h: 120, titulo: "Celular", visivel: true });
    cena.caixa("servidor", { x: 600, y: 337, w: 240, h: 120, titulo: "Servidor", visivel: true });
    cena.caixa("banco", { x: 980, y: 337, w: 240, h: 120, titulo: "Banco", visivel: true });
    cena.fluir("ida", { por: [[340, 337], [480, 337]], tipo: "energia", cor: "escolha" }, 0.8);
    cena.fluir("volta", { por: [[720, 337], [860, 337]], tipo: "energia", cor: "escolha" }, 1.6);
  }),
  gesto("multidao", "Quantos são, e quantos deles importam.", "How many there are, and how many of them matter.", 5, (cena) => {
    cena.multidao("gente", { x: 600, y: 337, w: 1100, h: 600, objeto: "3d-geral-pessoa-generica", quantidade: 200, destaque: 1 }, 0.6);
  }),
]);

const PRINCIPAIS = [["tecnologia-placa-de-video", "Placa de vídeo", "Graphics card"], ["tecnologia-processador", "Processador", "Processor"], ["tecnologia-cooler", "Cooler", "Cooler"], ["tecnologia-rack-de-servidor", "Rack de servidor", "Server rack"], ["tecnologia-mini-pc", "Mini PC", "Mini PC"], ["tecnologia-banco-de-dados", "Banco de dados", "Database"], ["geral-notebook", "Notebook", "Laptop"], ["geral-celular", "Celular", "Phone"], ["geral-janela-de-app", "Janela de aplicativo", "App window"], ["geral-cadeado", "Cadeado", "Padlock"], ["seguranca-chave-publica", "Chave pública", "Public key"], ["seguranca-cofre-de-banco", "Cofre de banco", "Bank vault"], ["seguranca-envelope-lacrado", "Envelope lacrado", "Sealed envelope"], ["escrita-livro-fechado", "Livro", "Book"], ["escrita-lupa", "Lupa", "Magnifier"]];
/** Um roteiro por objeto: o assunto escolhido troca o objeto, no mesmo palco. */
export const objetosPrincipais = Object.freeze({
  item: "objeto-principal", grupo: "objeto", nome: { pt: "Objeto principal", en: "Main object" }, descricao: { pt: "Quinze objetos com material, sombra e partes que têm nome.", en: "Fifteen objects with materials, shadow and named parts." }, quadro,
  exemplos: PRINCIPAIS.map(([id, pt, en]) => ({ assunto: { pt, en }, segundos: 10, roteiro: `cena.objeto("peca", { x: 600, y: 337, w: 900, h: 600, objeto: "3d-${id}", inclinacao: 12, visivel: true });`, montar: (cena) => { cena.objeto("peca", { x: 600, y: 337, w: 900, h: 600, objeto: `3d-${id}`, inclinacao: 12, visivel: true }); } })),
});
export const itensAoVivo = Object.freeze([...gestosDaCena, objetosPrincipais]);
