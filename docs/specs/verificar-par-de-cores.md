# Verificar um Par de cores

Spec escrita em 2026-12-18. Issue pai: [#2](https://github.com/yuricoppe/contrast-lab/issues/2). Origem: sessão de grill de 2026-12-18 (rodadas 1 a 7); [pesquisa de concorrentes](../research/contrast-checkers-2026.md); ideias I-07 a I-11.

Esta é a primeira slice do [ROADMAP](../ROADMAP.md): entrega J1 de ponta a ponta e estabelece a stack ([ADR 0002](../adr/0002-stack-vite-react-typescript.md)) e a base do design system.

## Problema

Bia, designer de produto numa equipe sem especialista em acessibilidade, precisa saber se cada **Par de cores** da interface passa no **Critério** certo antes do handoff. Hoje ela cola um hex por vez num verificador online e anota o resultado numa planilha. Os verificadores que ela encontra mostram um veredito sem dizer em qual Critério ele vale, omitem o 1.4.11, arredondam o número exibido a ponto de contradizer o veredito, ignoram transparência ou perdem o par quando ela copia o link. [persona: Bia] [job: J1] [research: contrast-checkers-2026]

## Solução

Bia abre o Contrast Lab, sem cadastro, e vê na vista **Par** um exemplo já avaliado. Cola a cor do primeiro plano e a de fundo; na mesma hora vê a **Razão de contraste** e uma tabela com os três **Usos** (texto normal, texto grande, elemento gráfico), cada um com o veredito AA e AAA e o Critério escrito. Se um valor não é cor, o campo diz o que aceita. O endereço do navegador sempre guarda o par, e **Copiar link** leva esse estado para o Rafa ou para a planilha. Nada sai do navegador. [ADR 0001] [princípio 1] [princípio 3]

## Histórias de usuário

1. Como Bia, quero abrir o Contrast Lab sem criar conta, para verificar um par na hora. [job: J1] [ADR 0001]
2. Como Bia, quero que a primeira tela já mostre um par avaliado, marcado como exemplo, para entender a ferramenta sem ler instruções e sem confundir o exemplo com o meu resultado. [job: J1] [research: contrast-checkers-2026]
3. Como Bia, quero colar o hex do primeiro plano e o do fundo como vêm do Figma, com ou sem `#`, em 3, 4, 6 ou 8 dígitos, para não editar o valor antes. [job: J1]
4. Como Bia, quero escolher uma cor num seletor quando não tenho o valor à mão, para verificar uma ideia rápida. [job: J1]
5. Como Bia, quero ver a Razão de contraste com duas casas decimais, para saber a folga do par. [job: J1] [princípio 3]
6. Como Bia, quero ver o resultado de texto normal, texto grande e elemento gráfico, em AA e AAA, de uma vez, para não precisar saber o tamanho do texto antes. [job: J1]
7. Como Bia, quero que cada veredito diga o Critério e o mínimo exigido, para não consultar a norma. [princípio 3]
8. Como Bia, quero que o número exibido nunca contradiga o veredito, para confiar no resultado na fronteira (4,49:1 falha, 4,50:1 passa). [princípio 5]
9. Como Bia, quero que um texto com transparência seja avaliado como o navegador o mostra, sobre o fundo, para ter o veredito real. [job: J1]
10. Como Bia, quero saber quando um fundo transparente não pode ser avaliado e o que informar no lugar, para não receber um veredito falso.
11. Como Bia, quero ver no próprio campo quando o que colei não é uma cor, com um exemplo do que é aceito, para corrigir sem adivinhar.
12. Como Bia, quero que a área de resultado diga qual campo corrigir quando não há resultado, para nunca ler o veredito de outra cor.
13. Como Bia, quero inverter primeiro plano e fundo com um botão, para testar o par ao contrário sem colar de novo. [job: J1]
14. Como Bia, quero que recarregar a página mantenha o meu par, para não perder o trabalho. [ADR 0001]
15. Como Bia, quero copiar o link do par com um botão e ver a confirmação, para mandar ao Rafa. [job: J1]
16. Como Rafa, quero abrir o link que a Bia mandou e ver exatamente o mesmo par e resultado, para decidir sem perguntar. [persona: Rafa]
17. Como Rafa, quero que um link cortado ou editado abra com o que deu para ler e o campo problemático marcado, para entender o que faltou. [persona: Rafa]
18. Como quem usa só teclado, quero completar a verificação inteira sem mouse, na ordem visual. [persona: Bia] [ux/accessibility.md]
19. Como quem usa leitor de tela, quero ouvir um resumo curto quando o resultado muda, sem que cada tecla seja anunciada. [ux/accessibility.md]
20. Como quem usa ampliação, quero que a 200% e até 320 px de largura nada exija rolagem horizontal. [princípio 2]
21. Como Bia, quero que a interface siga o tema claro ou escuro do sistema sem mudar a amostra do par, para não distorcer a percepção das minhas cores. [princípio 4]
22. Como Bia, quero a explicação de cada Critério a um clique, para entender um veredito sem sair da ferramenta. [princípio 3]
23. Como Bia, quero que a ferramenta funcione depois de carregada mesmo sem conexão, porque nada depende de servidor. [ADR 0001]

## UX

**Origem do design:** [protótipo `prototype/par-layout`, variante A](https://github.com/yuricoppe/contrast-lab/tree/prototype/par-layout), escolhida pelo dono em 2026-12-18. Layout, ordem e o que o protótipo ensinou: [screens.md](../ux/screens.md#par-layout-escolhido). O código do protótipo não entra no produto: é refeito com testes.

**Fluxos:** [F1 - Verificar um Par de cores](../ux/flows.md#f1---verificar-um-par-de-cores-job-j1-job-j4), sem as transições que levam a F2 (a **Correção** chega na slice de J2). Nesta slice, o estado Exemplo mostra o resultado, sem Correção.

**Matriz de estados:**

| Elemento | Estados necessários | Fonte |
| --- | --- | --- |
| Campo "Cor do primeiro plano" | padrão, foco, preenchido, inválido (com mensagem), texto longo | protótipo, variante A |
| Campo "Cor de fundo" | padrão, foco, preenchido, inválido (com mensagem), fundo transparente (com explicação), texto longo | protótipo, variante A |
| Amostra que abre o seletor (uma por cor) | padrão, hover, foco, pressionado | protótipo, variante A |
| Botão Inverter cores | padrão, hover, foco, pressionado | protótipo, variante A |
| Botão Copiar link | padrão, hover, foco, pressionado, confirmado ("Link copiado"); desabilitado enquanto não há par válido | protótipo, variante A |
| Rótulo "Exemplo" | visível (só no estado Exemplo), ausente | protótipo, variante A |
| Aviso de link com valor inválido | visível, ausente | protótipo, variante A |
| Amostra do par (texto e elemento sobre o fundo) | par válido; sem par (campo inválido ou fundo transparente); primeiro plano com alfa | protótipo, variante A |
| Razão de contraste | valor; sem valor | protótipo, variante A |
| Tabela de resultado | com resultado (passa e falha por célula, "não se aplica"); sem resultado (qual campo corrigir); fundo transparente ("Sem resultado: corrija a cor de fundo."); em telas estreitas, uma linha por Uso com o nível em cada veredito | protótipo, variante A |
| Explicação dos critérios (abre e fecha) | fechada, aberta, foco | protótipo, variante A |
| Vista inteira | tema claro, tema escuro; desktop; até 320 px; zoom de 200% | protótipo, variante A (temas, desktop e 320 px; o zoom de 200% decorre do reflow em 320 px) |

**Casos de borda:**

- *Dados e vazio.* Não há tela vazia: sem estado no link, abre o Exemplo (#808080 sobre #FFFFFF, razão 3,94:1, falha no texto normal AA, passa no texto grande AA e no elemento gráfico AA). Com par no link, o link manda. [decisão do dono, 2026-12-18]
- *Texto longo.* Um valor muito longo colado fica inteiro no campo, que rola por dentro sem alargar o layout; a mensagem de erro abaixo quebra linha. (Um campo de uma linha não quebra texto: ver suposição 13 em [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md).)
- *Espaços.* Espaços antes e depois do valor são ignorados.
- *Maiúsculas.* Hex em maiúsculas ou minúsculas é aceito; o link guarda o valor normalizado.
- *Digitação parcial.* O erro aparece ao sair do campo ou ao colar, nunca a cada tecla; enquanto a pessoa digita um valor incompleto, a tabela não muda.
- *Inválido.* Valor que não é hex válido nesta slice (inclusive `rgb()`, `hsl()`, `oklch()` e nomes, que chegam na slice de J4): erro no campo; a tabela é substituída por "Sem resultado".
- *Cores iguais.* Razão 1,00:1, falha em tudo; é um resultado válido.
- *Primeiro plano com alfa (hex de 4 ou 8 dígitos).* Combinado sobre o fundo antes do cálculo; a tela mostra a cor resultante usada no cálculo.
- *Fundo com alfa.* Recusado com explicação; sem tabela.
- *Fronteira.* #777777 sobre #FFFFFF dá 4,478…:1: exibe "4,47:1" e falha no 1.4.3 AA; #767676 sobre #FFFFFF dá 4,542…:1: exibe "4,54:1" e passa.
- *Link.* Link sem estado abre o Exemplo; link com par válido abre o par; link com um valor ilegível abre o que deu para ler, marca o campo e avisa; link com parâmetros desconhecidos os ignora.
- *Repetição.* Copiar link várias vezes apenas repete a confirmação; não há ação que possa duplicar dados.
- *Sem rede.* Depois de carregada, a vista funciona sem conexão; não há estado offline. [ADR 0001]
- *Área de transferência indisponível.* Se o navegador negar a cópia, a confirmação é trocada por "Não deu para copiar. Copie o endereço da barra do navegador.", anunciada. (Ver Notas.)

**Acessibilidade:**

- Sem widget complexo próprio: campos de texto nativos com rótulo visível, `input type="color"` nativo para o seletor, botões, `details` nativo para a explicação, tabela com cabeçalhos de linha e de coluna ([accessibility.md](../ux/accessibility.md)).
- **Caminho de teclado:** Tab para o campo do primeiro plano → amostra do seletor do primeiro plano → botão Inverter cores → campo de fundo → amostra do seletor de fundo → Copiar link → tabela de resultado (lida pelo leitor de tela) → explicação dos critérios. A ordem de Tab segue a ordem visual em todas as larguras.
- **Anúncios:** região viva educada com o resumo depois de ~0,5 s sem digitar ("Razão 3,94 para 1. Passa em 2 de 5 critérios."); "Sem resultado: corrija a cor de fundo." quando a tabela some; "Link copiado" ao copiar. O erro fica associado ao campo, que é marcado como inválido.
- **Amostra do par:** é conteúdo da pessoa, não texto da interface, e pode falhar de propósito (o Exemplo falha). Tem papel de imagem e nome acessível que diz as duas cores ("Amostra: #808080 sobre #FFFFFF"); fica fora do requisito de 7:1 do princípio 5. [#5, protótipo]
- **Veredito sem depender de cor:** cada célula tem ícone e palavra ("Passa", "Falha"), nunca só cor. [princípio 4]
- **Alvos:** todos os controles com pelo menos 24 por 24 px CSS. Nada depende de arrastar nem de passar o mouse por cima. [princípio 2]
- **Contraste da própria interface:** texto em 7:1 (4,5:1 para texto grande) nos dois temas; controles e foco em 3:1. [princípio 5]
- **Movimento:** a única animação é a confirmação aparecendo e sumindo; com movimento reduzido, ela aparece e some sem transição.

**Microcopy** ([voice.md](../ux/voice.md)):

| Onde | Texto |
| --- | --- |
| Rótulos dos campos | "Cor do primeiro plano", "Cor de fundo" |
| Dica abaixo de cada campo | "Hex, por exemplo #1F2937" |
| Nome da amostra (leitor de tela) | "Escolher cor do primeiro plano", "Escolher cor de fundo" |
| Botões | "Inverter cores", "Copiar link" |
| Rótulo do exemplo | "Exemplo: troque as cores para verificar as suas" |
| Razão | "Razão de contraste 3,94:1" |
| Cabeçalho da tabela | "Resultado por uso"; colunas "AA" e "AAA" |
| Linhas | "Texto normal"; "Texto grande (a partir de 24 px, ou 18,66 px em negrito)"; "Elemento gráfico (ícones, bordas, indicador de foco)" |
| Célula que passa | "Passa — 1.4.3, mínimo 4,5:1" (critério e mínimo de cada célula: texto normal 1.4.3 4,5:1 e 1.4.6 7:1; texto grande 1.4.3 3:1 e 1.4.6 4,5:1; elemento gráfico 1.4.11 3:1) |
| Célula que falha | "Falha — 1.4.3, mínimo 4,5:1" |
| Veredito em telas estreitas (sem o cabeçalho de colunas) | "AA: Passa — 1.4.3, mínimo 3:1" / "AAA: Falha — 1.4.6, mínimo 4,5:1"; "AAA: não se aplica" [#5, protótipo] |
| Nome da amostra (leitor de tela) | "Amostra: #808080 sobre #FFFFFF" |
| Elemento gráfico, AAA | "Não se aplica" |
| Erro no campo | "Não é uma cor. Use hex, por exemplo #1F2937." |
| Sem resultado | "Sem resultado: corrija a cor de fundo." / "Sem resultado: corrija a cor do primeiro plano." |
| Fundo transparente | "O fundo não pode ser transparente: o contraste depende do que está atrás dele. Informe a cor opaca que aparece por baixo." |
| Primeiro plano com alfa | "Calculado com a cor resultante sobre o fundo: #9A9A9A" (o valor é o da cor composta) |
| Link com valor inválido | "O link tinha um valor inválido. Corrija o campo marcado." |
| Confirmação | "Link copiado" |
| Falha ao copiar | "Não deu para copiar. Copie o endereço da barra do navegador." |
| Resumo anunciado | "Razão 3,94 para 1. Passa em 2 de 5 critérios." |
| Explicação (título do `details`) | "O que significam estes critérios" |

## Decisões de implementação

- **Stack:** site estático com Vite, React e TypeScript, pnpm, Node 24 LTS; Vitest e Playwright com axe ([ADR 0002](../adr/0002-stack-vite-react-typescript.md)).
- **Módulo de contraste** (TypeScript puro, sem interface): recebe duas cores, compõe o primeiro plano com alfa sobre o fundo, calcula a luminância relativa e a Razão de contraste pelo WCAG 2.2 e devolve, para cada Uso e nível, o veredito, o Critério e o mínimo. Compara sempre pelo valor exato (≥ mínimo) e oferece a razão formatada truncada em duas casas com vírgula.
- **Leitor de cor desta slice:** aceita hex de 3, 4, 6 e 8 dígitos, com ou sem `#`, ignorando espaços e maiúsculas; devolve a cor ou um erro, nunca lança exceção nem trava, com qualquer entrada (regra 25 do `AGENTS.md`). Os demais formatos chegam na slice de J4.
- **Máquina de estados da vista Par:** um módulo TypeScript puro que implementa F1: recebe eventos (abrir com link, editar campo, sair do campo, colar, inverter, copiar link) e devolve o estado (Exemplo, Pronto, Inválido, Fundo transparente), os erros por campo, o resultado, o resumo a anunciar e o link a gravar. A interface React só desenha esse estado e envia eventos.
- **Link:** o par fica em parâmetros legíveis no endereço (por exemplo, primeiro plano e fundo em hex normalizado). A cada par válido, o endereço é substituído no histórico, sem criar entrada nova.
- **Tokens:** a interface usa só tokens; a fonte dos tokens fica no repositório e um comando gera o arquivo de propriedades CSS, nunca editado à mão. Um teste usa o próprio módulo de contraste para verificar que cada par de tokens de texto passa em 7:1 nos dois temas. Paleta só de tons neutros. [princípio 4] [princípio 5]
- **Escalas:** espaçamento em múltiplos de 4 px; fonte do sistema, corpo de 16 px, escala tipográfica de razão 1,25; um único movimento (a confirmação), desligado com movimento reduzido.
- **CI:** os jobs `checks` (typecheck, lint, test, build) e `e2e` (Playwright com axe) entram num pull request próprio, como a regra 16 pede, e os comandos passam a constar em `## This repository` do `AGENTS.md`.

## Seams e testes

- **Seams:**
  1. **A máquina de estados da vista Par** (seam principal). Eventos entram, estado sai. Pega: todas as transições de F1, o Exemplo, o link válido e o inválido, a transparência no primeiro plano e no fundo, a fronteira de 4,5, o truncamento, o resumo anunciado e o link gravado. Não pega: o desenho, o foco, o que o leitor de tela realmente lê, a área de transferência.
  2. **O navegador, por Playwright com axe.** Pega: o caminho de teclado, o foco visível, os nomes acessíveis, a região viva, o tema claro e escuro, o reflow a 320 px e o zoom de 200%, o endereço sendo substituído e o Copiar link. Não pega: a matemática de cada combinação (fica no seam 1), nem o que NVDA e VoiceOver anunciam de fato (fica para a verificação manual antes do release).
- **O que torna um teste bom aqui:** dado um link ou uma sequência de eventos, o estado resultante. Os testes afirmam relações ("passa", "falha", "o link reproduz o par", "o erro está no campo de fundo") e usam valores fixados fora do nosso código: os mínimos do WCAG e razões de referência conhecidas (#767676 sobre #FFFFFF passa em 4,5:1; #777777 falha). Nenhum teste toca componentes React por dentro.
- **Testes de UI (ponta a ponta):**
  - caminho de teclado completo: colar as duas cores, inverter, copiar link, ler a tabela;
  - valor inválido: o erro aparece no campo ao sair e a tabela some;
  - abrir um link válido e um com valor inválido;
  - tema escuro e claro e largura de 320 px, com axe sem violações. A amostra do par fica fora da regra de contraste do axe, porque mostra as cores da pessoa; todo o resto da vista é checado.
- **Teste dos tokens:** cada par de tokens de texto passa em 7:1 nos dois temas, verificado pelo módulo de contraste.
- **Referências:** não há testes no repositório ainda; esta slice cria os primeiros.

## Fora de escopo

- A **Correção** e o **Alvo** (F2): slice de J2.
- Formatos `rgb()`, `hsl()`, `oklch()`, nomes de cor e o aviso de fora do sRGB: slice de J4.
- A vista **Paleta** e colar tokens ou variáveis CSS: slice de J3.
- APCA ([OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md)).
- Outro idioma além do pt-BR (os textos ficam centralizados para isso).

## Notas

- **Pré-requisitos do dono:** o preview por pull request depende de vincular o projeto na Vercel (em aberto em [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md)); sem ele, a definição de pronto ("preview revisado") não fecha.
- **O protótipo cobre** os estados Exemplo, Pronto, Inválido, Fundo transparente, primeiro plano com alfa, link inválido e Link copiado (parâmetro `?state=`), nos temas claro e escuro, no desktop e em 320 px. Hover, foco, pressionado e a explicação aberta vêm da interação; texto longo e zoom de 200% não têm estado próprio no protótipo.
- **O que o protótipo ensinou** ([#5](https://github.com/yuricoppe/contrast-lab/issues/5)), já refletido acima: a amostra precisa de nome acessível e fica fora da regra de contraste do axe; em telas estreitas cada veredito diz o nível. O protótipo também mostrou dois erros que a implementação não pode repetir: a tabela mudava enquanto a pessoa ainda digitava, e "Sem resultado" e "Link copiado" não eram anunciados. A spec já pede o contrário (Casos de borda e Acessibilidade).
- Suposições registradas em [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md):
  - **5.** Nesta slice, só hex; os outros formatos ficam para a slice de J4.
  - **6.** Com primeiro plano transparente, a tela mostra a cor resultante usada no cálculo (I-07).
  - **7.** A explicação dos critérios é um bloco que abre e fecha, abaixo da tabela.
  - **8.** O par de exemplo é #808080 sobre #FFFFFF.
  - **9.** Tokens: a fonte fica no repositório, um comando gera o CSS, e um teste confere os pares de texto em 7:1; não há biblioteca de componentes.
  - **10.** Escalas: espaçamento de 4 px, fonte do sistema com corpo de 16 px e razão 1,25, um só movimento.
  - **11.** A cópia negada pelo navegador mostra uma mensagem pedindo para copiar da barra de endereço.
