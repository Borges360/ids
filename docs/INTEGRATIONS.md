# Integrações

Na web, os componentes são os mesmos em toda tecnologia. Fora dela, em aplicativo nativo, vão só os tokens.

Três formas, com a mesma marcação e o mesmo comportamento ([lista completa](LIBRARY.md)):

- **HTML:** copie a marcação do site. O `inteiro.js` faz a peça funcionar, também quando o HTML chega depois (htmx, Turbo).
- **Função:** `import { Button } from "@inteiro/design-system/html"` e `Button({ variant: "primary" }, "Salvar")`. Devolve HTML com os textos já protegidos. Também precisa do `inteiro.js`.
- **React:** `@inteiro/react`.

Fora do React, a peça avisa por eventos que sobem pela página (`in-change`, `in-save`, `in-page`…), com o valor em `event.detail`.

| Stack | Como |
|---|---|
| CSS | `@import "@inteiro/tokens/css"` + classes `.in-*` |
| HTML, Java, PHP, Python, htmx | marcação pronta + `inteiro.js`; `examples/html` |
| Angular | `[innerHTML]` com `bypassSecurityTrustHtml(String(DataTable({…})))` e `(in-change)`; `examples/angular` |
| JS/TS | `import { tokens } from "@inteiro/tokens/js"` (valores resolvidos) |
| React | `@inteiro/react` e `InteiroProvider` |
| Next.js | import CSS no layout; `data-in-theme` no `<html>` |
| Tailwind | `inteiroTailwindTheme` |
| Vue | `v-html` com a função e `@in-change`; plugin `InteiroVue` para o tema; `examples/vue` |
| Svelte | `{@html …}` com a função e `onin-change`; `examples/svelte` |
| Flutter | `packages/tokens/dist/flutter/inteiro.dart` — cores/espaço, não widgets |
| SwiftUI | `packages/tokens/dist/swift/Inteiro.swift` |

Quando o framework cria as linhas da tabela, com `v-for` ou `@for`, use `data-in-sort="off"` na tabela e ordene os dados no próprio framework: o script não deve mover linhas que não são dele.

Android recebe cores XML do gerador do catálogo (`npm run build:platforms`), com alfa preservado; não há widgets Compose. Flutter/Swift também exportam tokens, sem widgets. Recursive precisa ser carregada pelo app (Google Fonts ou self-host OFL). Os arquivos Figma e o plugin local estão descritos em `EXPANSION.md`.
