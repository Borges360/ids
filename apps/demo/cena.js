// Catálogo de cena: monta a prévia só do que está na tela e a desmonta ao sair. Cada prévia 3D usa um contexto WebGL, que o navegador limita.
import { codigoDoExemplo, itensDaCena } from "./content/cena-catalogo.js";
import { itensAoVivo } from "./content/cena-gestos.js";

let observador = null;

export function bindCena(article) {
  observador?.disconnect();
  observador = null;
  const cartoes = [...article.querySelectorAll("[data-cena-item]")];
  if (!cartoes.length) return;
  const visiveis = new Set();
  const monta = (cartao) => {
    const palco = cartao.querySelector("[data-cena-palco]"), assunto = cartao.querySelector("[data-cena-assunto]")?.value ?? "0", dimensao = cartao.querySelector("[data-cena-dimensao]")?.value ?? "2d";
    const quadro = document.createElement("iframe");
    quadro.className = "in-mo-cena";
    quadro.tabIndex = -1;
    quadro.title = `${cartao.querySelector("h3").textContent} ${dimensao.toUpperCase()}`;
    quadro.src = new URL(`./kit/cena.html?palco=${dimensao}&item=${cartao.dataset.cenaItem}&assunto=${assunto}`, import.meta.url).href;
    palco.replaceChildren(quadro);
  };
  observador = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      const cartao = target.closest("[data-cena-item]");
      if (isIntersecting === visiveis.has(cartao)) continue;
      if (isIntersecting) { visiveis.add(cartao); monta(cartao); }
      else { visiveis.delete(cartao); target.querySelector("[data-cena-palco]").replaceChildren(); }
    }
  });
  for (const cartao of cartoes) {
    const item = [...itensDaCena, ...itensAoVivo].find((x) => x.item === cartao.dataset.cenaItem);
    observador.observe(cartao.querySelector(".in-mo-stage"));
    cartao.addEventListener("change", (evento) => {
      if (evento.target.matches("[data-cena-assunto]")) { const exemplo = item.exemplos[Number(evento.target.value)]; cartao.querySelector("details code").textContent = exemplo.roteiro ?? codigoDoExemplo(exemplo); }
      if (evento.target.matches("select") && visiveis.has(cartao)) monta(cartao);
    });
  }
}
