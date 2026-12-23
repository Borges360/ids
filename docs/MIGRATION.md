# Migração

## De 1.x para 2.0

A 2.0 muda a aparência. Nenhum token, classe ou export foi removido ou renomeado; quem usa só o IDS atualiza a versão e pronto.

Atualize **todos** os pacotes `@inteiro/*` juntos. `@inteiro/composition/css` embute tokens e componentes: se ele ficar numa versão antiga e for importado por último, desfaz a atualização.

O que muda sem tocar no sistema:

- Escuro menos preto e texto menos branco. Pesos menores em rótulos, botões, selos e títulos. Bordas de cartão mais leves.
- Em `data-in-density="focus"` com mouse, botões e campos passam de 44 a 53 px para 36 px, na mesma linha de base. No toque seguem com 44 px.
- `data-in-density` agora vale na raiz e com tema automático. Antes, o bloco de tema a anulava.
- Abas não quebram mais em várias linhas.

O que pede uma alteração única por sistema:

1. Carregar `theme.js` e `inteiro.js` ([guia](SYSTEMS.md)). Sem eles não há ordenação nem seletor de tema.
2. Usar `data-in-density="focus"` nas telas de trabalho.
3. Trocar a cópia manual por `inteiro vendor`, numa pasta sem número de versão.

Se o sistema fixa altura de campo ou botão no próprio CSS, remova a regra: ela passa a desalinhar. `inteiro lint` mostra onde.

## De 1.1 para 1.2

Atualize os pacotes `@inteiro/*` juntos para 1.2.0. Os 316 tokens anteriores e as recipes continuam disponíveis. A fonte editável passa de módulos TypeScript para `packages/tokens/source/catalog.json`; o build gera os demais arquivos. O catálogo de tokens tem versão 1.1.0 por adicionar 22 extensões compatíveis.

O React agora requer build e exporta ESM e declarações, além do provider. Instale também o tarball `@inteiro/react` se usar a biblioteca. Importe o CSS de tokens e componentes; nenhuma dependência Emotion é necessária. Os nomes `primary`, `commit`, `secondary` etc. foram preservados; `solid`, `outline` e `text` são aliases na API React.

Consulte `docs/LIBRARY.md`, `docs/EXPANSION.md` e o Storybook. Reinicie consumidores do servidor MCP após atualizar o pacote para descobrir `inteiro_get_component`.

## De uma identidade genérica

De um sistema genérico (Inter + roxo + accent laranja) para INTEIRO:

| Antes | Depois |
|---|---|
| `#8B5CF6` | `color.identity.primary` |
| `#FF9138` | `color.identity.commit` |
| Inter | Recursive `voice.rational` |
| JetBrains | `voice.machine` |
| Radius 8–12 ad-hoc | escala `radius.*` |
| Pill frequente | pill só badge/avatar |
| Shadow para elevar | superfície + borda |
| Compact/comfy | focus/calm |

```bash
npx inteiro migrate .
```

Não faça search-and-replace de hex. A migração é mudança de linguagem: violeta passa a significar escolha; laranja, atravessar.
