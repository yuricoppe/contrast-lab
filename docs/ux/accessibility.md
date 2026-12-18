# Acessibilidade

## O nível exigido

WCAG 2.2 nível AA em toda a interface, como exige o `AGENTS.md`. Uma ferramenta de contraste que falha em contraste perde a credibilidade.

> Pendente: alguma tela deve ir além do AA (por exemplo, AAA para texto)?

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

> Pendente: para cada tarefa principal, como a completa quem usa só teclado, quem usa leitor de tela e quem usa ampliação. Por exemplo, como o resultado de cada Critério é anunciado.
