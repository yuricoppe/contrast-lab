# Manutenção

O Contrast Lab mostra se um **Par de cores** passa num critério do WCAG. O maior risco de manutenção é a norma mudar sem o produto acompanhar: um limite ou uma fórmula desatualizados dão um veredito errado a quem confia na ferramenta. Logo atrás vêm as dependências, que ficam para trás se ninguém atualizar.

## Rotinas

| Rotina | Cadência | Como | Última vez |
| --- | --- | --- | --- |
| Dependências | semanal via Dependabot (GitHub Actions: mensal) | um PR por atualização; versão major em PR próprio, com o changelog lido | |
| Norma WCAG | a cada 6 meses e a cada nova versão publicada pelo W3C | reler os critérios 1.4.3, 1.4.6 e 1.4.11 e o estado do WCAG 3 (APCA); atualizar a tabela abaixo e reavaliar I-12 e a decisão sobre APCA em `OPEN-QUESTIONS.md` | |

## Deploy

Configurado em 2026-12-18 ([#3](https://github.com/yuricoppe/contrast-lab/issues/3)). Projeto `contrast-lab` na Vercel, time "yuricoppe's projects", ligado ao GitHub pelo app da Vercel, com acesso só a este repositório.

- **Preview:** um por pull request, com o link comentado pela Vercel.
- **Produção só por promoção:** `autoAssignCustomDomains` desligado no projeto. Um push na `main` gera um deploy de produção que não recebe o domínio sozinho; o release promove esse deploy (`vercel promote`), sem refazer o build. Promover um preview refaria o build, por isso não é o caminho.
- **Build:** `ENABLE_EXPERIMENTAL_COREPACK=1` (o pnpm vem de `packageManager`) e Node pela versão em `engines` (24.x), a mesma do `.nvmrc`.
- **Cabeçalhos de segurança:** a política de segurança de conteúdo (estrita, sem nada inline), `nosniff` e `Referrer-Policy` ficam em `vercel.json`; o `vite preview` dos testes lê o mesmo arquivo. Um script, estilo ou conexão de terceiros novo precisa ampliar a política ali, de propósito. [#11](https://github.com/yuricoppe/contrast-lab/issues/11)
- **Acesso:** o domínio de produção é público; os previews e os endereços únicos de cada deploy (inclusive os de produção que esperam promoção) exigem login na Vercel, pela proteção `prod_deployment_urls_and_all_previews`. Decidido pelo dono em 2026-12-19 ([OPEN-QUESTIONS.md](./OPEN-QUESTIONS.md)).

## Dados externos

| Dado | Arquivo | Fonte | Lido em |
| --- | --- | --- | --- |
| Limites de Razão de contraste (4.5:1, 3:1, 7:1) | ainda não há código | [WCAG 2.2, W3C](https://www.w3.org/TR/WCAG22/) | |
| Fórmula de luminância relativa | ainda não há código | [WCAG 2.2, definição de luminância relativa](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance) | |

## Divergências de upstream

Não é um fork: nada a registrar.
