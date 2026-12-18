# Acessibilidade

## O nível exigido

WCAG 2.2 nível AA em toda a interface, como exige o `AGENTS.md`. Uma ferramenta de contraste que falha em contraste perde a credibilidade.

Além disso, todo texto do próprio Contrast Lab passa no AAA (7:1; 4.5:1 para texto grande) nos temas claro e escuro. [princípio 5] [decisão do dono, 2026-12-18]

## Tecnologias assistivas e formas de entrada

Toda tarefa precisa ser possível só com teclado, com leitor de tela e com ampliação de tela em 200%, porque as personas podem depender disso. [persona: Bia] [persona: Rafa]

Mínimo testado antes de cada release [decisão do dono, 2026-12-18]:

| Tipo | O que é testado |
| --- | --- |
| Leitor de tela | NVDA com Chrome no Windows; VoiceOver com Safari no macOS. VoiceOver no iOS como melhor esforço. |
| Navegador | As duas últimas versões de Chrome, Firefox, Safari e Edge. |
| Ampliação | Zoom do navegador a 200% e a lupa do sistema operacional. |
| Toque | Suportado: alvos de pelo menos 24 por 24 px CSS, nada que dependa de arrastar ou de passar o mouse por cima. [princípio 2] |

## Padrões de interação

A vista **Par** não tem widget complexo próprio: tudo usa controles nativos, que já trazem papel, nome e teclado. Não há controle deslizante, porque a **Correção** é calculada (F2). [princípio 2]

| Elemento | Padrão |
| --- | --- |
| Cor de primeiro plano, cor de fundo | campo de texto nativo com rótulo visível; erro associado ao campo |
| Amostra que abre o seletor | `input type="color"` nativo, com nome que diz de qual cor é |
| Inverter, Copiar link, cada Correção | botão |
| Qual cor muda | grupo de opções (radio) |
| Alvo | seletor nativo (`select`) |
| Resultado | tabela com cabeçalhos de linha (Uso) e de coluna (AA, AAA) |
| Resumo do resultado, confirmações | região viva educada (`aria-live="polite"`) |

> Pendente: os widgets da vista **Paleta** (a matriz), num grill próprio.

## Tarefas principais por tecnologia assistiva

### J1 - Verificar um Par de cores ([F1](./flows.md))

| Quem | Como completa |
| --- | --- |
| Só teclado | Tab até o campo de primeiro plano, cola o valor; Tab até o campo de fundo, cola; Tab até a tabela de resultado. O botão **Inverter** e as amostras do seletor nativo estão na ordem de Tab, na ordem visual. |
| Leitor de tela | Cada campo tem rótulo visível ("Cor do primeiro plano", "Cor de fundo"); erro associado ao campo e campo marcado como inválido. Ao mudar o resultado, uma região viva educada anuncia o resumo depois de ~0,5 s sem digitar. A tabela tem cabeçalhos de linha (Uso) e de coluna (AA, AAA). |
| Ampliação | A 200% e até 320 px de largura, campos e tabela empilham sem rolagem horizontal; o resultado fica logo abaixo dos campos, perto de onde a pessoa digitou. |

### J2 - Corrigir um Par de cores que falha ([F2](./flows.md))

| Quem | Como completa |
| --- | --- |
| Só teclado | A escolha da cor que muda é um grupo de opções (setas trocam entre primeiro plano e fundo); o **Alvo** é um seletor nativo; cada **Correção** é um botão ("Aplicar #3B4A5C, mais escura"). Tudo na ordem visual, depois da tabela de resultado. |
| Leitor de tela | Cada botão de Correção diz a cor, o sentido e a razão que ela atinge. Ao aplicar, a região viva anuncia o novo resumo. Alvo inalcançável é anunciado com a oferta de mudar a outra cor. |
| Ampliação | Antes e depois ficam lado a lado e empilham em telas estreitas; a diferença é dita em texto, não só mostrada na amostra. |

### J4 - Verificar cores vindas do código

Mesmo caminho de J1 ([F1](./flows.md)); o aviso de cor fora do sRGB fica associado ao campo e é lido pelo leitor de tela.

> Pendente: J3, num grill próprio.
