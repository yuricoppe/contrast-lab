# Jornadas

Para cada job, a jornada de ponta a ponta: etapas, o que a pessoa faz, pensa e sente em cada uma, os pontos de contato e as dores. Marca quais etapas o produto cobre.

## J1 - Verificar um Par de cores [persona: Bia] [decisão do dono, 2026-12-18]

| # | Etapa | O que Bia faz | Pensa ou sente | Ponto de contato | Coberta pelo produto |
| --- | --- | --- | --- | --- | --- |
| 1 | Dúvida | Está no Figma com uma cor de texto ou componente em dúvida | "Será que esse cinza passa?" | Figma | não |
| 2 | Copiar | Copia o valor do primeiro plano e o do fundo | Chato: dois valores, idas e vindas | Figma, área de transferência | não |
| 3 | Abrir | Abre o Contrast Lab ou volta para a aba aberta | Quer o resultado sem cadastro | Contrast Lab, vista **Par** | sim |
| 4 | Colar e ler | Cola os dois valores e lê o resultado de cada **Uso** | Quer saber em quê passa, não só "passa" | vista **Par** | sim |
| 5 | Corrigir | Se falha, segue para J2 | Quer a cor mais próxima, não outra paleta | vista **Par** | sim (J2) |
| 6 | Voltar | Leva a cor final para o Figma | De novo copiar e colar | Figma | não |
| 7 | Compartilhar | Opcionalmente, guarda o link ou manda para o Rafa | Quer que o Rafa veja o mesmo resultado | link | sim |

**Dores principais:** copiar e colar entre ferramentas (etapas 2 e 6) e ler um veredito que não diz o critério (etapa 4). A integração com o Figma fica fora por ora: [IDEAS.md](../IDEAS.md), I-01.

## J2 - Corrigir um Par de cores que falha [persona: Bia] [decisão do dono, 2026-12-18]

| # | Etapa | O que Bia faz | Pensa ou sente | Ponto de contato | Coberta pelo produto |
| --- | --- | --- | --- | --- | --- |
| 1 | Descobrir | Vê que o par falha no **Alvo** | "Quanto preciso mudar?" | vista **Par** | sim |
| 2 | Escolher | Decide qual cor pode mudar (em geral o texto, porque o fundo é a superfície da marca) | Não quer mexer na cor da marca | vista **Par** | sim |
| 3 | Comparar | Compara a Correção mais clara e a mais escura, com antes e depois | Quer a que ainda parece a mesma cor | vista **Par** | sim |
| 4 | Aplicar | Aplica uma Correção e confere o novo resultado | Alívio, sem tentativa e erro | vista **Par** | sim |
| 5 | Levar | Copia a cor nova, no formato em que tinha colado, para o Figma | Ainda é copiar e colar | Figma | não (I-01) |

## J4 - Verificar cores vindas do código [persona: Rafa] [decisão do dono, 2026-12-18]

| # | Etapa | O que Rafa faz | Pensa ou sente | Ponto de contato | Coberta pelo produto |
| --- | --- | --- | --- | --- | --- |
| 1 | Dúvida | Implementa um estado ou tema que o design não previu | "Ninguém verificou isso" | editor de código | não |
| 2 | Colar | Cola os valores como estão no CSS (`oklch()`, `rgb()` com alfa, hex) | Não quer converter nada | vista **Par** | sim |
| 3 | Ler | Lê o resultado de cada **Uso** | Quer um sim ou não com o critério | vista **Par** | sim |
| 4 | Corrigir | Se falha, aplica uma **Correção**, que volta no mesmo formato | Quer colar de volta sem converter | vista **Par** | sim (J2) |
| 5 | Registrar | Manda o link no pull request ou para a Bia | Quer que a decisão fique rastreável | link | sim |

> Pendente: a jornada de J3, num grill próprio quando J3 for a próxima slice. [decisão do dono, 2026-12-18]
