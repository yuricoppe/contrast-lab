# Contrast Lab

Ferramenta web em que designers e desenvolvedores verificam o contraste de cada **Par de cores** contra o WCAG e corrigem os que não passam.

> Pendente: quais outros conceitos a pessoa vê na tela (paleta, sugestão de correção, relatório)? Entram aqui antes de aparecer em código ou copy.

## Linguagem

**Par de cores**:
Uma cor de primeiro plano (texto, ícone ou borda) e a cor de fundo sobre a qual ela aparece. É a unidade que o Contrast Lab avalia.
_Evitar_: combinação, dupla, par de contraste

**Razão de contraste**:
O número de 1:1 a 21:1 que o WCAG calcula a partir da luminância relativa das duas cores de um **Par de cores**. [ver suposição 2 em docs/OPEN-QUESTIONS.md]
_Evitar_: nota de contraste, score

**Critério**:
Um critério de sucesso do WCAG que define o limite mínimo de **Razão de contraste** para um uso: 1.4.3 (texto, AA), 1.4.6 (texto, AAA) e 1.4.11 (componentes e gráficos, AA).
_Evitar_: regra, nível, teste
