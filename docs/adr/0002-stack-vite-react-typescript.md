---
status: proposed
---

# Stack: site estático com Vite, React e TypeScript

Assumido pelo agente em 2026-12-18, no modo assumir (suposição 4 em [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md)), ao escrever a spec da primeira slice; fica `proposed` até o dono confirmar. O Contrast Lab não tem servidor ([ADR 0001](./0001-sem-conta-tudo-no-navegador.md)), então a stack é um site estático: Vite para build, React para a interface, TypeScript em todo o código, pnpm como gerenciador de pacotes, Node 24 LTS. Testes com Vitest para a lógica e Playwright com axe para o navegador. Deploy estático na Vercel.

## Considered Options

- **Next.js com export estático**: rejeitado. Traz roteamento, renderização no servidor e convenções que um site de uma vista sem servidor não usa.
- **TypeScript sem framework**: rejeitado. A vista Par tem estado derivado em vários lugares (campos, tabela, região viva, link); sem um modelo de componentes, a sincronização vira código à mão.
- **Svelte ou SvelteKit**: viável e mais leve, mas com menos referências de padrões de acessibilidade e de testes para quem vier contribuir.
- **Astro**: bom para conteúdo, mas a vista Par é inteiramente interativa.

## Consequences

- A lógica de contraste e a máquina de estados da vista Par ficam em TypeScript puro, sem React, para serem testadas sem navegador.
- O build gera arquivos estáticos; a Vercel serve sem função de servidor, o que mantém o ADR 0001 verdadeiro por construção.
- Uma biblioteca de cor (para `oklch()` e o mapeamento de gama do CSS Color 4) só entra na slice de J4 ou de J2, com a licença justificada no pull request (regra 15 do `AGENTS.md`).
