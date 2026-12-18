# Contrast Lab

Ferramenta web em que designers e desenvolvedores verificam o contraste de cada **Par de cores** contra o WCAG e corrigem os que não passam.

## Linguagem

**Par de cores**:
Uma cor de primeiro plano (texto, ícone ou borda) e a cor de fundo sobre a qual ela aparece. É a unidade que o Contrast Lab avalia.
_Evitar_: combinação, dupla, par de contraste

**Razão de contraste**:
O número de 1:1 a 21:1 que o WCAG 2.2 calcula a partir da luminância relativa das duas cores de um **Par de cores**.
_Evitar_: nota de contraste, score

**Critério**:
Um critério de sucesso do WCAG que define o limite mínimo de **Razão de contraste** para um uso: 1.4.3 (texto, AA), 1.4.6 (texto, AAA) e 1.4.11 (componentes e gráficos, AA).
_Evitar_: regra, nível, teste

**Uso**:
O tipo de elemento que um **Par de cores** colore, que decide qual limite de **Razão de contraste** vale: texto normal, texto grande (a partir de 24 px, ou 18,66 px em negrito) ou elemento gráfico (ícone, borda, indicador de foco).
_Evitar_: tipo, categoria, tamanho

**Paleta**:
O conjunto de cores com que a pessoa trabalha, do qual saem os **Pares de cores** possíveis.
_Evitar_: tema, esquema de cores

**Correção**:
A cor que substitui uma das duas cores de um **Par de cores** que falha: a mais próxima da original que atinge o **Alvo**, mudando só a luminosidade.
_Evitar_: sugestão, ajuste, fix

**Alvo**:
O **Uso** e o nível (AA ou AAA) que uma **Correção** precisa atingir.
_Evitar_: meta, objetivo, nível desejado

## Telas

**Par**:
A vista em que a pessoa verifica e corrige um único **Par de cores**, com o resultado de cada **Uso** e **Critério**.
_Evitar_: verificador, checker, editor

**Paleta** (vista):
A vista que mostra a matriz de todas as combinações de primeiro plano e fundo de uma **Paleta**; cada célula abre aquele par na vista **Par**.
_Evitar_: grade, matriz (na interface)
