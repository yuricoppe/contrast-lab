# Inventário de telas

| Tela | Propósito | Fluxos | Estados que precisa mostrar | Fonte de design |
| --- | --- | --- | --- | --- |
| **Par** | Verificar e corrigir um **Par de cores** | F1, F2 | Exemplo, Pronto, Inválido, Fundo transparente, Passa no Alvo, Com Correção, Alvo inalcançável; avisos de link com valor inválido e de cor fora do sRGB; confirmação de link copiado | [protótipo `prototype/par-layout`, variante A](https://github.com/yuricoppe/contrast-lab/tree/prototype/par-layout) |
| **Paleta** | Matriz de combinações de uma **Paleta** | pendente (J3) | pendente | nenhuma |

> Pendente: os estados da vista **Paleta**, que saem de F3, num grill próprio.

## Par: layout escolhido

Variante A, **Coluna única**, escolhida pelo dono em 2026-12-18 entre três variantes ([protótipo `prototype/par-layout`, variante A](https://github.com/yuricoppe/contrast-lab/tree/prototype/par-layout); [#5](https://github.com/yuricoppe/contrast-lab/issues/5)). [decisão do dono, 2026-12-18]

Ordem de cima para baixo: aviso de link inválido ou rótulo de exemplo → cor do primeiro plano, Inverter cores, cor de fundo (lado a lado no desktop, empilhados em telas estreitas) → amostra do par (texto normal, texto grande, elemento gráfico) → Razão de contraste e Copiar link → tabela "Resultado por uso" → "O que significam estes critérios".

**Por quê:** segue a ordem da jornada de J1 (colar, ver, ler) [job: J1]; é a variante que menos muda entre desktop e 320 px [princípio 2]; o resultado fica logo abaixo da amostra.

**Descartadas:** B (painel lateral) usa melhor o desktop, mas em telas estreitas vira a A com um painel a mais. C (amostra em cada linha da tabela) põe o veredito ao lado do que ele julga, mas é mais densa e transbordou 6 a 8 px em 320 px.

**O que o protótipo ensinou, para a implementação ([#7](https://github.com/yuricoppe/contrast-lab/issues/7)):**
- A amostra mostra as cores da pessoa, que podem falhar de propósito (o Exemplo falha): o axe acusa contraste nela. A amostra é conteúdo da pessoa, não texto da interface; o teste precisa excluí-la da regra de contraste do axe, e ela precisa de um nome acessível que diga as duas cores.
- Em telas estreitas, a tabela vira uma linha por Uso e o cabeçalho AA/AAA some: cada veredito precisa dizer o nível ("AA: Passa — 1.4.3, mínimo 3:1"), senão o nível se perde.
- Botões e campos com 48 px de altura (`--space-12`) deixaram os alvos folgados acima de 24 px e alinharam campo, amostra de cor e botão.
