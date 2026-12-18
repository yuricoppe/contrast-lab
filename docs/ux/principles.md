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

## 4. As cores da pessoa são as únicas cores na tela

A interface do Contrast Lab usa só tons neutros; o veredito é dito com ícone e palavra ("Passa", "Falha"), nunca só com cor. A exceção é o anel de foco, que precisa ser bem visível.
**Por quê:** cores de interface ao lado da amostra distorcem a percepção, e cor nunca pode ser o único sinal (WCAG 1.4.1).
**Decidiu:** nada de verde e vermelho nos resultados; a amostra do par não muda com o tema claro ou escuro. [persona: Bia] [decisão do dono, 2026-12-18]

## 5. O Contrast Lab passa com folga no próprio teste

Todo texto do produto tem contraste de 7:1 (AAA; 4.5:1 para texto grande), nos dois temas. Controles e indicadores de foco têm 3:1.
**Por quê:** uma ferramenta de contraste que mal passa no próprio teste perde a confiança de quem depende dela.
**Decidiu:** o nível de texto do produto é AAA, acima do AA que o `AGENTS.md` exige. [decisão do dono, 2026-12-18]

Cinco princípios bastam por ora; o trade-off entre mostrar o número exato e só "passa ou falha" está resolvido pelo princípio 3 e pela regra de exibição da razão em [flows.md](./flows.md). Um princípio novo entra quando uma rodada de UX revelar um conflito que estes não resolvem. [decisão do dono, 2026-12-18]
