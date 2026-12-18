# Como contribuir com o Contrast Lab

## Antes de começar

- Procure nas issues e pull requests, abertos e fechados, se o mesmo trabalho já existe. Se existir, comente lá em vez de abrir outro.
- Reserve a issue com um comentário ("Working on this.") antes de escrever código. Uma reserva sem progresso visível (um pull request em rascunho, um commit enviado, uma atualização) expira em 24 horas. Para assumir uma reserva que já tem pull request aberto, pergunte ao autor na issue e espere 24 horas pela resposta. Dê crédito ao trabalho em que você se apoiou com `Co-authored-by`.
- Se parar ou travar, avise na issue.

## Como o trabalho se organiza

- As ideias ficam em `docs/IDEAS.md`; a ordem do trabalho, em `docs/ROADMAP.md`; cada slice é uma issue com critérios de aceite.
- A linguagem do projeto está no `GLOSSARY.md`. Use os termos dele no código, nos commits e na copy da interface.
- Os docs são escritos em pt-BR. Issues, pull requests, commits e código são em inglês.

## Pull requests

- Uma issue por pull request, e nada de que ela não precise. Mover código e mudar comportamento vão em pull requests separados.
- Uma correção de bug vem com um teste que falha sem ela.
- Mudanças de interface cumprem o WCAG 2.2 AA e constroem todos os estados que a spec lista. Inclua capturas de antes e depois do deploy de preview.
- Preencha o template do pull request, inclusive o que você rodou e o que não rodou.
- Não mude workflows de CI num pull request de funcionalidade ou correção.

## Quando dois pull requests corrigem a mesma coisa

Fica o que for melhor em pelo menos um destes pontos e pior em nenhum; o outro é fechado com um link e o motivo. Em caso de empate, vence a reserva válida mais antiga; se não houver, decide o mantenedor.

1. Corrige só onde o problema está?
2. Trata o caso do jeito que o código vizinho trata?
3. Cobre cada ponto da issue e cada caminho pelo qual a pessoa chega lá, com um teste para cada um?
4. Atualiza os docs que descrevem o comportamento?

## Usando agentes de IA

Você pode usar agentes. Você responde por tudo o que o seu agente abre ou comenta. Os agentes seguem o `AGENTS.md`.

## Segurança

Relate vulnerabilidades em privado, como explica o `SECURITY.md`. Nunca numa issue pública.
