# Personas

Para cada persona: nome, contexto, objetivos, frustrações, como usa o produto hoje, necessidades de acessibilidade que mudam o design e status (`hipótese` ou `validada`, com a pesquisa que validou).

## Bia, designer de produto (principal)

- **Status:** hipótese. Nenhuma pesquisa ainda; ver [validation.md](./validation.md).
- **Contexto:** trabalha numa equipe de produto pequena, sem especialista em acessibilidade. Define a paleta e os estados dos componentes (hover, disabled, modo escuro).
- **Objetivos:** garantir que todo **Par de cores** da interface passa no **Critério** certo antes do handoff, sem depender de alguém revisar depois.
- **Frustrações:** verificar um par de cada vez e anotar o resultado à mão. Quando um par falha, descobrir a cor mais próxima que passa vira tentativa e erro.
- **Como faz hoje:** cola um hex por vez num verificador de contraste e registra o resultado numa planilha.
- **Necessidades de acessibilidade:** pode usar ampliação de tela em 200%, só teclado ou leitor de tela. A ferramenta precisa funcionar em todos esses casos, porque quem verifica contraste pode depender deles. [decisão do dono, 2026-12-18]

[decisão do dono, 2026-12-18]

## Rafa, dev front-end (secundária)

- **Status:** hipótese.
- **Contexto:** recebe os tokens de cor do design e implementa os componentes.
- **Objetivos:** conferir combinações que o design não previu (um estado, um tema, uma cor vinda de dados) sem precisar voltar para a designer.
- **Frustrações:** descobrir um contraste ruim só no code review ou na auditoria, depois de pronto.
- **Como faz hoje:** usa a extensão do navegador ou um verificador online, colando valores do CSS.
- **Necessidades de acessibilidade:** as mesmas da Bia (ampliação em 200%, só teclado, leitor de tela).

[decisão do dono, 2026-12-18]
