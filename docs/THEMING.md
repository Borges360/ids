# Temas

```html
<html data-in-theme="auto" data-in-density="focus">
```

**auto** segue o aparelho e é o ponto de partida: claro para quem usa o aparelho no claro, escuro para quem usa no escuro. Fixe um tema só quando o produto tiver um motivo, como uma tela de vídeo.

Para a pessoa escolher, carregue `@inteiro/design-system/theme` no `<head>` e use `ThemeChoice` em React ou `<select data-in-theme-choice>` em HTML. A escolha fica salva e vale antes da primeira pintura.

Temas da fonte: **dark** e **light**.

Extensão proposta: **contrast-dark** e **contrast-light** — o documento cita High Contrast sem tabela completa; os valores aumentam contraste de texto e borda sem usar preto/branco como única personalidade.

Overrides em runtime devem atuar na semântica, não em `violet.400`:

```css
.my-context { --in-color-identity-primary: #b59bff; }
```

Sem `data-in-theme` no `:root`, vale o mesmo que `auto`. O escuro continua a atmosfera primária da marca, em material próprio dela; no produto, a preferência da pessoa vem antes.
