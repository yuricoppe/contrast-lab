# Fundamentos do design system

## Onde vive

Só no código, por enquanto: não há biblioteca no Figma.

Começa do zero, sem biblioteca de componentes: a vista Par usa controles nativos ([accessibility.md](./accessibility.md)). [ADR 0002] [suposição 9](../OPEN-QUESTIONS.md)

## Tokens

A fonte dos tokens fica no repositório; um comando gera o arquivo de propriedades CSS, nunca editado à mão; um teste usa o módulo de contraste para conferir os pares de texto em 7:1 nos dois temas. Coleções: cor (só neutros, claro e escuro), espaçamento, tipografia. [princípio 4] [princípio 5] [suposição 9](../OPEN-QUESTIONS.md)

O comando é `pnpm tokens`; o arquivo gerado e a fonte estão listados em `AGENTS.md` (`## This repository`). [#4](https://github.com/yuricoppe/contrast-lab/issues/4)

## Componentes

> Pendente: o inventário de componentes e o componente de código que corresponde a cada um.

## Regras

Decidido até aqui [decisão do dono, 2026-12-18]:
- **Papéis de cor:** só tons neutros na interface; nenhuma cor de marca nem de status (verde e vermelho). O veredito usa ícone e palavra. [princípio 4]
- **Temas:** claro e escuro, seguindo a preferência do sistema. A amostra do **Par de cores** mostra exatamente as cores informadas, em qualquer tema.

Campos e botões com 48 px de altura (`space` 12), o que deixa os alvos bem acima de 24 px e alinha campo, amostra de cor e botão. [#5, protótipo variante A] Espaçamento em múltiplos de 4 px; fonte do sistema, corpo de 16 px, escala de razão 1,25; um único movimento (a confirmação aparecendo e sumindo), desligado com movimento reduzido. [suposição 10](../OPEN-QUESTIONS.md)

## Pares de contraste permitidos para texto

Todo par de tokens usado para texto passa em 7:1 (4.5:1 para texto grande), nos dois temas; controles e foco em 3:1. [princípio 5]

A lista fica na fonte dos tokens, em `contrastRequirements`, e o teste dos tokens confere cada par nos dois temas. Hoje: texto e texto secundário sobre fundo e superfície (7:1); borda e foco sobre fundo e superfície (3:1). [#4](https://github.com/yuricoppe/contrast-lab/issues/4)
