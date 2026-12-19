# Corrigir um Par de cores que falha

Spec escrita em 2026-12-19. Issue pai: [#25](https://github.com/yuricoppe/contrast-lab/issues/25). Origem: sessão de grill de 2026-12-18 (decisões de **Correção**, **Alvo** e Desfazer); [pesquisa de concorrentes](../research/contrast-checkers-2026.md) (O-02, O-10); ideias I-05 e I-13.

Esta é a slice de J2 no [ROADMAP](../ROADMAP.md). Ela se apoia na vista **Par** entregue nas slices de J1 ([spec](./verificar-par-de-cores.md), versão 0.1.0): a mesma entrada, o mesmo resultado, o mesmo link.

## Problema

Quando um **Par de cores** falha, Bia hoje corrige por tentativa e erro: mexe na luminosidade num controle deslizante, relê o resultado e repete. Os verificadores gratuitos param no veredito ou oferecem um deslizante em HSL, que não é perceptualmente uniforme, então um passo do controle não corresponde a um passo de contraste. As ferramentas que sugerem uma cor (Stark, Adobe) ficam atrás de conta e não dizem qual cor mudou nem se a matiz foi mantida, o que arrisca tirar a cor da marca sem ninguém perceber. [persona: Bia] [job: J2] [research: contrast-checkers-2026, F-02, F-10]

## Solução

Logo abaixo do resultado, a vista **Par** mostra a **Correção**: a cor mais próxima da original que atinge o **Alvo**, mudando só a luminosidade em OKLCH e mantendo a matiz. Bia escolhe qual cor pode mudar (o primeiro plano por padrão, porque o fundo costuma ser a superfície da marca) e qual **Alvo** quer atingir (o critério AA mais exigente que falha, por padrão). Quando dá para chegar ao Alvo clareando e escurecendo, aparecem as duas opções, a mais próxima primeiro. Cada uma mostra antes e depois, a razão que atinge e quanto a luminosidade mudou. Um clique aplica a cor no campo, o resultado e o link se atualizam, e **Desfazer** volta atrás. Quando mudar aquela cor não basta, a vista diz isso e oferece corrigir a outra. Tudo continua no navegador. [job: J2] [ADR 0001] [decisão do dono, 2026-12-18]

## Histórias de usuário

1. Como Bia, quero ver uma Correção assim que o par falha, sem apertar nada, para saber na hora quanto preciso mudar. [job: J2] [journeys.md: J2, etapa 1]
2. Como Bia, quero que a Correção seja a cor mais próxima da original que passa, para corrigir sem redesenhar a paleta. [job: J2]
3. Como Bia, quero que a Correção mantenha a matiz e mude só a luminosidade, para a cor ainda parecer a mesma. [job: J2] [research: contrast-checkers-2026, O-02]
4. Como Bia, quero escolher se muda o primeiro plano ou o fundo, com o primeiro plano como padrão, para não mexer na cor da marca. [journeys.md: J2, etapa 2] [decisão do dono, 2026-12-18]
5. Como Bia, quero ver a opção mais clara e a mais escura quando as duas existem, a mais próxima primeiro, para escolher a que ainda parece a mesma cor. [journeys.md: J2, etapa 3] [decisão do dono, 2026-12-18]
6. Como Bia, quero ver antes e depois de cada Correção, com qual cor mudou, a razão que atinge e quanto mudou a luminosidade, para nunca aplicar uma cor sem saber o que ela troca. [research: contrast-checkers-2026, O-10] [decisão do dono, 2026-12-18]
7. Como Bia, quero que o Alvo comece no critério AA mais exigente que falha, para não precisar escolher nada no caso comum. [decisão do dono, 2026-12-18]
8. Como Bia, quero trocar o Alvo para qualquer Uso e nível (por exemplo, texto normal AAA ou elemento gráfico AA), para corrigir para o uso real da cor. [decisão do dono, 2026-12-18]
9. Como Bia, quero ver claramente quando o par já atinge o Alvo, para não procurar uma correção que não existe. [ux/flows.md: F2, Passa no Alvo]
10. Como Bia, quero que a vista diga quando mudar a cor escolhida não basta para o Alvo e me ofereça corrigir a outra, para não ficar sem saída. [ux/flows.md: F2, Alvo inalcançável] [decisão do dono, 2026-12-18]
11. Como Bia, quero saber quando nenhuma das duas cores sozinha atinge o Alvo, para escolher outro Alvo ou repensar o par.
12. Como Bia, quero aplicar uma Correção com um clique e ver a cor nova no campo, o resultado e o link atualizados, para conferir e compartilhar na hora. [journeys.md: J2, etapa 4]
13. Como Bia, quero desfazer a Correção aplicada com um botão, até a próxima mudança, para comparar sem medo de perder a cor original. [decisão do dono, 2026-12-18]
14. Como Bia, quero que um texto com transparência mantenha a transparência na Correção e que o cálculo continue sobre a cor composta, para o veredito seguir o que o navegador mostra. [ux/flows.md: F2, casos de borda]
15. Como Bia, quero que a Correção volte em hex (6 dígitos, ou 8 com transparência), para colar de volta no Figma sem converter. [journeys.md: J2, etapa 5] [decisão do dono, 2026-12-18]
16. Como Bia, quero que o Exemplo de abertura já mostre a Correção, para entender o que a ferramenta faz antes de colar as minhas cores. [ux/information-architecture.md] [decisão do dono, 2026-12-18]
17. Como Rafa, quero que o link que a Bia mandou abra com o mesmo Alvo e a mesma cor escolhida para mudar, para ver a mesma Correção que ela viu. [persona: Rafa] [ADR 0001]
18. Como quem usa só teclado, quero escolher a cor que muda, o Alvo e aplicar ou desfazer uma Correção sem mouse, na ordem visual, sem perder o foco quando o botão que apertei some. [ux/accessibility.md: J2]
19. Como quem usa leitor de tela, quero que cada botão de Correção diga a cor, o sentido e a razão que atinge, e ouvir o novo resumo ao aplicar ou desfazer. [ux/accessibility.md: J2]
20. Como quem usa ampliação, quero que antes e depois empilhem em telas estreitas e que a diferença esteja escrita, não só mostrada na amostra. [ux/accessibility.md: J2] [princípio 2]
21. Como Bia, quero que não haja Correção enquanto um campo está inválido ou o fundo é transparente, para nunca ler a correção de outra cor. [ux/flows.md: F1]

## UX

**Origem do design:** região da Correção: [protótipo `prototype/correcao`, variante A](https://github.com/yuricoppe/contrast-lab/tree/prototype/correcao), escolhida pelo dono em 2026-12-19 ([screens.md](../ux/screens.md#par-região-da-correção)). O restante da vista **Par** segue a [variante A do protótipo `prototype/par-layout`](https://github.com/yuricoppe/contrast-lab/tree/prototype/par-layout). O código dos protótipos não entra no produto: é refeito com testes.

**Fluxos:** [F2 - Corrigir um Par de cores que falha](../ux/flows.md#f2---corrigir-um-par-de-cores-que-falha-job-j2), com Desfazer. F2 parte do estado Pronto de [F1](../ux/flows.md#f1---verificar-um-par-de-cores-job-j1-job-j4), e também do Exemplo, que agora mostra a Correção. Os estados de F2 (Passa no Alvo, Com Correção, Alvo inalcançável) são derivados do par, do Alvo e da cor que muda; não são guardados à parte. Nos estados Inválido e Fundo transparente de F1 não há Correção.

**Matriz de estados:**

| Elemento | Estados necessários | Fonte |
| --- | --- | --- |
| Região da Correção | Passa no Alvo; Com Correção (uma opção, duas opções); Alvo inalcançável (só a cor escolhida, as duas cores); ausente (Inválido, Fundo transparente); logo após aplicar (com Desfazer) | protótipo `prototype/correcao`, variante A |
| Grupo "Cor que muda" (primeiro plano, fundo) | padrão, foco, selecionado | protótipo `prototype/correcao`, variante A |
| Seletor "Alvo" | padrão, foco, aberto (nativo) | protótipo `prototype/correcao`, variante A |
| Opção de Correção (antes e depois, razão, variação, botão) | padrão; hover, foco e pressionado no botão; primeiro plano com transparência | protótipo `prototype/correcao`, variante A |
| Botão "Corrigir a cor de fundo" ou "Corrigir a cor do primeiro plano" (oferta em Alvo inalcançável) | padrão, hover, foco, pressionado | protótipo `prototype/correcao`, variante A |
| Confirmação e botão Desfazer | visível com Desfazer (até a próxima mudança do par), ausente | protótipo `prototype/correcao`, variante A |
| Vista inteira com a região | tema claro e escuro; desktop; até 320 px; zoom de 200% | protótipo `prototype/correcao`, variante A (temas, desktop e 320 px; o zoom de 200% decorre do reflow em 320 px) |

**Casos de borda:**

- *Dados de entrada.* Só há Correção quando há resultado (F1 Pronto ou Exemplo). Com um campo inválido ou um fundo transparente, a região some junto com a tabela, que já diz "Sem resultado". [ux/flows.md: F1]
- *Exemplo.* #808080 sobre #FFFFFF com o Alvo padrão (texto normal AA, 4,5:1): só a opção mais escura existe, #767676 (4,54:1), porque nenhum cinza mais claro chega a 4,5:1 sobre branco. Aplicar a Correção é uma mudança: o Exemplo vira Pronto e o rótulo some. [ux/flows.md: F1, Exemplo] [research: contrast-checkers-2026]
- *Uma direção só.* Quando só clarear ou só escurecer atinge o Alvo, aparece só essa opção, sem mensagem sobre a outra.
- *Cores iguais (1,00:1).* Há Correção nos dois sentidos. [ux/flows.md: F2]
- *Já atinge o Alvo.* Passa no Alvo, sem Correção, mesmo que falhe em outros Critérios; o Alvo continua trocável.
- *Nenhum AA falha, mas um AAA falha.* O Alvo padrão fica em texto normal AA e o estado é Passa no Alvo; AAA é escolha da pessoa. (Suposição 18.)
- *Alvo escolhido.* Depois que a pessoa escolhe um Alvo, ele fica até ela trocar, mesmo que o par mude; enquanto ela não escolhe, o padrão acompanha o par. (Suposição 18.)
- *Alvo inalcançável com a cor escolhida.* A vista explica e oferece corrigir a outra cor; aceitar a oferta troca a escolha de "Cor que muda".
- *Nenhuma das duas cores sozinha atinge o Alvo.* Possível em AAA com cores de luminosidade média (por exemplo, um cinza médio não chega a 7:1 nem contra o preto nem contra o branco). A vista diz que mudar só uma das cores não basta e sugere outro Alvo; não oferece a troca.
- *Fora do sRGB ao mudar a luminosidade.* Uma cor muito saturada, clareada ou escurecida com o mesmo croma, sai do sRGB. O croma é reduzido só o necessário para caber, mantendo luminosidade e matiz, como o mapeamento de gama do CSS Color 4. A variação exibida continua sendo a de luminosidade. (Suposição 19.)
- *Cor neutra (croma zero).* A matiz não existe; a Correção continua neutra.
- *Arredondamento.* A Correção é arredondada a canais inteiros de 8 bits e só é oferecida se a cor arredondada atinge o Alvo pela razão exata; um passo de luminosidade mais perto da original não atinge mais. [princípio 5] [decisão do dono, 2026-12-18]
- *Primeiro plano com transparência.* A Correção muda a cor de base e mantém o alfa; o cálculo segue sobre a cor composta, e a Correção volta com 8 dígitos. Com pouca opacidade, o Alvo pode ficar inalcançável mudando o primeiro plano. [ux/flows.md: F2]
- *Fundo com primeiro plano transparente.* Ao corrigir o fundo, a composição é refeita a cada luminosidade testada; a busca não supõe que a razão cresça sempre no mesmo sentido.
- *Formato de entrada.* Nesta slice os campos só aceitam hex ([suposição 5](../OPEN-QUESTIONS.md)); a Correção volta em hex de 6 dígitos (8 com transparência), em maiúsculas com `#`. Hex curto (`#888`) volta com 6. [decisão do dono, 2026-12-18]
- *Desfazer.* Fica disponível até a próxima mudança do par (editar, colar, escolher no seletor, inverter, aplicar outra Correção). Trocar o Alvo ou a cor que muda não muda o par e não tira o Desfazer. Recarregar a página tira (o Desfazer não vai para o link). O "voltar" do navegador não desfaz, porque o link substitui a entrada do histórico. (Suposição 20.)
- *Clique duplo.* O botão Desfazer nunca fica no lugar do botão de aplicar, para um clique duplo não aplicar e desfazer na mesma hora. (Suposição 20.)
- *Link.* O Alvo escolhido e a cor que muda vão para o link só quando diferem do padrão; um valor ilegível nesses parâmetros é ignorado (vale o padrão), sem aviso, porque o par abre certo. (Suposição 21.)
- *Sem rede.* O cálculo é local; não há estado offline. [ADR 0001]

**Acessibilidade:** ([accessibility.md](../ux/accessibility.md), J2)

- **Padrões:** "Cor que muda" é um grupo de opções nativo (radio, com `fieldset` e legenda visível); o **Alvo** é um `select` nativo com rótulo visível; cada Correção, a oferta de corrigir a outra cor e o Desfazer são botões. Nada de controle deslizante: a Correção é calculada. [ux/accessibility.md]
- **Caminho de teclado:** depois da tabela de resultado e antes da explicação dos critérios: Desfazer, quando existe (ao lado do título da região, como na variante A) → grupo "Cor que muda" (setas trocam entre primeiro plano e fundo) → Alvo → botão de cada Correção, a mais próxima primeiro (ou a oferta de corrigir a outra cor). Na ordem visual, em todas as larguras. [#26, protótipo]
- **Foco:** ao aplicar, o botão apertado some (o par passa a atingir o Alvo); o foco vai para o Desfazer. Ao desfazer, o Desfazer some; o foco vai para o botão da mesma Correção, que volta a existir. Ao aceitar a oferta de corrigir a outra cor, o foco vai para o grupo "Cor que muda". O foco nunca cai no início da página. (Suposição 20.)
- **Nome dos botões de Correção:** o texto visível é "Aplicar #767676"; o nome acessível começa por ele e acrescenta o sentido e a razão: "Aplicar #767676, mais escura, 4,54:1". [ux/accessibility.md: J2] (Suposição 22.)
- **Anúncios (região viva educada, a mesma do resumo):**
  - ao aplicar: "Correção aplicada: #767676 no primeiro plano. Razão 4,54 para 1. Passa em 3 de 5 critérios.";
  - ao desfazer: "Correção desfeita: #808080 no primeiro plano. Razão 3,94 para 1. Passa em 2 de 5 critérios.";
  - ao trocar o Alvo ou a cor que muda (a região muda fora do foco): uma frase com o novo estado, por exemplo "2 correções para texto normal, AA." ou o texto de Alvo inalcançável;
  - ao editar o par, o resumo de F1 continua igual, sem falar da Correção, para não alongar o anúncio a cada mudança. (Suposição 22.)
- **Antes e depois:** as amostras mostram as cores da pessoa e ficam fora da regra de contraste do axe, como a amostra do par; cada uma tem nome acessível com as duas cores. A diferença é escrita (hex, razão, luminosidade), não só mostrada. [princípio 4] [ux/accessibility.md: J2]
- **Contraste da interface e alvos:** os textos novos passam em 7:1 nos dois temas; controles e foco em 3:1; alvos com pelo menos 24 por 24 px. [princípio 5] [princípio 2]
- **Movimento:** a confirmação "Correção aplicada" segue a mesma regra da "Link copiado": aparece e some em 200 ms, sem transição com movimento reduzido.

**Microcopy** ([voice.md](../ux/voice.md)):

| Onde | Texto |
| --- | --- |
| Título da região | "Correção" |
| Grupo de opções | legenda "Cor que muda"; opções "Primeiro plano", "Fundo" |
| Seletor | rótulo "Alvo"; opções "Texto normal, AA", "Texto normal, AAA", "Texto grande, AA", "Texto grande, AAA", "Elemento gráfico, AA"; abaixo do seletor, o Critério e o mínimo do Alvo escolhido: "1.4.3, mínimo 4,5:1" (associado ao seletor) [#26, protótipo] |
| Sentido de cada opção | "Mais escura", "Mais clara" |
| Antes e depois | "Antes: #808080, 3,94:1" / "Depois: #767676, 4,54:1" |
| Variação | "Luminosidade 60,0% → 56,6% (−3,4 pontos)" (L de OKLCH em porcentagem, uma casa decimal; suposição 19) |
| Transparência mantida | "Mantém a transparência de 50%" |
| Botão de cada opção | "Aplicar #767676" (nome acessível: "Aplicar #767676, mais escura, 4,54:1") |
| Passa no Alvo | "O par já atinge o Alvo. Nenhuma correção necessária." |
| Alvo inalcançável, só a cor escolhida | "Mudar a cor do primeiro plano não basta: nem a mais clara nem a mais escura chega a 4,5:1." + botão "Corrigir a cor de fundo" (ou o inverso: "Mudar a cor de fundo não basta: …" + "Corrigir a cor do primeiro plano") |
| Alvo inalcançável, as duas cores | "Mudar só uma das cores não basta para chegar a 7:1. Escolha outro Alvo." |
| Confirmação | "Correção aplicada" (com ✓, como "Link copiado") |
| Botão | "Desfazer" |
| Anúncios | ver Acessibilidade |

Os exemplos de valor (60,0% → 56,6%) são ilustrativos; o teste afirma a relação, não o número.

## Decisões de implementação

- **Módulo de Correção** (TypeScript puro, ao lado do módulo de contraste, sem interface): converte sRGB para OKLCH e de volta; mapeia para o sRGB reduzindo só o croma; e, dados o par, a cor que muda e o Alvo, devolve para cada sentido (mais clara, mais escura) a cor corrigida em 8 bits (com o alfa original), a razão que ela atinge e a luminosidade antes e depois, ou a ausência de solução. "Mais próxima" é a menor variação de luminosidade, em cada sentido, cuja cor arredondada atinge o Alvo pela razão exata. A busca não supõe monotonia: varre a luminosidade em passos finos e refina, e nunca lança exceção nem trava com qualquer par (regra 25 do `AGENTS.md`).
- **Alvos:** os cinco pares de Uso e nível vêm da mesma tabela de critérios que o resultado já usa; o padrão é o Critério AA de maior mínimo que falha, e texto normal AA quando nenhum AA falha.
- **Máquina de estados da vista Par:** ganha o Alvo escolhido (ou nenhum, e vale o padrão), a cor que muda (primeiro plano por padrão) e o que o Desfazer restaura (o campo e o texto anterior), e os eventos escolher Alvo, escolher a cor que muda, aplicar Correção (por sentido) e desfazer. Aplicar é uma mudança do par como editar: grava o hex no campo, recalcula o resultado, atualiza o link e encerra o Exemplo. Uma função derivada devolve o estado de F2 (Passa no Alvo, Com Correção com as opções em ordem, Alvo inalcançável e se a outra cor resolve) e o anúncio de cada transição. A interface React continua só desenhando o estado e enviando eventos.
- **Link:** dois parâmetros opcionais, o Alvo e a cor que muda, escritos só quando diferem do padrão; ao abrir, um valor ilegível vale o padrão. O resto do link não muda ([suposição 16](../OPEN-QUESTIONS.md)).
- **Textos:** todos no módulo de textos, em pt-BR.
- **Tokens:** nenhuma cor nova; as amostras de antes e depois usam as cores da pessoa, como a amostra do par. Se a região pedir um espaçamento ou tamanho fora da escala, ele entra na fonte dos tokens primeiro.

## Seams e testes

- **Seams** (as duas da primeira slice; o dono confirmou em 2026-12-19 que não há seam novo para o módulo de Correção):
  1. **A máquina de estados da vista Par** (seam principal). Eventos entram, estado sai. Pega: todas as transições de F2 e do Desfazer, o Alvo padrão e o escolhido, a cor que muda, a oferta de corrigir a outra cor, o Exemplo com Correção, o link com Alvo e cor que muda, o anúncio de cada transição e as propriedades de cada Correção, varridas sobre muitas cores abrindo cada par pelo link: atinge o Alvo pela razão exata; um passo de luminosidade mais perto da original não atinge; a matiz se mantém (dentro de uma tolerância, salvo croma zero); o alfa se mantém; a ordem é a da menor variação. A varredura roda uma amostra fixa e rápida nos pull requests e inteira no workflow agendado `sweep` (toda segunda-feira e à mão), que define o tamanho por `CORRECTION_SWEEP` ([#30](https://github.com/yuricoppe/contrast-lab/issues/30)). Não pega: o desenho, o foco, o que o leitor de tela lê, o comportamento real do `select` e do grupo de opções.
  2. **O navegador, por Playwright com axe.** Pega: o caminho de teclado (grupo, Alvo, aplicar, Desfazer), o foco depois de aplicar e de desfazer, os nomes acessíveis dos botões, os anúncios, o link atualizado depois de aplicar, o tema claro e escuro, 320 px e zoom de 200%, o movimento reduzido. Não pega: a matemática de cada cor (fica no seam 1), nem o que NVDA e VoiceOver dizem de fato (fica para a verificação manual antes do release).
- **O que torna um teste bom aqui:** dado um link ou uma sequência de eventos, o estado resultante, afirmado por relações ("atinge o Alvo", "um passo mais perto falha", "a matiz é a mesma", "o link reproduz o Alvo"). Valores fixados fora do nosso código servem de referência: os mínimos do WCAG e #767676 sobre #FFFFFF (4,54:1, passa no 4,5:1) contra #777777 (4,47:1, falha), que torna #767676 a Correção esperada do Exemplo.
- **Testes de UI (ponta a ponta):**
  - no Exemplo, aplicar a Correção pelo teclado: o campo mostra a cor nova, o rótulo de exemplo some, o foco vai para o Desfazer, o anúncio diz a Correção e o novo resumo; desfazer devolve a cor original e o foco ao botão da Correção;
  - trocar a cor que muda e o Alvo pelo teclado até Alvo inalcançável, e aceitar a oferta de corrigir a outra cor;
  - abrir um link com Alvo e cor que muda e ver a mesma Correção;
  - Com Correção, Passa no Alvo e Alvo inalcançável nos dois temas e a 320 px, com axe sem violações (as amostras fora da regra de contraste).
- **Referências:** os testes da máquina de estados, do link e da varredura de valores hostis da vista Par, e os testes de navegador da vista Par (teclado, anúncios, Copiar link com movimento reduzido).

## Fora de escopo

- Formatos `rgb()`, `hsl()`, `oklch()` e nomes na entrada, e a Correção no formato de entrada: slice de J4 (a regra de voltar no formato de entrada vale a partir dela).
- Mudar as duas cores de uma vez, ou mudar matiz ou croma de propósito.
- Uma razão-alvo livre (como a da Adobe); o Alvo é sempre um Uso e um nível do WCAG.
- Corrigir pares da vista **Paleta**: slice de J3.
- Levar a cor ao Figma (I-01).
- APCA ([OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md)).

## Notas

- **Design da região:** [protótipo `prototype/correcao`, variante A](https://github.com/yuricoppe/contrast-lab/tree/prototype/correcao), escolhida pelo dono em 2026-12-19 ([#26](https://github.com/yuricoppe/contrast-lab/issues/26)). Layout, motivos e variantes descartadas: [screens.md](../ux/screens.md#par-região-da-correção). O protótipo cobre todos os estados da matriz (parâmetro `?cstate=`), em claro e escuro, no desktop e em 320 px; os números dele vêm de uma busca de rascunho, não do módulo de Correção.
- **O que o protótipo ensinou**, já refletido acima: o seletor nativo não quebra linha e cortava as opções longas a 320 px, então as opções do Alvo ficaram curtas e o Critério e o mínimo do Alvo escolhido aparecem abaixo dele.
- **Comportamento da busca:** a pesquisa não encontrou referência pública para "a cor mais próxima" (Stark e Adobe não documentam a regra deles). A definição aqui (menor variação de luminosidade em OKLCH cuja cor arredondada atinge o Alvo) é a decisão do dono no grill, com os detalhes de gama e arredondamento assumidos abaixo. [research: contrast-checkers-2026]
- Suposições registradas em [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md):
  - **18.** Alvo padrão quando nenhum AA falha (texto normal AA, Passa no Alvo), e o padrão acompanha o par até a pessoa escolher um Alvo.
  - **19.** Fora do sRGB, o croma é reduzido só o necessário; a variação exibida é a de luminosidade de OKLCH em pontos percentuais.
  - **20.** Desfazer: até a próxima mudança do par, fora do link, longe do botão de aplicar; o foco vai para o Desfazer ao aplicar e volta à Correção ao desfazer.
  - **21.** O Alvo e a cor que muda vão para o link só quando diferem do padrão; valores ilegíveis valem o padrão, sem aviso.
  - **22.** Textos e anúncios da Correção que o grill não fixou (microcopy acima), e o botão com o hex como texto visível.
