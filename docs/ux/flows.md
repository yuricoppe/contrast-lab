# Fluxos críticos

Cada fluxo crítico é uma máquina de estado, nunca uma lista de telas. Os estados infelizes (vazio, carregando, parcial, erro, offline, limite atingido) fazem parte do fluxo, não de um apêndice.

## Regras que valem para todos os fluxos

- **Transparência:** uma cor de primeiro plano com alfa é combinada sobre o fundo antes do cálculo, como o navegador faz. Um fundo com alfa é recusado com uma explicação, e a ferramenta pede a cor opaca que fica por baixo; supor branco daria um veredito falso. [persona: Bia] [persona: Rafa] [decisão do dono, 2026-12-18]
- **Usos:** todo resultado mostra os três **Usos** de uma vez. [decisão do dono, 2026-12-18]

> Pendente: quais são os fluxos críticos? O provável primeiro é "verificar um Par de cores": informar duas cores, ver a Razão de contraste e o resultado em cada Critério. Ele depende de [jobs.md](./jobs.md).
