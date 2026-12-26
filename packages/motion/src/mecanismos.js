// Catálogo da cena contínua: mecanismos, gráficos e modelos. Fonte única do site, do MCP, da linha de comando e dos testes.
// O desenho mora em hyperframes/assets/inteiro-mecanismos.js, inteiro-cena-graficos.js e inteiro-modelos.js.
// Os exemplos são funções de verdade: o site roda e mostra o mesmo código. Quadro de 1200 × 675.

/** Tamanho do quadro em que os exemplos são escritos. */
export const quadroDosExemplos = Object.freeze({ largura: 1200, altura: 675 });

const m = (id, nome, descricao, quando, opcoes, verbos, exemplos) => ({ id, nome: { pt: nome[0], en: nome[1] }, descricao: { pt: descricao[0], en: descricao[1] }, quando, opcoes, verbos, exemplos: exemplos.map(([pt, en, segundos, montar]) => ({ assunto: { pt, en }, segundos, montar })) });

export const mecanismos = [
  m("registro", ["Registro com campos", "Record with fields"], ["Um cartão com campos que se abre, se preenche, é lacrado e adulterado.", "A card with fields that opens, fills in, gets sealed and tampered with."], "Token, certificado, pedido, ficha, nota fiscal: qualquer dado com campos.",
    "campos ({ nome: valor }), titulo, w, fechado, selo (false tira), cor", { abrir: "campos?, intervalo?", fechar: "", preencher: "campo, valor", adulterar: "campo, valor", lacrar: "texto?", romper: "texto?", carimbar: "texto?, cor?" }, [
      ["Token de acesso", "Access token", 8, (cena) => {
        cena.registro("token", { x: 600, y: 337, titulo: "Token de acesso", fechado: true, campos: { quem: "ana", pode: "ler", "válido até": "10:05" } });
        cena.mostrar("token", 0.2);
        cena.fazer("token", "abrir", 0.8);
        cena.fazer("token", "lacrar", 2.4);
        cena.fazer("token", "adulterar", 4.2, { campo: "quem", valor: "bruno" });
      }],
      ["Receita médica", "Medical prescription", 8, (cena) => {
        cena.registro("receita", { x: 600, y: 337, titulo: "Receita", campos: { paciente: "Rosa M.", remédio: "", dose: "" } });
        cena.mostrar("receita", 0.2);
        cena.fazer("receita", "preencher", 1.4, { campo: "remédio", valor: "amoxicilina" });
        cena.fazer("receita", "preencher", 2.6, { campo: "dose", valor: "500 mg" });
        cena.fazer("receita", "lacrar", 4, { texto: "médica assinou" });
        cena.fazer("receita", "carimbar", 5.8, { texto: "retirada", cor: "neutro" });
      }],
      ["Nota de entrega", "Delivery note", 7, (cena) => {
        cena.registro("nota", { x: 600, y: 337, w: 560, selo: false, titulo: "Entrega 1042", campos: { destino: "Rua A, 10", volumes: "3", situação: "a caminho" } });
        cena.mostrar("nota", 0.2);
        cena.realcar("nota.volumes", 1.6, { por: 1.2 });
        cena.fazer("nota", "preencher", 3.4, { campo: "situação", valor: "entregue" });
        cena.fazer("nota", "carimbar", 4.6, { texto: "recebido", cor: "ok" });
      }],
    ]),
  m("fita", ["Fita de blocos", "Block strip"], ["Uma sequência de blocos que cresce, acende, troca e é cortada.", "A sequence of blocks that grows, lights up, changes and gets cut."], "Bytes, letras, trechos de texto, dias, compassos.",
    "blocos (lista ou quantidade), nome, lado, cols (quebra em linhas), visiveis, marcas, mono, cor", { acender: "de?, ate?, quais?, cor?, intervalo?", apagar: "de?, ate?, quais?", crescer: "de?, ate?, intervalo?", cortar: "de?, ate?, quais?", trocar: "n, texto, cor?", marcar: "de, ate, texto" }, [
      ["Bytes de uma mensagem", "Bytes of a message", 8, (cena) => {
        cena.fita("bytes", { x: 600, y: 337, nome: "mensagem", lado: 84, visiveis: 0, marcas: true, blocos: ["4f", "6c", "61", "2c", "20", "a7", "3e", "91"] });
        cena.mostrar("bytes", 0.2);
        cena.fazer("bytes", "crescer", 0.5);
        cena.fazer("bytes", "marcar", 2, { de: 1, ate: 5, texto: "texto" });
        cena.fazer("bytes", "marcar", 2.8, { de: 6, ate: 8, texto: "etiqueta" });
        cena.fazer("bytes", "trocar", 4.6, { n: 3, texto: "62" });
        cena.fazer("bytes", "acender", 5.6, { de: 6, ate: 8, cor: "perigo", intervalo: 0.1 });
      }],
      ["Sílabas de uma palavra", "Syllables of a word", 7, (cena) => {
        cena.fita("palavra", { x: 600, y: 337, lado: 130, mono: false, blocos: ["pa", "ra", "le", "le", "pí", "pe", "do"] });
        cena.mostrar("palavra", 0.2);
        cena.fazer("palavra", "acender", 1.2, { intervalo: 0.35, cor: "info", nivel: 0.4 });
        cena.fazer("palavra", "acender", 4.2, { quais: [5], cor: "escolha" });
      }],
      ["Um mês de treino", "A month of training", 8, (cena) => {
        cena.fita("mes", { x: 600, y: 337, nome: "dias treinados", lado: 78, cols: 10, blocos: Array.from({ length: 30 }, (_, i) => i + 1) });
        cena.mostrar("mes", 0.2);
        cena.fazer("mes", "acender", 1, { quais: [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26], cor: "ok", intervalo: 0.12 });
        cena.fazer("mes", "cortar", 5, { de: 27, ate: 30 });
      }],
    ]),
  m("cadeia", ["Cadeia", "Chain"], ["Elos em que cada um depende do anterior: liga, confere, quebra e é revogada.", "Links where each depends on the previous one: join, check, break and revoke."], "Confiança, aprovação em etapas, causa e efeito, histórico.",
    "elos (textos ou { titulo, texto }), direcao (\"linha\" ou \"coluna\"), visiveis, lw, lh, vao", { ligar: "n?", quebrar: "n", revogar: "n, cascata?", conferir: "ate?, falha?, volta?, intervalo?" }, [
      ["Certificados", "Certificates", 9, (cena) => {
        cena.cadeia("cert", { x: 600, y: 337, visiveis: 1, lw: 270, elos: [{ titulo: "Raiz", texto: "guardada" }, { titulo: "Intermediária", texto: "assina" }, { titulo: "Site", texto: "apresenta" }] });
        cena.mostrar("cert", 0.2);
        cena.fazer("cert", "ligar", 1.2);
        cena.fazer("cert", "ligar", 2.2);
        cena.fazer("cert", "conferir", 3.6, { volta: true });
        cena.fazer("cert", "revogar", 6.4, { n: 2 });
      }],
      ["Aprovação de uma compra", "Purchase approval", 7, (cena) => {
        cena.cadeia("compra", { x: 600, y: 337, lw: 220, vao: 60, elos: ["Pedido", "Gerente", "Finanças", "Compra"] });
        cena.mostrar("compra", 0.2);
        cena.fazer("compra", "conferir", 1.4, { ate: 3, falha: true, intervalo: 0.7 });
      }],
      ["Da chuva à enchente", "From rain to flood", 7, (cena) => {
        cena.cadeia("agua", { x: 600, y: 337, direcao: "coluna", visiveis: 1, lw: 420, lh: 84, vao: 54, elos: ["Chove forte", "O bueiro entope", "A rua alaga", "O ônibus para"] });
        cena.mostrar("agua", 0.2);
        cena.fazer("agua", "ligar", 1.4);
        cena.fazer("agua", "ligar", 2.6);
        cena.fazer("agua", "ligar", 3.8);
        cena.fazer("agua", "quebrar", 5.4, { n: 2 });
      }],
    ]),
  m("conversa", ["Conversa entre lados", "Exchange between sides"], ["Dois a quatro lados trocando mensagens, na ordem em que acontecem.", "Two to four sides exchanging messages in order."], "Protocolos, atendimento, negociação, quem pede e quem responde.",
    "lados (2 a 4 nomes), passos (quantas mensagens cabem), w, passo", { enviar: "de, ate, texto?, tipo?, cor?", escutar: "n?, texto?" }, [
      ["Entrar com código", "Signing in with a code", 9, (cena) => {
        cena.conversa("login", { x: 600, y: 337, w: 1080, passos: 4, lados: ["Pessoa", "Aplicativo", "Servidor"] });
        cena.mostrar("login", 0.2);
        cena.fazer("login", "enviar", 1.2, { de: "Pessoa", ate: "Aplicativo", texto: "quero entrar", tipo: "pedido" });
        cena.fazer("login", "enviar", 2.6, { de: "Aplicativo", ate: "Servidor", texto: "código?", tipo: "pedido" });
        cena.fazer("login", "enviar", 4, { de: "Servidor", ate: "Pessoa", texto: "481 902" });
        cena.fazer("login", "enviar", 5.6, { de: "Pessoa", ate: "Aplicativo", texto: "481 902" });
      }],
      ["Alguém no caminho", "Someone in the middle", 8, (cena) => {
        cena.conversa("canal", { x: 600, y: 337, w: 1080, passos: 3, lados: ["Ana", "Banco"] });
        cena.mostrar("canal", 0.2);
        cena.fazer("canal", "enviar", 1.2, { de: "Ana", ate: "Banco", texto: "senha: 1234" });
        cena.fazer("canal", "escutar", 2.4, { texto: "copiada" });
        cena.fazer("canal", "enviar", 4.6, { de: "Ana", ate: "Banco", texto: "envelope fechado" });
      }],
      ["Reserva no restaurante", "Restaurant booking", 8, (cena) => {
        cena.conversa("mesa", { x: 600, y: 337, w: 1000, passos: 3, lados: ["Cliente", "Restaurante"] });
        cena.mostrar("mesa", 0.2);
        cena.fazer("mesa", "enviar", 1.2, { de: "Cliente", ate: "Restaurante", texto: "mesa às 20h?", tipo: "pedido" });
        cena.fazer("mesa", "enviar", 2.8, { de: "Restaurante", ate: "Cliente", texto: "lotado", tipo: "recusa" });
        cena.fazer("mesa", "enviar", 4.6, { de: "Restaurante", ate: "Cliente", texto: "às 21h tem" });
      }],
    ]),
  m("grade", ["Grade", "Grid"], ["Linhas por colunas, lida por célula, por linha ou por coluna.", "Rows by columns, read by cell, row or column."], "Permissões, agenda, tabuleiro, memória, placar.",
    "linhas e colunas (nomes ou quantidade), textos, lado (ou cw, ch), folga, mono", { acender: "celulas, texto?, cor?, nivel?, intervalo?", apagar: "celulas?", linha: "n, por?, cor?", coluna: "n, por?, cor?", preencher: "valores?, niveis?, intervalo?" }, [
      ["Quem pode o quê", "Who can do what", 8, (cena) => {
        cena.grade("pode", { x: 600, y: 337, cw: 180, ch: 88, linhas: ["Ana", "Bruno", "Carla"], colunas: ["ler", "editar", "apagar"] });
        cena.mostrar("pode", 0.2);
        cena.fazer("pode", "acender", 1.2, { celulas: [[1, 1], [2, 1], [3, 1]], texto: "✓", cor: "ok", nivel: 0.35 });
        cena.fazer("pode", "acender", 2.4, { celulas: [[1, 2], [1, 3], [2, 2]], texto: "✓", cor: "ok", nivel: 0.35 });
        cena.fazer("pode", "linha", 4, { n: "Bruno", por: 1.4 });
        cena.fazer("pode", "coluna", 5.8, { n: "apagar", por: 1.4 });
      }],
      ["Jogo da velha", "Tic-tac-toe", 8, (cena) => {
        cena.grade("jogo", { x: 600, y: 337, linhas: 3, colunas: 3, lado: 150 });
        cena.mostrar("jogo", 0.2);
        [[2, 2, "X"], [1, 1, "O"], [1, 3, "X"], [3, 3, "O"], [3, 1, "X"]].forEach(([l, c, texto], i) =>
          cena.fazer("jogo", "acender", 1 + i * 0.8, { celulas: [l, c], texto, cor: texto === "X" ? "escolha" : "info", nivel: 0.4 }));
        cena.fazer("jogo", "acender", 5.4, { celulas: [[1, 3], [2, 2], [3, 1]], cor: "ok" });
      }],
      ["Ocupação da semana", "Weekly occupancy", 7, (cena) => {
        cena.grade("sala", { x: 600, y: 337, cw: 130, linhas: ["manhã", "tarde", "noite"], colunas: ["seg", "ter", "qua", "qui", "sex"] });
        cena.mostrar("sala", 0.2);
        cena.fazer("sala", "preencher", 1, { valores: [[2, 3, 5, 3, 1], [6, 7, 9, 8, 4], [1, 2, 4, 3, 0]], niveis: [[0.2, 0.3, 0.5, 0.3, 0.1], [0.6, 0.7, 1, 0.8, 0.4], [0.1, 0.2, 0.4, 0.3, 0]] });
        cena.realcar("sala.2.3", 4, { cor: "alerta" });
      }],
    ]),
  m("maquina", ["Máquina", "Machine"], ["Algo entra, a máquina trabalha e outra coisa sai.", "Something goes in, the machine works, something else comes out."], "Função, transformação, processo de fábrica, tradutor, modelo.",
    "nome, corpo (largura), h, pista (espaço de cada lado), cor", { processar: "entra?, sai?, dur?", trocar: "nome", encaixar: "texto" }, [
      ["Função de hash", "Hash function", 10, (cena) => {
        cena.maquina("hash", { x: 600, y: 337, nome: "hash" });
        cena.mostrar("hash", 0.2);
        cena.fazer("hash", "processar", 1, { entra: "gato", sai: "9f2c…" });
        cena.fazer("hash", "processar", 5, { entra: "gata", sai: "41d7…" });
      }],
      ["Cifrar com chave", "Encrypting with a key", 8, (cena) => {
        cena.maquina("cifra", { x: 600, y: 367, nome: "cifra", pista: 280 });
        cena.mostrar("cifra", 0.2);
        cena.fazer("cifra", "encaixar", 1, { texto: "chave" });
        cena.fazer("cifra", "processar", 2.2, { entra: "bom dia", sai: "x7#kQ!2" });
      }],
      ["Do trigo ao pão", "From wheat to bread", 10, (cena) => {
        cena.maquina("moinho", { x: 600, y: 337, nome: "moinho" });
        cena.mostrar("moinho", 0.2);
        cena.fazer("moinho", "processar", 0.8, { entra: "trigo", sai: "farinha" });
        cena.fazer("moinho", "trocar", 5, { nome: "forno" });
        cena.fazer("moinho", "processar", 5.6, { entra: "farinha", sai: "pão" });
      }],
    ]),
  m("prazo", ["Linha do tempo com prazo", "Timeline with validity"], ["Um eixo em que coisas valem, vencem e deixam janelas de risco.", "An axis where things are valid, expire and leave risk windows."], "Validade, plantão, garantia, janela de exposição, agenda.",
    "de, ate, marcas, prefixo, sufixo, faixas (quantas linhas de barras), agora, w", { valer: "de, ate, texto?, faixa?, cor?", risco: "de, ate, texto?, faixa?", agora: "em, dur?", vencer: "n, texto?" }, [
      ["Credencial roubada", "Stolen credential", 9, (cena) => {
        cena.prazo("chave", { x: 600, y: 337, w: 900, ate: 60, sufixo: " min", marcas: [0, 15, 30, 45, 60], faixas: 2, agora: 0 });
        cena.mostrar("chave", 0.2);
        cena.fazer("chave", "valer", 1, { de: 0, ate: 45, texto: "credencial válida" });
        cena.fazer("chave", "agora", 2.4, { em: 20 });
        cena.fazer("chave", "risco", 4, { de: 20, ate: 45, faixa: 2, texto: "ladrão usa" });
        cena.fazer("chave", "agora", 5.6, { em: 45, dur: 1.6 });
        cena.fazer("chave", "vencer", 7.2, { n: 1, texto: "venceu" });
      }],
      ["Garantia de um celular", "Phone warranty", 8, (cena) => {
        cena.prazo("garantia", { x: 600, y: 337, w: 900, ate: 24, sufixo: " meses", marcas: [0, 12, 24], faixas: 2, agora: 0 });
        cena.mostrar("garantia", 0.2);
        cena.fazer("garantia", "valer", 1, { de: 0, ate: 12, texto: "da loja" });
        cena.fazer("garantia", "valer", 2.2, { de: 12, ate: 24, faixa: 2, cor: "info", texto: "estendida" });
        cena.fazer("garantia", "agora", 4, { em: 14 });
      }],
      ["Um dia de plantão", "A day on call", 8, (cena) => {
        cena.prazo("dia", { x: 600, y: 337, w: 900, ate: 24, sufixo: "h", marcas: [0, 6, 12, 18, 24] });
        cena.mostrar("dia", 0.2);
        cena.fazer("dia", "valer", 1, { de: 0, ate: 8, texto: "Ana", cor: "info" });
        cena.fazer("dia", "valer", 2, { de: 8, ate: 16, texto: "Bruno", cor: "escolha" });
        cena.fazer("dia", "risco", 3, { de: 16, ate: 18, texto: "?" });
        cena.fazer("dia", "valer", 4, { de: 18, ate: 24, texto: "Carla", cor: "info" });
      }],
    ]),
  m("porta", ["Porta que confere", "Checkpoint door"], ["Confere o que exige e abre ou recusa quem chega.", "Checks what it requires, then opens or refuses."], "Acesso, triagem, controle de qualidade, requisito para seguir.",
    "nome, exige (lista do que confere), vw, vh, cor", { conferir: "item, ok?", abrir: "", fechar: "", recusar: "quem?", passar: "quem, ate?" }, [
      ["Entrar numa API", "Getting into an API", 9, (cena) => {
        cena.porta("api", { x: 700, y: 337, nome: "API", exige: ["assinatura", "prazo"] });
        cena.ficha("token", { x: 180, y: 282, texto: "token" });
        cena.mostrar(["api", "token"], 0.2);
        cena.fazer("api", "conferir", 1.4, { item: "assinatura" });
        cena.fazer("api", "conferir", 2.4, { item: "prazo" });
        cena.fazer("api", "abrir", 3.6);
        cena.fazer("api", "passar", 4.4, { quem: "token" });
        cena.fazer("api", "fechar", 7.4);
      }],
      ["Altura mínima no brinquedo", "Minimum height for the ride", 7, (cena) => {
        cena.porta("roda", { x: 760, y: 337, nome: "Montanha-russa", exige: ["1,40 m", "ingresso"] });
        cena.ficha("leo", { x: 200, y: 282, texto: "Léo, 1,32 m" });
        cena.mostrar(["roda", "leo"], 0.2);
        cena.fazer("roda", "conferir", 1.4, { item: "ingresso" });
        cena.fazer("roda", "conferir", 2.4, { item: "1,40 m", ok: false });
        cena.fazer("roda", "recusar", 3.4, { quem: "leo" });
      }],
      ["Revisão antes de publicar", "Review before publishing", 9, (cena) => {
        cena.porta("publica", { x: 700, y: 337, nome: "Publicar", exige: ["testes", "revisão"] });
        cena.caixa("texto", { x: 220, y: 282, w: 220, h: 110, titulo: "Artigo" });
        cena.mostrar(["publica", "texto"], 0.2);
        cena.fazer("publica", "conferir", 1.4, { item: "testes" });
        cena.fazer("publica", "conferir", 2.6, { item: "revisão", ok: false });
        cena.fazer("publica", "conferir", 4.6, { item: "revisão" });
        cena.fazer("publica", "abrir", 5.6);
      }],
    ]),
];
