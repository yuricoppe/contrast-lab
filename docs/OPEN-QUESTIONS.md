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

- **Idioma da interface** (2026-12-18): só pt-BR por enquanto, com os textos centralizados para que um segundo idioma não exija reescrever telas. (Antes suposição 1.)
- **Personas** (2026-12-18): Bia, designer de produto, é a principal; Rafa, dev front-end, é a secundária. As duas são hipóteses. Baixa visão, uso só por teclado e leitor de tela entram como necessidades das duas, não como persona separada. [ux/personas.md](./ux/personas.md)
- **Modelo do produto** (2026-12-18): gratuito, sem conta, tudo no navegador, estado no link. [ADR 0001](./adr/0001-sem-conta-tudo-no-navegador.md)

- **Jobs e ordem** (2026-12-18): J1 verificar um par, J2 corrigir um par que falha, J3 ver a paleta inteira, J4 verificar cores vindas do código; prioridade J1 → J2 → J4 → J3. [ux/jobs.md](./ux/jobs.md)
- **Plataforma** (2026-12-18): desktop primeiro, funcionando até 320 px e por toque. [ux/principles.md](./ux/principles.md)
- **Tecnologias assistivas testadas** (2026-12-18): NVDA + Chrome, VoiceOver + Safari (macOS), VoiceOver iOS como melhor esforço; duas últimas versões dos quatro navegadores principais; zoom a 200% e lupa. [ux/accessibility.md](./ux/accessibility.md)
- **Tom de voz** (2026-12-18): direto e técnico, critério sempre visível, explicação a um clique. [ux/voice.md](./ux/voice.md)
- **Validação** (2026-12-18): rodadas de UX do dono a cada build e 5 conversas com tarefa quando a primeira slice estiver no ar. [ux/validation.md](./ux/validation.md)

- **Vistas** (2026-12-18): **Par** (J1, J2, J4) e **Paleta** (J3), cada uma com link próprio. [ux/information-architecture.md](./ux/information-architecture.md)
- **Resultado por Uso** (2026-12-18): sempre os três **Usos** de uma vez, com AA e AAA. [GLOSSARY.md](../GLOSSARY.md)
- **Transparência** (2026-12-18): alfa no primeiro plano é combinado sobre o fundo; fundo com alfa é recusado com explicação. [ux/flows.md](./ux/flows.md)
- **Estado inicial** (2026-12-18): sem estado no link, a vista Par abre com um par de exemplo que falha, já com resultado e correção. [ux/information-architecture.md](./ux/information-architecture.md)
- **Jornada de J1** (2026-12-18): o produto cobre abrir, colar e ler, corrigir e compartilhar; o plugin do Figma vira I-01, anotada. [ux/journeys.md](./ux/journeys.md)

- **Entrada de cor** (2026-12-18): campo de texto como caminho principal, seletor nativo como secundário, botão Inverter. [ux/flows.md](./ux/flows.md)
- **Valor inválido** (2026-12-18): erro no campo ao sair ou colar; a tabela é substituída por "Sem resultado". [ux/flows.md](./ux/flows.md)
- **Anúncio do resultado** (2026-12-18): resumo curto em região viva educada, depois de ~0,5 s sem digitar. [ux/accessibility.md](./ux/accessibility.md)
- **Link com valor inválido** (2026-12-18): abre com o que deu para ler, o campo inválido marcado e um aviso. [ux/flows.md](./ux/flows.md)
- **Exibição da razão** (2026-12-18): duas casas, vírgula, truncada; veredito pelo valor exato. [ux/flows.md](./ux/flows.md)

- **Compartilhar** (2026-12-18): o endereço se atualiza sozinho a cada par válido; botão Copiar link com confirmação anunciada. [ux/flows.md](./ux/flows.md)
- **Nível do próprio produto** (2026-12-18): texto do Contrast Lab em AAA, controles e foco em 3:1. [ux/principles.md](./ux/principles.md)
- **Interface neutra** (2026-12-18): as cores da pessoa são as únicas cores na tela; veredito com ícone e palavra. [ux/principles.md](./ux/principles.md)
- **Temas** (2026-12-18): claro e escuro pela preferência do sistema; a amostra não muda com o tema. [ux/design-system.md](./ux/design-system.md)
- **Fora de escopo** (2026-12-18): conta, extrair cores de imagem, simular deficiência de visão de cores. [ROADMAP.md](./ROADMAP.md)
- **Definição de pronto** (2026-12-18): a razão confere com referências nos casos de teste. [ux/definition-of-done.md](./ux/definition-of-done.md)

- **APCA** (2026-12-18): fora por enquanto; a Razão de contraste segue o WCAG 2.2. O Lc ao lado do resultado fica anotado (I-12) e é reavaliado quando o WCAG 3 definir o algoritmo. (Antes suposição 2.) [research: contrast-checkers-2026](./research/contrast-checkers-2026.md)
- **Correção** (2026-12-18): a cor mais próxima que atinge o Alvo, mudando só a luminosidade em OKLCH; a pessoa escolhe qual cor muda; até duas opções; antes e depois visíveis. [ux/flows.md](./ux/flows.md)
- **Alvo** (2026-12-18): padrão no critério AA mais exigente que falha; trocável; Alvo inalcançável é um estado desenhado. [ux/flows.md](./ux/flows.md)
- **Formatos de cor** (2026-12-18): hex 3/4/6/8, rgb, hsl, oklch e nomes; fora do sRGB é mapeado com aviso; a Correção volta no formato de entrada. [ux/flows.md](./ux/flows.md)
- **Tokens e variáveis CSS** (2026-12-18): entram na slice de J3, como forma de montar a Paleta. [IDEAS.md](./IDEAS.md), I-14
- **Escopo deste grill** (2026-12-18): J1, J2 e J4; os detalhes de J3 ficam para um grill próprio.

- **Correção de cor por nome** (2026-12-18): volta como hex de 6 dígitos (8 com alfa). [ux/flows.md](./ux/flows.md)
- **Desfazer** (2026-12-18): botão Desfazer até a próxima mudança. [ux/flows.md](./ux/flows.md)
- **Par de exemplo** (2026-12-18): cinza médio sobre branco, falha no texto normal e passa no grande, com rótulo de exemplo. [ux/flows.md](./ux/flows.md)
- **Botões e confirmações** (2026-12-18): infinitivo mais objeto; confirmações no particípio, sem exclamação, anunciadas. [ux/voice.md](./ux/voice.md)
- **Princípios** (2026-12-18): os cinco atuais bastam por ora. [ux/principles.md](./ux/principles.md)
- **Design system e stack** (2026-12-18): biblioteca, tokens, escalas e pares de tokens ficam para a primeira slice, via `/keel:to-spec`.

- **Stack** (2026-12-18): site estático com Vite, React, TypeScript, pnpm e Node 24; Vitest e Playwright com axe. (Antes suposição 4.) [ADR 0002](./adr/0002-stack-vite-react-typescript.md)

- **Layout da vista Par** (2026-12-18): variante A, Coluna única, do protótipo `prototype/par-layout`. [ux/screens.md](./ux/screens.md#par-layout-escolhido)
- **Região da Correção** (2026-12-19): variante A, Cartões abaixo da tabela, do protótipo `prototype/correcao`. [ux/screens.md](./ux/screens.md#par-região-da-correção)

- **Deploy na Vercel** (2026-12-18): projeto `contrast-lab` no time "yuricoppe's projects", ligado ao repositório, com preview por pull request. Um push na `main` gera um deploy de produção que espera promoção (`autoAssignCustomDomains` desligado com o sim do dono). [#3](https://github.com/yuricoppe/contrast-lab/issues/3), [MAINTENANCE.md](./MAINTENANCE.md)

- **Acesso público** (2026-12-19): o domínio de produção (`contrast-lab-two.vercel.app`) é aberto ao público; os previews e os endereços únicos de cada deploy, inclusive os deploys de produção que esperam promoção, continuam exigindo login na Vercel (proteção `prod_deployment_urls_and_all_previews`). Assim só o que foi promovido fica visível. [MAINTENANCE.md](./MAINTENANCE.md)

## Assumidas em nome do dono

3. **Relatos de segurança recebem a primeira resposta em até 7 dias.** (2026-12-18)
   Se estiver errada: muda o prazo em [SECURITY.md](../SECURITY.md).
5. **A primeira slice aceita só hex (3, 4, 6 e 8 dígitos, com ou sem `#`); `rgb()`, `hsl()`, `oklch()` e nomes ficam para a slice de J4.** (2026-12-18)
   Se estiver errada: o leitor de cor da primeira slice cresce, e provavelmente uma biblioteca de cor entra já nela.
6. **Com primeiro plano transparente, a tela mostra a cor resultante usada no cálculo.** (2026-12-18) I-07.
   Se estiver errada: some uma linha da vista Par e o texto correspondente da spec.
7. **A explicação dos critérios é um bloco que abre e fecha, abaixo da tabela.** (2026-12-18) [princípio 3](./ux/principles.md)
   Se estiver errada: muda a matriz de estados e o caminho de teclado da spec.
8. **O par de exemplo é #808080 sobre #FFFFFF (3,94:1).** (2026-12-18)
   Se estiver errada: muda o estado Exemplo e os testes que o verificam.
9. **Tokens: fonte no repositório, um comando gera o CSS, um teste confere os pares de texto em 7:1; sem biblioteca de componentes.** (2026-12-18) [ux/design-system.md](./ux/design-system.md)
   Se estiver errada: com uma biblioteca de componentes, os tokens e a verificação de contraste passam a seguir a biblioteca.
10. **Escalas: espaçamento em múltiplos de 4 px; fonte do sistema, corpo de 16 px, razão tipográfica 1,25; um só movimento.** (2026-12-18) [ux/design-system.md](./ux/design-system.md)
    Se estiver errada: mudam os tokens; nenhum fluxo muda.
11. **Se o navegador negar a cópia, a tela pede para copiar o endereço da barra.** (2026-12-18)
    Se estiver errada: muda uma linha de microcopy e um caso de borda.
13. **Um valor muito longo fica inteiro no campo de uma linha, que rola por dentro; só a mensagem de erro quebra linha.** (2026-12-18) A spec dizia que o valor "quebra", o que um campo de uma linha não faz. [#5](https://github.com/yuricoppe/contrast-lab/issues/5)
    Se estiver errada: os campos viram áreas de texto de várias linhas, o que muda o layout da variante A e o comportamento de colar.
14. **Textos que a spec não definiu, na vista Par:** a amostra mostra "Texto normal", "Texto grande" e o ícone ★ (sem a palavra "exemplo", que é do estado Exemplo); o cabeçalho da coluna de Usos diz "Uso"; os ícones são ⇅ (Inverter cores), ✓ (Passa) e ✕ (Falha, e antes da mensagem de erro de um campo); depois de inverter, o anúncio diz "Cores invertidas: {primeiro plano} sobre {fundo}." antes do resumo, porque a razão não muda e sem isso nada seria anunciado; a explicação dos critérios diz que 1.4.3 (AA) e 1.4.6 (AAA) valem para texto e 1.4.11 (AA) para ícones, bordas e o indicador de foco, que texto grande é a partir de 24 px ou 18,66 px em negrito, e que passa ou falha é decidido pela razão exata, sem arredondar. (2026-12-18) [#7](https://github.com/yuricoppe/contrast-lab/issues/7) [princípio 3]
    Se estiver errada: mudam textos no módulo de textos; nenhum comportamento muda.
15. **Detalhes dos estados Inválido e Fundo transparente que a spec não fixou:** a explicação do fundo transparente segue o mesmo tempo do erro de valor inválido (aparece ao sair do campo ou ao colar, para não piscar enquanto a pessoa digita um hex de 4 ou 8 dígitos); num campo que já mostra erro, a mensagem não troca de tipo enquanto a pessoa digita e só some quando o valor vira um hex completo de 6 ou 8 dígitos (ou ao sair do campo), para "#1F2" a caminho de "#1F2937" não ser julgado; Enter num campo vale como sair dele; um valor completo mas inválido, com o foco ainda no campo, deixa o resultado anterior até a pessoa sair, apertar Enter ou colar (a regra "Digitação parcial" da spec vence a de "Resultado antigo na tela"); o anúncio de "Sem resultado" inclui o motivo do erro, e o de um primeiro plano transparente diz a cor resultante; sair de um campo cujo valor está certo não muda nada na tela; inverter torna os dois valores definitivos (um valor errado ou transparente mostra o erro com seu texto); com os dois campos errados, a mensagem é "Sem resultado: corrija as duas cores."; ao lado de um campo com erro, o seletor nativo mostra "sem cor" (uma barra sobre a superfície); com primeiro plano transparente, a cor é composta sobre o fundo e arredondada a canais inteiros de 8 bits, como é exibida, e a amostra e o seletor nativo mostram essa cor resultante (escolher uma cor no seletor troca o texto por uma cor opaca, sem a transparência); (2026-12-18) [#8](https://github.com/yuricoppe/contrast-lab/issues/8)
    Se estiver errada: muda quando a mensagem aparece, qual campo o "Sem resultado" cita, ou o que o seletor mostra; o cálculo só muda se a composição não dever arredondar.
16. **Detalhes do link que a spec não fixou:** os parâmetros são `fg` e `bg`, com hex normalizado em maiúsculas e sem `#` (`?fg=1F2937&bg=FFFFFF`), e um primeiro plano transparente leva a transparência (8 dígitos); o link descreve sempre o par do resultado na tela, nunca o texto que ainda está sendo digitado; ao abrir, um valor legível aparece no campo como `#1F2937` e um ilegível aparece como veio; num link com só uma das cores (ou num campo deixado vazio), a que falta recebe "Falta a cor. Use hex, por exemplo #1F2937."; com os dois campos marcados, o aviso diz "O link tinha valores inválidos. Corrija os campos marcados."; o aviso de link inválido ocupa o lugar do rótulo de exemplo (esse espaço só existe se a página abriu no Exemplo ou com o aviso, e depois fica reservado para nada pular), fica enquanto algum campo mostra erro (inclusive um fundo transparente vindo do link) e é anunciado ao abrir, junto com o "Sem resultado"; quando o par é gravado no endereço, parâmetros desconhecidos (como `utm_source`) saem; enquanto o Exemplo não foi tocado, ou enquanto não há resultado, o endereço fica como está; "Copiar link" copia o endereço desta página só com o par (no Exemplo intocado, o endereço puro, sem os parâmetros recebidos); "Copiar link" fica na linha da razão (ou de "Sem resultado"), como na variante A; a confirmação tem ✓ e fica 4 segundos; a falha tem ✕ e fica até a próxima cópia ou mudança do par, porque é uma instrução; as duas aparecem e somem em 200 ms, sem transição com movimento reduzido, numa região viva que existe desde o carregamento. (2026-12-18) [#9](https://github.com/yuricoppe/contrast-lab/issues/9) [ADR 0001]
    Se estiver errada: mudam os nomes no link (links já compartilhados param de abrir o par), o tratamento da cor que falta, o que a cópia leva ou o tempo da confirmação.
17. **Política de segurança de conteúdo estrita, aplicada direto:** `default-src 'self'` sem `'unsafe-inline'`, mais `frame-ancestors 'none'`, `base-uri 'self'` e `form-action 'self'`, além de `nosniff` e `Referrer-Policy: strict-origin-when-cross-origin`, em `vercel.json`. Vai direto como política (não como `Report-Only` primeiro) porque o site ainda não é público e os testes no navegador provam que a tarefa inteira roda sem nenhuma violação. A barra de ferramentas e os comentários da Vercel nos previews ficam bloqueados (o script que a Vercel injeta nos previews gera uma violação esperada no console; em produção ele não é injetado), porque liberá-los exigiria `'unsafe-inline'` nos estilos. (2026-12-18) [#11](https://github.com/yuricoppe/contrast-lab/issues/11)
    Se estiver errada: para usar a barra da Vercel nos previews, a política dos previews precisa, entre outras fontes, de `vercel.live` em `script-src`, `connect-src`, `img-src`, `frame-src`, `style-src` e `font-src`, de um websocket do Pusher em `connect-src`, de `data:` e `blob:` em imagens e de `'unsafe-inline'` em estilos (documentação da Vercel sobre a barra com CSP); um script ou estilo de terceiros exige ampliar a política.

18. **Alvo padrão quando nenhum AA falha, e quando o padrão muda:** se nenhum Critério AA falha, o Alvo padrão é texto normal AA e o estado é Passa no Alvo (AAA fica como escolha da pessoa); enquanto a pessoa não escolhe um Alvo, o padrão acompanha o par a cada mudança; depois de escolhido, o Alvo fica até ela trocar. (2026-12-19) [spec: corrigir-par-de-cores](./specs/corrigir-par-de-cores.md)
    Se estiver errada: o padrão sobe para o AAA que falha (e o Exemplo de um par que já passa em AA passa a mostrar Correção), ou o Alvo escolhido volta ao padrão quando o par muda.
19. **Gama e variação exibida da Correção:** quando a luminosidade nova com o mesmo croma sai do sRGB, o croma é reduzido só o necessário para caber, mantendo luminosidade e matiz (como o mapeamento de gama do CSS Color 4); a variação exibida é a da luminosidade de OKLCH em pontos percentuais com uma casa decimal ("60,0% → 56,6% (−3,4 pontos)"), porque com inteiros uma correção pequena aparecia como "57% → 57%" (#777777 → #767676 muda 0,3 ponto) [#27]; a Correção é arredondada a canais de 8 bits e só é oferecida se a cor arredondada atinge o Alvo pela razão exata. (2026-12-19) [spec: corrigir-par-de-cores](./specs/corrigir-par-de-cores.md)
    Se estiver errada: muda a cor oferecida para cores muito saturadas (por exemplo, recortar os canais em vez de reduzir o croma) ou a forma de dizer quanto mudou; os testes de propriedade da Correção mudam junto.
20. **Desfazer e foco:** o Desfazer fica até a próxima mudança do par (editar, colar, escolher no seletor, inverter, aplicar outra Correção); trocar o Alvo ou a cor que muda não o tira; não vai para o link, então recarregar o tira; fica num lugar diferente do botão de aplicar, para um clique duplo não aplicar e desfazer; ao aplicar, o foco vai para o Desfazer; ao desfazer, volta ao botão da mesma Correção; ao aceitar a oferta de corrigir a outra cor, vai para o grupo "Cor que muda". (2026-12-19) [spec: corrigir-par-de-cores](./specs/corrigir-par-de-cores.md)
    Se estiver errada: o Desfazer passa a sobreviver a outras mudanças ou ao recarregar (o que exigiria guardar a cor anterior no link), ou o foco vai para outro lugar.
21. **Alvo e cor que muda no link:** entram como dois parâmetros opcionais, `alvo` (`normal-aa`, `normal-aaa`, `large-aa`, `large-aaa`, `graphic-aa`, nos nomes do código como `fg` e `bg`) e `muda=bg`, escritos só quando diferem do padrão [#29]; ao abrir, um valor ilegível nesses parâmetros vale o padrão, sem o aviso de link inválido, porque o par abre certo. (2026-12-19) [spec: corrigir-par-de-cores](./specs/corrigir-par-de-cores.md) [ADR 0001]
    Se estiver errada: os links passam a levar sempre os dois parâmetros, ou um valor ilegível passa a mostrar o aviso.
22. **Textos e anúncios da Correção que o grill não fixou:** os textos da tabela de microcopy da spec ("Correção", "Cor que muda", as opções do Alvo com Critério e mínimo, "Mais escura" e "Mais clara", antes e depois com hex e razão, a variação de luminosidade, "Mantém a transparência de 50%", "O par já atinge o Alvo. Nenhuma correção necessária.", os textos de Alvo inalcançável e a oferta "Corrigir a cor de fundo"); o botão de cada Correção mostra "Aplicar {hex}" e tem o nome acessível "Aplicar {hex}, {sentido}, {razão}", para o nome começar pelo texto visível (a [voice.md](./ux/voice.md) dava "Aplicar correção" como exemplo e a [accessibility.md](./ux/accessibility.md) pedia a cor no nome); os anúncios de aplicar, desfazer e trocar Alvo ou cor que muda; ao editar o par, o resumo de F1 não fala da Correção. (2026-12-19) [spec: corrigir-par-de-cores](./specs/corrigir-par-de-cores.md)
    Se estiver errada: mudam textos no módulo de textos; nenhum comportamento muda.
23. **A região da Correção antes dos controles (#27, até #29, que trouxe o grupo e o seletor):** enquanto a pessoa ainda não podia escolher a cor que muda nem o Alvo, a região dizia os dois em texto ("Cor que muda: Primeiro plano"; "Alvo: Texto normal, AA (1.4.3, mínimo 4,5:1)"), no lugar onde a variante A desenha os controles; os cartões apareceram sem o botão de aplicar até #28, que o trouxe; e Alvo inalcançável mostrava a explicação sem a oferta de corrigir a outra cor. Quando o primeiro plano é transparente, a explicação ganha o motivo ("A Correção mantém a transparência de 20%, e com ela nenhuma cor chega lá."), porque sem ele a pessoa não sabe o que mudaria o resultado. Nada aparece como controle que não funciona (regra 14 do `AGENTS.md`). (2026-12-19) [#27](https://github.com/yuricoppe/contrast-lab/issues/27)
    Se estiver errada: a região espera #29 para mostrar a cor que muda e o Alvo, ou mostra os controles desabilitados.
24. **Desfazer a partir do Exemplo (#28):** aplicar a Correção no Exemplo e desfazer volta ao par #808080 sobre #FFFFFF como um par verificado (com link `?fg=808080&bg=FFFFFF`), não ao Exemplo intocado: o Exemplo não tem link, então voltar a ele deixaria o endereço com a cor corrigida, e o rótulo de exemplo voltaria depois de a pessoa já ter mexido. (2026-12-19) [#28](https://github.com/yuricoppe/contrast-lab/issues/28)
    Se estiver errada: desfazer volta ao Exemplo, com o rótulo, e o endereço precisa voltar a ficar sem parâmetros.
25. **Escolher no Exemplo e Alvo escolhido igual ao padrão no link (#29):** escolher o Alvo ou a cor que muda no Exemplo não encerra o Exemplo (não muda o par), mas o endereço passa a levar o par com a escolha, para que o link reproduza o que está na tela; quem abre esse link vê o par como verificado, sem o rótulo de exemplo. Um Alvo escolhido igual ao padrão não vai para o link (suposição 21), então quem abre o link tem o Alvo padrão, que acompanha o par se ela editar, enquanto o de quem enviou ficou fixo. (2026-12-19) [#29](https://github.com/yuricoppe/contrast-lab/issues/29)
    Se estiver errada: escolher no Exemplo deixa o endereço vazio, ou encerra o Exemplo; ou o link passa a levar todo Alvo escolhido, mesmo igual ao padrão.
26. **A porcentagem do alfa se chama opacidade (#38):** os textos da Correção dizem "opacidade de 70%" para o alfa 0,70 (`B3` no hex de 8 dígitos), que é o mesmo número e o mesmo nome do painel de preenchimento do Figma, de onde Bia copia a cor. Antes diziam "transparência de 70%", que lia o número ao contrário. (2026-12-21) [#38](https://github.com/yuricoppe/contrast-lab/issues/38)
    Se estiver errada: os textos dizem "transparência" com o complemento (`B3` vira "transparência de 30%").

## Em aberto

Nada em aberto agora.
