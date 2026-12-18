# Princípios

De 3 a 7 princípios que decidem os trade-offs. Cada um com o porquê em uma linha e um exemplo de decisão que ele resolveu.

## 1. Nada sai do navegador

Todo cálculo acontece no dispositivo e o estado vive no link; não há conta nem servidor guardando cores.
**Por quê:** a pessoa começa a usar sem cadastro, e não existe dado para vazar.
**Decidiu:** guardar uma sessão é compartilhar ou salvar o link, não "salvar projeto". [ADR 0001]

## 2. Desktop primeiro, nada quebra no celular

O layout é pensado para a tela do computador, onde Bia e Rafa trabalham, mas se reorganiza até 320 px de largura sem rolagem horizontal, e tudo funciona por toque.
**Por quê:** as personas trabalham no desktop, e o WCAG 1.4.10 exige o reflow de qualquer forma.
**Decidiu:** nenhuma interação depende de arrastar nem de passar o mouse por cima; os alvos têm pelo menos 24 px. [persona: Bia] [persona: Rafa] [decisão do dono, 2026-12-18]

## 3. O critério está sempre à vista

Todo resultado mostra o número e o nome do **Critério** ("1.4.3 AA — texto normal, mínimo 4.5:1"); a explicação mais longa fica a um clique.
**Por quê:** Bia e Rafa conhecem o básico do WCAG, mas não decoram os limites.
**Decidiu:** um "passa" nunca aparece sozinho, sem dizer em quê. [persona: Bia] [decisão do dono, 2026-12-18]

> Pendente: quais outros princípios decidem os trade-offs do Contrast Lab (por exemplo, entre mostrar o número exato da Razão de contraste e mostrar só se passa ou não)?
