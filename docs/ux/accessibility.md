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

> Pendente: o padrão WAI-ARIA de cada widget complexo, como o seletor de cor e o controle deslizante de luminosidade.

## Tarefas principais por tecnologia assistiva

### J1 - Verificar um Par de cores ([F1](./flows.md))

| Quem | Como completa |
| --- | --- |
| Só teclado | Tab até o campo de primeiro plano, cola o valor; Tab até o campo de fundo, cola; Tab até a tabela de resultado. O botão **Inverter** e as amostras do seletor nativo estão na ordem de Tab, na ordem visual. |
| Leitor de tela | Cada campo tem rótulo visível ("Cor do primeiro plano", "Cor de fundo"); erro associado ao campo e campo marcado como inválido. Ao mudar o resultado, uma região viva educada anuncia o resumo depois de ~0,5 s sem digitar. A tabela tem cabeçalhos de linha (Uso) e de coluna (AA, AAA). |
| Ampliação | A 200% e até 320 px de largura, campos e tabela empilham sem rolagem horizontal; o resultado fica logo abaixo dos campos, perto de onde a pessoa digitou. |

> Pendente: J2, J3 e J4.
