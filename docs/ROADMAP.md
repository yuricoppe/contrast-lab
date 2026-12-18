# Roadmap

Cada slice deixa a persona principal (pendente em [ux/personas.md](./ux/personas.md)) fazer algo novo de ponta a ponta. Os termos em maiúscula estão em [GLOSSARY.md](../GLOSSARY.md); as decisões que moldam a ordem estão em [docs/adr/](./adr/).

Toda slice termina com: checks do CI verdes, [definição de pronto de UX](./ux/definition-of-done.md) cumprida e preview na Vercel revisado.

## Ordem de trabalho

As slices seguem a prioridade dos jobs: J1 → J2 → J4 → J3 ([jobs.md](./ux/jobs.md)). A primeira slice entrega J1 de ponta a ponta e também escolhe a stack, registrada num ADR. [decisão do dono, 2026-12-18]

| # | Slice | Bia passa a conseguir | Depende de | Issue |
| --- | --- | --- | --- | --- |
| 1 | Verificar um par em hex | colar duas cores em hex (ou escolher no seletor), ver a Razão de contraste e o veredito de cada Uso em AA e AAA com o Critério escrito, inverter as cores e ler a explicação dos critérios | — | [#7](https://github.com/yuricoppe/contrast-lab/issues/7) |
| 2 | Valores inválidos e transparência | saber no próprio campo quando o que colou não é cor, ter o texto transparente avaliado como o navegador mostra e ser avisada quando um fundo transparente não pode ser avaliado | 1 | [#8](https://github.com/yuricoppe/contrast-lab/issues/8) |
| 3 | Compartilhar pelo link | recarregar sem perder o par, copiar o link e ver o Rafa abrir exatamente o mesmo par; um link cortado abre com o campo marcado | 1, 2 | [#9](https://github.com/yuricoppe/contrast-lab/issues/9) |

Preparação, sem efeito visível para a Bia, que destrava a slice 1 ([spec](./specs/verificar-par-de-cores.md), issue pai [#2](https://github.com/yuricoppe/contrast-lab/issues/2)): vincular a Vercel ([#3](https://github.com/yuricoppe/contrast-lab/issues/3), do dono), a stack e os tokens ([#4](https://github.com/yuricoppe/contrast-lab/issues/4)), o CI completo ([#6](https://github.com/yuricoppe/contrast-lab/issues/6)) e o protótipo do layout da vista Par ([#5](https://github.com/yuricoppe/contrast-lab/issues/5)).

## Fora de escopo

- **Conta e projetos salvos.** O estado vive no link. [ADR 0001](./adr/0001-sem-conta-tudo-no-navegador.md)
- **Extrair cores de imagens ou capturas de tela.** Não serve a J1–J4. [IDEAS.md](./IDEAS.md), I-02
- **Simular deficiências de visão de cores.** Não serve a J1–J4. [IDEAS.md](./IDEAS.md), I-03

[decisão do dono, 2026-12-18]
