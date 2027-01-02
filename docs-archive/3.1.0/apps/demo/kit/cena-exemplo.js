// Gerado por scripts/generate-motion.mjs a partir de packages/motion/hyperframes/compositions/cena-continua*.html. Não editar.
window.InteiroExemplos = {
  "2d": { segundos: 14, arquivos: ["inteiro-fala.js","inteiro-cena.js","inteiro-cena-partes.js","inteiro-mecanismos.js","inteiro-cena-graficos.js","inteiro-modelos.js","objetos/paleta.js","objetos/elenco.js","objetos/mapas.js","objetos/traco-2d.js","objetos/motor-2d.js","objetos/modelos-2d.js","objetos/2d-geral.js"], narracao() {
const cues = [
  { id: "f1", texto: "O aplicativo pede um dado ao banco.", inicio: 0.6, fim: 3.2 },
  { id: "f2", texto: "O banco confere a chave e responde.", inicio: 3.7, fim: 6.4 },
  { id: "f3", texto: "Sem a chave, o pedido é recusado.", inicio: 7, fim: 9.8 },
  { id: "f4", texto: "E tudo fica no registro.", inicio: 10.4, fim: 12.2 },
];
const palavras = [
  ["O", 0.6, 0.7], ["aplicativo", 0.72, 1.32], ["pede", 1.4, 1.7], ["um", 1.75, 1.85], ["dado", 1.9, 2.3], ["ao", 2.35, 2.45], ["banco", 2.5, 3.1],
  ["O", 3.7, 3.8], ["banco", 3.82, 4.2], ["confere", 4.3, 4.8], ["a", 4.82, 4.9], ["chave", 4.92, 5.35], ["e", 5.45, 5.55], ["responde", 5.6, 6.3],
  ["Sem", 7, 7.25], ["a", 7.27, 7.35], ["chave", 7.37, 7.9], ["o", 8.1, 8.2], ["pedido", 8.22, 8.7], ["é", 8.75, 8.85], ["recusado", 8.9, 9.7],
  ["E", 10.4, 10.5], ["tudo", 10.52, 10.9], ["fica", 10.95, 11.25], ["no", 11.28, 11.4], ["registro", 11.42, 12.1],
];
return { cues, palavras };
}, montar(cena) {
const em = (x, y, vx, vy) => (cena.vertical ? { x: vx, y: vy } : { x, y });

// O que existe na cena. Nada aparece até ser mostrado; visivel: true já está no quadro 0, que é a miniatura.
cena.caixa("app", { ...em(420, 400, 380, 400), titulo: "Aplicativo", texto: "precisa do dado", visivel: true });
cena.caixa("banco", { ...em(1500, 400, 380, 800), titulo: "Banco", texto: "guarda o dado" });
cena.seta("pede", { de: "app", ate: "banco", tipo: "pedido", texto: "pedido" });
cena.seta("responde", { de: "banco", ate: "app", tipo: "poder", cor: "ok", curva: 110 });
cena.seta("barra", { de: "app", ate: "banco", tipo: "recusa", texto: "sem chave" });
cena.ponto("dado", { r: 16 });
cena.objeto("cadeado", { ...em(1500, 200, 720, 800), w: 190, h: 170, objeto: "2d-geral-cadeado", t0: 1.2, parado: true });
cena.sinal("veredito", { ...em(1780, 400, 720, 600), tipo: "certo", tam: 110 });
cena.terminal("registro", { ...em(560, 800, 505, 1100), nome: "registro.log", linhas: ["$ ler dado --com-chave", "+ entregue", "! recusado: sem chave"] });
cena.contador("total", { ...em(1180, 800, 720, 400), valor: 0, rotulo: "pedidos" });
if (!cena.vertical) cena.barra("aceitos", { x: 1540, y: 800, w: 420, rotulo: "Aceitos", valor: 0, sufixo: "%" });

// Frase 1: o pedido vai.
cena.realcar("app", "f1:aplicativo", { por: 0.8 });
cena.mostrar(["banco", "cadeado"], "f1:pede");
cena.mostrar("pede", "f1:pede+0,2");
cena.viajar("dado", "pede", "f1:dado", { some: true });

// Frase 2: o objeto anda no relógio dele (1,2 s fechado, 4 s aberto); a resposta volta.
cena.realcar("banco", "f2:confere", { por: 1.2 });
cena.tempo("cadeado", 4, "f2:chave", { dur: 0.8 });
cena.mostrar("responde", "f2:responde");
cena.viajar("dado", "responde", "f2:responde+0,2", { some: true });
cena.mostrar("veredito", "f2:responde+0,4");
cena.escrever("app", { texto: "tem o dado" }, "f2:responde+0,2");
cena.mostrar(["registro", "total"], "f2:banco");
cena.linha("registro", [1, 2], "f2:confere", { intervalo: 1.3 });
cena.contar("total", 1, "f2:confere", { dur: 0.3 });

// Frase 3: mesmo caminho, outro fim. Cada coisa parte de onde está.
cena.esconder(["pede", "responde", "veredito"], "f3");
cena.tempo("cadeado", 1.2, "f3", { dur: 0.6 });
cena.escrever("app", { texto: "pede de novo" }, "f3:pedido");
cena.mostrar("barra", "f3:pedido");
cena.escrever("veredito", "errado", "f3:chave");
cena.mostrar("veredito", "f3:recusado");
cena.linha("registro", 3, "f3:recusado");
cena.contar("total", 2, "f3:recusado", { dur: 0.3 });

// Frase 4: a câmera desce até o registro e volta para o todo.
cena.camera("registro", "f4:tudo", { zoomMaximo: 1.6 });
cena.realcar("registro", "f4:registro");
if (!cena.vertical) { cena.mostrar("aceitos", "f2:banco"); cena.contar("aceitos", 100, "f2:responde"); cena.contar("aceitos", 50, "f3:recusado"); }
cena.camera("tudo", 12.4);

// Vídeo longo sai com .srt e sem legenda na imagem; o vertical leva a legenda falada.
if (cena.vertical) cena.legenda();
} },
  "3d": { segundos: 14, arquivos: ["inteiro-fala.js","inteiro-cena.js","inteiro-cena-partes.js","inteiro-mecanismos.js","inteiro-cena-graficos.js","inteiro-modelos.js","vendor/three.min.js","objetos/paleta.js","objetos/elenco.js","objetos/mapas.js","objetos/traco-3d.js","objetos/motor-3d.js","objetos/gente-3d.js","objetos/modelos-3d.js","objetos/modelos-tema-3d.js","objetos/principais-3d.js","objetos/3d-geral.js","inteiro-cena-3d.js"], narracao() {
const cues = [
  { id: "f1", texto: "O aplicativo pede um dado ao banco.", inicio: 0.6, fim: 3.2 },
  { id: "f2", texto: "O banco confere a chave e responde.", inicio: 3.7, fim: 6.4 },
  { id: "f3", texto: "Sem a chave, o pedido é recusado.", inicio: 7, fim: 9.8 },
  { id: "f4", texto: "E tudo fica no registro.", inicio: 10.4, fim: 12.2 },
];
const palavras = [
  ["O", 0.6, 0.7], ["aplicativo", 0.72, 1.32], ["pede", 1.4, 1.7], ["um", 1.75, 1.85], ["dado", 1.9, 2.3], ["ao", 2.35, 2.45], ["banco", 2.5, 3.1],
  ["O", 3.7, 3.8], ["banco", 3.82, 4.2], ["confere", 4.3, 4.8], ["a", 4.82, 4.9], ["chave", 4.92, 5.35], ["e", 5.45, 5.55], ["responde", 5.6, 6.3],
  ["Sem", 7, 7.25], ["a", 7.27, 7.35], ["chave", 7.37, 7.9], ["o", 8.1, 8.2], ["pedido", 8.22, 8.7], ["é", 8.75, 8.85], ["recusado", 8.9, 9.7],
  ["E", 10.4, 10.5], ["tudo", 10.52, 10.9], ["fica", 10.95, 11.25], ["no", 11.28, 11.4], ["registro", 11.42, 12.1],
];
return { cues, palavras };
}, montar(cena) {
const em = (x, y, vx, vy) => (cena.vertical ? { x: vx, y: vy } : { x, y });

// O que existe na cena. Nada aparece até ser mostrado; visivel: true já está no quadro 0, que é a miniatura.
cena.caixa("app", { ...em(420, 400, 380, 400), titulo: "Aplicativo", texto: "precisa do dado", visivel: true });
cena.caixa("banco", { ...em(1500, 400, 380, 800), titulo: "Banco", texto: "guarda o dado" });
cena.seta("pede", { de: "app", ate: "banco", tipo: "pedido", texto: "pedido" });
cena.seta("responde", { de: "banco", ate: "app", tipo: "poder", cor: "ok", curva: 110 });
cena.seta("barra", { de: "app", ate: "banco", tipo: "recusa", texto: "sem chave" });
cena.ponto("dado", { r: 16 });
cena.objeto("cadeado", { ...em(1500, 200, 720, 800), w: 190, h: 170, objeto: "3d-geral-cadeado", t0: 1.2, parado: true });
cena.sinal("veredito", { ...em(1780, 400, 720, 600), tipo: "certo", tam: 110 });
cena.terminal("registro", { ...em(560, 800, 505, 1100), nome: "registro.log", linhas: ["$ ler dado --com-chave", "+ entregue", "! recusado: sem chave"] });
cena.contador("total", { ...em(1180, 800, 720, 400), valor: 0, rotulo: "pedidos" });
if (!cena.vertical) cena.barra("aceitos", { x: 1540, y: 800, w: 420, rotulo: "Aceitos", valor: 0, sufixo: "%" });

// Frase 1: o pedido vai.
cena.realcar("app", "f1:aplicativo", { por: 0.8 });
cena.mostrar(["banco", "cadeado"], "f1:pede");
cena.mostrar("pede", "f1:pede+0,2");
cena.viajar("dado", "pede", "f1:dado", { some: true });

// Frase 2: o objeto anda no relógio dele (1,2 s fechado, 4 s aberto); a resposta volta.
cena.realcar("banco", "f2:confere", { por: 1.2 });
cena.tempo("cadeado", 4, "f2:chave", { dur: 0.8 });
cena.mostrar("responde", "f2:responde");
cena.viajar("dado", "responde", "f2:responde+0,2", { some: true });
cena.mostrar("veredito", "f2:responde+0,4");
cena.escrever("app", { texto: "tem o dado" }, "f2:responde+0,2");
cena.mostrar(["registro", "total"], "f2:banco");
cena.linha("registro", [1, 2], "f2:confere", { intervalo: 1.3 });
cena.contar("total", 1, "f2:confere", { dur: 0.3 });

// Frase 3: mesmo caminho, outro fim. Cada coisa parte de onde está.
cena.esconder(["pede", "responde", "veredito"], "f3");
cena.tempo("cadeado", 1.2, "f3", { dur: 0.6 });
cena.escrever("app", { texto: "pede de novo" }, "f3:pedido");
cena.mostrar("barra", "f3:pedido");
cena.escrever("veredito", "errado", "f3:chave");
cena.mostrar("veredito", "f3:recusado");
cena.linha("registro", 3, "f3:recusado");
cena.contar("total", 2, "f3:recusado", { dur: 0.3 });

// Frase 4: a câmera desce até o registro e volta para o todo.
cena.camera("registro", "f4:tudo", { zoomMaximo: 1.6 });
cena.realcar("registro", "f4:registro");
if (!cena.vertical) { cena.mostrar("aceitos", "f2:banco"); cena.contar("aceitos", 100, "f2:responde"); cena.contar("aceitos", 50, "f3:recusado"); }
cena.camera("tudo", 12.4);

// Vídeo longo sai com .srt e sem legenda na imagem; o vertical leva a legenda falada.
if (cena.vertical) cena.legenda();
} },
};
