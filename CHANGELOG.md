# Changelog

## Unreleased

### Mudanças de negócio

- Cenários para vídeo: de 6 para 65 lugares, 50 desenhados e 15 em 3D. Cada um pode ficar animado, calmo ou parado, no escuro ou no claro, deitado ou em pé.
- Um cenário passa a contar o que a cena vive. A Costura divide o lugar em dois lados e mostra tensão, ruptura, decisão ou resolução, com hora marcada. Os lados podem ser luz e sombra, dia e noite ou cor e traço.
- Personagens com dois lados: uma expressão, uma roupa ou até outra pessoa em cada metade do rosto.
- Dá para criar pessoas fora do elenco, trocando pele, cabelo, penteado, óculos e brinco. Vale no desenho e em 3D.
- O catálogo de cena deixa de usar o castor nos exemplos. Ele continua na seção Castor.
- Nova casca para sistemas, pronta para usar: barra lateral com grupos, espaço de trabalho, ação principal e conta. No celular, ela vira um menu que abre por cima da página.
- Navegação em dois níveis: abas para trocar de página e um seletor menor para trocar a vista, com aparências diferentes.
- Campo para escolher arquivo, um ou vários, com o nome do que foi escolhido.
- Calendário de mês com itens por dia, situação em texto e avisos de carregando, mês vazio e falha.
- Campo para a pessoa escolher o tema: igual ao aparelho, claro ou escuro.
- Todo componente passa a existir em qualquer tecnologia web: HTML, Angular, Vue, Svelte e React, com a mesma aparência, os mesmos estados e o mesmo comportamento. Antes, parte deles só funcionava em React.

### Mudanças de experiência

- Na página Personagens, um estúdio interativo entra no lugar das nove fotos: a pessoa fica viva, e cada escolha muda o desenho e o código para copiar.
- No Catálogo de cena, cenários, gestos e objetos principais tocam ao vivo, com o código de cada um. As 26 fotos saíram.
- Peças, gráficos e mecanismos da cena ganham o visual da casa: superfície neutra, borda fina, canto pequeno e cor só onde há motivo. Saíram brilho, relevo e degradê.
- Em tela média, a barra lateral pode mostrar só os ícones. O nome de cada item continua no leitor de tela.
- Quando as abas não cabem, as que sobram vão para “Mais”, e a atual continua à vista.
- No celular, o calendário vira uma lista por dia, sem os dias vazios.
- No site, cada componente aparece uma vez, na página do seu assunto, com o código em três formas. A página “Biblioteca React” e as repetições saíram, e os endereços antigos levam ao lugar novo.
- A tabela ganha página própria no site, com os estados completa, simples, com páginas, carregando, sem registros e com falha.
- O site deixa de dizer que não há botão em React nem abas, e de levar ao Storybook, que não está no ar.
- Os exemplos de início passam a seguir o tema do aparelho, em vez de fixar o escuro.

### Mudanças técnicas

- `InteiroCenarios.criar` e `cena.cenario` aceitam `estado`, `lados`, `costura`, `paleta`, `animacao`, `claro`, `giro` e `sinal`. Sem opções, o lugar fica inteiro. Os seis nomes antigos continuam valendo, com desenho novo. `destruir()` devolve a memória da placa de vídeo.
- Novos arquivos do kit: `inteiro-cenarios-planos.js`, `-mundos.js`, `-historias.js` e, para os `3d-`, `inteiro-cenarios-3d.js`. Quem monta a página à mão inclui os três primeiros depois de `inteiro-cenarios.js`. A linha de comando e o MCP já os listam.
- `@inteiro/motion/cenarios` traz a lista dos lugares e dos estados. O MCP a devolve em `scene.sets`.
- `InteiroElenco.desenhar` aceita `pele`, `cabelo`, `penteado`, `oculos`, `brinco`, `outro`, `costura` e `solta`. O texto `bia; penteado:coque` vale também no `quem` dos objetos 3D. A composição `personagem` ganha `tracos`, `outro` e `costura`.
- `InteiroMotion.coresDe(no)` lê as cores do kit de um elemento, para páginas com tema próprio.
- React: novos `SystemShell`, `SectionNav`, `FileField`, `MonthCalendar` e `ThemeChoice`. Nenhuma peça existente muda de API.
- `@inteiro/design-system/html`: os componentes de `@inteiro/react` como funções que devolvem HTML, geradas do mesmo código (`npm run generate:html`, `check:html`). O `inteiro vendor` entrega `inteiro-html.js`.
- `inteiro.js` liga o comportamento das peças fora do React e avisa por eventos `in-*`.
- `tests/html-parity.test.ts` compara a marcação das duas formas em todos os componentes; `tests/browser/html.spec.ts` testa o comportamento, o axe e a largura de 320 px sem React.
- Contrato dos componentes: `html` traz import, script e eventos de todos, não só dos gráficos. `AccessFrame` aceita `form` e `fields`; `Dialog` e `Drawer`, `id`.
- `inteiro init` reconhece Angular.
- `inteiro.js` não mexe mais no menu de uma casca montada pelo React.
- Documentação, exemplos e skills usam `data-in-theme="auto"` no modelo inicial. Quem já fixou um tema não muda.
- Página de prova no Storybook (Biblioteca/Sistema) e testes de navegador das peças novas nos quatro temas, nas duas densidades e em 320 px.
- Com as peças de sistema, os limites de tamanho sobem de novo, em bytes comprimidos: `components.css` passa de 9.500 para 11.500, e o pacote React, de 17.000 para 23.000.
- Demandas `campo-senha-revelar` e `barra-de-acoes-em-lote` marcadas como atendidas na 3.1.0.

## 3.1.0 — 2027-01-01

### Mudanças de negócio
- O elenco dos vídeos foi redesenhado e passa a ter vinte pessoas, de criança a idoso, com corpos, cabelos e roupas diferentes. Qualquer uma pode vestir onze roupas, na cor que a cena pedir.
- Pessoa pode segurar um de oito objetos: celular, livro, lâmpada, café, chave, moeda, lupa ou caixa.
- As vinte pessoas do elenco também existem em 3D, com as mesmas nove expressões e onze roupas. Nos objetos 3D com gente, dá para escolher quem aparece, o rosto e a roupa.
- Nova expressão de alegria, que passa a ser a padrão de quem acena ou comemora.
- Lançar versão passa a ter aprovação: um pedido de integração leva a `develop` para a release antes de a versão existir, e a versão publicada sai sempre da `main`.
- Um número calculado pode mostrar a conta por trás dele: a pessoa abre “Como foi calculado” e vê as parcelas, o total e o que ficou de fora.
- Quando uma ação falha de novo, a tela diz se o que a pessoa escreveu está guardado e oferece baixar uma cópia. Com o texto em risco, a cópia vem primeiro.
- Uma conclusão do sistema mostra quantas fontes concordam, o que a fez mudar e o que falta saber, e a pessoa pode discordar.
- A identidade passa a ter oito leis, um manifesto, sete tensões aprovadas e uma prática sugerida para cada tensão. As práticas são sugestões: cada produto decide se usa.
- O INTEIRO não tem um traço de ilustração próprio, e nenhum projeto é obrigado a usar ilustração.
- A tabela permite escolher linhas e agir sobre todas de uma vez, com a contagem do que foi escolhido.
- O formulário avisa quando há alterações não salvas.
- O gráfico de linhas separa o que já aconteceu do que é previsão: linha cheia até hoje, tracejada depois.
- O vermelho cheio passa a ser só do botão que confirma a exclusão.
- A tela de entrar diz o que deu errado: dados que não conferem, falta de conexão, tentativas demais, sessão terminada ou erro com código para o suporte. Ela nunca diz se o e-mail tem conta.
- A tela de entrar aceita “Manter conectado”, “Esqueci a senha”, entrada com outras contas, como Google e Microsoft, e pedido de acesso. O que não tiver destino não aparece.
- Novas telas prontas: criar conta, esqueci a senha, criar nova senha e digitar o código de verificação.

### Mudanças de experiência
- Pessoas em cor chapada, sem contorno: a luz corta cada uma em duas metades, as roupas têm cor apagada e o violeta fica só na costura e em detalhes.
- As pessoas dos objetos 3D deixam de ser bonecos brilhantes e passam a ter a mesma aparência do desenho, de frente, de lado e de costas. O castor não muda.
- Documentação ganha a página Personagens, com quem são, as expressões, os gestos e as roupas. Os níveis de texto ficam em Tipografia cinética; cenários, gestos da cena e objetos principais, em Catálogo de cena.
- No diálogo em pé, a fala não encosta mais nas pessoas. O livro fechado aparece de frente, com o título legível.
- Na documentação, a página de feedback mostra a primeira e a segunda falha de verdade, e a borda da falha passa de violeta para vermelha.
- No kit de vídeo, o traço “inteiro” passa a se chamar “castor”. O desenho é o mesmo, e vídeos feitos com o nome antigo continuam iguais.
- A página de princípios mostra um exemplo de desfazer que funciona.
- No celular, o índice “Nesta página” começa fechado, e o título aparece logo. Em tela larga, ele abre sozinho.
- Tabelas largas da documentação podem ser roladas pelo teclado, e o leitor de tela encontra a área principal da página.
- A documentação para de citar versões antigas e de dizer que faltam componentes que já existem.
- O painel de exemplo em inglês não mistura mais textos em português.
- Formulário sai alinhado sem ajuste: até dois campos por linha, mensagem de erro perto do campo e botões no rodapé, com largura própria. Os campos podem ficar em grupos com nome e explicação.
- Números, dinheiro e porcentagens ficam à direita na tabela, com o cabeçalho do mesmo lado.
- A tabela ganha título, filtros, total e avisos próprios para quando está carregando, quando a busca não acha nada e quando os dados não carregam. Com uma página só, os botões de página somem.
- A altura da linha da tabela é a mesma em qualquer projeto.
- Cartão com título fica com a mesma margem em cima e embaixo.
- O painel mostra os indicadores em uma faixa própria, com o número maior; um deles pode ter destaque.
- Login novo: a Costura separa o formulário de um pedaço do produto, e um fio sai do botão até ela. O fio fica laranja enquanto o acesso acontece. No celular, fica só o formulário.
- O campo de senha tem “Mostrar” dentro dele, sem perder o texto nem o lugar do cursor.
- Depois de uma falha ao entrar, o e-mail continua preenchido. A senha só é limpa quando os dados não conferem.
- O código de verificação usa um campo só: dá para colar, com ou sem espaço, ou aceitar a sugestão do celular.
- Em tela larga, botão empilhado com outros elementos não se estica mais. No celular, continua ocupando a linha.

### Mudanças técnicas
- As cores das pessoas ficam em `recorte`, na paleta do kit. Um teste garante que a sombra não some em fundo escuro.
- Pessoas dos objetos 2D usam a cabeça do próprio elenco, e as 3D seguem o mesmo cabelo, pele e roupa. As peças de personagem ganham a variável `traje`.
- `objetos/gente-3d.js` dá volume às pinturas do elenco, no traço `estudio`; os outros traços seguem com o boneco anterior. O catálogo marca com `pessoas` os itens que aceitam `quem`, `expressao` e `traje`, e o MCP recusa essas opções nos demais.
- No MCP, a lista de scripts de uma cena inclui `inteiro-cenarios.js`, sem o qual `cenario` dava erro, e o limite informado da câmera passa de 2 para 4 vezes, o valor real.
- Automação de versão no GitHub Actions passa ao fluxo com aprovação, com fechamento automático do changelog e branches `ajuste/` e `retorno/`.
- `@inteiro/react` ganha `Mechanism`, e cada item de `metrics` do `DashboardTemplate` aceita `mechanism`, opcional. Quem já usa o painel não muda nada.
- `@inteiro/react` ganha `Failure`. Durante a nova tentativa, o botão usa `aria-disabled`, para não perder o foco do teclado.
- `@inteiro/react` ganha `Reading` e `confidenceFrom`, e o `DashboardTemplate` aceita `mechanismLabel`, para o gatilho em outro idioma.
- Os agentes recebem as oito leis, o manifesto e as práticas nas diretrizes, e `@inteiro/motion` exporta `tracoAtual`, que traduz o nome antigo do traço.
- O `DashboardTemplate` aceita `chartTitle` e `chartLabels`, para o gráfico em outro idioma.
- Demandas dos projetos atualizadas pelo levantamento de 01/01/2027: duas novas (navegação em dois níveis e calendário de mês) e quatro com mais projetos (casca com barra lateral, lista de descrição, campo de senha e seletor de arquivo).
- React: novos `FormSection`, `FormFooter` e `Kpi`. `DataTable` ganha `title`, `description`, `toolbar`, `selection`, `bulkActions`, `footer`, `status`, `failureCause`, `onRetry` e `labels`; `DataColumn`, `align`; `Button`, `flush`; `Progress`, `severity`; `LineChart`, `step`, `forecastFrom` e `nowLabel`. Tudo opcional.
- `Form` usa `in-form-grid` no lugar de `in-stack`, e `Grid` dentro dele também. `DashboardTemplate` usa `in-kpis` no lugar de `in-grid` com `Card`. Quem seleciona essas classes em teste ou estilo próprio precisa ajustar.
- As peças do INTEIRO declaram `box-sizing: border-box` com especificidade zero.
- React: novos `PasswordField`, `CodeField`, `AccessFrame`, `SignupTemplate`, `ForgotPasswordTemplate`, `NewPasswordTemplate` e `VerifyCodeTemplate`. `TextField` ganha `trailing`. `LoginTemplate` ganha opções novas, todas opcionais, e `onSubmit` recebe também `remember`.
- `LoginTemplate` usa `in-access` no lugar de `in-login` com `Card`, e o aviso de falha separa título e texto. A classe `in-login` continua na folha de estilos. Quem seleciona essas classes em teste ou estilo próprio precisa ajustar.
- Telas de acesso no Storybook (Biblioteca/Acesso), com testes de navegador do fio, das falhas, do foco, do preenchimento automático e de 320 px com teclado aberto.
- Página de prova no Storybook (Biblioteca/Garantias) e testes de navegador que medem alinhamento, espaçamento, contraste, área de toque e rolagem nos quatro temas e nas duas densidades.
- Limites de tamanho, em bytes comprimidos: `components.css` passa de 8.000 para 9.500, e o pacote React, de 16.000 para 17.000.

## 3.0.0 — 2027-01-01

### Mudanças de negócio
- Novo estilo de vídeo em todo o kit: seis cenários com luz, letra que se lê no celular, quinze objetos principais refeitos e um elenco de seis pessoas.
- A cena contínua ganha gestos para dar impacto, transformar, montar, desmontar, empurrar, mergulhar, separar e cortar, e peças para dar nome a uma parte, medir, mostrar fluxo, comparar tamanhos e mostrar quantidade.
- Objetos principais têm partes com nome: dá para apontar, tirar da frente e chegar perto de cada uma.
- Em vídeo em pé, ficha, terminal e código aceitam até três linhas. Acima disso a cena mostra um erro que pede para dividir o conteúdo.
- Texto que não cabe no tamanho mínimo do seu nível vira erro, em vez de letra pequena.

### Mudanças de experiência
- O menor texto de vídeo passa de 28 px para 34 px deitado e 40 px em pé, e o texto principal ficou bem maior.
- Nenhum quadro fica congelado: sem gesto, a câmera ainda se move de leve.
- Legenda de impacto para vídeo em pé, palavra a palavra, com destaque de cor.
- Documentação ganha a página Estilo de vídeo, com os níveis de texto, os cenários, cada gesto em cinco quadros, os modelos e o elenco.
- Novo exemplo completo: um short que explica por que a placa de vídeo esquenta.

### Mudanças técnicas
- Configuração do Cursor e do Codex removida; o repositório atende só o Claude Code e o Pi.
- Cores dos objetos saem de uma paleta única, derivada dos tokens; teste reprova cor escrita à mão nas peças de vídeo.
- Catálogo de objetos informa `detalhe` (`completo` ou `simples`) e `partes`; o MCP descreve os gestos e as peças novas pela intenção da frase.
- O traço padrão dos objetos passa a ser `estudio`; o anterior, `liso`, atende também por `contorno`. Nenhum id de peça mudou.
- Transformar um elemento no instante em que outro gesto começava podia entrar em laço; a posição é lida antes do gesto.
- Testes de contraste, destaque do objeto, quadro sem repetição e renderização idêntica. Script `motion:fotos` refaz as fotos da documentação.

## 2.5.1 — 2026-12-29

### Mudanças de experiência
- Em vídeo em pé, as transições Respiro, Costura, Encontro e Compromisso cobrem o quadro todo, sem trocar medidas à mão. Em vídeo deitado, nada muda.

### Mudanças técnicas
- As quatro transições escritas à mão seguem o tamanho de quem as monta, como as demais. Testes no navegador e no código reprovam transição que deixe parte do quadro descoberta no corte ou que tenha medida fixa, em 16:9 e 9:16.

## 2.5.0 — 2026-12-28

### Mudanças de negócio
- Peças de vídeo que mudam de nome passam a registrar o nome antigo, e um nome aposentado não volta a ser usado.

### Mudanças de experiência
- A peça de texto com contorno passa na conferência de sobreposição e contraste, com a mesma animação.

### Mudanças técnicas
- Teste compara os identificadores com a última versão lançada e reprova o que sumir sem registro.

## 2.4.0 — 2026-12-26

### Mudanças de negócio
- Cena contínua para vídeo, em 2D e 3D, com animação presa à narração falada.
- Catálogo de cena com modelos, mecanismos e gráficos prontos, que também aceitam objetos e personagem.

### Mudanças de experiência
- Documentação ganha exemplo ao vivo da cena, a página Catálogo de cena e a cena no painel de cada objeto.
- Modelos mantêm a conclusão na tela pelo tempo de leitura e aceitam marcos tardios.

### Mudanças técnicas
- Catálogo de cena disponível no pacote, na linha de comando e no MCP; a busca por assunto ficou mais precisa.

## 2.3.0 — 2026-12-25

### Mudanças de negócio
- Doze tipos de gráfico de análise, com margem de erro, dado provisório, falta de dado, tabela, teclado e uso sem JavaScript.

### Mudanças de experiência
- O gráfico simples passa a usar a mesma base, com título e tabela de valores no padrão dos demais.

### Mudanças técnicas
- Entrega dos gráficos em HTML/CSS e em React, também pela cópia sem npm.

## 2.2.1 — 2026-12-24

### Mudanças de experiência
- O traço liso volta a ser o padrão do catálogo 3D e 2D, e as cores anteriores dos objetos são restauradas.
- Páginas do site usam melhor a largura da tela; catálogos ganham colunas e voltam a aparecer em grade.

### Mudanças técnicas
- Testes lentos ganham folga de tempo para não derrubar o deploy.
- A automação do GitHub passa a cuidar só de PR e versão, mantendo a busca de segredos.

## 2.2.0 — 2026-12-24

### Mudanças de negócio
- Dez temas novos no catálogo de objetos 3D e 2D.
- Castor, o mascote oficial, com animações de presença, sentimentos, reações e ações.
- Uso dos objetos simplificado: um arquivo, uma etiqueta ou uma lista de parâmetros.

### Mudanças de experiência
- Catálogo 3D e 2D com índice por área, página por tema, busca e link direto para cada item.
- Todo componente do site ganha exemplo visual funcionando.
- Correções em tabelas ordenáveis, abas, interruptor, menu lateral e trilha de navegação.

### Mudanças técnicas
- CLI, MCP e gerador passam a ler os temas de um manifesto único.

## 2.1.0 — 2026-12-24

### Mudanças de negócio
- Biblioteca de peças prontas para vídeo e catálogo de 250 objetos 3D e 250 elementos 2D animados.

### Mudanças de experiência
- Seções 3D e 2D no site, com prévia, personalização e código que roda como está.

### Mudanças técnicas
- Objetos disponíveis na linha de comando, no MCP e em cenas de vídeo.
- Geração de versão aceita merge com texto livre e reversões.

## 2.0.2 — 2026-12-24

### Mudanças técnicas
- O empacotamento passa a incluir os pacotes de motion e de tema do Pi e falha quando falta um arquivo.

## 2.0.1 — 2026-12-23

### Mudanças de experiência
- Versões 1.5.1 e 1.6.0 da documentação voltam ao seletor, e versões lançadas deixam de sumir do site.

## 2.0.0 — 2026-12-23

### Mudanças de negócio
- Peças prontas para telas de sistema: casca com menu, indicadores, formulários, filtros e ações em lote.
- Ordenação de tabelas e tema claro/escuro por padrão, inclusive para sistemas sem npm.
- Motion, temas do Pi, demandas, skills e guia do Terminal passam a ser consultáveis por agentes.

### Mudanças de experiência
- Novo visual para telas de trabalho, com contraste mais suave, controles de mesma altura e tabelas mais discretas.
- Correções na instalação de agentes e menos falsos alertas na auditoria.

### Mudanças técnicas
- Mudança de valor de token só é aceita quando declarada e aprovada.
- Testes e build passam para o Jenkins; o GitHub fica com verificações curtas.
- Referência ao consumidor renomeado atualizada no repositório.

## 1.6.0 — 2026-12-11

### Mudanças de negócio
- INTEIRO Motion: identidade em vídeo e motion graphics, com kit de cenas, transições e gestos.

### Mudanças de experiência
- Nova seção Motion na documentação, em português e inglês.

### Mudanças técnicas
- Demandas de componentes registradas pelos projetos consumidores, com ranking.
- Geração e conferência automática do kit de vídeo.

## 1.5.1 — 2026-11-29

### Mudanças técnicas
- Versão única em todos os pacotes, gravada pela automação de release e conferida por teste.

## Detalhe original das versões 1.5.1 a 2.5.0

- **Cena contínua para vídeo, em 2D e 3D** (`InteiroCena`): elementos com nome guardam posição, texto e visibilidade, e cada gesto parte de onde eles estão. Mostrar, esconder, mover, trocar texto no lugar, percorrer com a câmera e pôr um objeto do catálogo com tempo próprio. Peças que se combinam: seta de poder, pedido ou recusa, algo que viaja por um caminho, caixa, ficha, terminal, barra, contador e sinal de certo ou errado. A mesma cena roda nos dois palcos. Em Motion e vídeo › Elementos gráficos, a documentação toca o exemplo nos dois palcos, com pausa e o roteiro ao lado.
- `InteiroFala` prende a animação à palavra dita, a partir dos arquivos de frases e palavras da narração. A legenda falada segue a voz, em 16:9 e 9:16; `legenda.html` ganha a variável `tempos` e, sem ela, continua no ritmo fixo.
- `inteiro motion add cena-continua` (ou `cena-continua-3d`) copia o exemplo com outro id. O MCP `inteiro_get_motion` ganha a seção `scene`.
- **Catálogo de cena**: 10 modelos que montam a cena inteira a partir dos seus dados (ataque e defesa, falha e recuperação, passo a passo…), 20 mecanismos com partes e verbos próprios (porta, fila, cadeia, grafo, equação…) e os 13 gráficos do kit como peças da cena. Tudo em 2D e 3D, combinável, e os modelos também em 9:16. Página nova em Motion › Catálogo de cena, com prévia ao vivo, troca de assunto e de palco e o código de cada exemplo. `inteiro motion list|show|add` e o MCP `inteiro_get_motion` leem o mesmo catálogo, exportado em `@inteiro/motion/cena`.
- **Objetos dentro das cenas**: `caixa`, `bloco`, 11 mecanismos e 7 modelos aceitam itens do catálogo 3D e 2D pelo nome (`objetos: { Conta: "3d-seguranca-cofre-de-banco" }`), e todo modelo aceita um personagem ao lado (`quem: "castor-apontar"`). O objeto age na palavra falada. O catálogo de cena abre com exemplos que usam objetos, e o painel de cada objeto mostra a cena e o roteiro.
- MCP: `inteiro_get_motion` aceita a frase da narração em `query` e devolve juntos as cenas, os objetos e um roteiro que roda, com os scripts. `inteiro_get_objects` indica em que cenas o objeto entra e traz `codigo.cena`. A busca compara palavras inteiras: “senha” não acha mais “desenha”, e “senhas” acha “senha”.
- **Gráficos de análise**: doze tipos sobre a mesma base, em HTML e CSS com tokens e em React com a mesma marcação (`@inteiro/react/charts`): pontos, fileiras, intervalos, linhas, linha do tempo, quadros, etapas, matriz, barras de chance, progresso, dispersão e faísca. Mostram margem, dado provisório e falta de dado; têm tabela, teclado, RTL e funcionam sem JavaScript, sob política de segurança estrita. `inteiro vendor` entrega `charts.css`, `inteiro-charts.js` e os casos de posição. Guia em `docs/CHARTS.md`. Demanda `graficos-de-analise`.
- `Chart` usa a mesma base, só com `components.css`: título no tamanho dos demais gráficos e tabela em “Ver os números”, aberta como antes; `tableOpen={false}` recolhe. Quem já traduz `labels` vê o próprio texto de `data` no botão, ou `labels.table`.
- **Castor**, o mascote oficial, com seção própria na documentação: 54 animações iguais em 3D e 2D (presença, conversa, resultado, sentimentos, reações e ações), nove traços em 3D e quatro em 2D. O item `3d-geral-mascote` passa a ser o castor. O catálogo vai a 604 por dimensão, 1.208 no total.
- Uso mais simples dos objetos: um arquivo (`inteiro-elemento.js`), a tag `<inteiro-objeto>` ou `InteiroObjeto.montar()` com uma lista de parâmetros no início. No pacote, `@inteiro/motion/elemento`, com tipos. `inteiro motion add --inserir` põe a cena e os scripts no `index.html` do vídeo. `criar` e `pintar` continuam para quem controla cada quadro.
- Opção `traco` em todo o catálogo de objetos, com a mesma linguagem do castor. O padrão continua `liso`, o traço de sempre; `traco: "inteiro"` e os demais são escolha de quem usa. Só o castor nasce em `inteiro`.
- MCP `inteiro_get_objects`: o código por id traz `componente`, `pacote` e `manual`; `pagina` usa a lista de parâmetros; aceita `traco` em `options`.
- No tema `violeta` dos objetos 3D e 2D, o metal fica mais escuro para aparecer sobre o lilás.
- Dez temas novos no catálogo de objetos: segurança digital, matemática, física, química, biologia, corpo humano, astronomia, meio ambiente, geografia e história. São mais 300 objetos 3D e 300 elementos 2D; o catálogo passa a 550 por dimensão.
- Documentação: as seções **3D** e **2D** ganham um índice de temas por área, uma página por tema, busca em todos os temas e link direto para cada item, que também aparece na busca do site. Os desenhos de um tema só são carregados quando um item dele aparece. Menu, páginas, MCP e CLI leem os temas do manifesto.
- Catálogo de 250 objetos 3D e 250 elementos 2D animados em `@inteiro/motion`, com seções **3D** e **2D** na documentação (prévia, personalização e código de cada item), ferramenta MCP `inteiro_get_objects` e comandos `inteiro motion list|show|init|add`. O Three.js é usado por cópia fixada, sem CDN.
- Peças de vídeo prontas no kit HyperFrames: gráficos, personagens, efeitos, 3D e transições novas, com `@inteiro/motion/pecas`.
- `pack:p0` passa a gerar `@inteiro/motion` e `@inteiro/pi-theme`, exigidos pelo `agent-core` desde a 2.0, e para quando falta um pacote ou um arquivo exportado. O preparo offline do `@inteiro/evaluation` aceita os dois.
- Ids das peças de vídeo passam a ser históricos: objeto ou composição que muda de id registra o antigo em `substitui`, nos catálogos e no MCP. Um teste compara com a última versão lançada e reprova id que some sem `substitui` ou nome aposentado que volta.

### Fixed
- Vídeo: a peça `texto-contorno` passa na conferência do HyperFrames. A palavra era desenhada duas vezes, contorno e cheio, e reprovava por sobreposição e por contraste; agora é um texto só, com a mesma animação.
- Site: as páginas usam a largura padrão do INTEIRO (1120 px) em vez de 768 px, com o texto corrido no limite de leitura de antes. Os catálogos 3D e 2D usam até 1440 px, com 4 colunas em telas de 1366 px, 7 em 1920 px e 8 em 2560 px. As amostras de cor voltam a aparecer em grade.
- Site: catálogo, biblioteca e demais páginas de componentes mostram cada um dos 55 componentes funcionando, ao lado do código. Um teste reprova componente sem exemplo visual.
- Ordenação de tabela: a coluna de ações não ganha mais botão, inclusive quando o título é só para leitor de tela (`.in-sr-only`).
- `Switch` tem aparência de interruptor, `SideNav` é vertical, `Breadcrumbs` mostra separador.
- Título de coluna ordenável herda maiúsculas e espaçamento do cabeçalho; o sem ordenação fica alinhado aos demais; rolagem fina e discreta nas abas.
- Site: a 1.5.1 e a 1.6.0 voltam ao seletor de versões, em `/v/1.5.1/` e `/v/1.6.0/`. Trocar a versão agora guarda a anterior em `docs-archive/` a partir da tag dela, e um teste reprova se uma release sumir da lista. A 1.4.0 e a 1.5.0 ficam de fora: o código delas se identifica como `2.0.0-rc.1`.

Mudança visual proposta para a 2.0.0. Atualização em `docs/MIGRATION.md`.

### Changed
- Cores, pesos, escala de títulos e bordas revistos para telas de trabalho. O texto principal passa de cerca de 17:1 para cerca de 14:1; o teste de contraste exige de 12:1 a 15:1 no lugar de "mais que 16:1". Temas `contrast-*` não mudam.
- Botão, campo, seleção, data e arquivo têm a mesma altura: 36 px em `focus` com mouse, 44 px no toque.
- Tabela com cabeçalho discreto e algarismos alinhados; abas sem quebra de linha; diálogo, popover e dica com transição, respeitando `prefers-reduced-motion`.
- `check:compat` aceita mudança de valor só quando declarada em `packages/tokens/source/visual-changes.json` e aprovada por uma pessoa.
### Fixed
- `data-in-density` era anulada pelos blocos de tema na raiz; `--in-type-*-typography` saía com a referência da fonte sem resolver.
- `.in-button--sm` tinha a altura sobrescrita no mesmo arquivo; o botão de `input type="file"` e o de senha desalinhavam.

### Fixed
- `inteiro agents install codex`: `mcpServers` declarado como referência a arquivo (`"mcp.json"`) deixava de ser espalhado em objeto de caracteres (`{"0":"m",…}`); só mapas de servidores são mesclados e referências diferentes viram conflito preservado.
- `*.installed.json` registra conflitos com caminho relativo ao projeto e separador `/`, sem o caminho absoluto da máquina.
- `inteiro audit` e `validate_usage`: a regra de família fora da identidade só dispara em declaração de fonte (`font`, `font-family`, `fontFamily`) ou nome entre aspas; identificadores como `chartInteractiveAttrs` deixam de ser falso positivo.
### Added
- Peças de sistema em CSS puro: casca com menu lateral, indicadores, grade de formulário, filtros, lista de descrição, cartão de escolha, senha com mostrar, ações em lote. Guia em `docs/SYSTEMS.md`, página de referência em `packages/design-system/examples/sistema.html`. Base em CSS e JS das demandas abaixo, que seguem `planejada` até terem componente React, story e contrato no MCP: `app-shell-barra-lateral`, `lista-de-descricao`, `campo-senha-revelar`, `seletor-de-arquivo`, `rotulo-de-contexto`, `normalizacao-botao-e-tabela`, `cartao-de-escolha`, `barra-de-acoes-em-lote`.
- `@inteiro/design-system/js`: ordenação padrão em toda `table.in-table`, sem framework, com suporte a htmx e CSP. `@inteiro/design-system/theme`: claro/escuro persistente.
- React: `useSort`, `SortHeader`, `ThemeToggle`, `compareValues`; `DataTable` deixa vazio no fim.
- `inteiro vendor --out <pasta> [--check]`: entrega CSS, fontes e JS a sistemas sem npm, com nomes estáveis e hashes.
- Lint: `IN-COMP-004`, `IN-FORM-001`, `IN-TABLE-001`, `IN-THEME-001`, `IN-TYPE-001`, como orientação; bloqueiam com `--strict`.
- `@inteiro/motion`: a identidade em vídeo e motion graphics. Vocabulário único (`src/video-motion.js`) com durações em quadros (≈ 2,5× o token de UI), os mesmos easings do catálogo, intervalos, tempo de leitura, escala tipográfica de vídeo, formatos e áreas seguras, limites de acessibilidade e loudness.
- Kit HyperFrames na identidade INTEIRO: 9 cenas e sobreposições (abertura, capítulo, lower third, callout, métrica, duas verdades, reflexão, legenda, encerramento), 4 transições de autoria (Costura, Encontro, Respiro, Compromisso), runtime `InteiroMotion` com os seis gestos (costurar, assentar, escolher, tornar real, respirar, duas verdades) e um reel de 43 s. Passa em `hf lint` e `hf check` sem erros.
- `scripts/generate-motion.mjs` (`npm run generate:motion`, `npm run check:motion` no CI): gera `--in-video-*`, a marca do kit a partir dos tokens e entrega o kit ao estúdio com `--to`.
- MCP `inteiro_get_motion`: o INTEIRO Motion passa a ser consultável por agentes. Sem argumentos devolve princípios, durações (quadros e segundos), easings, intervalos, tempo de leitura, formatos e áreas seguras, escala tipográfica, vozes, gestos, transições, limites de acessibilidade, loudness, o kit HyperFrames e o runtime `InteiroMotion`; `query` filtra por seção ou busca cena, gesto ou variável; `text` mede quanto tempo a frase precisa ficar parada (`holdFor`). A mesma consulta está em `@inteiro/agent-core` (`getMotion`).
- `packages/motion/kit.catalog.json`, gerado das próprias composições por `generate-motion.mjs` (variáveis de `data-composition-variables`, descrição e duração do cabeçalho) e conferido por `check:motion`. Exportado como `@inteiro/motion/kit.catalog.json`; `@inteiro/motion` ganha tipos (`src/video-motion.d.ts`).
- MCP `inteiro_get_theme` aceita os temas do Pi (`inteiro-dark`, `inteiro-light`, `inteiro-contrast-dark`, `inteiro-contrast-light` ou `pi:<nome>`) e devolve o JSON do tema com a instalação. Nomes web (`dark`, `light`…) não mudam.
- Diretriz `motion-video` em `inteiro_get_guidelines`, apontando para `inteiro_get_motion`.
- MCP `inteiro_get_demands`: as demandas de consumidores ranqueadas (prioridade, projetos, notas), com busca por título, sinônimo, resumo ou projeto, filtro por status e a demanda completa com a especificação por `slug`. Recurso `inteiro://demands/process` com o processo. A skill `inteiro-demand` passa a deduplicar por essa ferramenta.
- MCP `inteiro_get_skill`: as skills canônicas (`inteiro`, `inteiro-interface`, `inteiro-audit`, `inteiro-conformance`, `inteiro-demand`…) com SKILL.md e referências, para seguir o procedimento sem instalar a skill.
- MCP `inteiro_get_terminal_guide`: o guia normativo do INTEIRO Terminal por seção (interação, estado e efeitos, geometria e acessibilidade, automação, tema do Pi, adaptador Pi 1.4 e vendoring). `inteiro_get_terminal_component` continua com os contratos de componente.
- `scripts/generate-agent-knowledge.ts` (`npm run generate:agent-knowledge`, `npm run check:agent-knowledge` no CI) gera `packages/agent-core/src/knowledge.generated.json` com guia do Terminal, demandas e skills, embutido no bundle do MCP. `npm run demandas:rank` também o regenera.
- Seção **Motion** na documentação, em português e inglês: visão geral, linguagem, tipografia cinética, transições, elementos gráficos, produção e entrega, com prévias animadas em CSS que pausam e respeitam `prefers-reduced-motion`, e as referências pesquisadas.

### Changed
- Versão única de ponta a ponta: o `version` do `package.json` da raiz é a única fonte. A automação de release grava esse campo a partir das tags e dos Conventional Commits e roda `npm run version` (`scripts/sync-version.mjs`), que propaga a versão para todos os pacotes, dependências internas, `package-lock.json`, constantes do código (MCP `/health`, CLI, contratos, temas do Pi, tokens), demo e documentação. `npm run version:check` e o teste `version-lockstep` acusam qualquer divergência.
- A numeração `2.0.0-rc.1` foi retirada e o arquivo `VERSION` removido: pacotes, tag, release do GitHub e `/health` passam a mostrar o mesmo número (1.5.0 em diante). Pré-release não é usado; o 2.0.0 fica para a mudança visual que quebra compatibilidade.

## 1.5.0

### Added
- Skills `inteiro-conformance` (validação completa de um projeto até 100% de aderência, com fluxos de negócio sem impacto no cliente) e `inteiro-demand` (registro de componentes que faltam), geradas pelo gerador de skills. `inteiro skills generate --only <nomes> --out <dir>` instala só as skills escolhidas, com os arquivos de referência.
- Pasta `demandas/` com processo, modelo e ranking por frequência × importância × relevância (`npm run demandas:rank`, `npm run demandas:check`).

## 1.4.0

### Added
- Favicon do IDS (I em azul-600 do design system) na demonstração.

## 1.3.2 — primeira versão do gitflow automático

A tag `v1.3.2` foi a primeira criada pela automação de release. Ela reaproveitou o número da 1.3.2 manual (seção mais abaixo, documentação arquivada em `/v/1.3.2/`) e publicou também o conteúdo anunciado como `2.0.0-rc.1`.

### Added
- `@inteiro/pi-theme`: temas `inteiro-dark`, `inteiro-light`, `inteiro-contrast-dark` e `inteiro-contrast-light` para o Pi, gerados dos tokens por `npm run generate:pi-theme`. Violeta em `accent`, laranja só em `bashMode` e `thinkingMax`, `color.selection.background` em `selectedBg`. O teste confere o arquivo gerado, os papéis do Pi 1.6 e contraste de 4,5:1.
- Temas do Pi revistos papel por papel, com o tema Dracula para Pi como referência de componentes (não de visual):
  - links em violeta, como no IDS web;
  - sintaxe com a paleta categórica (`dataviz.categorical` 01, 03, 04, 06 e 07), sem a 02, porque laranja é efeito real;
  - código inline em azul categórico e bloco de código em texto primário;
  - caixas de mensagem e de ferramenta afastadas do canvas (`raised`/`surface` no escuro, `sunken` no claro);
  - escada de raciocínio do neutro ao laranja.

  A tabela de papéis em `scripts/generate-pi-theme.mjs` gera também a especificação (`docs/terminal/pi-theme.md`) e uma prévia SVG por tema (`packages/pi-theme/preview/`). Os testes cobrem 4,5:1 para todo texto sobre o canvas e sobre a própria caixa, 3:1 para `border`, e as regras de violeta, laranja e sintaxe.
- Instalação automática dos temas: `registerInteiroPiThemes(pi)` (em `@inteiro/terminal/pi`) grava os temas em `<agent-dir>/themes/` e os lista no `resources_discover` da sessão. Várias extensões não geram colisão; temas editados pelo usuário não são sobrescritos; `PI_DESIGN_THEMES=off` desliga. O fecho copiado por `vendor:terminal` passa a aceitar módulos `node:`.
- Página **Terminal → Tema do Pi** na documentação web (pt-BR e inglês), gerada da mesma tabela de papéis. Traz as prévias dos 4 temas, as regras, todos os papéis por componente com token e regra, a instalação e a escolha do tema, e o fundo do terminal.
- Página Terminal: quadro "Perfil Pi" com a saída real de `openPiSettings`.

### Fixed
- Adaptador Pi do `@inteiro/terminal`: o item com foco ganha o fundo `selectedBg` na largura toda, além de `>` e `accent`, como manda a regra de foco. A barra de ações pinta cada botão pelo papel: salvar e tarefas com efeito externo em `bashMode` e negrito, as demais em `accent`, e o botão com foco com `selectedBg`. Antes a barra saía sem cor e o foco dependia só da cor do texto.
- Perfil `standard`: a linha `[Buscar itens]` deixa de aparecer vazia no topo da lista; agora só aparece com filtro ativo, como texto secundário. A saída `legacy` não muda.

## 2.0.0-rc.1 — numeração retirada, publicada na tag v1.3.2

Anunciada como release candidate com todos os pacotes numa única versão. Não chegou a ser tag: o conteúdo saiu na tag `v1.3.2` e segue nas versões seguintes. O visual mais suave continua proposta para a 2.0.0.

### Added
- Documentação versionada: cópias congeladas das versões 1.1.0, 1.1.1, 1.3.1 e 1.3.2 em `docs-archive/<versão>/`, servidas em `/v/<versão>/`, lista em `/versions.json` e seletor de versão no menu da página. `scripts/archive-docs-version.mjs <ref> <versão>` gera a cópia a partir de um `release/x.y.z`; as páginas arquivadas mostram uma faixa de aviso. Novas seções "Versões da documentação" e changelog atualizado até 1.3.2.
- `@inteiro/terminal` (antes 1.4.0, agora na versão única `2.0.0-rc.1`; detalhes em `packages/terminal/CHANGELOG.md`): mensagens `en`/`pt-BR` com override parcial, apresentação `standard`, Esc duplo para descartar, linhas de ação com operação cancelável, `formatError`, salvamento cancelável e reconciliação, escolhas sob demanda, prévia do rascunho, workspace parametrizável e `npm run vendor:terminal` para copiar o adaptador Pi em extensões com `VENDOR.json` e verificador autônomo.
- Servidor MCP por HTTP (`packages/mcp/src/http.ts`, streamable-http sem sessão): `POST /mcp` com JSON-RPC e `GET /health` com a versão. Roda na mesma imagem do site, em `/app/inteiro-mcp`, de modo que a versão do MCP é sempre a do container. O modo `stdio` do pacote continua igual.
- `scripts/build-mcp-runtime.mjs` empacota o servidor numa pasta autossuficiente, e `npm run test:mcp-runtime` roda esse pacote isolado do monorepo (entra no `npm run ci`).

### Fixed
- `@inteiro/cli` declara `@inteiro/visual`, que importa em `gates.ts`. Sem a declaração, quem instalava os tarballs sem `@inteiro/visual` via `inteiro doctor` falhar com `ERR_MODULE_NOT_FOUND`. O teste `tests/package-dependencies.test.ts` passa a recusar import de `@inteiro/*` não declarado em qualquer pacote.

### Changed
- `@inteiro/terminal` deixa de depender de `string-width`: a largura vem de uma tabela UAX #11 própria ou da medida injetada pelo renderer (`visibleWidth` no adaptador Pi). `openPiSettings` passa a usar o perfil Pi por padrão; a saída da raiz em `pt-BR` não muda.
- O tratamento das mensagens do MCP foi movido para `packages/mcp/src/rpc.ts`, compartilhado por `stdio` e HTTP, sem mudança de comportamento.

## 1.3.2 — manual, anterior à automação

### Changed
- Documentação do Terminal reorganizada: o grupo sai do topo do menu e passa a vir depois de Patterns, com cinco páginas (Visão geral, Fundamentos, Componentes, Padrões e Qualificação), em português e inglês.
- Os 23 componentes mostram a saída real das projeções de `@inteiro/terminal` em quadros de terminal, pintados com os papéis de cor do IDS e acompanhando o tema da documentação. As páginas são geradas por `scripts/terminal-docs.mjs`.
- Release train dos pacotes em 1.3.2; catálogo semântico e valores de tokens preservados.

### Added
- Fundamentos visuais do Terminal: papéis de cor ligados aos tokens, a mesma saída com e sem cor, marcadores, texto em células e comportamento por largura.
- Padrões do Terminal: configurar e salvar, confirmar uma ação destrutiva, acompanhar uma tarefa longa, explorar lista e detalhe, e estados vazio e de erro.

### Migration
- O endereço `#/components/terminal` passa a redirecionar para `#/terminal/components`.

## 1.3.1

### Fixed
- A imagem da demo volta a compilar no Jenkins (`ids-dev`): `node-pty`, que exige Python e g++ para compilar, deixa de ser dependência.

### Removed
- Testes de fumaça `smoke:terminal` e `smoke:terminal:pi` (e a dependência de desenvolvimento `node-pty`). O ensaio POSIX (`smoke:terminal:posix`) e `test:terminal` permanecem; a evidência anterior em `artifacts/terminal/` é histórica.

### Changed
- Release train dos pacotes em 1.3.1; catálogo semântico e valores de tokens preservados.

## 1.3.0 — implementação em qualificação

### Added
- INTEIRO Terminal 1.0.0: 23 componentes em 18 famílias, contratos de teclado/foco, cinco regiões de painel e alternativas em células/linear.
- `@inteiro/terminal`: núcleo sem IO/renderer, rascunho/persistência/override separados, validação, descarte explícito, operações canceláveis com timeout e resultado desconhecido.
- Entradas optativas `/pi`, `/prompts` e `/linear`, dois pilotos com tarefa compartilhada, workspace de lista/detalhe, tabela ordenável e logs limitados/exportáveis.
- Schemas Terminal de componente, ação, capacidades e evidências; catálogo consultável por agentes, MCP `inteiro_get_terminal_component` e `recipe terminal.*`.
- Contexto reconhece superfície Terminal; testes de estado, teclado, Unicode/sanitização, automação e ensaio PTY 40/80/120 colunas. Qualificação real e pendências em `docs/terminal/qualification.json`.

### Changed
- Release train dos pacotes em 1.3.0; catálogo semântico e valores de tokens preservados. Metadados de documentos gerados acompanham os pacotes.
- Distribuição offline inclui Terminal para preservar o carregamento do agent-core. Nenhum consumidor Pi ou padrão do harness é migrado implicitamente.

### Qualification
- Sem aprovação automática de baseline. Disponibilidade do código não implica revisão com leitor de tela, aprovação visual, CI remoto ou deploy concluído.

## 1.1.1

### Added
- MCP `inteiro_get_visual_review` aceita um inventário de rotas e gera uma matriz concreta de viewports, temas e estados sem multiplicar todas as dimensões.
- O plano MCP entrega totais de cobertura e deixa explícito que não captura nem interpreta a interface renderizada.
- `inteiro_audit` sinaliza riscos de `overflow-wrap:anywhere`, `white-space:nowrap` e `overflow:hidden` para revisão em capturas.
- Protocolo visual agora inclui registro reproduzível de defeitos, ação corretiva, validação, reversão e decisão de saída.

### Changed
- Critérios de revisão reforçam quebras naturais de texto, consistência de escala e alinhamento, clipping, navegação estreita e controles em 320px.
- Pacotes e dependências internas atualizados para `1.1.1`; valores do catálogo de tokens seguem em `1.0.0`.

## 1.1.0

### Added
- Guia MCP `inteiro_get_visual_review` com cobertura de rotas, viewports, temas, densidades e estados, checklist visual e critérios de evidência.
- Recipes `app-shell`, `mobile-navigation`, `profile` e `stepper` para padrões recorrentes de sistemas de aplicação.

### Changed
- MCP descreve `inteiro_audit` como análise estática e devolve erros de ferramenta como resultado MCP marcado com `isError`.
- Skills, recipes e documentação deixam explícito que análise de fonte e tokens não certifica hierarquia, alinhamento ou responsividade visual.
- Pacotes e dependências internas atualizados para `1.1.0`; os valores do catálogo de tokens permanecem em `1.0.0`.

### Accessibility
- Protocolo visual inclui cobertura em 320px, targets 44×44px, foco, ampliação, safe-area, redução de movimento e leitura de estados.

## 1.0.0

### Added
- Catálogo DTCG 2025.10 extraído do documento INTEIRO.
- SDK, CLI, MCP, skills geradas, adaptadores dos seis harnesses.
- Temas dark/light e extensão contrast-*.
- Densidade calm/focus.
- Demonstração visual e testes de contraste.

### Accessibility
- Pares de contrato WCAG 2.2 medidos automaticamente.
- `prefers-reduced-motion` no CSS gerado.
- Target 44px nos controles md.

### Migration
- Primeira versão. Ver MIGRATION.md para o legado BG/System.
# 1.2.0 — 2026-10-18

## Added

- Biblioteca React com formulários, navegação, overlays, feedback, dados e templates; contrato consultável no MCP.
- Fonte JSON única; 22 tokens de extensão; exportação Figma/Tokens Studio e plugin local de variáveis.
- Storybook, axe, testes de teclado/navegador, orçamento de bundle, CI e Jenkinsfile.
- Guias de biblioteca, governança, implantação e rastreabilidade das recomendações.

## Fixed

- Tema automático passa a aplicar todos os valores light, inclusive em providers aninhados.
- Pacote React incluído em typecheck e distribuído como ESM com declarações.

## Migration

- Catálogo de tokens 1.1.0: editar `source/catalog.json`; exports anteriores preservados. Pacotes IDS 1.2.0.
- React exige build antes de consumir pelo workspace ou tarball. Consulte `docs/LIBRARY.md`.
