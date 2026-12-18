# Arquitetura de informação

## Modelo de navegação

Duas vistas, cada uma com link próprio que guarda o estado inteiro: **Par** e **Paleta**. Não há conta nem área logada. [ADR 0001] [decisão do dono, 2026-12-18]

## Seções principais

| Vista | Para quê | Jobs | Chega quando |
| --- | --- | --- | --- |
| **Par** | Verificar e corrigir um **Par de cores** | J1, J2, J4 | Primeira slice |
| **Paleta** | Ver a matriz de combinações de uma **Paleta** | J3 | Slice de J3 |

Até a slice de J3, a vista **Par** é o produto inteiro.

## Modelo de objetos

- Um **Par de cores** é avaliado em cada **Uso** (texto normal, texto grande, elemento gráfico), e cada Uso tem um **Critério** AA e, para texto, um AAA.
- Uma **Paleta** gera os pares que a vista Paleta mostra.

- Quando um par não atinge o **Alvo**, a vista **Par** mostra até duas **Correções** para a cor escolhida. Aplicar uma substitui aquela cor no par. [job: J2] [decisão do dono, 2026-12-18]

## O que mora onde

- Na vista **Par**, o resultado é uma tabela: uma linha por **Uso**, colunas AA e AAA. Para elemento gráfico, AAA aparece como "não se aplica". [princípio 3] [job: J1] [decisão do dono, 2026-12-18]
- Cada célula da vista **Paleta** abre aquele par na vista **Par**.
- Abrir o Contrast Lab sem estado no link mostra na vista **Par** um par de exemplo que falha, já com o resultado e a correção sugerida. Com estado no link, o link manda. [ADR 0001] [decisão do dono, 2026-12-18]
