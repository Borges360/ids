// Gerado por scripts/generate-motion.mjs a partir de packages/motion/src/mecanismos.js. Não editar.
// Catálogo da cena contínua: mecanismos, gráficos e modelos. Fonte única do site, do MCP, da linha de comando e dos testes.
// O desenho mora em hyperframes/assets/inteiro-mecanismos.js, inteiro-cena-graficos.js e inteiro-modelos.js.
// Os exemplos são funções de verdade: o site roda e mostra o mesmo código. Quadro de 1200 × 675.
// Copiado para apps/demo/content/cena-catalogo.js por scripts/generate-motion.mjs: não importe nada aqui.

/** Tamanho do quadro em que os exemplos são escritos. Os modelos usam o quadro inteiro de um vídeo. */
export const quadroDosExemplos = Object.freeze({ largura: 1200, altura: 675 });
export const quadroDosModelos = Object.freeze({ largura: 1920, altura: 1080 });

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
    "nome, exige (lista do que confere), vw, vh, cor", { conferir: "item, ok?", abrir: "", fechar: "", recusar: "quem? (anda até a porta, é barrado e recua um passo; termina ao lado dela)", passar: "quem, ate?" }, [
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
  m("cofre", ["Cofre com gavetas", "Vault with drawers"], ["Gavetas que se abrem, guardam o que entra, devolvem e são trancadas.", "Drawers that open, store what goes in, give it back and get locked."], "Chaves, segredos, banco de dados, estoque, arquivo.",
    "gavetas (lista de textos), nome, w, gh, cor", { abrir: "n", fechar: "n", guardar: "quem, n", tirar: "quem, n, ate", trancar: "", destrancar: "", trocar: "n, texto, cor?" }, [
      ["Guardar uma chave", "Storing a key", 9, (cena) => {
        cena.cofre("cofre", { x: 780, y: 337, nome: "Cofre", gavetas: ["chaves", "senhas", "certificados"] });
        cena.ficha("chave", { x: 240, y: 337, texto: "chave nova" });
        cena.mostrar(["cofre", "chave"], 0.2);
        cena.fazer("cofre", "guardar", 1.6, { quem: "chave", n: "chaves" });
        cena.fazer("cofre", "trancar", 4);
      }],
      ["Estoque da farmácia", "Pharmacy stock", 9, (cena) => {
        cena.cofre("estoque", { x: 780, y: 337, w: 400, nome: "Estoque", gavetas: ["soro: 12", "gaze: 40", "luvas: 8"] });
        cena.ficha("pedido", { x: 240, y: 337, texto: "1 soro", visivel: false });
        cena.mostrar("estoque", 0.2);
        cena.fazer("estoque", "tirar", 1.6, { quem: "pedido", n: 1, ate: [240, 337] });
        cena.fazer("estoque", "trocar", 4, { n: 1, texto: "soro: 11" });
      }],
      ["Arquivo de cartório", "Registry archive", 9, (cena) => {
        cena.cofre("arquivo", { x: 780, y: 337, w: 380, nome: "Arquivo", gavetas: ["nascimento", "casamento", "imóveis", "empresas"] });
        cena.ficha("escritura", { x: 240, y: 337, texto: "escritura" });
        cena.mostrar(["arquivo", "escritura"], 0.2);
        cena.fazer("arquivo", "abrir", 1.2, { n: "empresas" });
        cena.fazer("arquivo", "fechar", 2.4, { n: "empresas" });
        cena.fazer("arquivo", "guardar", 3.6, { quem: "escritura", n: "imóveis" });
      }],
    ]),
  m("equacao", ["Equação montada", "Built equation"], ["Uma fórmula que se monta termo a termo; cada termo ganha uma nota ou vira o seu valor.", "A formula built term by term; each term gets a note or turns into its value."], "Fórmula, regra, condição, conta, definição.",
    "termos (textos ou { texto, id, cor, ou, expoente }), notas (reserva o lugar das notas), fechada, f, vao, w", { montar: "intervalo?", explicar: "termo, texto, acima?", trocar: "termo, texto" }, [
      ["Juros compostos", "Compound interest", 10, (cena) => {
        cena.equacao("juros", { x: 600, y: 337, fechada: true, notas: true, f: 68, vao: 14, termos: ["total", "=", { texto: "valor", ou: ["1000"] }, "×", "(1 +", { texto: "taxa", ou: ["0,01"] }, ")", { texto: "meses", expoente: true }] });
        cena.mostrar("juros", 0);
        cena.fazer("juros", "montar", 0.3);
        cena.fazer("juros", "explicar", 3.2, { termo: "taxa", texto: "por mês" });
        cena.fazer("juros", "explicar", 4.8, { termo: "meses", texto: "é o expoente", acima: true });
        cena.fazer("juros", "trocar", 6.6, { termo: "valor", texto: "1000" });
        cena.fazer("juros", "trocar", 7.6, { termo: "taxa", texto: "0,01" });
      }],
      ["Quando aceitar um login", "When to accept a login", 9, (cena) => {
        cena.equacao("aceito", { x: 600, y: 337, notas: true, f: 60, termos: ["aceito", "=", "senha", "e", "código", "e", "prazo"] });
        cena.mostrar("aceito", 0.2);
        cena.fazer("aceito", "explicar", 1.6, { termo: "senha", texto: "algo que sei" });
        cena.fazer("aceito", "explicar", 3.2, { termo: "código", texto: "algo que tenho", acima: true });
        cena.fazer("aceito", "explicar", 4.8, { termo: "prazo", texto: "ainda vale" });
      }],
      ["Velocidade média", "Average speed", 9, (cena) => {
        cena.equacao("media", { x: 600, y: 337, fechada: true, notas: true, f: 76, termos: [{ texto: "velocidade", ou: ["80 km/h"] }, "=", { texto: "distância", ou: ["240 km"] }, "÷", { texto: "tempo", ou: ["3 h"] }] });
        cena.mostrar("media", 0);
        cena.fazer("media", "montar", 0.3, { intervalo: 0.35 });
        cena.fazer("media", "trocar", 3.4, { termo: "distância", texto: "240 km" });
        cena.fazer("media", "trocar", 4.4, { termo: "tempo", texto: "3 h" });
        cena.fazer("media", "trocar", 5.8, { termo: "velocidade", texto: "80 km/h" });
      }],
    ]),
  m("anel", ["Anel", "Ring"], ["Casas em círculo e um ponteiro que anda, dá a volta e para.", "Cells in a circle and a pointer that moves, wraps around and stops."], "Aritmética do relógio, rodízio, ciclo, calendário.",
    "casas (quantidade ou lista), r, f, inicio, centro, cor", { andar: "passos, dur?, cor?", marcar: "casa, cor?", apagar: "" }, [
      ["Contas módulo 12", "Arithmetic modulo 12", 9, (cena) => {
        cena.anel("doze", { x: 600, y: 337, r: 270, casas: 12, inicio: 9, centro: true });
        cena.mostrar("doze", 0.2);
        cena.fazer("doze", "marcar", 1, { casa: 9 });
        cena.fazer("doze", "andar", 2.2, { passos: 5, cor: "ok" });
      }],
      ["Rodízio da louça", "Dishwashing rota", 9, (cena) => {
        cena.anel("louca", { x: 600, y: 337, r: 270, casas: ["Ana", "Beto", "Caio", "Duda"], cor: "info" });
        cena.mostrar("louca", 0.2);
        cena.fazer("louca", "marcar", 0.9, { casa: "Ana" });
        cena.fazer("louca", "apagar", 2.4);
        cena.fazer("louca", "andar", 2.6, { passos: 1 });
        cena.fazer("louca", "apagar", 4.6);
        cena.fazer("louca", "andar", 4.8, { passos: 1 });
      }],
      ["As estações do ano", "The seasons", 9, (cena) => {
        cena.anel("ano", { x: 600, y: 337, r: 290, casas: ["verão", "outono", "inverno", "primavera"], cor: "alerta" });
        cena.mostrar("ano", 0.2);
        cena.fazer("ano", "andar", 1.4, { passos: 2, dur: 1.6, cor: "info" });
        cena.fazer("ano", "andar", 4.6, { passos: 2, dur: 1.6 });
      }],
    ]),
  m("curva", ["Curva com ponto", "Curve with a point"], ["Uma função que se desenha, muda de forma e tem um ponto que anda por ela.", "A function that draws itself, changes shape and has a point moving along it."], "Crescimento, custo, distribuição, tendência, física.",
    "fn (x => y), depois (lista de fn), de, ate, min, max, w, h, em, eixoX, eixoY, desenhada, cor", { desenhar: "dur?", andar: "x, dur?", area: "de?, ate?, cor?, dur?", trocar: "dur?", marcar: "x, texto?, cor?" }, [
      ["Custo de uma busca", "Cost of a search", 10, (cena) => {
        cena.curva("custo", { x: 600, y: 337, w: 860, h: 420, ate: 100, max: 100, fn: (x) => x, depois: [(x) => Math.log2(x + 1) * 6], eixoX: "itens", eixoY: "passos" });
        cena.mostrar("custo", 0.2);
        cena.fazer("custo", "andar", 2, { x: 80 });
        cena.fazer("custo", "trocar", 4.6);
        cena.fazer("custo", "marcar", 6.6, { x: 80, texto: "80 itens" });
      }],
      ["Altura de uma bola", "Height of a ball", 9, (cena) => {
        cena.curva("bola", { x: 600, y: 337, w: 860, h: 420, ate: 4, max: 22, fn: (x) => 20 * x - 5 * x * x, eixoX: "segundos", eixoY: "metros", cor: "info" });
        cena.mostrar("bola", 0.2);
        cena.fazer("bola", "andar", 1.8, { x: 2, dur: 1.6 });
        cena.fazer("bola", "marcar", 3.6, { x: 2, texto: "ponto mais alto" });
        cena.fazer("bola", "andar", 5.2, { x: 4, dur: 1.6 });
      }],
      ["Tempo de espera", "Waiting time", 9, (cena) => {
        cena.curva("espera", { x: 600, y: 337, w: 860, h: 420, ate: 30, max: 1.15, fn: (x) => Math.exp(-((x - 12) ** 2) / 40), eixoX: "minutos", eixoY: "pessoas", cor: "ok" });
        cena.mostrar("espera", 0.2);
        cena.fazer("espera", "marcar", 2, { x: 18, texto: "18 min" });
        cena.fazer("espera", "area", 3.4, { de: 0, ate: 18 });
        cena.fazer("espera", "area", 5.4, { de: 18, ate: 30, cor: "perigo" });
      }],
    ]),
  m("area", ["Área que cresce", "Growing area"], ["Duas medidas que se multiplicam; o total acompanha.", "Two quantities multiplied together; the total follows."], "Preço por quantidade, combinações, tempo por pessoas, superfície.",
    "maxX, maxY, vx, vy, w, h, eixoX, eixoY, total (false tira), casas, prefixo, sufixo, cor", { crescer: "x?, y?, dur?" }, [
      ["Combinações de senha", "Password combinations", 8, (cena) => {
        cena.area("senhas", { x: 600, y: 350, w: 760, h: 400, maxX: 26, maxY: 26, vx: 10, vy: 10, eixoX: "1ª letra", eixoY: "2ª letra", sufixo: " pares" });
        cena.mostrar("senhas", 0.2);
        cena.fazer("senhas", "crescer", 1.6, { x: 26 });
        cena.fazer("senhas", "crescer", 4, { y: 26 });
      }],
      ["Conta do restaurante", "Restaurant bill", 8, (cena) => {
        cena.area("conta", { x: 600, y: 350, w: 760, h: 400, maxX: 8, maxY: 60, vx: 2, vy: 45, eixoX: "pessoas", eixoY: "preço por pessoa", prefixo: "R$ ", cor: "ok" });
        cena.mostrar("conta", 0.2);
        cena.fazer("conta", "crescer", 1.8, { x: 6 });
        cena.fazer("conta", "crescer", 4.2, { y: 30 });
      }],
      ["Pintar uma parede", "Painting a wall", 8, (cena) => {
        cena.area("parede", { x: 600, y: 350, w: 760, h: 400, maxX: 6, maxY: 3, vx: 1, vy: 3, eixoX: "largura (m)", eixoY: "altura (m)", sufixo: " m²", cor: "info" });
        cena.mostrar("parede", 0.2);
        cena.fazer("parede", "crescer", 1.8, { x: 5, dur: 2 });
      }],
    ]),
  m("copias", ["Cópias", "Copies"], ["Um original que se espalha; cada cópia pode envelhecer ou ser anulada.", "An original that spreads; each copy can go stale or be voided."], "Cache, réplica, backup, chave copiada, documento distribuído.",
    "original, lugares (lista), nome, cw, vao, cor", { copiar: "n?, texto?, intervalo?", anular: "n", trocar: "n, texto, cor?", mudarOriginal: "texto" }, [
      ["Cache desatualizado", "Stale cache", 9, (cena) => {
        cena.copias("preco", { x: 600, y: 337, nome: "banco", original: "R$ 10", lugares: ["cache", "celular", "relatório"] });
        cena.mostrar("preco", 0.2);
        cena.fazer("preco", "copiar", 1.2);
        cena.fazer("preco", "mudarOriginal", 3.6, { texto: "R$ 12" });
        cena.fazer("preco", "trocar", 5.2, { n: "cache", texto: "R$ 12", cor: "ok" });
      }],
      ["Chave de casa", "House key", 9, (cena) => {
        cena.copias("chave", { x: 600, y: 337, nome: "dona da casa", original: "chave", lugares: ["filha", "vizinho", "diarista"] });
        cena.mostrar("chave", 0.2);
        cena.fazer("chave", "copiar", 1.2, { n: "filha" });
        cena.fazer("chave", "copiar", 2.2, { n: "vizinho" });
        cena.fazer("chave", "copiar", 3.2, { n: "diarista" });
        cena.fazer("chave", "anular", 5.4, { n: "vizinho" });
      }],
      ["Boato que muda", "A rumor that changes", 9, (cena) => {
        cena.copias("boato", { x: 600, y: 337, cw: 260, nome: "o que foi dito", original: "vai chover", lugares: ["1ª pessoa", "2ª pessoa", "3ª pessoa"] });
        cena.mostrar("boato", 0.2);
        cena.fazer("boato", "copiar", 1.2, { intervalo: 0.8 });
        cena.fazer("boato", "trocar", 4, { n: 2, texto: "vai ventar" });
        cena.fazer("boato", "trocar", 5.2, { n: 3, texto: "vai alagar", cor: "perigo" });
      }],
    ]),
  m("comparacao", ["Comparação lado a lado", "Side by side"], ["Dois lados conferidos linha a linha: igual ou diferente.", "Two sides checked line by line: equal or different."], "Antes e depois, dois planos, original e adulterado, esperado e recebido.",
    "a e b ({ titulo, itens }), w, passo, mono, fechada", { abrir: "n?, intervalo?", conferir: "n?, igual?, intervalo?", trocar: "lado, n, texto" }, [
      ["Resumo de um arquivo", "File checksum", 9, (cena) => {
        cena.comparacao("resumo", { x: 600, y: 337, mono: true, a: { titulo: "Publicado", itens: ["9f2c", "a71b", "04de"] }, b: { titulo: "Baixado", itens: ["9f2c", "a71b", "04de"] } });
        cena.mostrar("resumo", 0.2);
        cena.fazer("resumo", "conferir", 1.2);
        cena.fazer("resumo", "trocar", 4, { lado: "b", n: 2, texto: "c33e" });
        cena.fazer("resumo", "conferir", 5.4, { n: 2 });
      }],
      ["Dois planos de celular", "Two phone plans", 8, (cena) => {
        cena.comparacao("planos", { x: 600, y: 337, fechada: true, a: { titulo: "Básico", itens: ["10 GB", "ligações livres", "sem viagem"] }, b: { titulo: "Completo", itens: ["40 GB", "ligações livres", "com viagem"] } });
        cena.mostrar("planos", 0.2);
        cena.fazer("planos", "abrir", 0.8, { intervalo: 0.8 });
        cena.fazer("planos", "conferir", 4, { n: 2 });
      }],
      ["Lista de compras", "Shopping list", 9, (cena) => {
        cena.comparacao("compras", { x: 600, y: 337, a: { titulo: "Pedido", itens: ["arroz", "feijão", "café", "leite"] }, b: { titulo: "Entregue", itens: ["arroz", "feijão", "chá", "leite"] } });
        cena.mostrar("compras", 0.2);
        cena.fazer("compras", "conferir", 1.4, { intervalo: 0.9 });
      }],
    ]),
  m("fila", ["Fila com vagas", "Queue with slots"], ["Quem chega espera; quem é atendido abre lugar e a fila anda.", "Arrivals wait; serving someone frees a spot and the line moves."], "Processador, atendimento, tarefas, pedidos, trânsito.",
    "lugares, vagas, nome, nomeDaVaga, lado, vw", { chegar: "quem?, cor?", atender: "", sair: "vaga?" }, [
      ["Tarefas de um servidor", "Server jobs", 10, (cena) => {
        cena.fila("tarefas", { x: 640, y: 337, lugares: 5, vagas: 2, nome: "espera", nomeDaVaga: "2 processos" });
        cena.mostrar("tarefas", 0.2);
        ["A", "B", "C", "D"].forEach((quem, i) => cena.fazer("tarefas", "chegar", 0.8 + i * 0.5, { quem }));
        cena.fazer("tarefas", "atender", 3.2);
        cena.fazer("tarefas", "atender", 4.2);
        cena.fazer("tarefas", "sair", 6, { vaga: 1 });
        cena.fazer("tarefas", "atender", 7);
      }],
      ["Pronto-socorro", "Emergency room", 9, (cena) => {
        cena.fila("socorro", { x: 640, y: 337, lugares: 4, lado: 130, nome: "sala de espera", nomeDaVaga: "médica" });
        cena.mostrar("socorro", 0.2);
        cena.fazer("socorro", "chegar", 0.8, { quem: "Rui" });
        cena.fazer("socorro", "chegar", 1.5, { quem: "Lia" });
        cena.fazer("socorro", "chegar", 2.2, { quem: "Téo", cor: "perigo" });
        cena.fazer("socorro", "atender", 3.6);
        cena.fazer("socorro", "sair", 5.4);
        cena.fazer("socorro", "atender", 6.2);
      }],
      ["Caixa do mercado", "Grocery checkout", 9, (cena) => {
        cena.fila("caixa", { x: 640, y: 337, lugares: 6, lado: 96, nome: "fila", nomeDaVaga: "caixa 3" });
        cena.mostrar("caixa", 0.2);
        [1, 2, 3, 4, 5].forEach((quem, i) => cena.fazer("caixa", "chegar", 0.7 + i * 0.35, { quem, cor: "info" }));
        cena.fazer("caixa", "atender", 3.4);
        cena.fazer("caixa", "sair", 5);
        cena.fazer("caixa", "atender", 5.8);
      }],
    ]),
  m("grafo", ["Grafo de dependências", "Dependency graph"], ["Quem depende de quem: liga na ordem certa e mostra o que cai junto.", "What depends on what: starts in the right order and shows what falls together."], "Serviços, tarefas, receitas, matérias de um curso.",
    "nos ({ nome: [de quem depende] }), direcao (\"linha\" ou \"coluna\"), w, h, bw, bh", { acender: "no?, cor?, intervalo?", falhar: "no, cascata?", apagar: "" }, [
      ["Serviços de uma loja", "Store services", 10, (cena) => {
        cena.grafo("loja", { x: 600, y: 337, h: 440, bw: 220, nos: { Banco: [], Fila: [], Pedidos: ["Banco", "Fila"], Estoque: ["Banco"], Site: ["Pedidos", "Estoque"] } });
        cena.mostrar("loja", 0.2);
        cena.fazer("loja", "acender", 1.6);
        cena.fazer("loja", "falhar", 5, { no: "Fila" });
      }],
      ["Fazer um bolo", "Baking a cake", 9, (cena) => {
        cena.grafo("bolo", { x: 600, y: 337, h: 440, bw: 200, nos: { Comprar: [], Forno: [], Massa: ["Comprar"], Assar: ["Massa", "Forno"], Servir: ["Assar"] } });
        cena.mostrar("bolo", 0.2);
        cena.fazer("bolo", "acender", 1.8, { intervalo: 1.1 });
      }],
      ["Matérias do curso", "Course subjects", 9, (cena) => {
        cena.grafo("curso", { x: 600, y: 337, direcao: "coluna", w: 900, bw: 250, nos: { "Cálculo 1": [], "Física 1": [], "Cálculo 2": ["Cálculo 1"], "Física 2": ["Física 1", "Cálculo 1"], Circuitos: ["Cálculo 2", "Física 2"] } });
        cena.mostrar("curso", 0.2);
        cena.fazer("curso", "acender", 1.6, { no: "Física 1" });
        cena.fazer("curso", "falhar", 3.6, { no: "Cálculo 1" });
      }],
    ]),
  m("estados", ["Máquina de estados", "State machine"], ["Em que situação algo está e quais mudanças são permitidas.", "What state something is in and which changes are allowed."], "Pedido, conexão, semáforo, documento, matéria.",
    "estados (lista de 2 a 6), passagens ([de, para, texto?, curva?]), inicial, forma (\"linha\" ou \"anel\"), w, h, bw", { ir: "para, cor?", negar: "" }, [
      ["Pedido de uma loja", "Store order", 10, (cena) => {
        cena.estados("pedido", { x: 600, y: 337, estados: ["aberto", "pago", "enviado"], passagens: [["aberto", "pago", "paga"], ["pago", "enviado", "despacha"]] });
        cena.mostrar("pedido", 0.2);
        cena.fazer("pedido", "negar", 1.6);
        cena.fazer("pedido", "ir", 3.4, { para: "pago" });
        cena.fazer("pedido", "ir", 6, { para: "enviado", cor: "ok" });
      }],
      ["Semáforo", "Traffic light", 9, (cena) => {
        cena.estados("sinal", { x: 600, y: 337, forma: "anel", w: 860, h: 460, estados: ["verde", "amarelo", "vermelho"], passagens: [["verde", "amarelo"], ["amarelo", "vermelho"], ["vermelho", "verde"]] });
        cena.mostrar("sinal", 0.2);
        cena.fazer("sinal", "ir", 1.6, { para: "amarelo", cor: "alerta" });
        cena.fazer("sinal", "ir", 3.8, { para: "vermelho", cor: "perigo" });
        cena.fazer("sinal", "ir", 6, { para: "verde", cor: "ok" });
      }],
      ["Água", "Water", 9, (cena) => {
        cena.estados("agua", { x: 600, y: 337, bw: 210, estados: ["gelo", "líquida", "vapor"], inicial: "líquida", passagens: [["gelo", "líquida", "derrete"], ["líquida", "gelo", "congela"], ["líquida", "vapor", "ferve"], ["vapor", "líquida", "condensa"]] });
        cena.mostrar("agua", 0.2);
        cena.fazer("agua", "ir", 1.6, { para: "vapor", cor: "perigo" });
        cena.fazer("agua", "ir", 3.8, { para: "líquida" });
        cena.fazer("agua", "ir", 6, { para: "gelo", cor: "info" });
      }],
    ]),
  m("camadas", ["Pilha de camadas", "Layer stack"], ["Camadas que se empilham, se afastam para mostrar o meio e saem.", "Layers that stack up, spread apart to show the middle, and leave."], "Arquitetura, defesa, rede, solo, sanduíche.",
    "itens (textos ou { texto, cor }, de baixo para cima), visiveis, w, ch, vao, folga", { empilhar: "n?", tirar: "n", abrir: "", fechar: "" }, [
      ["Camadas de um sistema", "System layers", 10, (cena) => {
        cena.camadas("sistema", { x: 600, y: 337, visiveis: 1, itens: ["Máquina", "Sistema", "Programa", { texto: "Tela", cor: "escolha" }] });
        cena.mostrar("sistema", 0.2);
        cena.fazer("sistema", "empilhar", 1.2);
        cena.fazer("sistema", "empilhar", 2.2);
        cena.fazer("sistema", "empilhar", 3.2);
        cena.fazer("sistema", "abrir", 5);
        cena.fazer("sistema", "fechar", 7.6);
      }],
      ["Solo de um terreno", "Soil layers", 8, (cena) => {
        cena.camadas("solo", { x: 600, y: 337, w: 640, ch: 84, vao: 4, itens: [{ texto: "rocha", cor: "neutro" }, { texto: "areia", cor: "alerta" }, { texto: "terra", cor: "ok" }] });
        cena.mostrar("solo", 0.2);
        cena.fazer("solo", "abrir", 1.8);
        cena.realcar("solo.2", 3.4, { por: 1.6 });
        cena.fazer("solo", "fechar", 5.6);
      }],
      ["Proteções de uma conta", "Account protections", 8, (cena) => {
        cena.camadas("conta", { x: 540, y: 337, itens: ["senha", "código no celular", "aviso de acesso"] });
        cena.mostrar("conta", 0.2);
        cena.fazer("conta", "tirar", 2, { n: "código no celular" });
        cena.realcar("conta.1", 3.8, { cor: "perigo" });
      }],
    ]),
  m("arvore", ["Árvore", "Tree"], ["Um todo que se abre em ramos; um caminho acende e um ramo é podado.", "A whole that opens into branches; a path lights up and a branch is pruned."], "Decisão, pastas, busca, organograma, classificação.",
    "raiz, ramos (textos ou { texto, id, ramos }), niveis, bw, bh, vao", { abrir: "nivel?", caminho: "ate, cor?", podar: "no" }, [
      ["Decidir um conserto", "Deciding on a repair", 9, (cena) => {
        cena.arvore("conserto", { x: 600, y: 337, niveis: 1, raiz: "Quebrou?", ramos: [{ texto: "na garantia", ramos: ["loja troca", "loja conserta"] }, { texto: "fora dela", ramos: ["consertar", "comprar"] }] });
        cena.mostrar("conserto", 0.2);
        cena.fazer("conserto", "abrir", 1);
        cena.fazer("conserto", "abrir", 2.6);
        cena.fazer("conserto", "podar", 4.6, { no: "na garantia" });
        cena.fazer("conserto", "caminho", 5.8, { ate: "consertar" });
      }],
      ["Pastas de um projeto", "Project folders", 8, (cena) => {
        cena.arvore("pastas", { x: 600, y: 337, raiz: "projeto", ramos: [{ texto: "fontes", ramos: ["telas", "dados"] }, { texto: "testes" }, { texto: "textos", ramos: ["guia"] }] });
        cena.mostrar("pastas", 0.2);
        cena.fazer("pastas", "caminho", 2.4, { ate: "dados", cor: "escolha" });
      }],
      ["Classificar um animal", "Classifying an animal", 9, (cena) => {
        cena.arvore("bicho", { x: 600, y: 337, raiz: "tem ossos?", ramos: [{ texto: "sim", ramos: ["mamífero", "ave", "peixe"] }, { texto: "não", ramos: ["inseto", "molusco"] }] });
        cena.mostrar("bicho", 0.2);
        cena.fazer("bicho", "podar", 2.2, { no: "não" });
        cena.fazer("bicho", "caminho", 3.6, { ate: "ave" });
      }],
    ]),
];

const g = (id, nome, descricao, quando, opcoes, exemplo) => m(id, nome, descricao, quando, opcoes, {}, [exemplo]);

/** Os 13 gráficos do kit como peças da cena: cena.grafico(id, { x, y, tipo, dados }). Todos dividem os mesmos verbos e aceitam x, y, w, h, titulo e limite (o texto que o verbo limite vai escrever, para reservar o lugar). */
export const verbosDosGraficos = Object.freeze({ destacar: "item?, serie?, coluna?, cor?", soltar: "", atualizar: "item, valor, serie? | dados | nada (usa o próximo de depois)", limite: "valor, texto?, cor?" });
export const graficosDaCena = [
  g("barras", ["Barras", "Bars"], ["Barras verticais com o valor em cima.", "Vertical bars with the value on top."], "Comparar até 12 itens de nome curto.", "dados, depois, min, max, prefixo, sufixo, cor", ["Vendas por mês", "Sales by month", 9, (cena) => {
    cena.grafico("vendas", { x: 600, y: 337, w: 900, h: 480, tipo: "barras", titulo: "Vendas por mês", limite: "meta", dados: "Jan:32; Fev:38; Mar:71; Abr:55; Mai:60; Jun:58", sufixo: " mil" });
    cena.mostrar("vendas", 0.2);
    cena.fazer("vendas", "destacar", 2.4, { item: "Mar" });
    cena.fazer("vendas", "limite", 4, { valor: 50, texto: "meta" });
    cena.fazer("vendas", "soltar", 5.6);
    cena.fazer("vendas", "atualizar", 5.8, { item: "Fev", valor: 64 });
  }]),
  g("ranking", ["Ranking", "Ranking"], ["Barras deitadas, da maior para a menor.", "Horizontal bars, largest first."], "Nomes longos ou quem lidera.", "dados, depois, ordenar (false mantém a ordem), max, prefixo, sufixo, cor", ["De onde vêm as visitas", "Where visits come from", 8, (cena) => {
    cena.grafico("visitas", { x: 600, y: 337, w: 960, h: 440, tipo: "ranking", dados: "Busca:46; Redes sociais:23; Indicação:17; E-mail:9; Anúncio:5", sufixo: "%" });
    cena.mostrar("visitas", 0.2);
    cena.fazer("visitas", "destacar", 2.6, { item: "Busca" });
    cena.fazer("visitas", "destacar", 4.6, { item: "Indicação", cor: "ok" });
  }]),
  g("barras-agrupadas", ["Barras agrupadas", "Grouped bars"], ["Duas ou três séries lado a lado em cada grupo.", "Two or three series side by side per group."], "Comparar séries no mesmo período.", "dados (Jan:32/38), series, depois, prefixo, sufixo, cores", ["Receita e despesa", "Income and expenses", 8, (cena) => {
    cena.grafico("caixa", { x: 600, y: 337, w: 960, h: 500, tipo: "barras-agrupadas", series: "Receita; Despesa", dados: "Jan:32/38; Fev:36/37; Mar:45/36; Abr:52/39" });
    cena.mostrar("caixa", 0.2);
    cena.fazer("caixa", "destacar", 2.6, { item: "Mar" });
    cena.fazer("caixa", "destacar", 4.8, { serie: "Receita" });
  }]),
  g("linha", ["Linha", "Line"], ["Linha que se desenha, com o valor andando na ponta.", "A line that draws itself, with the value moving at its tip."], "Mudança ao longo do tempo.", "dados, series, depois, zero (false aproxima o eixo), max, prefixo, sufixo, cores", ["Tempo de resposta", "Response time", 9, (cena) => {
    cena.grafico("tempo", { x: 600, y: 337, w: 1000, h: 480, tipo: "linha", dados: "Jan:820; Fev:790; Mar:760; Abr:610; Mai:540; Jun:470; Jul:430; Ago:410", sufixo: " ms" });
    cena.mostrar("tempo", 0.2);
    cena.fazer("tempo", "destacar", 3, { item: "Abr" });
    cena.fazer("tempo", "limite", 4.8, { valor: 500, texto: "limite combinado" });
  }]),
  g("composicao", ["Composição", "Composition"], ["Uma barra de 100% dividida em partes.", "A 100% bar split into parts."], "De que é feito um total.", "dados, depois, cores", ["Onde vai o tempo", "Where time goes", 8, (cena) => {
    cena.grafico("tempo", { x: 600, y: 337, w: 1000, h: 280, tipo: "composicao", dados: "Revisão:50; Escrita:28; Pesquisa:14; Publicação:8", depois: "Revisão:25; Escrita:45; Pesquisa:20; Publicação:10" });
    cena.mostrar("tempo", 0.2);
    cena.fazer("tempo", "destacar", 2.4, { item: "Revisão" });
    cena.fazer("tempo", "atualizar", 4.4);
  }]),
  g("rosca", ["Rosca", "Donut"], ["Rosca com a parte que importa no centro.", "A donut with the key part in the centre."], "Uma fração do todo é a mensagem.", "dados, depois, destaque, cores", ["Por onde acessam", "How people access", 8, (cena) => {
    cena.grafico("acesso", { x: 600, y: 337, w: 900, h: 460, tipo: "rosca", dados: "Celular:66; Computador:27; Tablet:7" });
    cena.mostrar("acesso", 0.2);
    cena.fazer("acesso", "destacar", 2.8, { item: "Computador" });
    cena.fazer("acesso", "destacar", 4.8, { item: "Celular" });
  }]),
  g("dispersao", ["Dispersão", "Scatter"], ["Pontos em dois eixos, com reta de tendência.", "Points on two axes, with a trend line."], "Relação entre duas medidas.", "dados (x/y ou x/y/nome), eixoX, eixoY, tendencia, minX, maxX, minY, maxY; atualizar recebe item, x, y", ["Duração e retenção", "Length and retention", 9, (cena) => {
    cena.grafico("retencao", { x: 600, y: 337, w: 1000, h: 540, tipo: "dispersao", eixoX: "duração (min)", eixoY: "retenção (%)", dados: "2/78; 3/74; 4/71; 5/66; 6/68; 7/60; 8/57; 9/59; 10/49; 12/44; 13/46; 15/35/Aula 7; 17/33; 18/29" });
    cena.mostrar("retencao", 0.2);
    cena.fazer("retencao", "destacar", 3.2, { item: "Aula 7" });
    cena.fazer("retencao", "atualizar", 5, { item: "Aula 7", x: 6, y: 72 });
  }]),
  g("velas", ["Velas", "Candlesticks"], ["Velas de preço: alta cheia, baixa vazada.", "Price candles: filled when up, hollow when down."], "Abertura, máxima, mínima e fechamento.", "dados (dia:abertura/máxima/mínima/fechamento), min, max", ["Duas semanas de preço", "Two weeks of prices", 8, (cena) => {
    cena.grafico("preco", { x: 600, y: 337, w: 1000, h: 480, tipo: "velas", limite: "compra", dados: "1:100/104/98/103; 2:103/105/99/100; 3:100/101/94/95; 4:95/97/90/91; 5:91/93/86/88; 8:88/94/87/93; 9:93/97/92/96; 10:96/98/93/94; 11:94/101/94/100; 12:100/106/99/105" });
    cena.mostrar("preco", 0.2);
    cena.fazer("preco", "destacar", 3, { item: "5" });
    cena.fazer("preco", "soltar", 4.6);
    cena.fazer("preco", "limite", 4.8, { valor: 100, texto: "compra" });
  }]),
  g("calor", ["Mapa de calor", "Heat map"], ["Matriz em que a intensidade mostra o valor.", "A matrix where intensity shows the value."], "Padrão em duas dimensões, como dia e hora.", "colunas, dados (uma linha por item), valores (false esconde os números), min, max, cor", ["Audiência por hora", "Audience by hour", 8, (cena) => {
    cena.grafico("horas", { x: 600, y: 337, w: 960, h: 480, tipo: "calor", colunas: "6h; 9h; 12h; 15h; 18h; 21h", dados: "Seg:4/9/18/14/33/52; Ter:5/10/20/15/36/58; Qua:4/11/22/16/38/61; Qui:6/10/19/17/35/55; Sex:3/8/16/13/27/40" });
    cena.mostrar("horas", 0.2);
    cena.fazer("horas", "destacar", 2.6, { coluna: "21h" });
    cena.fazer("horas", "destacar", 4.8, { item: "Qua", coluna: "21h" });
  }]),
  g("cascata", ["Cascata", "Waterfall"], ["Entradas e saídas que levam a um total.", "Gains and losses leading to a total."], "Explicar como um número foi formado.", "dados (saída negativa), total (nome, ou false), depois, prefixo, sufixo", ["O que sobrou do mês", "What was left this month", 9, (cena) => {
    cena.grafico("mes", { x: 600, y: 337, w: 900, h: 480, tipo: "cascata", total: "Saldo", dados: "Renda:9; Extra:2; Casa:-4; Feira:-3" });
    cena.mostrar("mes", 0.2);
    cena.fazer("mes", "destacar", 3, { item: "Casa" });
    cena.fazer("mes", "soltar", 4.6);
    cena.fazer("mes", "atualizar", 5, { item: "Casa", valor: -2 });
  }]),
  g("meta", ["Meta", "Target"], ["Um número contra a sua meta.", "A number against its target."], "Quanto falta, ou quanto passou.", "valor, meta, rotuloMeta, max, prefixo, sufixo, cor", ["Alunos matriculados", "Enrolled students", 7, (cena) => {
    cena.grafico("alunos", { x: 600, y: 337, w: 900, h: 260, tipo: "meta", valor: 870, meta: 1000 });
    cena.mostrar("alunos", 0.2);
    cena.fazer("alunos", "atualizar", 3, { valor: 1040 });
  }]),
  g("antes-depois", ["Antes e depois", "Before and after"], ["Duas colunas ligadas por linhas inclinadas.", "Two columns joined by slanted lines."], "O que mudou entre dois momentos.", "dados (item:antes/depois), rotuloAntes, rotuloDepois, prefixo, sufixo, cor", ["Tempo de cada etapa", "Time per step", 8, (cena) => {
    cena.grafico("etapas", { x: 600, y: 337, w: 900, h: 480, tipo: "antes-depois", sufixo: " min", dados: "Montar:48/12; Testar:35/21; Entregar:18/15" });
    cena.mostrar("etapas", 0.2);
    cena.fazer("etapas", "destacar", 3, { item: "Montar" });
  }]),
  g("funcao", ["Função", "Function"], ["Curvas de uma ou mais funções de x.", "Curves of one or more functions of x."], "Matemática, sinais e modelos. Para um ponto que anda, use curva.", "fn (x => y, lista ou texto), series, de, ate, min, max", ["Duas curvas", "Two curves", 7, (cena) => {
    cena.grafico("curvas", { x: 600, y: 337, w: 1000, h: 500, tipo: "funcao", limite: "teto", fn: [(x) => 1 / (1 + Math.exp(-x)), (x) => Math.tanh(x)], series: "sigmoide; tangente", de: -6, ate: 6 });
    cena.mostrar("curvas", 0.2);
    cena.fazer("curvas", "limite", 3.4, { valor: 1, texto: "teto" });
  }]),
];

const mod = (id, nome, descricao, quando, dados, marcos, assunto, segundos, montar) => ({ ...m(id, nome, descricao, quando, dados, marcos, [[...assunto, segundos, montar]]), quadro: quadroDosModelos });

/** Cenas prontas: cena.modelo(nome, dados, marcos). verbos, aqui, são os momentos que aceitam marco. */
export const modelosDeCena = [
  mod("ataque-e-defesa", ["Ataque e defesa", "Attack and defence"], ["O ataque entra, a defesa chega e o mesmo ataque é barrado.", "The attack gets in, a defence arrives, and the same attack is stopped."], "Mostrar por que uma proteção existe.", "alvo, ataque, defesa, titulo, conclusao", { chega: "", entra: "", defesa: "", barra: "", conclusao: "" }, ["Senha roubada", "Stolen password"], 12, (cena) => {
    cena.modelo("ataque-e-defesa", { titulo: "Só a senha não basta", alvo: "Conta", ataque: "senha roubada", defesa: "código", conclusao: "Sem o código, a senha não abre a porta" });
  }),
  mod("falha-e-recuperacao", ["Falha e recuperação", "Failure and recovery"], ["Um sistema liga, uma parte cai, leva as outras e volta depois do conserto.", "A system starts, one part falls and takes others down, then recovers."], "Explicar dependência, impacto e conserto.", "nos ({ nome: [de quem depende] }), falha, conserto, titulo, conclusao", { aparece: "", funciona: "", falha: "", conserto: "", volta: "", conclusao: "" }, ["Loja fora do ar", "Store outage"], 14, (cena) => {
    cena.modelo("falha-e-recuperacao", { titulo: "O que cai junto", nos: { Banco: [], Pedidos: ["Banco"], Estoque: ["Banco"], Site: ["Pedidos", "Estoque"] }, falha: "Banco", conserto: "banco reserva", conclusao: "Tudo volta quando a base volta" });
  }),
  mod("antes-e-depois", ["Antes e depois", "Before and after"], ["Dois momentos lado a lado, item por item.", "Two moments side by side, item by item."], "Mostrar o que mudou.", "antes e depois ({ titulo, itens }), titulo, conclusao", { antes: "", depois: "", conclusao: "" }, ["Uma rotina de trabalho", "A work routine"], 9, (cena) => {
    cena.modelo("antes-e-depois", { titulo: "A mesma tarefa, outro caminho", antes: { titulo: "Antes", itens: ["copiar à mão", "conferir duas vezes", "enviar no fim do dia"] }, depois: { titulo: "Depois", itens: ["importar o arquivo", "conferir os avisos", "enviar na hora"] }, conclusao: "De um dia para dez minutos" });
  }),
  mod("causa-e-efeito", ["Causa e efeito", "Cause and effect"], ["Uma causa puxa a outra; cortar uma ligação evita o resto.", "One cause leads to the next; cutting a link prevents the rest."], "Encontrar onde agir.", "elos (3 a 6 textos, ou até 4 { titulo, texto }), corte (depois de qual elo), titulo, conclusao", { comeca: "", corta: "", conclusao: "" }, ["Da chuva ao trânsito", "From rain to traffic"], 10, (cena) => {
    cena.modelo("causa-e-efeito", { titulo: "Onde vale a pena agir", elos: ["Chove", "Bueiro entope", "Rua alaga", "Trânsito para"], corte: 1, conclusao: "Bueiro limpo evita o resto" });
  }),
  mod("passo-a-passo", ["Passo a passo", "Step by step"], ["Passos numerados que entram um a um.", "Numbered steps that come in one by one."], "Ensinar uma sequência curta.", "passos (2 a 6), titulo, conclusao", { "passo-1": "", "passo-2": "", "…": "", conclusao: "" }, ["Trocar uma lâmpada", "Changing a bulb"], 10, (cena) => {
    cena.modelo("passo-a-passo", { titulo: "Trocar uma lâmpada", passos: [{ titulo: "Desligue", texto: "no interruptor" }, { titulo: "Espere esfriar", texto: "uns cinco minutos" }, { titulo: "Troque", texto: "sem forçar a rosca" }], conclusao: "Religue e confira" });
  }),
  mod("pergunta-e-resposta", ["Pergunta e resposta", "Question and answer"], ["Uma pergunta, as opções e a certa que se acende.", "A question, its options, and the right one lighting up."], "Fazer quem assiste pensar antes.", "pergunta, opcoes (2 a 4), certa, conclusao", { pergunta: "", opcoes: "", resposta: "", conclusao: "" }, ["Qual pesa mais?", "Which is heavier?"], 10, (cena) => {
    cena.modelo("pergunta-e-resposta", { pergunta: "O que pesa mais?", opcoes: ["1 kg de ferro", "1 kg de algodão", "os dois iguais", "depende do lugar"], certa: 3, conclusao: "Um quilo é um quilo" });
  }),
  mod("conta-montada", ["Conta montada", "Worked formula"], ["Uma fórmula que se monta, se explica e recebe os números.", "A formula that is built, explained and filled with numbers."], "Tornar uma conta compreensível.", "termos, notas ([{ termo, texto }]), trocas ([{ termo, texto }]), titulo, conclusao", { monta: "", explica: "", troca: "", conclusao: "" }, ["Consumo do carro", "Fuel use"], 12, (cena) => {
    cena.modelo("conta-montada", { titulo: "Quanto o carro gasta", termos: ["consumo", "=", "distância", "÷", "litros"], notas: [{ termo: "distância", texto: "no painel" }, { termo: "litros", texto: "na bomba" }], trocas: [{ termo: "distância", texto: "480 km" }, { termo: "litros", texto: "40 L" }], conclusao: "12 km com um litro" });
  }),
  mod("ciclo", ["Ciclo", "Cycle"], ["Etapas em círculo, que recomeçam.", "Steps in a circle that start again."], "Processo sem fim: estações, rotina, melhoria.", "etapas (3 a 8), titulo, conclusao", { "etapa-1": "", "etapa-2": "", "…": "", recomeca: "", conclusao: "" }, ["O caminho da água", "The path of water"], 11, (cena) => {
    cena.modelo("ciclo", { titulo: "O caminho da água", etapas: ["evapora", "vira nuvem", "chove", "corre"], conclusao: "E começa de novo" });
  }),
  mod("mito-e-fato", ["Mito e fato", "Myth and fact"], ["Uma crença é negada e dá lugar ao que é verdade.", "A belief is denied and replaced by what is true."], "Corrigir uma ideia comum.", "mito, fato, titulo, conclusao", { mito: "", nega: "", fato: "", conclusao: "" }, ["Celular carregando", "Charging a phone"], 10, (cena) => {
    cena.modelo("mito-e-fato", { mito: "Carregar à noite estraga a bateria", fato: "O aparelho para de puxar carga sozinho", conclusao: "O que desgasta é o calor" });
  }),
  mod("numero-em-contexto", ["Número em contexto", "Number in context"], ["Um gráfico, o dado que importa e o que ele quer dizer.", "A chart, the figure that matters and what it means."], "Dar sentido a um número.", "dados, destaque, tipo (de gráfico), prefixo, sufixo, titulo, conclusao", { dados: "", destaque: "", conclusao: "" }, ["Gasto de água em casa", "Water use at home"], 9, (cena) => {
    cena.modelo("numero-em-contexto", { titulo: "Para onde vai a água de casa", dados: "Banho:55; Descarga:18; Cozinha:15; Roupa:12", sufixo: "%", destaque: "Banho", conclusao: "Mais da metade sai no chuveiro" });
  }),
];

/** Um exemplo por item que recebe objetos do catálogo 3D e 2D. "geral-celular", sem prefixo, usa o desenho do palco; "3d-…" serve aos dois. */
const comObjetos = {
  cadeia: ["Do clique ao prejuízo, com objetos", "From click to loss, with objects", 8, (cena) => {
    cena.cadeia("golpe", { x: 600, y: 337, visiveis: 1, lw: 280, elos: ["E-mail falso", "Senha digitada", "Conta invadida"], objetos: { "E-mail falso": "3d-seguranca-anzol-com-envelope", "Senha digitada": "3d-geral-notebook", "Conta invadida": "3d-seguranca-cofre-de-banco" } });
    cena.mostrar("golpe", 0.2);
    cena.fazer("golpe", "ligar", 1.4);
    cena.fazer("golpe", "ligar", 2.8);
    cena.fazer("golpe", "quebrar", 5, { n: 1 });
  }],
  conversa: ["Pessoa e robô, com objetos", "Person and robot, with objects", 9, (cena) => {
    cena.conversa("ajuda", { x: 600, y: 337, w: 1000, passos: 3, lados: ["Pessoa", "Robô"], objetos: { Pessoa: "3d-geral-pessoa-generica", Robô: "3d-geral-robo" } });
    cena.mostrar("ajuda", 0.2);
    cena.fazer("ajuda", "enviar", 1.2, { de: "Pessoa", ate: "Robô", texto: "resume este texto?", tipo: "pedido" });
    cena.tocar("ajuda.robo.objeto", 2, { de: 0 });
    cena.fazer("ajuda", "enviar", 3.6, { de: "Robô", ate: "Pessoa", texto: "três pontos" });
    cena.fazer("ajuda", "enviar", 5.6, { de: "Pessoa", ate: "Robô", texto: "agora em inglês", tipo: "pedido" });
  }],
  maquina: ["Do sol à tomada, com objetos", "From sun to socket, with objects", 7, (cena) => {
    cena.maquina("painel", { x: 600, y: 337, nome: "painel solar", h: 320, objetos: { "painel solar": "3d-ambiente-painel-solar" } });
    cena.mostrar("painel", 0.2);
    cena.fazer("painel", "processar", 1.2, { entra: "luz do sol", sai: "energia", dur: 2 });
  }],
  porta: ["Entrar com código, com objetos", "Signing in with a code, with objects", 9, (cena) => {
    cena.porta("conta", { x: 800, y: 337, nome: "Conta", exige: ["senha", "código"], objetos: { Conta: "3d-seguranca-cofre-de-banco" } });
    cena.objeto("celular", { x: 300, y: 320, w: 260, h: 300, objeto: "3d-seguranca-celular-com-codigo", nome: "seu celular", parado: true });
    cena.seta("prova", { de: "celular", ate: "conta.vao", tipo: "pedido", texto: "481 902" });
    cena.mostrar(["conta", "celular"], 0.2);
    cena.fazer("conta", "conferir", 1.4, { item: "senha" });
    cena.tocar("celular", 2.4);
    cena.mostrar("prova", 3.6);
    cena.fazer("conta", "conferir", 4.4, { item: "código" });
    cena.fazer("conta", "abrir", 5.4);
  }],
  copias: ["A mesma foto em três lugares, com objetos", "One photo in three places, with objects", 8, (cena) => {
    cena.copias("foto", { x: 600, y: 337, original: "foto", lugares: ["celular", "notebook", "nuvem"], objetos: { celular: "geral-celular", notebook: "3d-geral-notebook", nuvem: "3d-tecnologia-nuvem" } });
    cena.mostrar("foto", 0.2);
    cena.fazer("foto", "copiar", 1.2);
    cena.fazer("foto", "anular", 4.6, { n: "celular" });
  }],
  comparacao: ["Celular ou notebook, com objetos", "Phone or laptop, with objects", 8, (cena) => {
    cena.comparacao("aparelhos", { x: 600, y: 337, a: { titulo: "Celular", itens: ["cabe no bolso", "tela pequena", "faz chamada"] }, b: { titulo: "Notebook", itens: ["vai na mochila", "tela grande", "faz chamada"] }, objetos: { Celular: "geral-celular", Notebook: "3d-geral-notebook" } });
    cena.mostrar("aparelhos", 0.2);
    cena.fazer("aparelhos", "conferir", 2, { intervalo: 1 });
  }],
  fila: ["Quem chega primeiro, com objetos", "First come, first served, with objects", 9, (cena) => {
    cena.fila("balcao", { x: 600, y: 337, lugares: 4, nome: "espera", nomeDaVaga: "balcão", objetos: { castor: "castor-acenar", robô: "3d-geral-robo", Ana: "3d-geral-pessoa-generica" } });
    cena.mostrar("balcao", 0.2);
    ["castor", "robô", "Ana"].forEach((quem, i) => cena.fazer("balcao", "chegar", 1 + i * 0.7, { quem }));
    cena.fazer("balcao", "atender", 3.6);
    cena.fazer("balcao", "sair", 5.4);
    cena.fazer("balcao", "atender", 6);
  }],
  grafo: ["O aplicativo e a base, com objetos", "The app and its base, with objects", 9, (cena) => {
    cena.grafo("servico", { x: 600, y: 337, nos: { Banco: [], Servidor: ["Banco"], Aplicativo: ["Servidor"] }, objetos: { Banco: "tecnologia-banco-de-dados", Servidor: "3d-tecnologia-rack-de-servidor", Aplicativo: "geral-celular" } });
    cena.mostrar("servico", 0.2);
    cena.fazer("servico", "acender", 1);
    cena.fazer("servico", "falhar", 4.4, { no: "Banco" });
  }],
  estados: ["Os estados da água, com objetos", "States of water, with objects", 9, (cena) => {
    cena.estados("agua", { x: 600, y: 337, estados: ["gelo", "água", "vapor"], passagens: [["gelo", "água", "derrete"], ["água", "vapor", "ferve"], ["vapor", "água", "esfria"], ["água", "gelo", "congela"]], objetos: { gelo: "3d-fisica-cubo-de-gelo", água: "3d-ambiente-gota-de-agua", vapor: "3d-ambiente-nuvem" } });
    cena.mostrar("agua", 0.2);
    cena.fazer("agua", "ir", 2, { para: "água" });
    cena.fazer("agua", "ir", 4.4, { para: "vapor" });
    cena.fazer("agua", "ir", 6.8, { para: "água" });
  }],
  camadas: ["Um computador por dentro, com objetos", "Inside a computer, with objects", 8, (cena) => {
    cena.camadas("computador", { x: 600, y: 337, visiveis: 1, itens: ["Peças", "Sistema", "Aplicativo"], objetos: { Peças: "3d-tecnologia-placa-mae", Sistema: "geral-engrenagem", Aplicativo: "geral-janela-de-app" } });
    cena.mostrar("computador", 0.2);
    cena.fazer("computador", "empilhar", 1.4);
    cena.fazer("computador", "empilhar", 2.6);
    cena.fazer("computador", "abrir", 4.6);
  }],
  arvore: ["Para onde vai o lixo, com objetos", "Where waste goes, with objects", 8, (cena) => {
    cena.arvore("lixo", { x: 600, y: 337, raiz: "Lixo", niveis: 1, ramos: [{ texto: "Reciclável", ramos: ["Garrafa"] }, { texto: "Orgânico", ramos: ["Adubo"] }], objetos: { Lixo: "3d-ambiente-lixeiras-coloridas", Reciclável: "3d-ambiente-simbolo-de-reciclagem", Garrafa: "3d-ambiente-garrafa-plastica", Orgânico: "3d-ambiente-composteira", Adubo: "3d-ambiente-muda-no-vaso" } });
    cena.mostrar("lixo", 0.2);
    cena.fazer("lixo", "abrir", 1.4);
    cena.fazer("lixo", "abrir", 2.8);
    cena.fazer("lixo", "caminho", 5, { ate: "Adubo" });
  }],
  "ataque-e-defesa": ["Golpe por e-mail, com objetos", "E-mail scam, with objects", 12, (cena) => {
    cena.modelo("ataque-e-defesa", { titulo: "Só a senha não basta", alvo: "Conta", ataque: "senha roubada", defesa: "código", conclusao: "Sem o código, a senha não abre a porta", objetos: { Conta: "3d-seguranca-cofre-de-banco", "senha roubada": "3d-seguranca-anzol-com-envelope" } });
  }],
  "falha-e-recuperacao": ["Loja fora do ar, com objetos", "Store outage, with objects", 14, (cena) => {
    cena.modelo("falha-e-recuperacao", { titulo: "O que cai junto", nos: { Banco: [], Pedidos: ["Banco"], Estoque: ["Banco"], Site: ["Pedidos", "Estoque"] }, falha: "Banco", conserto: "banco reserva", conclusao: "Tudo volta quando a base volta", objetos: { Banco: "tecnologia-banco-de-dados", Pedidos: "3d-tecnologia-rack-de-servidor", Estoque: "3d-tecnologia-rack-de-servidor", Site: "3d-geral-notebook" } });
  }],
  "antes-e-depois": ["Da pessoa ao robô, com objetos", "From person to robot, with objects", 9, (cena) => {
    cena.modelo("antes-e-depois", { titulo: "A mesma tarefa, outro caminho", antes: { titulo: "À mão", itens: ["copiar um a um", "conferir duas vezes"] }, depois: { titulo: "Automático", itens: ["importar o arquivo", "conferir os avisos"] }, conclusao: "De um dia para dez minutos", objetos: { "À mão": "3d-geral-pessoa-generica", Automático: "3d-geral-robo" } });
  }],
  "causa-e-efeito": ["Um golpe em três passos, com objetos", "A scam in three steps, with objects", 10, (cena) => {
    cena.modelo("causa-e-efeito", { titulo: "Onde vale a pena agir", elos: ["E-mail falso", "Senha digitada", "Conta invadida"], corte: 1, conclusao: "Desconfiar evita o resto", objetos: { "E-mail falso": "3d-seguranca-anzol-com-envelope", "Senha digitada": "3d-geral-notebook", "Conta invadida": "3d-seguranca-cofre-de-banco" } });
  }],
  "passo-a-passo": ["Entrar com segurança, com o castor", "Signing in safely, with the beaver", 10, (cena) => {
    cena.modelo("passo-a-passo", { titulo: "Entrar com segurança", passos: [{ titulo: "Senha", texto: "que só você sabe" }, { titulo: "Código", texto: "no seu celular" }, { titulo: "Conta", texto: "aberta" }], conclusao: "Dois passos, uma conta protegida", quem: "castor-apontar", objetos: { Senha: "3d-geral-chave", Código: "3d-seguranca-celular-com-codigo", Conta: "3d-seguranca-cofre-de-banco" } });
  }],
  "pergunta-e-resposta": ["O castor pergunta", "The beaver asks", 10, (cena) => {
    cena.modelo("pergunta-e-resposta", { pergunta: "O que protege mais?", opcoes: ["Senha longa", "Senha e código"], certa: 2, conclusao: "Dois fatores valem mais que um", quem: "castor-pensar", objetos: { "Senha longa": "3d-geral-chave", "Senha e código": "3d-seguranca-celular-com-codigo" } });
  }],
  "conta-montada": ["O castor faz a conta", "The beaver does the maths", 12, (cena) => {
    cena.modelo("conta-montada", { titulo: "Quanto o carro gasta", termos: ["consumo", "=", "distância", "÷", "litros"], trocas: [{ termo: "distância", texto: "480 km" }, { termo: "litros", texto: "40 L" }], conclusao: "12 km com um litro", quem: "castor-pensar" });
  }],
  ciclo: ["O castor mostra o ciclo", "The beaver shows the cycle", 11, (cena) => {
    cena.modelo("ciclo", { titulo: "O caminho da água", etapas: ["evapora", "vira nuvem", "chove", "corre"], conclusao: "E começa de novo", quem: "castor-apontar" });
  }],
  "mito-e-fato": ["Celular carregando, com o castor", "Charging a phone, with the beaver", 10, (cena) => {
    cena.modelo("mito-e-fato", { mito: "Carregar à noite estraga a bateria", fato: "O aparelho para de puxar carga sozinho", conclusao: "O que desgasta é o calor", quem: "castor-discordar", objetos: { Fato: "geral-celular" } });
  }],
  "numero-em-contexto": ["O castor aponta o número", "The beaver points at the number", 9, (cena) => {
    cena.modelo("numero-em-contexto", { titulo: "Para onde vai a água de casa", dados: "Banho:55; Descarga:18; Cozinha:15; Roupa:12", sufixo: "%", destaque: "Banho", conclusao: "Mais da metade sai no chuveiro", quem: "castor-apontar" });
  }],
};

/** Palavras do assunto que levam a cada item na busca, além do nome, da descrição e dos exemplos. */
const termos = {
  registro: "token jwt certificado credencial identidade documento contrato assinatura cadastro ficha dados pessoais cookie",
  fita: "bytes bits hash letras palavras tokens texto sequência dias calendário memória",
  cadeia: "certificado confiança cadeia corrente aprovação etapas causa histórico blockchain blocos dependência",
  conversa: "protocolo mensagem pedido resposta navegador servidor cliente api requisição oauth login tls rede chat negociação",
  grade: "permissão permissões papéis rbac matriz tabela tabuleiro agenda horários memória",
  maquina: "função hash cifra criptografia transformar converter tradutor processo fábrica compilador modelo ia algoritmo entrada saída",
  prazo: "validade expirar expira vencer vencimento prazo sessão renovar garantia tempo duração janela risco",
  porta: "login entrar acesso senha autenticação autorização permissão bloquear liberar barrar segurança verificação portão fronteira firewall cadeado tranca",
  cofre: "segredo segredos chave chaves guardar armazenar senha proteger banco reserva gaveta cadeado",
  equacao: "fórmula conta cálculo matemática equação soma multiplicação porcentagem",
  anel: "relógio módulo ciclo volta rodízio calendário resto divisão",
  curva: "crescimento função gráfico exponencial queda aprendizado temperatura",
  area: "multiplicação custo quantidade total escala combinações superfície",
  copias: "cópia backup réplica replicação cache sincronizar nuvem espalhar vazamento",
  comparacao: "comparar diferença igual versus versão conferir alternativa plano",
  fila: "fila espera atendimento tarefas builds pedidos processador gargalo capacidade usuários",
  grafo: "dependência serviços sistema servidor arquitetura rede queda falha impacto",
  estados: "estado situação status transição conexão pedido semáforo ciclo de vida",
  camadas: "camadas pilha arquitetura solo pele rede defesa sistema infraestrutura",
  arvore: "decisão hierarquia organograma pastas busca categorias família opções",
  "ataque-e-defesa": "ataque golpe invasor invasão hacker roubo senha segurança proteção proteger defesa phishing vírus ameaça golpista banco conta barrar impedir aprovação login cadeado escudo dois fatores",
  "falha-e-recuperacao": "falha queda caiu quebra quebrou parou parado atraso voltar fora do ar servidor banco sistema serviço reserva backup recuperar consertar incidente",
  "antes-e-depois": "mudança melhoria evolução transformação comparar antes depois automação",
  "causa-e-efeito": "causa efeito consequência motivo atraso atrasa elo por que evitar prevenção problema origem",
  "passo-a-passo": "tutorial como fazer instruções receita sequência etapas ensinar configurar instalar",
  "pergunta-e-resposta": "pergunta quiz dúvida desafio resposta teste curiosidade",
  "conta-montada": "conta cálculo fórmula preço custo matemática juros",
  ciclo: "ciclo repetição rotina estações reciclagem água processo contínuo",
  "mito-e-fato": "mito verdade mentira crença engano errado certo boato",
  "numero-em-contexto": "número dado estatística porcentagem ranking gráfico pesquisa resultado barras",
};
/** Onde o objeto aparece, quando não é ao lado do nome. */
const ONDE = { porta: "; o de nome da porta fica atrás da folha e só aparece ao abrir", "ataque-e-defesa": "; o do alvo fica atrás da porta e só aparece quando ela abre", maquina: "; age enquanto ela processa" };
const SEM_ITENS = ["conta-montada", "ciclo", "numero-em-contexto"];
/** Junta a um item o exemplo com objetos, a opção que os recebe e as palavras de busca. */
const enriquecer = (x, modelo) => {
  const e = comObjetos[x.id], opcoes = [x.opcoes, ...(e && !SEM_ITENS.includes(x.id) ? [`objetos ({ nome do item: id do catálogo }${ONDE[x.id] || ""})`] : []), ...(modelo ? ["quem (personagem ao lado: \"castor-apontar\" ou { objeto, nome })"] : [])].join(", ");
  return { ...x, opcoes, termos: termos[x.id] || "", recebeObjetos: Boolean(e), exemplos: e ? [...x.exemplos, { assunto: { pt: e[0], en: e[1] }, segundos: e[2], montar: e[3], comObjetos: true }] : x.exemplos };
};

const TEMAS = "geral|escrita|mercado|tecnologia|matematica|fisica|quimica|biologia|corpo|astronomia|ambiente|geografia|historia|seguranca|castor";
/** Ids do catálogo citados num código, como o palco os lê: "geral-celular" vira "2d-geral-celular" ou "3d-geral-celular". Serve para saber que arquivos carregar. */
export const objetosDoCodigo = (codigo, dimensao = "2d") => [...new Set([...String(codigo).matchAll(new RegExp(`"((?:[23]d-)?(?:${TEMAS})-[a-z0-9-]+)"`, "g"))].map(([, id]) => (/^[23]d-/.test(id) ? id : `${dimensao}-${id}`)))];

const comItem = (grupo, prefixo, lista) => lista.map((x) => ({ quadro: quadroDosExemplos, ...enriquecer(x, grupo === "modelo"), grupo, item: `${prefixo}-${x.id}` }));
/** Tudo o que a cena contínua oferece pronto. item é o nome no MCP, no site e em `inteiro motion add`. */
export const itensDaCena = [...comItem("modelo", "modelo", modelosDeCena), ...comItem("mecanismo", "mecanismo", mecanismos), ...comItem("grafico", "cena-grafico", graficosDaCena)];

/** O código de um exemplo, pronto para copiar para dentro da cena. */
export function codigoDoExemplo(exemplo) {
  const f = String(exemplo.montar), linhas = f.slice(f.indexOf("{", f.indexOf("=>")) + 1, f.lastIndexOf("}")).replace(/\r/g, "").split("\n").filter((l) => l.trim()), recuo = Math.min(...linhas.map((l) => /^ */.exec(l)[0].length));
  return linhas.map((l) => l.slice(recuo).trimEnd()).join("\n");
}

/** Composição HyperFrames com um exemplo do catálogo, para copiar e reescrever. */
export function composicaoDoItem(x, { id = x.item, dimensao = "2d", assunto = 0 } = {}) {
  const e = x.exemplos[assunto], { largura, altura } = x.quadro, camera = largura === 1920 ? "" : `        // O exemplo foi desenhado em ${largura} × ${altura}; a câmera o leva ao quadro do vídeo. Tire esta linha se usar as coordenadas do quadro.\n        cena.camera({ x: ${largura / 2}, y: ${altura / 2}, zoom: cena.largura / ${largura} }, 0, { dur: 0 });\n`;
  return `<template>
  <style>
    #root { position: absolute; inset: 0; }
    #${id}-palco { position: absolute; inset: 0; }
  </style>
  <!-- ${x.nome.pt}: ${x.descricao.pt} Exemplo "${e.assunto.pt}", ${e.segundos} s. Copiado do catálogo de cena: reescreva à vontade. -->
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080" data-composition-variables='[]'>
    <div id="${id}-palco"></div>
  </div>
  <script>
    (function () {
      // Com narração, passe também fala: window.InteiroFala.criar({ cues, palavras }) e troque segundos por "frase:palavra".
      window.__timelines["${id}"] = window.InteiroCena.compor("#${id}-palco", { dimensao: "${dimensao}" }, function (cena) {
${camera}${codigoDoExemplo(e).split("\n").map((l) => `        ${l}`).join("\n")}
      });
    })();
  </script>
</template>
`;
}
