# Jobs to be done

Numerados `J1`, `J2`. Cada um: "Quando {situação}, quero {motivação}, para {resultado}", a persona, como é feito hoje e a medida de sucesso.

Ordem de prioridade: J1 → J2 → J4 → J3. [decisão do dono, 2026-12-18]

## J1 - Verificar um Par de cores

Quando defino ou reviso a cor de um texto ou componente, quero saber se o **Par de cores** passa em cada **Critério**, para não entregar algo inacessível.

- **Persona:** Bia (hipótese).
- **Hoje:** cola os dois hex num verificador online e anota o resultado numa planilha.
- **Sucesso:** Bia sabe, para cada Critério, se o par passa, sem sair da ferramenta nem consultar a norma.

## J2 - Corrigir um Par de cores que falha

Quando um par falha, quero a cor mais próxima da original que passa, para corrigir sem redesenhar a paleta.

- **Persona:** Bia (hipótese).
- **Hoje:** tentativa e erro, mexendo na luminosidade e verificando de novo.
- **Sucesso:** Bia chega a um par que passa sem sair da ferramenta, com uma cor visualmente próxima da original.

## J3 - Ver a paleta inteira

Quando monto ou mudo a paleta, quero ver de uma vez quais combinações de primeiro plano e fundo passam, para saber quais pares posso usar.

- **Persona:** Bia (hipótese).
- **Hoje:** verifica par a par e monta a tabela à mão numa planilha.
- **Sucesso:** Bia vê todas as combinações da paleta e o resultado de cada uma numa única vista.

## J4 - Verificar cores vindas do código

Quando implemento um estado ou tema que o design não previu, quero colar as cores direto do CSS e ter o veredito, para decidir sem voltar para a designer.

- **Persona:** Rafa (hipótese).
- **Hoje:** usa uma extensão do navegador ou converte o valor do CSS para hex antes de colar num verificador.
- **Sucesso:** Rafa cola o valor como está no CSS e recebe o resultado, sem conversão manual.
