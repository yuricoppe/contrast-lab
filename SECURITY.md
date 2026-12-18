# Política de segurança

## Como relatar uma vulnerabilidade

Relate pelo alerta privado de vulnerabilidade do GitHub: `https://github.com/yuricoppe/contrast-lab/security/advisories/new`. Não abra uma issue pública com um exploit funcional, um segredo, dados pessoais ou um arquivo malicioso.

Inclua: a versão ou o commit afetado, o ambiente, o componente, o impacto e o acesso de que um atacante precisa, os passos exatos para reproduzir, o comportamento esperado e o observado. Tire dos logs credenciais, caminhos pessoais e conteúdo privado.

Se você tem um arquivo que dispara o problema, descreva-o primeiro (formato, tamanho, hash, efeito) e espere um meio privado para enviá-lo.

## Escopo

- Leitura de entradas: valores de cor digitados ou colados, links compartilhados e qualquer arquivo que o Contrast Lab venha a aceitar.
- Exposição de dados: nada do que a pessoa informa deve vazar para terceiros.
- Dependências e cadeia de suprimentos.
- Integridade do CI e do release.
- O site publicado na Vercel.

## O que acontece depois

O mantenedor do repositório lê cada relato e responde pela primeira vez em até 7 dias. Um defeito corrigido ganha um teste de regressão quando for seguro escrevê-lo.
