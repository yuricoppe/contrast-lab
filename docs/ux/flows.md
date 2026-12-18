# Fluxos críticos

Cada fluxo crítico é uma máquina de estado, nunca uma lista de telas. Os estados infelizes (vazio, carregando, parcial, erro, offline, limite atingido) fazem parte do fluxo, não de um apêndice.

## Regras que valem para todos os fluxos

- **Transparência:** uma cor de primeiro plano com alfa é combinada sobre o fundo antes do cálculo, como o navegador faz. Um fundo com alfa é recusado com uma explicação, e a ferramenta pede a cor opaca que fica por baixo; supor branco daria um veredito falso. [persona: Bia] [persona: Rafa] [decisão do dono, 2026-12-18]
- **Usos:** todo resultado mostra os três **Usos** de uma vez. [decisão do dono, 2026-12-18]
- **Exibição da razão:** duas casas decimais com vírgula ("4,49:1"), truncadas e nunca arredondadas; passa ou falha é decidido sempre pelo valor exato, como o WCAG faz. Os campos aceitam valores de CSS com ponto. [princípio 3] [decisão do dono, 2026-12-18]
- **Sem rede:** todo cálculo é local (ADR 0001); depois de carregada, a vista funciona sem conexão, e não há estado offline a desenhar.

## F1 - Verificar um Par de cores [job: J1] [job: J4]

Estados: Exemplo, Pronto, Inválido, Fundo transparente

Entrada: cada cor tem um campo de texto (caminho principal, aceita o valor colado como está) e uma amostra que abre o seletor de cor nativo. Entre as duas, o botão **Inverter** troca primeiro plano e fundo. [persona: Bia] [persona: Rafa] [princípio 2] [decisão do dono, 2026-12-18]

| De | Evento | Para | O que a tela mostra |
| --- | --- | --- | --- |
| (abertura) | link sem estado | Exemplo | um texto cinza médio sobre branco, que falha no 1.4.3 para texto normal e passa para texto grande, com o resultado e a Correção; acima da amostra, o rótulo "Exemplo: troque as cores para verificar as suas", que some na primeira mudança |
| (abertura) | link com par válido | Pronto | o par do link e o resultado |
| (abertura) | link com valor ilegível | Inválido | os campos com o que deu para ler, o inválido marcado com erro, e um aviso de que o link tinha um valor inválido |
| Exemplo, Pronto | digita, cola ou escolhe no seletor uma cor válida | Pronto | a tabela de resultado atualizada; o link passa a refletir o par; o leitor de tela anuncia o resumo depois de ~0,5 s sem digitar |
| Exemplo, Pronto | cola ou sai do campo com valor que não é cor | Inválido | erro abaixo do campo dizendo o que é aceito, com exemplo; a tabela vira "Sem resultado: corrija a cor de {campo}" |
| Pronto, Inválido | informa um fundo com alfa | Fundo transparente | explicação de que um fundo transparente depende do que está atrás, e pedido da cor opaca de baixo; sem tabela |
| Inválido, Fundo transparente | corrige o campo | Pronto | a tabela volta; o erro some |
| Pronto | Inverter | Pronto | as cores trocadas e o resultado recalculado |
| Inválido | Inverter | Inválido | os valores trocados como estão, o erro acompanha o campo |
| Pronto | o par falha em algum Critério | (F2) | a correção sugerida |
| Exemplo, Pronto | Copiar link | (mesmo estado) | o link vai para a área de transferência; "Link copiado" aparece junto ao botão e é anunciado ao leitor de tela |

Link: a cada par válido o endereço do navegador se atualiza sozinho, substituindo a entrada do histórico, para que recarregar não perca nada e o "voltar" não percorra cada tecla. O botão **Copiar link** existe para ninguém precisar selecionar a barra de endereço. [ADR 0001] [job: J1] [decisão do dono, 2026-12-18]

Anúncio para leitor de tela: um resumo curto e educado, por exemplo "Razão 3,21 para 1. Passa em 2 de 5 critérios"; a tabela completa continua navegável. [decisão do dono, 2026-12-18]

Casos de borda considerados:
- Valor digitado parcialmente: o erro só aparece ao sair do campo ou colar, nunca a cada tecla. [decisão do dono, 2026-12-18]
- Resultado antigo na tela com um campo inválido: não acontece; a tabela é substituída. [decisão do dono, 2026-12-18]
- As duas cores iguais: é um resultado válido, razão 1:1, falha em tudo.
- Espaços antes e depois do valor colado: são ignorados.
- Valor muito longo colado: o campo mantém o texto, quebra sem estourar o layout e mostra o erro.
- Link editado à mão ou cortado: tratado na abertura (linha 3).

Formatos aceitos [persona: Rafa] [job: J4] [research: contrast-checkers-2026] [decisão do dono, 2026-12-18]:
- hex de 3, 4, 6 e 8 dígitos, com ou sem `#`; `rgb()`, `hsl()`, `oklch()`; nomes de cor do CSS;
- uma cor `oklch()` fora do sRGB é mapeada para o sRGB pela regra do CSS Color 4, com o aviso de que o cálculo usou a cor mapeada (o contraste do WCAG é definido em sRGB);
- `lab()`, `lch()`, `color()` e `var()` ficam fora por ora e recebem o erro "não é uma cor" com a lista do que é aceito.

## F2 - Corrigir um Par de cores que falha [job: J2]

Estados: Passa no Alvo, Com Correção, Alvo inalcançável

A **Correção** é a cor mais próxima da original que atinge o **Alvo**, mudando só a luminosidade e mantendo matiz e croma em OKLCH. A pessoa escolhe qual cor muda (primeiro plano por padrão). Quando há solução nos dois sentidos, aparecem as duas, a mais próxima primeiro. Cada Correção mostra antes e depois, qual cor mudou e quanto. O **Alvo** padrão é o critério AA mais exigente que falha (quase sempre 1.4.3, texto normal, 4.5:1) e pode ser trocado por qualquer Uso e nível. A Correção volta no formato em que a cor foi informada. [persona: Bia] [research: contrast-checkers-2026] [decisão do dono, 2026-12-18]

| De | Evento | Para | O que a tela mostra |
| --- | --- | --- | --- |
| (F1 Pronto) | o par atinge o Alvo | Passa no Alvo | nenhuma Correção; o Alvo continua trocável |
| (F1 Pronto) | o par não atinge o Alvo e há solução mudando a cor escolhida | Com Correção | uma ou duas Correções (mais clara, mais escura), cada uma com antes e depois e a variação de luminosidade |
| (F1 Pronto) | nem a cor mais clara nem a mais escura atinge o Alvo | Alvo inalcançável | a explicação de que mudar esta cor não basta, com a oferta de mudar a outra cor |
| Com Correção, Alvo inalcançável | troca a cor que muda (primeiro plano, fundo) | Com Correção ou Alvo inalcançável | as Correções recalculadas para a outra cor |
| qualquer | troca o Alvo | Passa no Alvo, Com Correção ou Alvo inalcançável | o resultado para o novo Alvo |
| Com Correção | aplica uma Correção | (F1 Pronto) | a cor nova no campo, no formato original; o resultado recalculado; o link atualizado |

Casos de borda considerados:
- As duas cores com a mesma luminosidade (razão 1:1): há Correção nos dois sentidos.
- Primeiro plano com alfa: a Correção muda a luminosidade da cor base e mantém o alfa; o cálculo continua sobre a cor composta.
- Cor fora do sRGB: a Correção é calculada sobre a cor mapeada, e o aviso de F1 continua visível.

- Cor informada por nome (`red`) ou hex curto (`#f00`): a Correção volta como hex de 6 dígitos; um hex com alfa volta com 8. Um nome não expressa uma cor arbitrária. [decisão do dono, 2026-12-18]

Desfazer: depois de aplicar uma Correção, o botão **Desfazer** restaura a cor anterior e fica disponível até a próxima mudança. O "voltar" do navegador não desfaz, porque o link substitui a entrada do histórico. [persona: Bia] [decisão do dono, 2026-12-18]

| De | Evento | Para | O que a tela mostra |
| --- | --- | --- | --- |
| (F1 Pronto, logo após aplicar) | Desfazer | (F1 Pronto) | a cor anterior de volta no campo, o resultado e o link recalculados, "Correção desfeita" anunciada |

> Pendente: F3 - Ver a paleta inteira [job: J3], num grill próprio quando J3 for a próxima slice.
