import { expect, test, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { arquivos } from "../../packages/motion/src/pecas.js";

// Toda transição serve deitada e em pé. Cada uma é montada como o HyperFrames monta: a raiz recebe em px o data-width/height
// dela mesma, e quem a contém tem o tamanho do vídeo. O GSAP do teste só anota os movimentos e põe a peça no instante do corte.
const KIT = new URL("../../packages/motion/hyperframes/", import.meta.url);
const TIPOS: Record<string, string> = { js: "text/javascript", css: "text/css" };
const ids = readdirSync(new URL("compositions/", KIT)).filter((f) => f.startsWith("transicao-")).map((f) => f.replace(/\.html$/, ""));
const duracoes = Object.fromEntries(JSON.parse(readFileSync(new URL("../kit.catalog.json", KIT), "utf8")).compositions.map((c: { id: string; seconds: number }) => [c.id, c.seconds]));

async function noCorte(page: Page, id: string, largura: number, altura: number) {
  await page.setViewportSize({ width: largura, height: altura });
  await page.goto("http://transicao.test/");
  for (const f of arquivos) await page.addScriptTag({ url: `http://transicao.test/${f}` });
  const medidas = await page.evaluate(({ id, html, largura, altura, corte }) => {
    type Passo = { alvo: any; de: any; para: any; em: number };
    const passos: Passo[] = [], w = window as any, tl: any = {
      fromTo: (alvo: any, de: any, para: any, em = 0) => (passos.push({ alvo, de, para, em }), tl),
      to: (alvo: any, para: any, em = 0) => (passos.push({ alvo, de: {}, para, em }), tl),
      set: (alvo: any, para: any, em = 0) => (passos.push({ alvo, de: {}, para: { ...para, duration: 0 }, em }), tl),
    };
    w.gsap = { timeline: () => tl }; w.__timelines = {}; w.__hyperframes = { getVariables: () => ({}) };
    const molde = document.createElement("template"); molde.innerHTML = html;
    const peca = (molde.content.firstElementChild as HTMLTemplateElement).content, raiz = peca.querySelector<HTMLElement>("#root")!;
    raiz.style.width = `${raiz.dataset.width}px`; raiz.style.height = `${raiz.dataset.height}px`; raiz.removeAttribute("data-composition-id");
    const video = document.createElement("div");
    video.dataset.compositionId = id; video.dataset.width = String(largura); video.dataset.height = String(altura);
    video.style.cssText = `position:absolute;left:0;top:0;width:${largura}px;height:${altura}px;overflow:hidden`;
    const codigo = Array.from(peca.querySelectorAll("script")).map((s) => (s.remove(), s.textContent)).join("\n");
    video.append(...Array.from(peca.querySelectorAll("style")), raiz); document.body.append(video);
    new Function(codigo)();
    if (!w.__timelines[id]) throw new Error(`${id} não registrou a timeline`);

    const poses = new Map<HTMLElement, any>();
    for (const { alvo, de, para, em } of [...passos].sort((a, b) => a.em - b.em)) {
      if (em > corte) continue;
      if (para.onUpdate) { alvo.t = Math.min(corte - em, para.duration); para.onUpdate(); continue; }
      // O que ainda se move no corte conta como parado no início: só cobre quem já chegou.
      const pose = em + para.duration > corte + 1e-6 ? de : para;
      for (const no of typeof alvo === "string" ? Array.from(document.querySelectorAll<HTMLElement>(alvo)) : [alvo]) poses.set(no, { ...poses.get(no), ...pose });
    }
    for (const [no, p] of poses) {
      no.style.transform = `translate(${p.xPercent ?? 0}%, ${p.yPercent ?? 0}%) translate(${p.x ?? 0}px, ${p.y ?? 0}px) rotateX(${p.rotationX ?? 0}deg) scale(${p.scaleX ?? 1}, ${p.scaleY ?? 1})`;
      for (const k of ["transformOrigin", "clipPath", "opacity"] as const) if (p[k] !== undefined) no.style[k] = String(p[k]);
    }
    // Medidas em px de cada movimento e de cada elemento, para comparar um formato com o outro.
    const px: Record<string, number> = {};
    passos.forEach((p, i) => { for (const lado of ["de", "para"] as const) for (const k of ["x", "y", "left", "top", "right", "bottom", "width", "height"]) {
      const v = p[lado][k]; if (typeof v === "number" || /^-?[\d.]+px$/.test(v)) px[`movimento ${i + 1}, ${k}`] = Math.max(Math.abs(parseFloat(v)), px[`movimento ${i + 1}, ${k}`] ?? 0);
    } });
    [raiz, ...Array.from(raiz.querySelectorAll<HTMLElement>("div"))].forEach((no, i) => { px[`${no.id || `elemento ${i}`}, largura`] = no.offsetWidth; px[`${no.id || `elemento ${i}`}, altura`] = no.offsetHeight; });
    return px;
  }, { id, html: readFileSync(new URL(`compositions/${id}.html`, KIT), "utf8"), largura, altura, corte: duracoes[id] / 2 });

  // O fundo é magenta: no corte não pode sobrar nenhum ponto dele.
  const foto = (await page.screenshot()).toString("base64");
  const descoberto = await page.evaluate(async (foto) => {
    const img = new Image(); img.src = `data:image/png;base64,${foto}`; await img.decode();
    const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height }).getContext("2d")!; c.drawImage(img, 0, 0);
    const d = c.getImageData(0, 0, img.width, img.height).data; let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i]! > 200 && d[i + 1]! < 60 && d[i + 2]! > 200) n++;
    return n / (d.length / 4);
  }, foto);
  return { medidas, descoberto };
}

test.beforeEach(async ({ page }) => {
  await page.route("http://transicao.test/**", (r) => {
    const nome = new URL(r.request().url()).pathname.slice(1);
    if (nome === "") return r.fulfill({ contentType: "text/html", body: '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="inteiro-brand.css"><style>*{margin:0;padding:0;box-sizing:border-box}body{background:#f0f;overflow:hidden}</style>' });
    try { return r.fulfill({ contentType: TIPOS[nome.split(".").pop()!] ?? "application/octet-stream", body: readFileSync(new URL(`assets/${nome}`, KIT)) }); } catch { return r.fulfill({ status: 404 }); }
  });
});

for (const id of ids) {
  test(`${id} cobre o corte e segue o quadro, deitada e em pé`, async ({ page }) => {
    const deitada = await noCorte(page, id, 1920, 1080), emPe = await noCorte(page, id, 1080, 1920);
    expect(deitada.descoberto, "parte do quadro descoberta em 16:9").toBe(0);
    expect(emPe.descoberto, "parte do quadro descoberta em 9:16").toBe(0);
    const fixas = Object.entries(emPe.medidas).filter(([nome, v]) => v >= 100 && v === deitada.medidas[nome]).map(([nome, v]) => `${nome}: ${v} px`);
    expect(fixas, "medida fixa, igual nos dois formatos").toEqual([]);
  });
}
