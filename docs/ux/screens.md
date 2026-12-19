# Inventário de telas

| Tela | Propósito | Fluxos | Estados que precisa mostrar | Fonte de design |
| --- | --- | --- | --- | --- |
| **Par** | Verificar e corrigir um **Par de cores** | F1, F2 | Exemplo, Pronto, Inválido, Fundo transparente, Passa no Alvo, Com Correção, Alvo inalcançável; avisos de link com valor inválido e de cor fora do sRGB; confirmação de link copiado | F1: [protótipo `prototype/par-layout`, variante A](https://github.com/yuricoppe/contrast-lab/tree/prototype/par-layout). F2: [protótipo `prototype/correcao`, variante A](https://github.com/yuricoppe/contrast-lab/tree/prototype/correcao). Aviso de cor fora do sRGB: a desenhar |
| **Paleta** | Matriz de combinações de uma **Paleta** | pendente (J3) | pendente | nenhuma |

> Pendente: os estados da vista **Paleta**, que saem de F3, num grill próprio.

## Par: layout escolhido

Variante A, **Coluna única**, escolhida pelo dono em 2026-12-18 entre três variantes ([protótipo `prototype/par-layout`, variante A](https://github.com/yuricoppe/contrast-lab/tree/prototype/par-layout); [#5](https://github.com/yuricoppe/contrast-lab/issues/5)). [decisão do dono, 2026-12-18]

Ordem de cima para baixo: aviso de link inválido ou rótulo de exemplo → cor do primeiro plano, Inverter cores, cor de fundo (lado a lado no desktop, empilhados em telas estreitas) → amostra do par (texto normal, texto grande, elemento gráfico) → Razão de contraste e Copiar link → tabela "Resultado por uso" → "O que significam estes critérios".

**Por quê:** segue a ordem da jornada de J1 (colar, ver, ler) [job: J1]; é a variante que menos muda entre desktop e 320 px [princípio 2]; o resultado fica logo abaixo da amostra, perto de onde a pessoa colou [job: J1] [ux/accessibility.md: ampliação].

**Descartadas:** B (painel lateral) usa melhor o desktop, mas em telas estreitas vira a A com um painel a mais. C (amostra em cada linha da tabela) põe o veredito ao lado do que ele julga, mas é mais densa e transbordou 6 a 8 px em 320 px.

**O que o protótipo ensinou** foi levado para onde vale: microcopy, acessibilidade e testes na [spec](../specs/verificar-par-de-cores.md) (Notas: "O que o protótipo ensinou"), e a altura dos controles em [design-system.md](./design-system.md). [#5](https://github.com/yuricoppe/contrast-lab/issues/5)

## Par: região da Correção

Variante A, **Cartões abaixo da tabela**, escolhida pelo dono em 2026-12-19 entre três variantes ([protótipo `prototype/correcao`, variante A](https://github.com/yuricoppe/contrast-lab/tree/prototype/correcao); [#26](https://github.com/yuricoppe/contrast-lab/issues/26)). [decisão do dono, 2026-12-19]

Ordem, depois da tabela "Resultado por uso" e antes de "O que significam estes critérios": título "Correção", com a confirmação "Correção aplicada" e o botão **Desfazer** à direita do título → "Cor que muda" e "Alvo" na mesma linha (empilham em telas estreitas) → uma mensagem (Passa no Alvo, Alvo inalcançável com a oferta de corrigir a outra cor) ou um cartão por Correção, a mais próxima primeiro. Cada cartão: o sentido ("Mais clara", "Mais escura"), antes → depois em amostras pequenas com hex e razão, a variação de luminosidade, a transparência mantida quando há, e "Aplicar {hex}". Dois cartões ficam lado a lado no desktop e empilham em telas estreitas.

**Por quê:** segue a ordem da jornada de J2 (descobrir na tabela, escolher, comparar, aplicar) [journeys.md: J2]; mantém a Correção depois da tabela, como o caminho de teclado de [accessibility.md](./accessibility.md) pede; cada opção é uma unidade com antes, depois e o botão, o que deixa claro o que cada "Aplicar" troca [research: contrast-checkers-2026, O-10]; o Desfazer fica no título, longe dos botões de aplicar, como a spec pede para o clique duplo.

**Descartadas:** B (frase e lista) é a mais densa, mas a frase dos controles quebra mal (o seletor cai sozinho na linha de baixo) e o "Antes" fica separado das opções. C (comparação acima da tabela) mostra a Correção em amostras de tamanho real, mas empurra a tabela para baixo e contraria a ordem de [accessibility.md](./accessibility.md).

**O que o protótipo ensinou**, levado para a [spec](../specs/corrigir-par-de-cores.md): o seletor nativo não quebra linha, então a 320 px "Texto normal, AA (1.4.3, mínimo 4,5:1)" é cortado; as opções do Alvo ficam curtas ("Texto normal, AA") e o Critério e o mínimo do Alvo escolhido aparecem escritos abaixo do seletor.

