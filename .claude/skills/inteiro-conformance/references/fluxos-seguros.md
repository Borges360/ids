# Fluxos seguros — exercitar sem impactar o cliente

## Regra
Nada é deletado, alterado ou criado em dados reais, em nenhum ambiente — produção, homologação ou homelab (`*.lab`). Escrita real só acontece em **ambiente efêmero de teste**, e somente se os quatro critérios valerem:
1. foi iniciado nesta sessão (dev server local, `docker compose` de teste, Testcontainers);
2. o banco é descartável (container criado agora, SQLite temporário, schema efêmero);
3. integrações externas estão mockadas (e-mail, pagamento, IA, webhooks, filas);
4. os registros foram criados pela própria sessão e têm o prefixo `inteiro-mock-`.

Qualquer outro alvo: somente leitura com o interceptador abaixo.

## Interceptador (instale antes da primeira navegação)
```js
const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const SIDE_EFFECT_GET = /\/(delete|remove|excluir|apagar|cancel|cancelar|logout|sair|unsubscribe)(\/|\?|$)/i;
const ALLOWED_WRITES = []; // vazio por padrão; só ambiente efêmero que cumpra os 4 critérios
const blocked = [];

await context.route("**/*", async (route) => {
  const req = route.request();
  const body = req.postData() ?? "";
  const gqlMutation = /graphql/i.test(req.url()) && /\bmutation\b/.test(body);
  const mutating = MUTATING.has(req.method()) || gqlMutation || (req.method() === "GET" && SIDE_EFFECT_GET.test(req.url()));
  if (!mutating || ALLOWED_WRITES.some((origin) => req.url().startsWith(origin))) return route.continue();
  blocked.push({ method: req.method(), url: req.url(), body: body.slice(0, 500) });
  return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(mockFor(req)) });
});
// Playwright >= 1.48: WebSocket passa leituras e retém escritas.
await context.routeWebSocket(/.*/, (ws) => {
  const server = ws.connectToServer();
  ws.onMessage((msg) => {
    if (isWriteMessage(msg)) blocked.push({ ws: ws.url(), msg: String(msg).slice(0, 500) });
    else server.send(msg);
  });
});
```

- `mockFor(req)` devolve a resposta de sucesso que a interface espera (use fixtures, factories ou mocks dos testes do projeto). Gere também variantes 400, 403, 404, 409 e 500 para os estados de erro.
- `isWriteMessage(msg)` reconhece as mensagens de escrita do protocolo do app (leia o cliente WebSocket do projeto). Sem como distinguir, retenha todas e trate o fluxo como somente leitura.
- Fluxos com escrita rodam num script `@playwright/test` (o do projeto ou um temporário na pasta de evidência) com o interceptador acima. O MCP `playwright` não expõe `route` e um stub injetado por `browser_evaluate` se perde a cada navegação: use-o só para navegar, capturar e inspecionar, sem clicar em ações de escrita. Confira `browser_network_requests` depois de cada página.
- Ao fim de cada fluxo, salve `blocked` na evidência e compare com as requisições do fluxo: nenhuma escrita pode ter chegado ao servidor.

## Autenticação
- Só contas de teste ou mock declaradas no projeto (fixtures, seeds, variáveis de teste). Nunca credenciais pessoais, de cliente ou de produção.
- Não leia `.env` de produção, cofre (OpenBao) nem tokens. Se o login exigir segredo indisponível, mocke a sessão (cookie/token de teste) ou registre o fluxo como bloqueado.
- POST de login no homelab só com conta de teste e confirmação do usuário; nunca conta real.
- Basic auth de borda: use proxy local que injeta o cabeçalho, sem gravar o valor em arquivo, log ou chat.

## Nunca execute
Seeds, migrations, `prune`, limpeza de fila, scripts de manutenção, suíte e2e cujo `baseURL` aponte para ambiente compartilhado, jobs Jenkins, envio de e-mail/SMS/push, cobranças, chamadas de IA paga sem mock, upload para armazenamento real.

## Se algo vazar
Pare. Registre método, URL, horário e o que foi enviado (sem segredos), avise o usuário na hora e não tente "desfazer" escrevendo de novo no sistema.
