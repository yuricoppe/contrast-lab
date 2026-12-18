# Documentação

## Onde está cada coisa

| Caminho | O que guarda |
|---|---|
| [`../AGENTS.md`](../AGENTS.md) | Regras para agentes e o resumo deste repositório: comandos, layout, convenções |
| [`../GLOSSARY.md`](../GLOSSARY.md) | A linguagem do projeto: um nome para cada coisa |
| [`../CHANGELOG.md`](../CHANGELOG.md) | O que cada versão lançada mudou, para quem usa |
| [`ROADMAP.md`](./ROADMAP.md) | As slices em ordem, o que cada uma permite e a issue de cada uma |
| [`IDEAS.md`](./IDEAS.md) | Toda ideia, com origem e estado |
| [`OPEN-QUESTIONS.md`](./OPEN-QUESTIONS.md) | O que o dono decidiu e o que foi assumido em nome dele |
| [`MAINTENANCE.md`](./MAINTENANCE.md) | Manutenção recorrente: dependências, norma WCAG |
| [`ux/`](./ux/README.md) | Fundamentos de UX: princípios, personas, jobs, jornadas, fluxos, telas e o resto |
| [`ux/rounds/`](./ux/rounds/) | Uma rodada de UX por arquivo, depois que o dono usou um build |
| [`ux/handoffs/`](./ux/handoffs/) | Handoffs de design que não vieram do Figma |
| [`research/`](./research/) | Uma investigação por arquivo, toda afirmação com fonte |
| [`adr/`](./adr/) | Uma decisão difícil de reverter por arquivo |
| [`specs/`](./specs/) | Uma funcionalidade por arquivo: problema, histórias, UX, decisões |
| [`audits/`](./audits/) | Fotografias datadas de divergências entre fontes |

## Quem vence quando duas fontes divergem

1. **Código mergeado** é a verdade sobre o que o software faz hoje.
2. **ADRs** dizem por quê; um ADR aceito vence uma spec ou um doc de UX que o contradiga.
3. **Specs e critérios de aceite** dizem o que uma funcionalidade precisa fazer; vencem os fundamentos de UX para essa funcionalidade.
4. **Fundamentos de UX** (`docs/ux/`) vencem telas e protótipos.
5. **Figma ou handoff** é a fonte da intenção visual e do design system: tokens, componentes, layout. Os tokens só chegam ao código por um arquivo gerado, nunca editado à mão.
6. **Issues** guardam só o estado de execução (quem, status, checkboxes de aceite). Nunca vencem um doc.

Hoje não há Figma nem handoff: a intenção visual vem de protótipos e specs, que seguem a posição 4 até existir uma fonte de design.

Uma divergência entre fontes é um achado a registrar (em `docs/audits/` ou numa nota no PR), nunca algo a corrigir em silêncio no lado mais à mão.
