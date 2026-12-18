# Decisões e suposições

Modo de decisão: assumir com registro, definido pelo dono em 2026-12-18 (ver `AGENTS.md`). O agente decide as questões de produto em aberto, registra cada uma abaixo com o que muda se estiver errada e segue. Passos irreversíveis (merge, release, publicação, segredos, apagar dados, gastar dinheiro, mudar configurações do repositório) nunca são assumidos.

## Decididas pelo dono

- **O que é o produto** (2026-12-18): o Contrast Lab é uma ferramenta web em que designers e desenvolvedores verificam o contraste de cada **Par de cores** contra o WCAG e corrigem os que não passam.
- **Repositório e tracker** (2026-12-18): repositório público `yuricoppe/contrast-lab`, com as issues no GitHub e abertura para contribuições externas.
- **Licença** (2026-12-18): MIT.
- **Idioma dos docs** (2026-12-18): pt-BR. Issues, PRs, commits e código em inglês.
- **Fonte de design** (2026-12-18): nenhuma por enquanto. O design nasce de protótipos e specs.
- **Deploy** (2026-12-18): Vercel, com um preview por pull request. Produção só recebe um deploy já testado, promovido no release.
- **Comandos e CI** (2026-12-18): sem código ainda, então os comandos ficam como ausentes e o CI só verifica o bloco do keel. A stack é escolhida na primeira slice e registrada num ADR.
- **Configurações do repositório** (2026-12-18): proteção da `main` (pull request e check `agents-block` obrigatórios, sem force-push), alerta privado de vulnerabilidade, varredura de segredos com proteção no push, alertas e atualizações de segurança do Dependabot.

## Assumidas em nome do dono

1. **A interface do Contrast Lab é em pt-BR.** (2026-12-18)
   Se estiver errada: os termos do [GLOSSARY.md](../GLOSSARY.md) e o [voice.md](./ux/voice.md) mudam de idioma. Se forem vários idiomas, a primeira slice precisa prever internacionalização.
2. **A Razão de contraste segue a fórmula do WCAG 2.2 (critérios 1.4.3, 1.4.6 e 1.4.11). O APCA, do rascunho do WCAG 3, fica fora por enquanto.** (2026-12-18)
   Se estiver errada: mudam a definição de **Razão de contraste** no glossário, a fórmula, os limites exibidos e a forma de mostrar o resultado (o APCA não é uma razão).
3. **Relatos de segurança recebem a primeira resposta em até 7 dias.** (2026-12-18)
   Se estiver errada: muda o prazo em [SECURITY.md](../SECURITY.md).

## Em aberto

- **Vincular o projeto na Vercel.** Só o dono pode instalar o app da Vercel no GitHub e vincular o projeto. Até lá não há preview por pull request.
