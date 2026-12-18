---
status: accepted
---

# Sem conta, tudo no navegador, estado no link

Decidido pelo dono em 2026-12-18. O Contrast Lab é gratuito, não tem conta e roda inteiro no navegador: nenhuma cor é enviada a um servidor. O estado da sessão (os pares informados) fica no link (URL), que serve tanto para compartilhar quanto para retomar o trabalho. Mantém o produto simples de usar e de manter, e o escopo de segurança pequeno.

## Considered Options

- **Conta com projetos salvos e backend**: rejeitada por ora. Exige login antes do primeiro uso, base de dados, política de dados pessoais e um escopo de segurança muito maior, para um ganho (guardar projetos) que o link já cobre em boa parte.
- **Sem conta, com armazenamento só local (localStorage)**: rejeitada como fonte principal. O estado não viaja entre dispositivos nem pode ser compartilhado, e some quando o navegador limpa os dados.

## Consequences

- Tudo o que a pessoa faz precisa caber num link: há um limite prático de tamanho da URL, e a quantidade de pares numa sessão herda esse limite.
- O deploy pode ser estático; não há função de servidor para manter.
- Reintroduzir conta depois exige um novo ADR que supere este, com política de dados e revisão de segurança.
