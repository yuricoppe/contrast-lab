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
| (abertura) | link sem estado | Exemplo | um par de exemplo que falha, com o resultado e a correção sugerida |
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

> Pendente: quais formatos de cor são aceitos (depende da pesquisa de concorrentes).
> Pendente: F2 - Corrigir um Par de cores que falha [job: J2], que depende da pesquisa de concorrentes.

> Pendente: quais são os fluxos críticos? O provável primeiro é "verificar um Par de cores": informar duas cores, ver a Razão de contraste e o resultado em cada Critério. Ele depende de [jobs.md](./jobs.md).
