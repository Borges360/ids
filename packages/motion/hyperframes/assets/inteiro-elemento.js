// INTEIRO Objetos — a forma simples de usar um item do catálogo numa página: um arquivo e uma lista de parâmetros.
//
//   <script src="assets/inteiro-elemento.js"></script>
//   <inteiro-objeto objeto="3d-geral-lampada" tema="noite"></inteiro-objeto>
//
// ou, por código:
//
//   const cena = InteiroObjeto.montar("#cena", { objeto: "3d-geral-lampada", tema: "noite" });
//   cena.atualizar({ tema: "papel" });   cena.pausar();   cena.destruir();
//
// Carrega sozinho só os arquivos que o item usa, acompanha o tamanho do elemento, para fora da tela e respeita quem pediu menos movimento.
// Em vídeo, use a composição do kit: lá o tempo é da linha do tempo, não do relógio.
(function (g) {
  "use strict";
  const base = {
    "3d": ["vendor/three.min.js", "objetos/paleta.js", "objetos/elenco.js", "objetos/mapas.js", "objetos/traco-3d.js", "objetos/motor-3d.js", "objetos/gente-3d.js", "objetos/modelos-3d.js", "objetos/modelos-tema-3d.js", "objetos/principais-3d.js"],
    "2d": ["objetos/paleta.js", "objetos/elenco.js", "objetos/mapas.js", "objetos/traco-2d.js", "objetos/motor-2d.js", "objetos/modelos-2d.js"],
  };
  const castor = { "3d": ["objetos/castor-poses.js", "objetos/castor-gestos.js", "objetos/castor.js"], "2d": ["objetos/castor-poses.js", "objetos/castor-gestos.js"] };
  /** Parâmetros aceitos. Os de número chegam como texto quando vêm de um atributo. */
  const PARAMETROS = ["objeto", "texto", "valor", "tema", "traco", "cores", "fundo", "velocidade", "proporcao", "giro", "inclinacao", "aproximar", "imagemA", "imagemB", "quem", "expressao", "traje", "repetir", "parado", "rotulo"];
  const NUMEROS = new Set(["valor", "velocidade", "proporcao", "giro", "inclinacao", "aproximar"]), LOGICOS = new Set(["fundo", "repetir", "parado"]);
  const PARADO = 0.6; // fração da animação mostrada a quem pediu menos movimento
  const erro = (m) => new Error(`INTEIRO Objeto: ${m}`);

  /** Arquivos que um item precisa, na ordem de carga. */
  function arquivos(id) {
    const [, d, tema] = /^(3d|2d)-([a-z]+)-./.exec(String(id)) || [];
    if (!d) throw erro(`"${id}" não é um id do catálogo. O formato é 3d-<tema>-<nome> ou 2d-<tema>-<nome>.`);
    return [...base[d], ...(tema === "castor" || id === "3d-geral-mascote" ? castor[d] : []), `objetos/${d}-${tema}.js`];
  }

  // ---------- Carga ----------
  const aqui = typeof document !== "undefined" && document.currentScript ? new URL(".", document.currentScript.src).href : null, carregados = new Map();
  function comScript(arquivo) {
    if (!aqui) return Promise.reject(erro("não sei onde estão os arquivos. Carregue assets/inteiro-elemento.js com <script src>, ou importe @inteiro/motion/elemento."));
    return new Promise((resolve, reject) => {
      const no = document.createElement("script"); no.src = aqui + arquivo; no.onload = resolve;
      no.onerror = () => { no.remove(); reject(erro(`o arquivo ${arquivo} não foi encontrado em ${aqui}.`)); };
      document.head.append(no);
    });
  }
  let carregador = g.InteiroObjetoCarregador || comScript; // a página pode definir o seu antes deste arquivo
  function carregar(arquivo) {
    if (!carregados.has(arquivo)) carregados.set(arquivo, Promise.resolve().then(() => carregador(arquivo)).catch((e) => { carregados.delete(arquivo); throw e; }));
    return carregados.get(arquivo);
  }
  /** A Recursive vem junto do kit. Se a página já a declarou, vale a da página. */
  function fonte() {
    if (!aqui || !document.fonts || [...document.fonts].some((f) => f.family.replace(/["']/g, "") === "Recursive")) return;
    [["latin", "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215"], ["latin-ext", "U+0100-02BA, U+1E00-1E9F, U+20A0-20AB, U+20AD-20C0"]].forEach(([n, unicodeRange]) =>
      document.fonts.add(new FontFace("Recursive", `url("${aqui}fonts/recursive-${n}-full-normal.woff2")`, { weight: "300 1000", unicodeRange })));
  }
  async function preparar(id) {
    const lista = arquivos(id); fonte();
    for (const a of lista) await carregar(a); // em ordem: cada arquivo usa o anterior
    const m = id[0] === "3" ? g.InteiroObjetos3D : g.InteiroObjetos2D;
    if (!m.registro[id]) throw erro(`o item "${id}" não existe no tema. Confira o id no catálogo.`);
    return m;
  }

  // ---------- Parâmetros ----------
  const lerCores = (v) => (typeof v !== "string" ? v : Object.fromEntries(v.split(";").map((p) => p.trim()).filter(Boolean).map((p) => { const i = p.indexOf(":"); if (i < 1) throw erro(`a cor "${p}" está fora do formato papel:cor.`); return [p.slice(0, i).trim(), p.slice(i + 1).trim()]; })));
  function ler(parametros) {
    const o = {};
    for (const [n, v] of Object.entries(parametros || {})) {
      if (!PARAMETROS.includes(n)) throw erro(`o parâmetro "${n}" não existe. Opções: ${PARAMETROS.join(", ")}.`);
      if (v === undefined || v === null || v === "") continue;
      if (NUMEROS.has(n)) { o[n] = typeof v === "string" && v.includes("/") ? Number(v.split("/")[0]) / Number(v.split("/")[1]) : Number(v); if (!Number.isFinite(o[n])) throw erro(`${n} precisa ser um número: "${v}".`); }
      else o[n] = LOGICOS.has(n) ? v !== false && v !== "false" && v !== "nao" && v !== "não" : n === "cores" ? lerCores(v) : v;
    }
    if (!o.objeto) throw erro("falta o parâmetro objeto, com o id de um item do catálogo.");
    if (o.proporcao !== undefined && !(o.proporcao > 0)) throw erro("proporcao precisa ser maior que zero, como 16/9.");
    return o;
  }

  // ---------- Montagem ----------
  /** Monta um item dentro de um elemento da página. Devolve o controle: pronto, atualizar, tocar, pausar, ir, destruir. */
  function montar(alvo, parametros) {
    const pai = typeof alvo === "string" ? document.querySelector(alvo) : alvo; if (!pai) throw erro(`o elemento "${alvo}" não está na página.`);
    let P = ler(parametros), motor = null, objeto = null, tela = null, agora = 0, antes = 0, quadro = 0, visivel = true, vivo = true, vez = 0, pedido = null;
    const calmo = g.matchMedia ? g.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false, addEventListener() {}, removeEventListener() {} };
    const instante = () => { const D = objeto.duracao; if (pedido === null && calmo.matches) return D * PARADO; return P.repetir === false ? Math.min(agora, D) : objeto.continuo ? agora : agora % D; };
    const anda = () => vivo && objeto && visivel && !P.parado && !calmo.matches && !(P.repetir === false && agora >= objeto.duracao);
    function pinta() { if (objeto && tela) motor.pintar(tela, objeto, instante()); }
    function passo(ms) { quadro = 0; if (!anda()) return; if (antes) agora += Math.min(0.1, (ms - antes) / 1000); antes = ms; pinta(); pede(); }
    function pede() { if (!quadro && anda()) quadro = requestAnimationFrame(passo); }
    function mede() {
      if (!tela) return; const w = pai.clientWidth || 640, prop = P.proporcao || 4 / 3; tela.style.aspectRatio = String(prop); if (tela.tagName !== "CANVAS") return;
      const k = Math.min(2, g.devicePixelRatio || 1), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round((w / prop) * k)); if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; pinta(); }
    }
    async function refaz() {
      const minha = ++vez, m = await preparar(P.objeto); await m.fontes; if (!vivo || minha !== vez) return;
      const { objeto: id, repetir, parado, rotulo, ...op } = P, novo = m.criar(id, op); await novo.pronto; if (!vivo || minha !== vez) { novo.destruir(); return; }
      if (objeto) objeto.destruir(); objeto = novo; motor = m; const tipo = id[0] === "3" ? "CANVAS" : "DIV";
      if (!tela || tela.tagName !== tipo) { if (tela) tela.remove(); tela = document.createElement(tipo); tela.style.cssText = "display:block;width:100%"; pai.append(tela); }
      if (rotulo) { tela.setAttribute("role", "img"); tela.setAttribute("aria-label", rotulo); tela.removeAttribute("aria-hidden"); } else { tela.removeAttribute("role"); tela.removeAttribute("aria-label"); tela.setAttribute("aria-hidden", "true"); }
      mede(); pinta(); pede();
    }
    const tamanho = g.ResizeObserver ? new ResizeObserver(mede) : null, janela = g.IntersectionObserver ? new IntersectionObserver((v) => { visivel = v[v.length - 1].isIntersecting; antes = 0; pede(); }) : null;
    const mudou = () => { antes = 0; pinta(); pede(); }; calmo.addEventListener("change", mudou); if (tamanho) tamanho.observe(pai); if (janela) janela.observe(pai);
    const controle = {
      /** Resolve quando o primeiro quadro está na tela. */ pronto: null,
      /** Troca só os parâmetros informados. */ atualizar(novos) { const outro = ler({ ...P, ...novos }); if (outro.objeto !== P.objeto) agora = 0; P = outro; controle.pronto = refaz(); return controle.pronto; },
      tocar() { P = { ...P, parado: false }; pedido = null; if (P.repetir === false && objeto && agora >= objeto.duracao) agora = 0; antes = 0; pede(); }, pausar() { P = { ...P, parado: true }; },
      /** Para num instante exato, em segundos. */ ir(t) { P = { ...P, parado: true }; agora = pedido = Math.max(0, Number(t) || 0); pinta(); },
      destruir() { vivo = false; cancelAnimationFrame(quadro); calmo.removeEventListener("change", mudou); if (tamanho) tamanho.disconnect(); if (janela) janela.disconnect(); if (objeto) objeto.destruir(); if (tela) tela.remove(); objeto = tela = null; },
      get duracao() { return objeto ? objeto.duracao : 0; },
    };
    controle.pronto = refaz(); return controle;
  }

  // ---------- <inteiro-objeto> ----------
  const atributo = (n) => n.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`), ATRIBUTOS = PARAMETROS.map(atributo);
  function definir() {
    if (typeof HTMLElement === "undefined" || !g.customElements || customElements.get("inteiro-objeto")) return;
    customElements.define("inteiro-objeto", class extends HTMLElement {
      static get observedAttributes() { return ATRIBUTOS; }
      /** O controle de montar(), para pausar, ir a um instante ou trocar parâmetros por código. */ get controle() { return this._controle || null; }
      _ler() { const o = {}; PARAMETROS.forEach((n, i) => { const v = this.getAttribute(ATRIBUTOS[i]); if (v !== null) o[n] = LOGICOS.has(n) && v === "" ? true : v; }); return o; }
      _falhou(e) { console.error(e); this.dispatchEvent(new CustomEvent("erro", { detail: e })); }
      _aplica() {
        this._espera = false; if (!this.isConnected) return;
        try { const o = this._ler(); if (this._controle) { const limpo = Object.fromEntries(PARAMETROS.map((n) => [n, undefined])); this._controle.atualizar({ ...limpo, ...o }).then(() => this._pronto(), (e) => this._falhou(e)); } else { this._controle = montar(this, o); this._controle.pronto.then(() => this._pronto(), (e) => this._falhou(e)); } } catch (e) { this._falhou(e); }
      }
      _pronto() { this.dispatchEvent(new CustomEvent("pronto")); }
      _agenda() { if (!this._espera) { this._espera = true; queueMicrotask(() => this._aplica()); } }
      connectedCallback() { if (!this.style.display) this.style.display = "block"; this._agenda(); }
      disconnectedCallback() { queueMicrotask(() => { if (!this.isConnected && this._controle) { this._controle.destruir(); this._controle = null; } }); }
      attributeChangedCallback() { if (this.isConnected) this._agenda(); }
    });
  }
  g.InteiroObjeto = Object.freeze({ montar, arquivos, parametros: Object.freeze([...PARAMETROS]), /** Para empacotadores: troca o modo de buscar cada arquivo. */ usarCarregador: (f) => { carregador = f; } });
  definir();
})(typeof window === "undefined" ? globalThis : window);
