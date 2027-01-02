// INTEIRO Motion — manifesto das peças prontas. Fonte única: daqui saem as composições HyperFrames,
// o catálogo servido aos agentes (kit.catalog.json) e a página Biblioteca da documentação.
// O desenho de cada peça mora em hyperframes/assets/inteiro-<categoria>.js, registrado com o mesmo id.

import { arquivosDoCenario3d } from "./cenarios.js";
import { arquivosDeObjeto, arquivosDoObjeto } from "./objetos.js";

export const categorias = Object.freeze([
  { id: "marca", nome: "Marca e narrativa", descricao: "Abertura, capítulo, identificação, citação e encerramento." },
  { id: "graficos", nome: "Gráficos", descricao: "Dados que se desenham na ordem de leitura, com um destaque por gráfico." },
  { id: "diagramas", nome: "Diagramas", descricao: "Processos, ciclos, árvores e redes que explicam como algo funciona." },
  { id: "conteudo", nome: "Conteúdo", descricao: "Lista, código, terminal, tabela e conversa." },
  { id: "personagens", nome: "Personagens", descricao: "Pessoas genéricas e um robô, com ação e expressão." },
  { id: "texto", nome: "Texto em movimento", descricao: "Frases que entram por máscara, marca, contorno ou troca." },
  { id: "telas", nome: "Divisão de tela", descricao: "Painéis e molduras sobre a gravação." },
  { id: "efeitos", nome: "Efeitos e fundos", descricao: "Fundos discretos e marcações que apontam o que importa." },
  { id: "3d", nome: "3D", descricao: "Cenas com profundidade, desenhadas sem biblioteca externa." },
  { id: "objetos", nome: "Objetos e elementos", descricao: "Qualquer objeto 3D ou elemento 2D do catálogo, escolhido pelo id." },
  { id: "cena", nome: "Cena contínua", descricao: "Cena escrita por código, em 2D ou 3D, que segue a narração e guarda o estado do que está na tela." },
  { id: "transicoes", nome: "Transições", descricao: "Passagens sobre o corte." },
]);

const texto = (id, label, padrao, maxLength) => ({ id, type: "string", label, default: padrao, ...(maxLength ? { maxLength } : {}) });
const num = (id, label, padrao, min, max) => ({ id, type: "number", label, default: padrao, min, max });
const sim = (id, label, padrao) => ({ id, type: "boolean", label, default: padrao });
const opcao = (id, label, padrao, opcoes) => ({ id, type: "enum", label, default: padrao, options: opcoes.map(([value, nome]) => ({ value, label: nome })) });

const cab = (titulo, subtitulo = "") => [texto("titulo", "Título: a conclusão, não o assunto", titulo, 70), texto("subtitulo", "Subtítulo", subtitulo, 60)];
const fonte = texto("fonte", "Fonte do dado", "Dados de exemplo", 70);
const fundo = sim("fundo", "Com cenário atrás (desligue para sobrepor a um vídeo)", true);
/** Onde a peça acontece. Uma cor só, sem luz, é escolha de quem pede. */
const cenario = opcao("cenario", "Cenário", "estudio", [["estudio", "Estúdio"], ["bancada", "Bancada"], ["sala-de-maquinas", "Sala de máquinas"], ["grade-tecnica", "Grade técnica"], ["papel", "Papel (claro)"], ["palco", "Palco"], ["chapado", "Uma cor só"]]);
const unidade = (prefixo = "", sufixo = "") => [texto("prefixo", "Antes do número (ex.: R$ )", prefixo, 6), texto("sufixo", "Depois do número (ex.: %)", sufixo, 10)];
const destaque = (padrao) => texto("destaque", "Rótulo em destaque (vazio = nenhum)", padrao, 30);

const graficos = [
  { id: "grafico-barras", segundos: 6, descricao: "Barras verticais com um item em destaque.", quando: "Comparar até 12 períodos ou categorias curtas.", limites: "2 a 12 itens (7 no vertical); aceita negativos.",
    variaveis: [...cab("Março foi o melhor mês", "Vendas por mês"), texto("dados", "Dados: rótulo:valor; …", "Jan:42; Fev:38; Mar:71; Abr:55; Mai:60; Jun:58"), destaque("Mar"), ...unidade("", " mil"), fonte, fundo, cenario] },
  { id: "grafico-ranking", segundos: 6, descricao: "Barras horizontais em ordem, com o nome ao lado.", quando: "Nomes longos ou ranking de quem lidera.", limites: "2 a 8 itens, sem negativos.",
    variaveis: [...cab("A busca traz quase metade das visitas"), texto("dados", "Dados: rótulo:valor; …", "Busca:46; Redes sociais:23; Indicação:17; E-mail:9; Anúncio:5"), destaque("Busca"), sim("ordenar", "Ordenar do maior para o menor", true), ...unidade("", "%"), fonte, fundo, cenario] },
  { id: "grafico-barras-agrupadas", segundos: 6, descricao: "Duas ou três séries lado a lado em cada grupo.", quando: "Comparar séries no mesmo período, como receita e despesa.", limites: "2 a 3 séries; 2 a 8 grupos (4 no vertical).",
    variaveis: [...cab("A receita passou a despesa em março"), texto("series", "Séries: nome; nome", "Receita; Despesa"), texto("dados", "Dados: grupo:v1/v2; …", "Jan:32/38; Fev:36/37; Mar:45/36; Abr:52/39"), ...unidade("R$ ", " mil"), fonte, fundo, cenario] },
  { id: "grafico-linha", segundos: 6.5, descricao: "Linha que se desenha da esquerda para a direita, com o nome no fim.", quando: "Mudança ao longo do tempo.", limites: "1 a 4 séries; 2 a 60 pontos.",
    variaveis: [...cab("O tempo de resposta caiu pela metade"), texto("series", "Séries (vazio = uma só)", ""), texto("dados", "Dados: rótulo:valor ou rótulo:v1/v2; …", "Jan:820; Fev:790; Mar:760; Abr:610; Mai:540; Jun:470; Jul:430; Ago:410"), destaque(""), sim("zero", "Eixo começa no zero", true), ...unidade("", " ms"), fonte, fundo, cenario] },
  { id: "grafico-composicao", segundos: 6, descricao: "Uma barra de 100% dividida em partes.", quando: "De que é feito um total.", limites: "2 a 5 partes, maiores que zero.",
    variaveis: [...cab("Metade do tempo vai para revisão"), texto("dados", "Dados: rótulo:valor; …", "Revisão:50; Escrita:28; Pesquisa:14; Publicação:8"), destaque("Revisão"), fonte, fundo, cenario] },
  { id: "grafico-rosca", segundos: 6, descricao: "Rosca com a parte que importa no centro.", quando: "Uma fração do todo é a mensagem.", limites: "2 a 5 partes. Para comparar partes parecidas, use grafico-composicao.",
    variaveis: [...cab("Dois terços já usam no celular"), texto("dados", "Dados: rótulo:valor; …", "Celular:66; Computador:27; Tablet:7"), destaque("Celular"), fonte, fundo, cenario] },
  { id: "grafico-dispersao", segundos: 6.5, descricao: "Pontos em dois eixos, com reta de tendência e pontos nomeados.", quando: "Relação entre duas medidas.", limites: "3 a 80 pontos.",
    variaveis: [...cab("Vídeos mais curtos retêm mais"), texto("pontos", "Pontos: x/y ou x/y/nome; …", "2/78; 3/74; 4/71/Aula 01; 5/66; 6/68; 7/60; 8/57; 9/59; 10/49; 12/44; 13/46; 15/35/Aula 07; 17/33; 18/29"), texto("eixoX", "Eixo x", "Duração (min)", 28), texto("eixoY", "Eixo y", "Retenção (%)", 28), sim("tendencia", "Desenhar tendência", true), fonte, fundo, cenario] },
  { id: "grafico-velas", segundos: 6.5, descricao: "Velas de preço: alta cheia, baixa vazada.", quando: "Abertura, máxima, mínima e fechamento.", limites: "3 a 48 velas (24 no vertical).",
    variaveis: [...cab("Uma semana de queda, depois a recuperação"), texto("dados", "Dados: data:abertura/máxima/mínima/fechamento; …", "01/12:100/104/98/103; 02/12:103/105/99/100; 03/12:100/101/94/95; 04/12:95/97/90/91; 05/12:91/93/86/88; 08/12:88/94/87/93; 09/12:93/97/92/96; 10/12:96/98/93/94; 11/12:94/101/94/100; 12/12:100/106/99/105; 15/12:105/108/102/104; 16/12:104/111/103/110"), ...unidade("", ""), fonte, fundo, cenario] },
  { id: "grafico-calor", segundos: 6, descricao: "Matriz em que a intensidade do violeta mostra o valor.", quando: "Padrão em duas dimensões, como dia e hora.", limites: "2 a 12 colunas (7 no vertical); 2 a 8 linhas.",
    variaveis: [...cab("A audiência se concentra à noite"), texto("colunas", "Colunas: a; b; c", "6h; 9h; 12h; 15h; 18h; 21h"), texto("dados", "Linhas: rótulo:v1/v2/…; …", "Seg:4/9/18/14/33/52; Ter:5/10/20/15/36/58; Qua:4/11/22/16/38/61; Qui:6/10/19/17/35/55; Sex:3/8/16/13/27/40"), sim("valores", "Escrever os valores", true), ...unidade("", ""), fonte, fundo, cenario] },
  { id: "grafico-cascata", segundos: 6.5, descricao: "Entradas e saídas que levam a um total.", quando: "Explicar como um número foi formado.", limites: "2 a 9 etapas (5 no vertical), mais o total.",
    variaveis: [...cab("O que sobrou do mês, em mil reais"), texto("dados", "Etapas: rótulo:valor (saída negativa); …", "Renda:9; Extra:2; Casa:-4; Feira:-3"), texto("total", "Nome do total", "Saldo", 14), ...unidade("", ""), fonte, fundo, cenario] },
  { id: "grafico-meta", segundos: 5, descricao: "Um número contra a sua meta.", quando: "Quanto falta, ou quanto passou.", limites: "Um valor e uma meta.",
    variaveis: [...cab("Faltam 130 alunos para a meta"), num("valor", "Valor", 870, 0, 1e12), num("meta", "Meta", 1000, 0, 1e12), texto("rotuloMeta", "Nome da meta", "Meta", 16), ...unidade("", ""), fonte, fundo, cenario] },
  { id: "grafico-antes-depois", segundos: 6, descricao: "Duas colunas ligadas por linhas inclinadas.", quando: "O que mudou entre dois momentos.", limites: "1 a 5 itens.",
    variaveis: [...cab("O build ficou quatro vezes mais rápido"), texto("antes", "Primeiro momento", "Antes", 14), texto("depois", "Segundo momento", "Depois", 14), texto("dados", "Dados: rótulo:antes/depois; …", "Build:48/12; Testes:35/21; Deploy:18/15"), destaque("Build"), ...unidade("", " min"), fonte, fundo, cenario] },
  { id: "grafico-funcao", segundos: 6, descricao: "Curva de uma ou mais funções de x.", quando: "Matemática, sinais e modelos.", limites: "1 a 3 expressões com + - * / ^, sen, cos, exp, ln, raiz, abs, tanh.",
    variaveis: [...cab("A sigmoide satura nas pontas"), texto("expressao", "Funções de x: f; g", "1/(1+exp(-x)); tanh(x)"), num("de", "x inicial", -6, -1e6, 1e6), num("ate", "x final", 6, -1e6, 1e6), texto("fonte", "Fonte ou nota", "", 70), fundo, cenario] },
];

const diagramas = [
  { id: "diagrama-fluxo", segundos: 6, descricao: "Passos ligados por setas, um de cada vez.", quando: "Explicar um processo em ordem.", limites: "2 a 5 passos de até 32 letras.",
    variaveis: [...cab("Do pedido à entrega"), texto("passos", "Passos: a; b; c", "Pedido chega; Fila organiza; Agente executa; Pessoa revisa"), destaque("Agente executa"), fundo, cenario] },
  { id: "diagrama-linha-do-tempo", segundos: 6.5, descricao: "Marcos sobre um eixo que se desenha.", quando: "História, versões ou plano com datas.", limites: "2 a 6 marcos de até 40 letras.",
    variaveis: [...cab("Como chegamos aqui"), texto("marcos", "Marcos: data: texto; …", "2017: Transformer; 2020: Modelos grandes; 2022: Conversa para todos; 2024: Agentes com ferramentas"), destaque("2024"), fundo, cenario] },
  { id: "diagrama-ciclo", segundos: 6.5, descricao: "Etapas em volta de um círculo que se fecha.", quando: "O fim alimenta o começo.", limites: "3 a 6 etapas de até 22 letras.",
    variaveis: [...cab("Cada volta melhora a próxima"), texto("etapas", "Etapas: a; b; c", "Medir; Aprender; Ajustar; Publicar"), texto("centro", "Texto no centro", "Uma semana", 24), destaque(""), fundo, cenario] },
  { id: "diagrama-arvore", segundos: 6.5, descricao: "Uma raiz que se abre em ramos.", quando: "Hierarquia, decisão ou divisão de um todo.", limites: "2 a 4 ramos (3 no vertical), com até 3 folhas cada.",
    variaveis: [...cab("Quem cuida de quê"), texto("raiz", "Raiz", "Agente", 22), texto("ramos", "Ramos: nome: folha, folha; …", "Memória: curto prazo, longo prazo; Ferramentas: busca, código; Controle: limites, revisão"), fundo, cenario] },
  { id: "diagrama-rede-neural", segundos: 6.5, descricao: "Camadas de neurônios com o sinal passando.", quando: "Explicar redes, camadas e propagação.", limites: "2 a 6 camadas de até 8 neurônios.",
    variaveis: [...cab("O sinal atravessa as camadas"), texto("camadas", "Neurônios por camada: 3/5/5/2", "4/6/6/3", 20), texto("nomes", "Nomes das camadas (vazio = sem)", "Entrada; Oculta 1; Oculta 2; Saída"), fundo, cenario] },
  { id: "diagrama-matriz", segundos: 6, descricao: "Itens posicionados em dois eixos, em quatro quadrantes.", quando: "Prioridade, esforço e impacto, posicionamento.", limites: "2 a 8 itens; posição de 0 a 100.",
    variaveis: [...cab("Comece pelo canto de cima"), texto("eixoX", "Eixo x", "Esforço", 22), texto("eixoY", "Eixo y", "Impacto", 22), texto("itens", "Itens: nome:x/y; …", "Busca:22/82; Relatório:70/74; Tema novo:38/28; Migração:84/38"), destaque("Busca"), fundo, cenario] },
  { id: "diagrama-funil", segundos: 6, descricao: "Etapas que estreitam, com a taxa entre elas.", quando: "Onde as pessoas ficam pelo caminho.", limites: "2 a 5 etapas em ordem decrescente.",
    variaveis: [...cab("A maior perda está no cadastro"), texto("dados", "Etapas: nome:valor; …", "Visitas:12000; Cadastros:2400; Testes:1500; Assinaturas:620"), destaque("Cadastros"), fonte, fundo, cenario] },
];

const conteudo = [
  { id: "conteudo-lista", segundos: 6, descricao: "Itens que entram um a um; o anterior recua.", quando: "Resumo, passos ou agenda.", limites: "1 a 6 itens de até 60 letras.",
    variaveis: [...cab("Três coisas antes de publicar"), texto("itens", "Itens: a; b; c", "Conferir os números na fonte; Assistir uma vez sem som; Ler o título em voz alta"), opcao("marca", "Marca", "numero", [["numero", "Número"], ["ponto", "Traço"], ["feito", "Feito"]]), num("ritmo", "Segundos entre itens", 0.9, 0.2, 10), fundo, cenario] },
  { id: "conteudo-codigo", segundos: 7, descricao: "Bloco de código com cores de sintaxe e foco em linhas.", quando: "Mostrar código sem gravar a tela.", limites: "1 a 14 linhas; até 64 letras por linha (34 no vertical).",
    variaveis: [...cab("A repetição sai do caminho"), texto("codigo", "Código (\\n separa linhas)", "def media(notas):\n    if not notas:\n        return 0\n    total = sum(notas)\n    return total / len(notas)\n\nprint(media([8, 9, 10]))"), texto("arquivo", "Nome do arquivo", "media.py", 32), texto("foco", "Linhas em foco (ex.: 2-3)", "2-3", 12), fundo, cenario] },
  { id: "conteudo-terminal", segundos: 6.5, descricao: "Terminal com comando e resposta, linha a linha.", quando: "Mostrar um comando e o que ele devolve.", limites: "1 a 12 linhas; comando começa com $.",
    variaveis: [...cab(""), texto("linhas", "Linhas (\\n separa; $ = comando; + = sucesso; ! = erro)", "$ npm test\n  38 arquivos, 412 testes\n+ tudo passou\n$ git push\n+ develop atualizada"), texto("nome", "Título da janela", "terminal", 32), num("ritmo", "Segundos entre linhas", 0.6, 0.1, 10), fundo, cenario] },
  { id: "conteudo-tabela", segundos: 6, descricao: "Tabela com uma linha em destaque.", quando: "Comparar opções em poucos critérios.", limites: "2 a 5 colunas (3 no vertical); 1 a 6 linhas.",
    variaveis: [...cab("O menor ganhou no custo"), texto("colunas", "Colunas: a; b; c", "Modelo; Acerto; Custo"), texto("linhas", "Linhas: a/b/c; …", "Grande/94%/R$ 12; Médio/91%/R$ 4; Pequeno/89%/R$ 1"), texto("destaque", "Primeira célula da linha em destaque", "Pequeno", 30), fonte, fundo, cenario] },
  { id: "conteudo-conversa", segundos: 7, descricao: "Balões de conversa entre duas partes.", quando: "Pergunta e resposta, pedido a um assistente.", limites: "1 a 5 falas de até 110 letras.",
    variaveis: [...cab(""), texto("falas", "Falas (\\n separa; > = resposta)", "O que mudou desde ontem?\n> Dois testes novos e uma correção no login.\nPode publicar?\n> Pode. Os testes passaram e a revisão foi feita."), num("ritmo", "Segundos entre falas", 1.2, 0.3, 10), fundo, cenario] },
];

const acoes = [["parado", "Parado"], ["acenar", "Acenar"], ["apontar", "Apontar"], ["mostrar", "Mostrar"], ["pensar", "Pensar (com balão)"], ["falar", "Falar"], ["comemorar", "Comemorar"], ["recusar", "Recusar"], ["cobrir", "Cobrir a boca"], ["segurar", "Segurar um objeto"]];
const expressoes = [["neutro", "Neutro"], ["alegria", "Alegria"], ["duvida", "Dúvida"], ["surpresa", "Surpresa"], ["alivio", "Alívio"], ["medo", "Medo"], ["raiva", "Raiva"], ["tristeza", "Tristeza"], ["orgulho", "Orgulho"], ["neutra", "Neutra (antigo)"], ["feliz", "Feliz (antigo)"], ["preocupada", "Preocupada (antigo)"]];
const variantes = [["bia", "Bia, cachos"], ["amina", "Amina, véu"], ["caio", "Caio, topete e óculos"], ["cida", "Cida, coque e óculos"], ["davi", "Davi, raspado e barba"], ["igor", "Igor, boné"], ["jonas", "Jonas, terno e barba grisalha"], ["lia", "Lia, rabo de cavalo"], ["malu", "Malu, tranças"], ["nara", "Nara, turbante"], ["otto", "Otto, calvo e bigode"], ["rafa", "Rafa, cabelo alto"], ["raul", "Raul, capuz (vilão)"], ["sofia", "Sofia, cabelo longo e jaleco"], ["teca", "Teca, criança"], ["yuki", "Yuki, chanel com franja"], ["luiz", "Luiz, cabelo curto e barba"], ["iara", "Iara, cabelo liso longo"], ["zeca", "Zeca, crespo e barba brancos"], ["nico", "Nico, criança"], ["robo", "Robô"], ["a", "Antigo a (Lia)"], ["b", "Antigo b (Cida)"], ["c", "Antigo c (Bia)"], ["d", "Antigo d (Davi)"]];
const traje = opcao("traje", "Roupa", "proprio", [["proprio", "Do personagem"], ["camiseta", "Camiseta"], ["listrada", "Camiseta listrada"], ["camisa", "Camisa"], ["cardigan", "Cardigã"], ["sueter", "Suéter"], ["moletom", "Moletom"], ["blazer", "Blazer"], ["jaqueta", "Jaqueta"], ["jaleco", "Jaleco"], ["suspensorio", "Suspensório"], ["jardineira", "Jardineira"]]);
const corRoupa = (id, label, padrao) => opcao(id, label, padrao, [["propria", "Do personagem"], ["violeta", "Violeta"], ["menta", "Menta"], ["azul", "Azul"], ["ambar", "Âmbar"], ["neutro", "Neutro"]]);
const personagens = [
  { id: "personagem", segundos: 6, descricao: "Uma pessoa do elenco (da cintura para cima) ou o robô, com ação, expressão e fala em legenda.", quando: "Dar rosto a quem usa, pergunta ou decide.", limites: "Fala de até 90 letras. Balão só na ação pensar.",
    variaveis: [opcao("variante", "Quem", "bia", variantes), opcao("acao", "Ação", "acenar", acoes), opcao("expressao", "Expressão", "alegria", expressoes), traje, corRoupa("cor", "Cor da roupa", "propria"), texto("fala", "Fala em legenda (vazio = sem fala)", "Oi! Vamos ver como isso funciona.", 90), opcao("lado", "Posição", "esquerda", [["esquerda", "Esquerda"], ["centro", "Centro"], ["direita", "Direita"]]), opcao("pensamento", "Figura no balão (ação pensar)", "duvida", [["duvida", "Dúvida"], ["ideia", "Ideia"], ["alerta", "Alerta"], ["coracao", "Coração"]]), opcao("objeto", "Objeto na mão (ação segurar)", "celular", [["celular", "Celular"], ["livro", "Livro"], ["lampada", "Lâmpada"], ["cafe", "Café"], ["chave", "Chave"], ["moeda", "Moeda"], ["lupa", "Lupa"], ["caixa", "Caixa"]]), texto("tracos", "Outros traços (vazio = os da pessoa): pele:escura; cabelo:cobre; penteado:coque; oculos:redondo", "", 120), texto("outro", "Outro lado da mesma pessoa (vazio = um lado só): expressao:alegria; traje:blazer; quem:cida", "", 120), opcao("costura", "O que a linha entre os lados conta", "escolha", [["escolha", "Tensão"], ["perigo", "Ruptura"], ["real", "Decisão"], ["ok", "Resolução"]]), fundo, cenario] },
  { id: "personagem-dialogo", segundos: 9, descricao: "Duas figuras conversam; quem fala gesticula, a outra escuta e a fala vira legenda.", quando: "Pergunta e resposta com cara de gente.", limites: "1 a 4 falas de até 80 letras.",
    variaveis: [opcao("quemA", "Quem está à esquerda", "cida", variantes), opcao("quemB", "Quem está à direita", "robo", variantes), corRoupa("corA", "Cor da esquerda", "propria"), corRoupa("corB", "Cor da direita", "propria"), texto("falas", "Falas (\\n separa; > = direita)", "Você lembra do que combinamos?\n> Lembro. Está na memória do projeto.\nEntão pode continuar."), num("ritmo", "Segundos por fala", 2.6, 1, 12), fundo, cenario] },
  { id: "personagem-mesa", segundos: 6, descricao: "Uma figura trabalha no computador, com o resultado ao lado.", quando: "Cena de trabalho, estudo ou programação.", limites: "Até 4 avisos de até 30 letras.",
    variaveis: [opcao("variante", "Quem", "davi", variantes), opcao("expressao", "Expressão", "neutro", expressoes), traje, corRoupa("cor", "Cor da roupa", "propria"), texto("avisos", "Avisos que sobem da tela: a; b", "Lendo o repositório; Rodando os testes; Tudo passou"), fundo, cenario] },
  { id: "personagem-jornada", segundos: 8, descricao: "Uma figura de corpo inteiro caminha da esquerda para a direita por etapas.", quando: "Percurso de quem aprende, compra ou usa.", limites: "2 a 4 etapas de até 20 letras.",
    variaveis: [...cab("O caminho de quem começa"), opcao("variante", "Quem", "lia", variantes), traje, corRoupa("cor", "Cor da roupa", "propria"), texto("etapas", "Etapas: a; b; c", "Descobre; Testa; Adota"), fundo, cenario] },
  { id: "personagem-grupo", segundos: 6, descricao: "Uma multidão em que parte se destaca.", quando: "Transformar uma proporção em gente.", limites: "5 a 100 pessoas.",
    variaveis: [...cab("3 em cada 10 desistem no primeiro dia"), num("total", "Pessoas", 10, 5, 100), num("destacadas", "Em destaque", 3, 0, 100), texto("legenda", "Leitura", "desistem no primeiro dia", 50), fonte, fundo, cenario] },
];

const textos = [
  { id: "texto-linhas", segundos: 4.5, descricao: "Linhas sobem por trás de uma máscara, uma por vez.", quando: "Frase de abertura ou virada.", limites: "Até 90 letras.",
    variaveis: [texto("texto", "Frase", "Menos esforço. Mais padrão. Nenhum quadro quebrado.", 90), opcao("alinhar", "Alinhamento", "inicio", [["inicio", "Início"], ["centro", "Centro"]]), fundo, cenario] },
  { id: "legenda-impacto", segundos: 4, descricao: "Legenda grande, de 2 a 4 palavras por vez, com contorno e uma palavra em cor.", quando: "Dar força à frase que está sendo dita, sobretudo no vertical.", limites: "De 2 a 4 palavras por bloco. Com o .words.json, cada palavra aparece quando é dita. Fica entre 66% e 78% da altura no vertical.",
    variaveis: [texto("texto", "Legenda (2 a 4 palavras)", "Calor é o inimigo", 60), texto("destaque", "Palavra em cor (vazio = a maior)", "Calor", 30), opcao("cor", "Cor da palavra", "alerta", [["alerta", "Ouro"], ["escolha", "Violeta"], ["real", "Laranja"], ["ok", "Verde"], ["perigo", "Vermelho"], ["info", "Azul"]]), texto("palavras", "Transcrição: conteúdo do .words.json (opcional)", ""), num("desde", "Começo da cena na narração, em segundos", 0, 0, 7200), sim("fundo", "Com cenário atrás (desligue para sobrepor a um vídeo)", false), cenario] },
  { id: "texto-destaque", segundos: 4.5, descricao: "Um trecho da frase recebe a marca violeta.", quando: "Uma palavra carrega a mensagem.", limites: "Até 110 letras; o trecho precisa estar na frase.",
    variaveis: [texto("texto", "Frase", "O que é padrão a máquina repete sem errar.", 110), texto("trecho", "Trecho em destaque", "repete sem errar", 40), fundo, cenario] },
  { id: "texto-contorno", segundos: 4, descricao: "Palavra grande em contorno que se preenche.", quando: "Uma palavra só, como capítulo ou virada.", limites: "Até 16 letras.",
    variaveis: [texto("texto", "Palavra", "Padrão", 16), texto("apoio", "Linha de apoio", "o que sobra quando o improviso sai", 60), fundo, cenario] },
  { id: "texto-troca", segundos: 6.5, descricao: "Uma frase fixa em que a última palavra troca.", quando: "Mostrar várias possibilidades da mesma ideia.", limites: "2 a 6 palavras de até 18 letras.",
    variaveis: [texto("inicio", "Parte fixa", "Um sistema para", 34), texto("palavras", "Palavras: a; b; c", "gráficos; personagens; transições; vídeos inteiros"), num("ritmo", "Segundos por palavra", 1.2, 0.5, 6), fundo, cenario] },
];

const telas = [
  { id: "tela-painel", segundos: 6, descricao: "Painel que ocupa parte do quadro e deixa a gravação visível.", quando: "Explicar por cima de um vídeo.", limites: "Até 4 itens de até 48 letras.",
    variaveis: [opcao("parte", "Tamanho do painel", "terco", [["metade", "Metade"], ["terco", "Um terço"], ["dois-tercos", "Dois terços"]]), opcao("lado", "Lado", "direita", [["direita", "Direita"], ["esquerda", "Esquerda"]]), texto("titulo", "Título", "O que observar", 44), texto("itens", "Itens: a; b; c", "O contador no topo; A cor que muda; O aviso no fim"), num("ritmo", "Segundos entre itens", 0.8, 0.1, 10)] },
  { id: "tela-moldura", segundos: 6, descricao: "Moldura para a câmera num canto, com nome.", quando: "Pessoa falando sobre a tela gravada.", limites: "Ponha o <video> sob a moldura, na mesma posição.",
    variaveis: [opcao("canto", "Canto", "baixo-direita", [["baixo-direita", "Embaixo à direita"], ["baixo-esquerda", "Embaixo à esquerda"], ["cima-direita", "Em cima à direita"], ["cima-esquerda", "Em cima à esquerda"]]), num("largura", "Largura (% do quadro)", 30, 12, 60), opcao("forma", "Forma", "retangulo", [["retangulo", "Retângulo"], ["circulo", "Círculo"]]), texto("nome", "Nome (vazio = sem)", "Convidada", 28)] },
];

const efeitos = [
  { id: "fundo-pontos", segundos: 8, descricao: "Malha de pontos que respira devagar.", quando: "Fundo sob texto ou gráfico.", limites: "Decorativo, sem texto.",
    variaveis: [num("intensidade", "Intensidade (%)", 85, 10, 100), fundo, cenario] },
  { id: "fundo-ondas", segundos: 8, descricao: "Linhas finas que ondulam da esquerda para a direita.", quando: "Fundo de abertura, áudio ou sinal.", limites: "Decorativo, sem texto.",
    variaveis: [num("linhas", "Linhas", 14, 4, 30), num("intensidade", "Intensidade (%)", 85, 10, 100), fundo, cenario] },
  { id: "fundo-particulas", segundos: 8, descricao: "Partículas que derivam e se ligam às vizinhas.", quando: "Fundo de tecnologia, dados ou rede.", limites: "Decorativo, sem texto.",
    variaveis: [num("quantidade", "Partículas", 60, 10, 140), num("intensidade", "Intensidade (%)", 85, 10, 100), fundo, cenario] },
  { id: "efeito-holofote", segundos: 4, descricao: "Escurece o quadro e deixa uma região acesa.", quando: "Guiar o olhar numa gravação de tela.", limites: "Posição em % do quadro.",
    variaveis: [num("x", "Centro x (%)", 62, 0, 100), num("y", "Centro y (%)", 40, 0, 100), num("largura", "Largura (%)", 30, 5, 100), num("altura", "Altura (%)", 24, 5, 100), opcao("forma", "Forma", "retangulo", [["retangulo", "Retângulo"], ["circulo", "Elipse"]]), texto("rotulo", "Rótulo", "É aqui que muda", 40)] },
  { id: "efeito-marcacao", segundos: 3, descricao: "Círculo, sublinhado, seta ou xis desenhado sobre a imagem.", quando: "Anotar uma gravação ou um gráfico.", limites: "Posição em % do quadro.",
    variaveis: [opcao("tipo", "Tipo", "circulo", [["circulo", "Círculo"], ["sublinhado", "Sublinhado"], ["seta", "Seta"], ["xis", "Xis"]]), num("x", "Centro x (%)", 50, 0, 100), num("y", "Centro y (%)", 50, 0, 100), num("largura", "Largura (%)", 24, 2, 100), num("altura", "Altura (%)", 20, 2, 100), texto("rotulo", "Rótulo (vazio = sem)", "", 36)] },
  { id: "efeito-ordem", segundos: 5, descricao: "Pontos soltos que se organizam numa grade.", quando: "Do caos ao padrão; abertura de ideia.", limites: "Frase de até 40 letras.",
    variaveis: [texto("texto", "Frase", "Dar forma à tensão", 40), fundo, cenario] },
  { id: "efeito-onda-sonora", segundos: 6, descricao: "Barras de áudio que pulsam por semente, sem ler o som.", quando: "Voz, podcast ou narração sem imagem.", limites: "Ilustrativo: não mede o áudio real.",
    variaveis: [num("barras", "Barras", 48, 12, 90), texto("rotulo", "Rótulo", "Ouvindo", 40), fundo, cenario] },
  { id: "efeito-confirmacao", segundos: 3.5, descricao: "Círculo e visto que se desenham: algo se tornou real.", quando: "Concluído, publicado ou aprovado. Usa o laranja: uma vez por peça.", limites: "Até 36 letras.",
    variaveis: [texto("texto", "Texto", "Publicado", 36), fundo, cenario] },
];

const tresD = [
  { id: "cena-3d-cubo", segundos: 7, descricao: "Blocos soltos se encaixam num cubo; um deles é a escolha.", quando: "Partes que formam um sistema.", limites: "2 a 5 blocos por lado.",
    variaveis: [...cab("Peças pequenas, um sistema só"), num("lado", "Blocos por lado", 3, 2, 5), fundo, cenario] },
  { id: "cena-3d-camadas", segundos: 7, descricao: "Placas empilhadas que se separam, cada uma com seu nome.", quando: "Arquitetura em camadas.", limites: "2 a 6 camadas de até 26 letras, de cima para baixo.",
    variaveis: [...cab("O que há por baixo da tela"), texto("camadas", "Camadas, de cima para baixo: a; b", "Interface; Agente; Memória; Infraestrutura"), destaque("Memória"), fundo, cenario] },
  { id: "cena-3d-globo", segundos: 7, descricao: "Globo de pontos com arcos que saem de um lugar.", quando: "Alcance, rede ou conexão entre lugares.", limites: "1 a 6 lugares; o primeiro é a origem. Sem mapa de países.",
    variaveis: [...cab("Um servidor, quatro continentes"), texto("lugares", "Lugares: nome:lat/lon; …", "São Paulo:-23,5/-46,6; Nova York:40,7/-74; Lisboa:38,7/-9,1; Lagos:6,5/3,4"), fundo, cenario] },
  { id: "cena-3d-barras", segundos: 7, descricao: "Barras com volume que crescem do chão.", quando: "Impacto com poucos números. Para comparar com precisão, use grafico-barras.", limites: "2 a 6 itens, sem negativos.",
    variaveis: [...cab("Cada versão dobrou a anterior"), texto("dados", "Dados: rótulo:valor; …", "v1:12; v2:25; v3:49; v4:98"), destaque("v4"), ...unidade("", ""), fonte, fundo, cenario] },
  { id: "cena-3d-superficie", segundos: 7, descricao: "Superfície z = f(x, y) em malha.", quando: "Função de perda, relevo ou matemática.", limites: "Expressão com x e y, no intervalo de −3 a 3.",
    variaveis: [...cab("Treinar é descer este vale"), texto("expressao", "z em função de x e y", "(x^2+y^2)/6 - 1.2*exp(-((x-1)^2+(y+1)^2)) + 0.4*sen(2*x)", 90), fundo, cenario] },
  { id: "cena-3d-nuvem", segundos: 7, descricao: "Pontos dispersos que se agrupam por assunto.", quando: "Embeddings, busca por significado e grupos.", limites: "2 a 5 grupos. Posições ilustrativas.",
    variaveis: [...cab("Significados parecidos ficam perto"), texto("grupos", "Grupos: a; b; c", "Animais; Veículos; Comidas"), num("pontos", "Pontos por grupo", 40, 8, 90), fundo, cenario] },
  { id: "cena-3d-cartao", segundos: 5.5, descricao: "Cartão que gira e mostra o outro lado.", quando: "Pergunta e resposta, mito e fato.", limites: "Até 60 letras por lado.",
    variaveis: [texto("rotuloFrente", "Rótulo da frente", "Pergunta", 20), texto("frente", "Frente", "Quanto padrão um vídeo precisa?", 60), texto("rotuloVerso", "Rótulo do verso", "Resposta", 20), texto("verso", "Verso", "O bastante para ninguém notar.", 60), num("virar", "Instante em que vira (s)", 2.4, 0.8, 30), fundo, cenario] },
];

const transicoes = [
  { id: "transicao-iris", segundos: 1.2, descricao: "Um círculo fecha sobre a cena e abre na próxima.", quando: "Fechar um assunto num ponto.", limites: "Corte no meio.", variaveis: [num("x", "Centro x (%)", 50, 0, 100), num("y", "Centro y (%)", 50, 0, 100)] },
  { id: "transicao-persiana", segundos: 1.2, descricao: "Faixas verticais cobrem e descobrem, da esquerda para a direita.", quando: "Mudar de bloco dentro do mesmo tema.", limites: "Corte no meio.", variaveis: [num("faixas", "Faixas", 6, 3, 12)] },
  { id: "transicao-mosaico", segundos: 1.2, descricao: "Quadrados cobrem o quadro em onda e saem do mesmo jeito.", quando: "Passagem para dados, código ou tecnologia.", limites: "Corte no meio.", variaveis: [num("colunas", "Colunas", 12, 4, 20)] },
  { id: "transicao-pilha", segundos: 1.2, descricao: "Três painéis em tons passam em sequência.", quando: "Entrar numa nova parte do vídeo.", limites: "Corte no meio.", variaveis: [] },
  { id: "transicao-dobra", segundos: 1.2, descricao: "Duas metades se fecham em perspectiva e se abrem.", quando: "Virada de capítulo com profundidade.", limites: "Corte no meio.", variaveis: [] },
  { id: "transicao-varredura", segundos: 1.2, descricao: "Uma borda macia atravessa o quadro.", quando: "Passagem suave no mesmo ritmo.", limites: "Corte no meio.", variaveis: [] },
];

const opcional = (id, label) => texto(id, `${label} (vazio = padrão do objeto)`, "");
const doCatalogo = (exemplo) => [texto("objeto", "Id do catálogo", exemplo, 80), opcional("texto", "Texto"), opcional("valor", "Número"), opcao("tema", "Tema", "papel", [["papel", "Papel"], ["noite", "Noite"], ["violeta", "Violeta"]]), opcional("traco", "Traço: castor, linha, gravura, liso…"),
  texto("cores", "Cores: papel:cor; papel:cor", ""), sim("fundo", "Fundo do tema (desligue para sobrepor)", true), num("velocidade", "Velocidade", 1, 0.1, 5), sim("repetir", "Repetir até o fim da cena", false), texto("imagemA", "Imagem A (transições)", ""), texto("imagemB", "Imagem B (transições)", "")];
const objetosDoCatalogo = [
  { id: "objeto-3d", segundos: 4, descricao: "Um objeto 3D do catálogo, animado.", quando: "Mostrar uma coisa: peça, ferramenta, símbolo ou cenário.", limites: "Um objeto por cena; para usar outro, copie a composição com outro id.",
    variaveis: [...doCatalogo("3d-geral-lampada"), opcional("giro", "Giro em graus"), opcional("inclinacao", "Altura da câmera em graus"), num("aproximar", "Aproximação", 1, 0.2, 5), opcional("quem", "Pessoa do elenco"), opcional("expressao", "Expressão da pessoa"), opcional("traje", "Roupa da pessoa")] },
  { id: "elemento-2d", segundos: 4, descricao: "Um elemento 2D do catálogo, animado.", quando: "Texto, gráfico, esquema ou marcação em estilo plano.", limites: "Um elemento por cena; para usar outro, copie a composição com outro id.",
    variaveis: doCatalogo("2d-geral-titulo-cinetico") },
];

export const pecas = Object.freeze([
  ...[["graficos", graficos], ["diagramas", diagramas], ["conteudo", conteudo], ["personagens", personagens], ["texto", textos], ["telas", telas], ["efeitos", efeitos], ["3d", tresD], ["objetos", objetosDoCatalogo], ["transicoes", transicoes]]
    .flatMap(([categoria, itens]) => itens.map((p) => ({ categoria, ...p }))),
]);

const arquivosDeCenario = ["inteiro-cenarios.js", "inteiro-cenarios-planos.js", "inteiro-cenarios-mundos.js", "inteiro-cenarios-historias.js"];
/** Arquivos do runtime, na ordem de carga. */
export const arquivos = Object.freeze(["inteiro-motion.tokens.js", "inteiro-motion.js", "inteiro-pecas.js", ...arquivosDeCenario, ...[...new Set(pecas.map((p) => p.categoria))].map((c) => `inteiro-${c}.js`)]);

/**
 * Exemplos de cena contínua. O desenho é código, e não variáveis: copie a composição com outro id e reescreva a cena.
 * objetos lista os itens do catálogo que a cena usa, para o index.html carregar os arquivos certos.
 */
export const cenasContinuas = Object.freeze([
  { id: "cena-continua", categoria: "cena", segundos: 14, dimensao: "2d", objetos: ["2d-geral-cadeado"], variaveis: [],
    descricao: "Exemplo de cena contínua 2D: pedido, resposta e recusa entre duas caixas, no tempo da narração.",
    quando: "Explicação em que as mesmas coisas ficam na tela e mudam conforme a fala.",
    limites: "O roteiro é código: copie com outro id e reescreva. Até cerca de 8 elementos visíveis ao mesmo tempo." },
  { id: "cena-continua-3d", categoria: "cena", segundos: 14, dimensao: "3d", objetos: ["3d-geral-cadeado"], variaveis: [],
    descricao: "O mesmo exemplo de cena contínua no palco 3D, com câmera em perspectiva e objetos do catálogo.",
    quando: "Quando profundidade ajuda a separar o que está perto do que está longe.",
    limites: "Só itens 3d- no mundo; os 2d- entram com fixo. Giro da câmera de -40 a 40 graus." },
  { id: "cena-placa-de-video", categoria: "cena", segundos: 27, dimensao: "2d", objetos: ["3d-tecnologia-placa-de-video"], variaveis: [],
    descricao: "Short vertical pronto: por que a placa de vídeo esquenta. Um objeto aberto por partes, com rótulo, medidor, fluxo de ar e legenda de impacto.",
    quando: "Explicar como uma coisa funciona por dentro, do todo ao detalhe e de volta.",
    limites: "Feito em 1080 × 1920. O objeto precisa ter partes com nome; o número do medidor vem da sua fonte." },
]);

const doTema = (id, dimensao) => { const inteiro = /^[23]d-/.test(id) ? id : `${dimensao}-${id}`, [d, tema] = inteiro.split("-"); return arquivosDoObjeto({ id: inteiro, dimensao: d, tema }); };
/** Arquivos que uma cena contínua carrega além dos de `arquivos`, na ordem. O palco 3D pede o motor 3D mesmo sem objetos, e um cenário 3d- pede o Three.js. */
export function arquivosDaCena({ dimensao = "2d", objetos = [], cenario3d = false } = {}) {
  const motor = dimensao === "3d" ? arquivosDeObjeto["3d"].filter((a) => !/objetos\/(3d-|castor)/.test(a)) : [];
  return ["inteiro-fala.js", "inteiro-cena.js", "inteiro-cena-partes.js", "inteiro-mecanismos.js", "inteiro-cena-graficos.js", "inteiro-modelos.js", ...new Set([...motor, ...objetos.flatMap((id) => doTema(id, dimensao)), ...(cenario3d ? arquivosDoCenario3d : [])]), ...(dimensao === "3d" ? ["inteiro-cena-3d.js"] : [])];
}

const attr = (valor) => JSON.stringify(valor).replaceAll("&", "&amp;").replaceAll("'", "&#39;");

/** HTML de uma composição do kit. `id` permite repetir a mesma peça num vídeo com outro nome. */
export function composicaoHtml(peca, id = peca.id) {
  const seg = String(peca.segundos).replace(".", ",");
  return `<template>
  <style>
    #root { position: absolute; inset: 0; }
    #${id}-palco { position: absolute; inset: 0; }
  </style>
  <!-- ${peca.descricao} ${seg} s. Quando: ${peca.quando} Limites: ${peca.limites}
       Gerado de packages/motion/src/pecas.js. Não editar: mude as variáveis no index.html. -->
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080"
    data-composition-variables='${attr(peca.variaveis)}'>
    <div id="${id}-palco" data-in-quadro-inteiro></div>
  </div>
  <script>
    window.__timelines["${id}"] = window.InteiroPecas.montar("${peca.id}", "#${id}-palco", window.__hyperframes.getVariables());
  </script>
</template>
`;
}

/**
 * index.html de um vídeo a partir de uma lista de cenas em sequência.
 * cenas: [{ peca, id?, segundos?, valores?, inicio?, faixa? }]. Transições se sobrepõem ao corte.
 */
export function indiceHtml(cenas, formato = { width: 1920, height: 1080 }) {
  let t = 0;
  const vistos = new Set();
  const partes = cenas.map((cena) => {
    const p = cena.peca, id = cena.id ?? p.id;
    if (vistos.has(id)) throw new Error(`O id "${id}" aparece duas vezes. Dê outro id à segunda cena.`);
    vistos.add(id);
    const s = cena.segundos ?? p.segundos, sobre = p.categoria === "transicoes";
    const inicio = cena.inicio ?? (sobre ? Math.max(0, t - s / 2) : t);
    if (!sobre && cena.inicio === undefined) t += s;
    const n = (v) => Math.round(v * 1000) / 1000;
    return `      <div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html"
        data-start="${n(inicio)}" data-duration="${n(s)}" data-track-index="${sobre ? 4 : cena.faixa ?? 1}" data-track-kind="graphics" data-width="${formato.width}" data-height="${formato.height}"${sobre ? ' style="z-index: 10"' : ""}
        data-variable-values='${attr(cena.valores ?? {})}'></div>`;
  });
  const total = Math.round(t * 1000) / 1000;
  // Só entram os arquivos do catálogo que as cenas usam (o Three.js pesa 600 KB).
  const catalogo = [...new Set(cenas.flatMap((c) => {
    if (c.peca.categoria === "cena") return arquivosDaCena({ dimensao: c.dimensao ?? c.peca.dimensao, objetos: c.objetos ?? c.peca.objetos });
    return c.peca.categoria === "objetos" ? doTema(c.valores?.objeto ?? c.peca.variaveis.find((v) => v.id === "objeto").default) : [];
  }))].sort((a, b) => (a === "inteiro-cena-3d.js") - (b === "inteiro-cena-3d.js"));
  // As pessoas das peças de personagem vêm do elenco, que carrega antes delas.
  const elenco = cenas.some((c) => c.peca.categoria === "personagens") ? ["objetos/paleta.js", "objetos/elenco.js"] : [];
  const scripts = [...new Set([...arquivos.flatMap((a) => (a === "inteiro-personagens.js" ? [...elenco, a] : [a])), ...catalogo])];
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${formato.width}, height=${formato.height}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <link rel="stylesheet" href="assets/inteiro-brand.css" />
${scripts.map((a) => `    <script src="assets/${a}"></script>`).join("\n")}
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${formato.width}px; height: ${formato.height}px; overflow: hidden; background: var(--in-color-background-canvas); }
      body { font-family: var(--in-font-family-sans); color: var(--in-color-text-primary); }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="${formato.width}" data-height="${formato.height}">
${partes.join("\n\n")}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
}
