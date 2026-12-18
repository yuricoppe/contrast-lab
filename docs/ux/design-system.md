# Fundamentos do design system

## Onde vive

Só no código, por enquanto: não há biblioteca no Figma.

> Pendente: o design system começa do zero ou sobre uma biblioteca de componentes? Decidido na primeira slice, via `/keel:to-spec`, junto com o ADR da stack. [decisão do dono, 2026-12-18]

## Tokens

> Pendente: quais coleções de tokens existem, qual arquivo gerado as leva ao código e qual comando o regenera.

## Componentes

> Pendente: o inventário de componentes e o componente de código que corresponde a cada um.

## Regras

Decidido até aqui [decisão do dono, 2026-12-18]:
- **Papéis de cor:** só tons neutros na interface; nenhuma cor de marca nem de status (verde e vermelho). O veredito usa ícone e palavra. [princípio 4]
- **Temas:** claro e escuro, seguindo a preferência do sistema. A amostra do **Par de cores** mostra exatamente as cores informadas, em qualquer tema.

> Pendente: escala de espaçamento, escala tipográfica e movimento.

## Pares de contraste permitidos para texto

Todo par de tokens usado para texto passa em 7:1 (4.5:1 para texto grande), nos dois temas; controles e foco em 3:1. [princípio 5]

> Pendente: a lista de pares de tokens, quando os tokens existirem.
