# Verificadores de contraste de cor existentes: entradas, resultado por Critério, correção, compartilhamento e acessibilidade

Pesquisa feita em 2026-12-18. Objetivo: reunir fatos para decidir os jobs, os princípios e a diferenciação do Contrast Lab (o que a primeira fatia deve deixar a pessoa fazer que as ferramentas existentes fazem mal).

## Como ler este documento

- Cada afirmação traz a fonte. Fontes primárias primeiro: documentação oficial, código-fonte, especificações, APIs, o próprio produto.
- **Não verificado** marca o que não foi possível confirmar. Nenhuma suposição aparece como fato.
- Nenhum pacote foi instalado e nenhum código das ferramentas analisadas foi executado. O que rodou, tudo na máquina do pesquisador e fora do repositório: `curl` para baixar o HTML e os arquivos JavaScript públicos das páginas listadas abaixo para a pasta temporária da sessão (scratchpad); `gh api` para ler metadados e arquivos dos repositórios públicos no GitHub; pequenos scripts Python (`python3 -I`) escritos pelo pesquisador só para remover tags e procurar trechos nesse HTML/JS baixado. Nada foi gravado no repositório além deste arquivo.
- "Lido em 2026-12-18" vale para todos os fatos que podem mudar (preços, planos, versões, atividade), salvo outra data indicada.
- Persona e jobs do Contrast Lab ainda não estão definidos. "Designer de UI" e "dev front-end" aparecem aqui como **hipóteses**.
- Limitações de acesso:
  - **Adobe Color**: a página do verificador monta a ferramenta via JavaScript; o HTML servido só tem texto de marketing. A ajuda oficial (helpx.adobe.com) respondeu 403 ao `curl` e ao WebFetch. O comportamento da ferramenta foi lido num artigo da própria equipe de design da Adobe (adobe.design), de 2021, então pode estar desatualizado.
  - **Stark**: a ferramenta roda dentro do Figma e em extensões de navegador, que não foram abertas. Os fatos vêm da página de suporte oficial, lida via WebFetch (conversão para Markdown, resumida por um modelo). A aba de planos individuais da página de preços é preenchida por JavaScript e não pôde ser lida.
  - **Coolors**: o script da página é ofuscado. Por isso só a marcação HTML e a página de preços foram lidas; o comportamento do botão de correção e o preço do plano Pro (preenchido por JavaScript) ficaram sem confirmação.
  - **WebAIM, colourcontrast.cc, Who Can Use, APCA Contrast Calculator, Leonardo**: lidos pelo HTML servido e pelo JavaScript público (WebAIM, Who Can Use, apcacontrast.com, bundle do colourcontrast.cc) ou pelo código-fonte no GitHub (colourcontrast.cc, Leonardo, apca-w3). Ninguém interagiu com as páginas num navegador; o que depende de renderização ou de leitor de tela fica em "Não verificado".
  - Nenhuma tecnologia assistiva foi usada. Os fatos de acessibilidade vêm da marcação e do código-fonte, não de teste com leitor de tela.

---

## 0. Referência normativa (WCAG)

| Item | Fato | Fonte |
| --- | --- | --- |
| 1.4.3 Contraste (mínimo), AA | Texto precisa de Razão de contraste de "at least 4.5:1"; texto grande, pelo menos 3:1 | [WCAG 2.2](https://www.w3.org/TR/WCAG22/#contrast-minimum) |
| 1.4.6 Contraste (melhorado), AAA | Pelo menos 7:1 para texto; 4.5:1 para texto grande | [WCAG 2.2](https://www.w3.org/TR/WCAG22/#contrast-enhanced) |
| 1.4.11 Contraste não textual, AA | Pelo menos 3:1 contra as cores adjacentes para componentes de interface e partes de gráficos | [WCAG 2.2](https://www.w3.org/TR/WCAG22/#non-text-contrast) |
| Texto grande | Pelo menos 18 pt, ou 14 pt em negrito | [WCAG 2.2, definição](https://www.w3.org/TR/WCAG22/#dfn-large-scale) |
| Razão de contraste | Fórmula (L1 + 0.05) / (L2 + 0.05); vai de 1:1 a 21:1 | [WCAG 2.2, definição](https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio) |
| Arredondamento | Os limites são valores de corte; a razão calculada não deve ser arredondada (4.499:1 não atinge 4.5:1) | [Understanding 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| WCAG 3 (rascunho) | Working Draft de 10 de setembro de 2026; o requisito de contraste de texto diz que o algoritmo de contraste do WCAG 3 ainda será definido (texto "@@[contrast measure to be determined]") | [WCAG 3.0 WD](https://www.w3.org/TR/wcag-3.0/) |
| WCAG 3 e transparência | Uma nota do mesmo rascunho diz que a transparência deve ser testada pela cor renderizada | [WCAG 3.0 WD](https://www.w3.org/TR/wcag-3.0/) |
| APCA no WCAG 3 | O rascunho de 2026-09-10 não contém a palavra "APCA" (busca no HTML baixado) | [WCAG 3.0 WD](https://www.w3.org/TR/wcag-3.0/) |

---

## 1. WebAIM Contrast Checker

| Item | Fato | Fonte |
| --- | --- | --- |
| Dono e preço | WebAIM; página pública sem login nem plano pago para a ferramenta (lido em 2026-12-18) | [Página](https://webaim.org/resources/contrastchecker/) |
| Entrada | Um Par de cores por vez: um grupo "Foreground" e um grupo "Background", cada um com campo hex, seletor de cor nativo (`input type=color`) e controle deslizante de luminosidade | [Página (HTML)](https://webaim.org/resources/contrastchecker/) |
| Formatos | Só hex: o script aceita 3 ou 6 dígitos (e 4 ou 8 no primeiro plano, com alpha); não há rgb(), hsl(), oklch() nem nomes | [contrast.js](https://webaim.org/resources/contrastchecker/contrast.js) |
| Alpha | Só a cor de primeiro plano tem alpha (campo numérico 0–1 ou hex de 8 dígitos); o script compõe o primeiro plano sobre o fundo antes de calcular, que é o tratamento correto. O fundo não aceita alpha | [contrast.js](https://webaim.org/resources/contrastchecker/contrast.js) |
| Resultado | Razão numérica e Pass/Fail em cinco linhas: texto normal AA e AAA, texto grande AA e AAA, e "Graphical Objects and User Interface Components" AA | [Página (HTML)](https://webaim.org/resources/contrastchecker/) |
| Arredondamento | A razão exibida é truncada em 2 casas, sem arredondar; os veredictos comparam o valor sem truncar | [contrast.js](https://webaim.org/resources/contrastchecker/contrast.js) |
| Prévia | Frase de exemplo em tamanho normal e grande, uma estrela e um campo de texto com borda na cor de primeiro plano (prévia de 1.4.11) | [Página (HTML)](https://webaim.org/resources/contrastchecker/) |
| Correção | Sem sugestão automática. Há um controle de luminosidade por cor (HSL) que mantém matiz e saturação e muda só a luminosidade; a pessoa arrasta e relê o resultado. Funciona nas duas cores, uma de cada vez | [contrast.js](https://webaim.org/resources/contrastchecker/contrast.js) |
| Compartilhar | Link "permalink" com parâmetros `fcolor` e `bcolor`; o script atualiza o `href` do link, não a barra de endereço | [contrast.js](https://webaim.org/resources/contrastchecker/contrast.js) |
| API | Anexar `&api` ao permalink devolve JSON com a razão e os estados AA/AAA | [Página](https://webaim.org/resources/contrastchecker/) |
| APCA | Não oferece | [Página](https://webaim.org/resources/contrastchecker/) |

### Percurso (na ordem em que a pessoa encontra)

1. **Carregamento**: a página lê `fcolor`/`bcolor` da URL; sem eles, usa azul sobre branco ([contrast.js](https://webaim.org/resources/contrastchecker/contrast.js)). Sem JavaScript, a página mostra só um aviso de que a ferramenta precisa dele ([HTML](https://webaim.org/resources/contrastchecker/)).
2. **Entrada**: o cálculo roda no evento `change` (ao sair do campo), não a cada tecla. Hex inválido mostra uma mensagem de erro, devolve o foco ao campo e esconde o bloco de resultado ([contrast.js](https://webaim.org/resources/contrastchecker/contrast.js)).
3. **Resultado**: razão, Pass/Fail nas cinco linhas, prévias ([HTML](https://webaim.org/resources/contrastchecker/)).
4. **Ajuste**: o controle de luminosidade fica escondido até a cor ser válida; o gradiente do trilho vai do preto ao branco passando pela matiz da cor ([contrast.js](https://webaim.org/resources/contrastchecker/contrast.js)).
5. **Compartilhar**: copiar o link "permalink" ou usar a variante `&api` ([HTML](https://webaim.org/resources/contrastchecker/)).

### Acessibilidade da própria ferramenta (pela marcação)

- Os campos ficam dentro de `<label>` (rótulo implícito), e os grupos usam `fieldset`/`legend` ([HTML](https://webaim.org/resources/contrastchecker/)).
- Os controles são nativos (`input type=text`, `color`, `number`, `range`), então operáveis por teclado pelo comportamento padrão do navegador ([HTML](https://webaim.org/resources/contrastchecker/)).
- Só o número da razão está numa região `aria-live="polite"`; os textos Pass/Fail não estão ([HTML](https://webaim.org/resources/contrastchecker/)).
- Defeito na marcação: quando a cor é inválida, o script aponta `aria-describedby` para `Error0`/`Error1`, mas as mensagens de erro têm id `Err0`/`Err1`. A mensagem de erro, portanto, não fica associada ao campo ([contrast.js](https://webaim.org/resources/contrastchecker/contrast.js), [HTML](https://webaim.org/resources/contrastchecker/)).

---

## 2. Coolors: Color Contrast Checker

| Item | Fato | Fonte |
| --- | --- | --- |
| Entrada | Um Par de cores: campos "Text color" e "Background color", com `<label for>` | [Página (HTML)](https://coolors.co/contrast-checker) |
| Formatos e alpha | Não documentados na página; o HTML só mostra campos de texto livres | [Página (HTML)](https://coolors.co/contrast-checker) |
| Resultado | Bloco "Contrast" com valor, um texto de classificação e cinco estrelas; abaixo, "Small text" e "Large text" com três estrelas cada. Não há linha para componentes e gráficos (1.4.11) | [Página (HTML)](https://coolors.co/contrast-checker) |
| Critérios explicados | A seção explicativa cita AA (4.5:1 e 3:1) e AAA (7:1 e 4.5:1) para texto; não cita 1.4.11 | [Página](https://coolors.co/contrast-checker) |
| Prévia | Painel de prévia com título e texto, e botão de tela cheia | [Página (HTML)](https://coolors.co/contrast-checker) |
| Correção | Existe um link de correção (`contrast-checker_fix-btn`) junto à explicação, e o script tem uma função `fixContrast`. O que ela muda e como não foi confirmado | [HTML](https://coolors.co/contrast-checker), [script.min.js](https://coolors.co/assets/js/dist/script.min.js) |
| Paleta | "Check Palette Contrast" aparece marcado como recurso Pro | [Página](https://coolors.co/contrast-checker) |
| Preço | Plano Free sem checagem de contraste de paleta; "Check palette contrast" está na lista do Pro. O valor do Pro é preenchido por JavaScript e não foi lido (lido em 2026-12-18) | [Preços](https://coolors.co/pricing) |
| Anúncios | O plano Free lista anúncios visíveis; a página do verificador tem espaço de anúncio | [Preços](https://coolors.co/pricing), [Página (HTML)](https://coolors.co/contrast-checker) |
| APCA | Não citado | [Página](https://coolors.co/contrast-checker) |

### Percurso

1. **Carregamento**: os dois campos vêm do servidor com `#FFFFFF`; os valores reais são preenchidos por JavaScript ([HTML](https://coolors.co/contrast-checker)). A rota `/contrast-checker/112a46-acc8e5` responde 200, mas o HTML servido continua com `#FFFFFF`. Se o par é lido do caminho, isso não foi confirmado.
2. **Entrada**: campos de texto; um diálogo de código de cor valida a entrada ([HTML](https://coolors.co/contrast-checker)).
3. **Resultado**: estrelas e um texto de classificação, em vez de veredicto por Critério ([HTML](https://coolors.co/contrast-checker)).
4. **Ajuste**: link de correção (ver "Não verificado").
5. **Compartilhar**: nada específico do verificador na marcação; a página tem diálogos gerais de exportação e compartilhamento do site ([HTML](https://coolors.co/contrast-checker)).

### Acessibilidade

- Os campos têm rótulo `<label for>` ([HTML](https://coolors.co/contrast-checker)).
- Não há `aria-live` nem outros atributos ARIA no bloco do verificador. As estrelas são ícones `<i>` sem texto alternativo ([HTML](https://coolors.co/contrast-checker)).

---

## 3. Adobe Color: ferramentas de acessibilidade (verificador de contraste)

| Item | Fato | Fonte |
| --- | --- | --- |
| Página atual | O título da página leva a marca "Adobe Express"; o texto diz que o verificador testa contra o WCAG 2.1, nos níveis AA e AAA (lido em 2026-12-18) | [Página](https://color.adobe.com/create/color-contrast-analyzer) |
| Entrada (2021) | Campos de cor do texto e do fundo, mais controles deslizantes; dá para importar imagem ou captura de tela e amostrar cores movendo marcadores sobre ela | [adobe.design, 2021](https://adobe.design/stories/leading-design/inclusive-palettes-with-adobe-color) |
| Resultado (2021) | Pass/Fail para texto normal, texto grande e componentes gráficos, nos níveis AA e AAA | [adobe.design, 2021](https://adobe.design/stories/leading-design/inclusive-palettes-with-adobe-color) |
| Correção (2021) | Controles deslizantes que aumentam o contraste ficando perto das matizes originais; recomendações prontas para 3:1, 4.5:1 e 7:1 aplicáveis com um clique; campo para definir uma razão-alvo | [adobe.design, 2021](https://adobe.design/stories/leading-design/inclusive-palettes-with-adobe-color) |
| Qual cor muda | O artigo não diz se a correção altera o texto, o fundo ou ambos | [adobe.design, 2021](https://adobe.design/stories/leading-design/inclusive-palettes-with-adobe-color) |
| Salvar (2021) | Salvar o tema em Creative Cloud Libraries; temas de duas cores recebem rótulo AA, AAA ou "Fail" | [adobe.design, 2021](https://adobe.design/stories/leading-design/inclusive-palettes-with-adobe-color) |
| Preço e conta | A página atual chama para começar grátis no Adobe Express; se salvar exige conta e se há limite não foi confirmado | [Página](https://color.adobe.com/create/color-contrast-analyzer) |
| APCA | Não citado na página atual nem no artigo | [Página](https://color.adobe.com/create/color-contrast-analyzer), [adobe.design](https://adobe.design/stories/leading-design/inclusive-palettes-with-adobe-color) |

### Percurso

O percurso só pôde ser reconstruído pelo artigo de 2021: entrada por campos ou imagem → Pass/Fail por tipo de conteúdo → controles deslizantes, recomendações ou razão-alvo → salvar na biblioteca ([adobe.design](https://adobe.design/stories/leading-design/inclusive-palettes-with-adobe-color)). A interface atual não foi vista.

### Acessibilidade

Não verificada: a interface é montada por JavaScript e não foi renderizada.

---

## 4. Stark (Figma e extensões de navegador)

| Item | Fato | Fonte |
| --- | --- | --- |
| Onde roda | Plugin do Figma (Plugins > Stark > Contrast) e extensões para Brave, Chrome e Edge; a página de suporte não descreve um app web separado | [Suporte Stark](https://www.getstark.co/support/getting-started/using-the-contrast-checker/) |
| Entrada no Figma | Selecionar camadas de texto ou forma, e o Stark tenta detectar as cores; dá para escolher outras cores sólidas do frame ou da página, estilos locais e cores ou variáveis de bibliotecas remotas | [Suporte Stark](https://www.getstark.co/support/getting-started/using-the-contrast-checker/) |
| Entrada no navegador | Clicar num elemento para ler as cores de fundo e de primeiro plano, ou usar o conta-gotas; formatos exibidos: HEX, RGB, HSL, LAB, LCH ou P3 | [Suporte Stark](https://www.getstark.co/support/getting-started/using-the-contrast-checker/) |
| Resultado | Razão de contraste e se passa no WCAG, nos níveis AA e AAA; a página não detalha linhas separadas para texto grande ou 1.4.11 | [Suporte Stark](https://www.getstark.co/support/getting-started/using-the-contrast-checker/) |
| Correção | Sugere amostras alternativas de primeiro plano ou de fundo para atingir AA ou AAA, perto das cores originais, atualizadas em tempo real; no Figma, puxa da mesma categoria de cor e das bibliotecas; no navegador, "Apply suggestions" faz uma prévia ao vivo que some ao recarregar | [Suporte Stark](https://www.getstark.co/support/getting-started/using-the-contrast-checker/) |
| APCA | Modo "Perceptual Contrast" (beta) ligado nas configurações da ferramenta, no Figma e nas extensões; a página traz aviso de restrições de licença do APCA em áreas como saúde e transporte | [Suporte Stark](https://www.getstark.co/support/getting-started/using-the-contrast-checker/) |
| Preços (equipe) | Premium Pack a partir de US$ 198 por usuário/ano (mínimo de 3 assentos); Launch a partir de US$ 2.500/ano; Grow a partir de US$ 8.400/ano; Scale a partir de US$ 21.800/ano (lido em 2026-12-18) | [Preços](https://www.getstark.co/pricing/) |
| Preços (individual) | A aba de planos individuais existe, mas o conteúdo não pôde ser lido | [Preços](https://www.getstark.co/pricing/) |
| Compartilhar | Não documentado na página de suporte | [Suporte Stark](https://www.getstark.co/support/getting-started/using-the-contrast-checker/) |

### Percurso

Pela documentação: abrir o plugin ou a extensão → selecionar camada ou elemento (as cores são detectadas) → ler a razão e AA/AAA → ver sugestões e aplicar → (compartilhar: não documentado) ([Suporte Stark](https://www.getstark.co/support/getting-started/using-the-contrast-checker/)).

### Acessibilidade

Não verificada: plugin e extensões não foram abertos.

---

## 5. Colour Contrast Checker (colourcontrast.cc)

| Item | Fato | Fonte |
| --- | --- | --- |
| Dono | Alex Clapperton (Twitter @AlexMClapperton, GitHub Pushedskydiver), com interface creditada a Will Tarpey. **Não é** da Polypane nem da Siege Media | [Página (HTML)](https://colourcontrast.cc/), [Repositório](https://github.com/Pushedskydiver/Colour-Contrast-Checker) |
| Licença e atividade | MIT; último push no repositório em 2024-10-14; último commit no ramo principal em 2024-08-20 (lido em 2026-12-18) | [Repositório](https://github.com/Pushedskydiver/Colour-Contrast-Checker) |
| Preço | Gratuito, sem login; há link "Buy me a coffee" | [Página (HTML)](https://colourcontrast.cc/) |
| Entrada | Um Par de cores: campos de texto "Background colour" e "Foreground colour", e, para cada cor, abas RGB e HSL com três controles deslizantes | [Página (HTML)](https://colourcontrast.cc/) |
| Formatos | O campo passa o texto à biblioteca chroma-js (`chroma(valor)`) e aceita o que ela reconhecer; o código trata hex (com e sem `#`, abreviado) e o nome "red" como casos especiais | [color-controls.tsx](https://github.com/Pushedskydiver/Colour-Contrast-Checker/blob/main/app/components/03-organisms/color-controls/color-controls.tsx), [color-utils.ts](https://github.com/Pushedskydiver/Colour-Contrast-Checker/blob/main/app/utils/color-utils.ts) |
| Alpha | O estado guarda cada cor como HSL de três valores e calcula a partir do hex derivado dele; não há campo nem tratamento de alpha | [context.tsx](https://github.com/Pushedskydiver/Colour-Contrast-Checker/blob/main/app/context.tsx) |
| Resultado | Razão numérica e quatro selos Pass/Fail: "AA Large", "AAA Large", "AA Normal", "AAA Normal". Não há linha para 1.4.11 | [Página (HTML)](https://colourcontrast.cc/) |
| Limite estrito | A função de nível usa "maior que" (`> 7`, `> 4.5`, `> 3`), então uma razão de exatamente 4.5:1, 3:1 ou 7:1 é reprovada, embora o WCAG peça "pelo menos". O mesmo código está no bundle publicado | [color-utils.ts](https://github.com/Pushedskydiver/Colour-Contrast-Checker/blob/main/app/utils/color-utils.ts), [bundle publicado](https://colourcontrast.cc/assets/context-8DNi_TZn.js) |
| Prévia | Dois blocos de texto editável ("Large Text - 18pt/24px" e "Normal Text - 16px") e seletor de fonte do Google Fonts | [Página (HTML)](https://colourcontrast.cc/) |
| Correção | Sem sugestão automática; os controles RGB/HSL servem para ajuste manual | [Página (HTML)](https://colourcontrast.cc/) |
| Compartilhar | A URL recebe `?background=…&foreground=…` quando um controle deslizante é solto (`change`) ou ao inverter as cores; o servidor lê esses parâmetros ao carregar | [color-control.tsx](https://github.com/Pushedskydiver/Colour-Contrast-Checker/blob/main/app/components/02-molecules/color-control/color-control.tsx), [root.tsx](https://github.com/Pushedskydiver/Colour-Contrast-Checker/blob/main/app/root.tsx) |
| Salvar | "Save colours" guarda até cerca de 6 pares num cookie `colors`, mostrados como amostras | [context.tsx](https://github.com/Pushedskydiver/Colour-Contrast-Checker/blob/main/app/context.tsx) |
| Copiar | Botão de copiar o valor de cada cor para a área de transferência | [Página (HTML)](https://colourcontrast.cc/) |
| APCA | Não oferece | [Página (HTML)](https://colourcontrast.cc/) |

### Percurso

1. **Carregamento**: o servidor monta a página com as cores da URL ou com o par padrão (amarelo/cinza-escuro) ([root.tsx](https://github.com/Pushedskydiver/Colour-Contrast-Checker/blob/main/app/root.tsx)). No topo há seis links de salto para razão, notas, campos e exemplos ([HTML](https://colourcontrast.cc/)).
2. **Entrada**: campos de texto ou controles RGB/HSL em abas ([HTML](https://colourcontrast.cc/)).
3. **Resultado**: número grande e quatro selos ([HTML](https://colourcontrast.cc/)).
4. **Ajuste**: controles deslizantes, botão "Reverse colours" ([HTML](https://colourcontrast.cc/)).
5. **Compartilhar**: a URL da barra de endereço (ver ressalva sobre quando ela é atualizada), "Save colours" no cookie ([context.tsx](https://github.com/Pushedskydiver/Colour-Contrast-Checker/blob/main/app/context.tsx)).

### Acessibilidade

- Cada campo e controle deslizante tem `<label for>`, e o texto do rótulo inclui o valor atual (por exemplo, "Red 255") ([HTML](https://colourcontrast.cc/)).
- As abas RGB/HSL usam `role=tablist/tab/tabpanel` com `aria-selected` ([HTML](https://colourcontrast.cc/)).
- Cada um dos quatro selos é uma região `aria-live="polite"` com `aria-label` próprio ("AA Large. Pass"); o número da razão não é região viva ([HTML](https://colourcontrast.cc/)).

---

## 6. Who Can Use

| Item | Fato | Fonte |
| --- | --- | --- |
| Dono, licença, atividade | Corey Ginnivan; MIT; último push em 2024-06-12 (lido em 2026-12-18) | [Repositório](https://github.com/CoreyGinnivan/whocanuse) |
| Preço | Gratuito, sem login | [Página (HTML)](https://www.whocanuse.com/) |
| Entrada | Um Par de cores: campo hex de fundo e de texto, cada um com controles H, S e L (número e deslizante); tamanho do texto em px (10–60) e caixa "Bold" | [Página (HTML)](https://www.whocanuse.com/) |
| Formatos | Ao digitar, o campo bloqueia caracteres que não sejam hex e limita a 6; ao colar, aceita qualquer cor que a biblioteca de cor reconheça e converte para hex | [Bundle da página](https://www.whocanuse.com/_next/static/chunks/pages/index-9ca9535c4c07e4b1.js) |
| Alpha | Ao colar, o alpha é forçado a 1, ou seja, descartado | [Bundle da página](https://www.whocanuse.com/_next/static/chunks/pages/index-9ca9535c4c07e4b1.js) |
| Resultado | Razão, uma única "WCAG Grading" (AAA, AA ou Fail) para o tamanho e peso escolhidos, e uma tabela por tipo de visão (tricromática, protanomalia, protanopia, deuteranomalia etc.) com simulação e percentual de pessoas afetadas | [Página (HTML)](https://www.whocanuse.com/) |
| Texto grande | É considerado grande a partir de 24 px, ou 18.66 px em negrito; não há avaliação de 1.4.11 | [Bundle da página](https://www.whocanuse.com/_next/static/chunks/pages/index-9ca9535c4c07e4b1.js) |
| Situações | Simula "Direct Sunlight" e "Night Shift Mode" reduzindo o contraste | [Bundle da página](https://www.whocanuse.com/_next/static/chunks/pages/index-9ca9535c4c07e4b1.js) |
| Arredondamento | A razão exibida é arredondada em 2 casas (`Math.round`) | [Bundle da página](https://www.whocanuse.com/_next/static/chunks/pages/index-9ca9535c4c07e4b1.js) |
| Correção | Sem sugestão; ajuste manual por H/S/L | [Página (HTML)](https://www.whocanuse.com/) |
| Compartilhar | A URL é reescrita a cada mudança (`history.replaceState`) com `bg`, `fg`, `fs` (tamanho) e `fw` (peso) | [Bundle da página](https://www.whocanuse.com/_next/static/chunks/pages/index-9ca9535c4c07e4b1.js) |
| APCA | Não oferece | [Bundle da página](https://www.whocanuse.com/_next/static/chunks/pages/index-9ca9535c4c07e4b1.js) |

### Percurso

Carregamento com par padrão roxo/branco e resultado já visível → hex ou H/S/L, tamanho e negrito → razão, nota única e tabela por tipo de visão → ajuste manual → URL já atualizada ([HTML](https://www.whocanuse.com/), [bundle](https://www.whocanuse.com/_next/static/chunks/pages/index-9ca9535c4c07e4b1.js)).

### Acessibilidade

- Os controles deslizantes e números H/S/L têm `aria-label` ("Hue", "Lightness number"…), mas o mesmo rótulo se repete no bloco de fundo e no de texto ([HTML](https://www.whocanuse.com/)).
- Os campos hex de fundo e de texto não têm `<label>` nem `aria-label`, só o atributo `name` ([HTML](https://www.whocanuse.com/)).
- O bundle não contém `aria-live`, então mudanças de resultado não são anunciadas por região viva ([bundle](https://www.whocanuse.com/_next/static/chunks/pages/index-9ca9535c4c07e4b1.js)).

---

## 7. Adobe Leonardo

| Item | Fato | Fonte |
| --- | --- | --- |
| Dono, licença, atividade | Adobe; Apache-2.0; último push em 2026-07-08; `@adobe/leonardo-contrast-colors` 1.1.0 lançado em 2026-02-18; `@adobe/leonardo-mcp` 0.1.0 em 2026-02-21 (lido em 2026-12-18) | [Repositório](https://github.com/adobe/leonardo), [Releases](https://github.com/adobe/leonardo/releases) |
| Propósito | Gerar cores a partir de uma Razão de contraste desejada, para temas de design system e escalas de visualização de dados | [Repositório](https://github.com/adobe/leonardo), [leonardocolor.io](https://leonardocolor.io/) |
| Preço | Gratuito e de código aberto; o site não tem login | [leonardocolor.io](https://leonardocolor.io/) |
| Entrada (tema) | Cores-chave por cor, espaço de interpolação e uma lista de razões-alvo contra um fundo; a saída é uma paleta inteira | [README contrast-colors](https://github.com/adobe/leonardo/blob/main/packages/contrast-colors/README.md) |
| Entrada (comparar) | Ferramenta separada com um Par de cores: campo de texto e seletor nativo para primeiro plano e fundo, mais controle deslizante de alpha no primeiro plano | [tab_colorCompare.html](https://github.com/adobe/leonardo/blob/main/docs/ui/src/views/tab_colorCompare.html) |
| Alpha | Se o primeiro plano tem alpha menor que 1, ele é composto sobre o fundo antes do cálculo | [compareColors.js](https://github.com/adobe/leonardo/blob/main/docs/ui/src/js/compareColors.js) |
| Resultado (comparar) | Razão arredondada em 2 casas e tabela com Pass/Fail para texto normal, texto grande e "UI Components & graphics", para um nível de cada vez (seletor AA ou AAA); também há aba de diferença de cor (Delta E) | [compareColors.js](https://github.com/adobe/leonardo/blob/main/docs/ui/src/js/compareColors.js), [tab_colorCompare.html](https://github.com/adobe/leonardo/blob/main/docs/ui/src/views/tab_colorCompare.html) |
| Correção | Não há "consertar este par". A abordagem é inversa: a pessoa declara razões-alvo e a biblioteca gera as cores que as atingem, interpolando entre as cores-chave | [README contrast-colors](https://github.com/adobe/leonardo/blob/main/packages/contrast-colors/README.md) |
| APCA | O tema aceita a fórmula `wcag2` ou `wcag3`; a interface rotula a segunda como "APCA contrast" e muda a faixa de razões (−107 a 106); o pacote depende de `apca-w3` | [ratios.js](https://github.com/adobe/leonardo/blob/main/docs/ui/src/js/ratios.js), [package.json](https://github.com/adobe/leonardo/blob/main/packages/contrast-colors/package.json) |
| Compartilhar (tema) | O estado do tema vai para a URL (parâmetros como `name` e `config`, reescritos com `replaceState`) | [params.js](https://github.com/adobe/leonardo/blob/main/docs/ui/src/js/params.js) |
| Exportar (tema) | A saída é gerada como parâmetros JavaScript, CSS e tokens de design | [createOutputParameters.js](https://github.com/adobe/leonardo/blob/main/docs/ui/src/js/createOutputParameters.js) |
| Para desenvolvedores | Servidor MCP com ferramenta de checagem de contraste que aceita o método `wcag2` ou `wcag3` | [check-contrast.js](https://github.com/adobe/leonardo/blob/main/packages/mcp/src/tools/check-contrast.js) |

### Percurso

Página inicial com cartões "Adaptive color theme" e "Color scales" ([leonardocolor.io](https://leonardocolor.io/)) → no tema, cores-chave e razões-alvo → saída como paleta e tabelas → ajuste mudando as razões ou as chaves → URL e exportação em JS/CSS/tokens ([params.js](https://github.com/adobe/leonardo/blob/main/docs/ui/src/js/params.js), [createOutputParameters.js](https://github.com/adobe/leonardo/blob/main/docs/ui/src/js/createOutputParameters.js)). A ferramenta de comparação de par fica numa página à parte (`tools.html`) ([repositório](https://github.com/adobe/leonardo/blob/main/docs/ui/src/tools.html)).

### Acessibilidade

- Na ferramenta de comparação, cada campo de cor tem `<label for>`, mas também `aria-labelledby` apontando para o próprio campo, o que tem precedência sobre o `<label>` no cálculo do nome acessível ([tab_colorCompare.html](https://github.com/adobe/leonardo/blob/main/docs/ui/src/views/tab_colorCompare.html)). Qual nome um leitor de tela anuncia não foi testado.
- O código da comparação não cria região viva para o resultado ([compareColors.js](https://github.com/adobe/leonardo/blob/main/docs/ui/src/js/compareColors.js)).

---

## 8. APCA Contrast Calculator (apcacontrast.com, Myndex)

| Item | Fato | Fonte |
| --- | --- | --- |
| Dono e status | Myndex Research; o código da página se identifica como beta 0.98g; a biblioteca `apca-w3` está na versão 0.1.9, marcada como beta (lido em 2026-12-18) | [Página (HTML)](https://apcacontrast.com/), [apca-w3](https://github.com/Myndex/apca-w3) |
| Licença | A versão do APCA no repositório `apca-w3` é licenciada ao W3C/AGWG com limitações e exclusões descritas no arquivo de licença; o GitHub não reconhece a licença (NOASSERTION) | [apca-w3 README](https://github.com/Myndex/apca-w3) |
| Condições da licença | Uso sem royalties só para conteúdo web em apoio ao WCAG; o código não pode alterar as constantes aprovadas e deve seguir o algoritmo de referência atual; o nome "APCA" só pode ser usado por implementações corretas e atualizadas; integração comercial ou atrás de paywall deve dar acesso gratuito à Myndex para auditoria; o que fica fora do acordo com o W3C fica sob uma licença que o arquivo chama de "AGPU v3" (provável erro de digitação de AGPL v3, não confirmado) | [LICENSE.md](https://github.com/Myndex/apca-w3/blob/master/LICENSE.md) |
| Atividade | Último push no `apca-w3` em 2026-05-06; no `SAPC-APCA`, em 2026-07-25 (lido em 2026-12-18) | [apca-w3](https://github.com/Myndex/apca-w3), [SAPC-APCA](https://github.com/Myndex/SAPC-APCA) |
| Preço | Página pública, sem login | [Página](https://apcacontrast.com/) |
| Entrada | Um Par de cores: campos "TEXT / ICON COLOR" e "BACKGROUND COLOR", seletor nativo e controles deslizantes HSL de uma biblioteca externa | [Página (HTML)](https://apcacontrast.com/) |
| Formatos | Nomes de cor CSS, hex de 3 a 6 caracteres com ou sem `#`, `rgb()` com números ou percentuais (com ou sem `rgb` e parênteses), e atalhos para cinza | [Página](https://apcacontrast.com/) |
| Alpha | O texto pode ter alpha, que é misturado ao fundo antes do cálculo; ao inverter as cores ou gerar a URL, o alpha é misturado e descartado | [Página](https://apcacontrast.com/) |
| Polaridade | O APCA diferencia texto escuro sobre claro de texto claro sobre escuro (valor Lc negativo), então importa qual cor vai em qual campo | [Página](https://apcacontrast.com/) |
| Resultado | Valor Lc (cerca de 0 a 106, ou até −108 em modo escuro) e uma tabela de tamanhos mínimos de fonte por peso (100 a 900) para aquele Lc | [Página](https://apcacontrast.com/) |
| WCAG 2.x | A página não calcula a razão do WCAG 2. Ela traz uma tabela de equivalências aproximadas (por exemplo, Lc 60 "similar" a 4.5:1) e aponta a ferramenta Bridge-PCA para compatibilidade com WCAG 2 | [Página](https://apcacontrast.com/) |
| Correção | Sem sugestão automática na página. A biblioteca tem uma busca inversa (dado um contraste e uma cor, tenta achar a outra) | [Página](https://apcacontrast.com/), [apca-w3 README](https://github.com/Myndex/apca-w3) |
| Controles HSL | A própria página avisa que os controles usam HSL, que não é perceptualmente uniforme | [Página](https://apcacontrast.com/) |
| Compartilhar | Botão que gera a URL com `BG` e `TXT` e a copia para a área de transferência; a URL não é atualizada sozinha | [Página (HTML)](https://apcacontrast.com/) |

### Percurso

Carregamento com par padrão ou com `BG`/`TXT` da URL → digitação (o cálculo roda em certas teclas e ao sair do campo) → Lc e tabela de fontes por peso → controles HSL, clique no "&" central para inverter → botão para gerar e copiar a URL ([HTML](https://apcacontrast.com/)).

### Acessibilidade

- Os campos de texto têm `<label for>`; os seletores nativos têm rótulo visível "Click" ([HTML](https://apcacontrast.com/)).
- O "&" de inversão e o link de gerar URL são elementos com `role="button"` e `tabindex="0"`, com tratamento de Enter/Espaço via `keypress` ([HTML](https://apcacontrast.com/)).
- Não há `aria-live` para o resultado Lc ([HTML](https://apcacontrast.com/)).
- Cor inválida é sinalizada mudando a cor de fundo do campo e escrevendo "INVALID COLOR" acima dele ([HTML](https://apcacontrast.com/)).

---

## 9. Comparação lado a lado

| Ferramenta | Vários pares / matriz | Formatos além de hex | Alpha composto | 1.4.3 + 1.4.6 + 1.4.11 visíveis juntos | Sugere correção | Estado na URL | APCA | Conta / pago |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| WebAIM | Não | Não | Sim (só no primeiro plano) | Sim | Não (deslizante manual de luminosidade) | Link permalink (não a barra) | Não | Grátis, sem conta |
| Coolors | Paleta só no Pro | Não verificado | Não verificado | Só texto pequeno/grande | Link de correção (comportamento não verificado) | Não verificado | Não | Free com anúncios; paleta no Pro |
| Adobe Color | Não verificado | Não verificado | Não verificado | Sim (artigo de 2021) | Sim (artigo de 2021) | Não verificado | Não citado | Salva na CC Library (conta: não verificado) |
| Stark | Seleção de camadas no Figma | Exibe HEX/RGB/HSL/LAB/LCH/P3 | Não documentado | Não detalhado | Sim | Não documentado | Sim (beta) | Planos de equipe a partir de US$ 198/usuário/ano |
| colourcontrast.cc | Não (salva até ~6 pares em cookie) | O que a chroma-js aceitar | Não | Só texto (sem 1.4.11) | Não | Sim, ao soltar controle ou inverter | Não | Grátis, sem conta |
| Who Can Use | Não | Só ao colar (vira hex) | Não (descarta) | Só uma nota para o tamanho escolhido | Não | Sim, a cada mudança | Não | Grátis, sem conta |
| Leonardo | Gera paletas por razão-alvo | Não verificado (o código de comparação usa chroma-js) | Sim (comparar) | Sim, um nível por vez | Gera por razão-alvo | Tema sim; comparar não | Sim (fórmula `wcag3`) | Grátis, código aberto |
| APCA Calculator | Não | Nomes, hex, rgb() | Sim | Não (só Lc) | Não | Por botão | Só APCA | Grátis, sem conta |

Fontes: as das seções 1 a 8.

---

## 10. Arquitetura de informação

| Observação | Ponto positivo | Ponto negativo ou risco |
| --- | --- | --- |
| WebAIM, colourcontrast.cc, Who Can Use e APCA Calculator abrem com um par padrão e o resultado já visível (seções 1, 5, 6, 8) | A pessoa entende a ferramenta sem ler nada; a primeira ação é só trocar uma cor | O resultado padrão pode ser lido como se fosse do par da pessoa; não existe estado vazio que peça a entrada |
| A unidade de entrada é sempre um Par de cores (todas as web gratuitas) | Modelo mental simples, tela única | Uma paleta de N cores exige N×(N−1) entradas manuais; o trabalho de paleta fica fora da ferramenta ou atrás de pagamento (Coolors Pro) |
| Who Can Use pergunta tamanho e peso do texto junto com as cores e dá uma nota só (seção 6) | O veredicto vale para o caso real que a pessoa descreveu | Esconde 1.4.6 e 1.4.11; para ver outro tamanho é preciso mudar a entrada |
| WebAIM e colourcontrast.cc mostram todos os níveis de texto de uma vez (seções 1, 5) | Varredura rápida de AA/AAA, normal/grande | colourcontrast.cc omite 1.4.11; as duas não dizem o que fazer quando falha |
| Leonardo separa "gerar tema" (paleta por razão-alvo) de "comparar par" em páginas distintas (seção 7) | Quem monta design system trabalha com o alvo, não com tentativa e erro | Quem só quer checar um par cai num fluxo de geração; a comparação fica escondida em outra página e não vai para a URL |
| Stark põe a checagem dentro do Figma, partindo da seleção de camadas (seção 4) | Não há digitação: as cores vêm do arquivo de design | Fica preso ao Figma ou ao navegador e a planos pagos de equipe; quem trabalha em código fica sem o mesmo fluxo fora da extensão |
| Coolors, Adobe e Stark põem funções de paleta ou de salvamento atrás de conta ou plano (seções 2, 3, 4) | Modelo de receita claro para o fornecedor | Custo e atrito justamente na tarefa de checar muitas cores |
| Fluxo linear (entra → lê → ajusta) em todas as ferramentas de par; exploratório só no Leonardo e no Who Can Use (simulações) | Linear é previsível e rápido para um par | Não suporta "checar tudo e corrigir o que falhou" como uma tarefa só |

## 11. Padrões de interface

| Padrão | Ponto positivo | Ponto negativo ou risco |
| --- | --- | --- |
| Controle deslizante de luminosidade HSL por cor (WebAIM, Who Can Use, colourcontrast.cc, APCA Calculator). Motivo provável: é barato de implementar com controle nativo e mantém a matiz | Mantém matiz e saturação; operável por teclado quando é `input type=range` nativo | HSL não é perceptualmente uniforme, e a própria página do APCA avisa disso; achar o ponto de aprovação vira tentativa e erro |
| Selos Pass/Fail por linha de Critério (WebAIM, colourcontrast.cc, Leonardo). Motivo provável: segue a estrutura do próprio WCAG | Leitura direta, texto além de cor | Sem margem ("passou por 0,02" e "passou por 10" parecem iguais); nenhum aponta a correção |
| Estrelas ou nota única (Coolors, Who Can Use). Motivo provável: parecer simples para quem não conhece o WCAG | Rápido de ler | Perde o mapeamento para cada Critério; estrelas sem texto alternativo na marcação do Coolors |
| Estado do par na URL (Who Can Use reescreve a cada mudança; colourcontrast.cc em alguns eventos; WebAIM só no link; APCA por botão). Motivo provável: compartilhar sem conta | Link reproduz a tela; não exige servidor | Quando a URL não acompanha cada mudança, o link copiado da barra pode mostrar outro par |
| Sugestões de cor perto da original (Stark, Adobe). Motivo provável: reduzir a tentativa e erro | Corrige com um clique | A documentação não diz qual cor muda nem se a matiz é mantida; fica atrás de conta ou plano |
| Geração por razão-alvo (Leonardo). Motivo provável: design systems precisam de degraus previsíveis | Garante a razão por construção e exporta tokens | Não responde "este par que já existe passa?" |
| Simulações de visão e de situação (Who Can Use) | Mostra o impacto em pessoas reais | Não é Critério WCAG; pode ser lido como requisito |
| Valor Lc com tabela de fontes (APCA) | Liga contraste a tamanho e peso | Não corresponde a nenhum Critério WCAG 2.x; o WCAG 3 ainda não definiu o algoritmo |

## 12. Atritos

| Atrito | Onde | Custo |
| --- | --- | --- |
| F-01. Só um Par de cores por vez; checar paleta exige repetir a entrada ou pagar | Tela de entrada de WebAIM, colourcontrast.cc, Who Can Use, APCA; Coolors marca a paleta como Pro | N×(N−1) entradas para N cores (12 pares só para 4 cores) e risco de esquecer combinações |
| F-02. Correção manual por tentativa e erro | Etapa de ajuste: deslizante de luminosidade (WebAIM, Who Can Use, colourcontrast.cc, APCA) | Várias idas e voltas entre arrastar e reler; o HSL não é uniforme, então o passo do deslizante não corresponde a um passo de contraste |
| F-03. Formatos limitados a hex | Entrada no WebAIM (só hex) e no Who Can Use (digitação só hex; ao colar, vira hex) | Quem tem `rgb()`, `hsl()` ou `oklch()` em tokens precisa converter fora da ferramenta |
| F-04. Alpha ignorado ou descartado | Entrada no Who Can Use (alpha forçado a 1) e no colourcontrast.cc (sem alpha); WebAIM não aceita alpha no fundo | Resultado errado para texto semitransparente, sem aviso |
| F-05. Resultado sem todos os Critérios | Tela de resultado: colourcontrast.cc e Coolors sem 1.4.11; Who Can Use com uma nota só; Leonardo com um nível por vez | Verificação incompleta ou feita em várias passadas |
| F-06. Limite aplicado de forma estrita ou exibição arredondada | Resultado: colourcontrast.cc reprova exatamente 4.5:1, 3:1 e 7:1; Who Can Use e Leonardo exibem valor arredondado em 2 casas | Veredicto errado na fronteira; o código permite exibir "4.5" ao lado de "Fail" quando o valor real é 4.496 |
| F-07. Compartilhar exige passo extra ou perde estado | Etapa de compartilhar: WebAIM (só o link "permalink"), APCA (botão), Leonardo comparar (fora da URL), colourcontrast.cc (não atualiza a cada digitação) | Link copiado da barra pode mostrar outro par; mais um clique por compartilhamento |
| F-08. A ferramenta em si tem falhas de acessibilidade na marcação | WebAIM (`aria-describedby` quebrado no erro), Who Can Use (campo hex sem rótulo, sem região viva), APCA (seletores rotulados "Click", sem região viva), Leonardo (`aria-labelledby` apontando para o próprio campo) | Pessoas com leitor de tela podem não saber qual campo estão editando nem ouvir o novo resultado |
| F-09. WCAG 2.x e APCA em ferramentas separadas | WebAIM, colourcontrast.cc e Who Can Use sem APCA; APCA Calculator sem razão WCAG 2 | Duas ferramentas e duas leituras para quem acompanha o rascunho do WCAG 3 |
| F-10. Correção que não diz o que mudou | Sugestões de Stark e Adobe: a documentação não diz qual cor muda nem se a matiz se mantém | Risco de aplicar uma cor que sai da marca sem perceber |

## 13. Oportunidades

| Oportunidade | Atrito de origem | Persona ou job |
| --- | --- | --- |
| O-01. Elas pedem um par por vez na tela de entrada (e o Coolors cobra pela paleta); o Contrast Lab pode aceitar uma lista de cores e avaliar todos os Pares de cores de uma vez, em matriz, para que checar uma paleta de N cores leve 1 colagem em vez de N×(N−1) entradas | F-01 | Designer de UI (hipótese): checar a paleta antes do handoff |
| O-02. Elas deixam o ajuste num deslizante HSL de tentativa e erro; o Contrast Lab pode calcular a cor aprovada mais próxima, mantendo a matiz e mudando só a luminosidade num espaço perceptual, e deixar a pessoa escolher se muda o primeiro plano ou o fundo, para que corrigir um par reprovado leve 1 ação em vez de várias idas e voltas | F-02 | Designer de UI (hipótese): corrigir o par que falhou sem sair da marca |
| O-03. WebAIM e Who Can Use aceitam só hex ao digitar; o Contrast Lab pode aceitar a sintaxe de cor CSS (hex de 3/4/6/8 dígitos, `rgb()`, `hsl()`, `oklch()`, nomes) e devolver a correção no mesmo formato da entrada, para que colar um valor de token exija zero conversões | F-03 | Dev front-end (hipótese): checar tokens no formato do código |
| O-04. Who Can Use e colourcontrast.cc ignoram o alpha; o Contrast Lab pode compor o primeiro plano semitransparente sobre o fundo e mostrar a cor resultante usada no cálculo, como o rascunho do WCAG 3 indica (testar a cor renderizada), para que nenhum par com alpha receba veredicto sem a composição | F-04 | Dev front-end (hipótese): cores com opacidade em componentes |
| O-05. Colourcontrast.cc, Coolors e Who Can Use omitem 1.4.11 ou parte dos níveis; o Contrast Lab pode mostrar sempre 1.4.3, 1.4.6 e 1.4.11 (normal e grande) juntos para cada par, para que uma passada só responda a todos os Critérios | F-05 | Designer de UI (hipótese): validar texto e componentes de uma vez |
| O-06. Colourcontrast.cc reprova exatamente 4.5:1 e Who Can Use/Leonardo arredondam o valor exibido; o Contrast Lab pode comparar sempre com o valor sem arredondar ("pelo menos") e exibir truncado, para que nenhum número exibido contradiga o veredicto | F-06 | Designer de UI e dev front-end (hipótese): confiar no resultado na fronteira |
| O-07. WebAIM só atualiza o link "permalink" e o APCA exige um botão; o Contrast Lab pode manter todos os pares e o estado na URL a cada mudança, para que copiar a barra de endereço a qualquer momento reproduza a mesma tela, sem conta | F-07 | Designer de UI (hipótese): mandar o resultado no handoff |
| O-08. WebAIM, Who Can Use, APCA e Leonardo têm campos sem nome correto ou resultados sem anúncio; o Contrast Lab pode dar nome visível a cada campo e anunciar um resumo único por mudança numa região viva educada, para que quem usa leitor de tela consiga fazer o fluxo inteiro sem ajuda visual | F-08 | Designer de UI e dev front-end (hipótese) que usam tecnologia assistiva |
| O-09. As ferramentas mostram WCAG 2.x ou APCA, nunca os dois; o Contrast Lab pode mostrar a Razão de contraste como veredicto e o Lc do APCA ao lado como informação, rotulado como rascunho não normativo, para que quem acompanha o WCAG 3 não precise de uma segunda ferramenta | F-09 | Designer de UI (hipótese): antecipar o WCAG 3 sem perder a conformidade atual |
| O-10. As sugestões de Stark e Adobe não dizem o que mudou; o Contrast Lab pode mostrar antes e depois de cada correção, com a cor alterada e quanto mudou a luminosidade, para que a pessoa sempre saiba qual cor foi trocada e em quanto | F-10 | Designer de UI (hipótese): manter a cor da marca reconhecível |
| O-11. Nenhuma ferramenta web gratuita lê variáveis CSS ou JSON de tokens na tela de entrada; o Contrast Lab pode aceitar uma colagem de custom properties ou tokens e montar os pares a partir dos nomes, para que checar o tema de um projeto leve 1 colagem em vez de copiar valor por valor | F-01 | Dev front-end (hipótese): checar o tema que está no código |

---

## Resumo para a decisão

- **Opções que ficam abertas.** Nenhuma ferramenta gratuita e sem conta junta, num só lugar, (a) vários Pares de cores de uma vez, (b) correção automática que preserva a matiz e diz qual cor mudou, (c) formatos CSS modernos com alpha composto e (d) estado completo na URL. Cada peça existe isolada: a URL viva no Who Can Use, o alpha composto no WebAIM e no APCA, os três Critérios no WebAIM, as sugestões no Stark e na Adobe (atrás de conta ou plano), a geração por razão-alvo no Leonardo. Isso deixa espaço para uma primeira fatia centrada em "checar vários pares e corrigir os que falham".
- **O que os fatos descartam.** Competir em "checar um par" sozinho não diferencia: WebAIM resolve isso bem, de graça, com API. Tornar o APCA o veredicto também não se sustenta hoje: o rascunho do WCAG 3 (2026-09-10) ainda não definiu o algoritmo, e a biblioteca `apca-w3` é beta com licença restrita.
- **Riscos.**
  - Correção automática exige escolher um espaço de cor e uma regra de "mais próxima". As ferramentas pagas não documentam a delas, então não há referência pública para comparar.
  - Pares derivados de uma lista crescem como N×(N−1). Sem um jeito de marcar quais combinações existem de fato, a matriz pode encher a tela de reprovações irrelevantes.
  - Incluir o APCA traz as condições da licença do `apca-w3` para dentro do produto (constantes inalteradas, uso restrito a conteúdo web, direito de auditoria em produto comercial) ([LICENSE.md](https://github.com/Myndex/apca-w3/blob/master/LICENSE.md)).
  - Os erros de fronteira e de acessibilidade encontrados nos concorrentes são baratos de cometer; o Contrast Lab precisaria de testes que os peguem.
- **O que depende das personas.** As oportunidades O-03, O-04 e O-11 só fazem sentido se o dev front-end for persona; O-01, O-02, O-07 e O-10, se o designer de UI for. As duas ainda são hipóteses.

## Não verificado

- **Coolors**: o que o link de correção (`fixContrast`) altera (texto, fundo ou ambos; se mantém a matiz); se a rota `/contrast-checker/<hex>-<hex>` preenche o par; formatos e alpha aceitos; preço do Pro. Verificaria: usar a página num navegador e ler a página de preços renderizada.
- **Adobe Color**: se a interface atual ainda tem recomendações, razão-alvo e Pass/Fail por tipo (o artigo é de 2021); formatos e alpha; se salvar exige conta; acessibilidade. Verificaria: abrir a ferramenta num navegador e ler a ajuda oficial (helpx respondeu 403).
- **Stark**: planos individuais e se existe plano gratuito com contraste e sugestões; se as sugestões mantêm a matiz e qual cor mudam; como trata alpha; se o APCA ainda é beta; exportação. Verificaria: página de preços renderizada, plugin no Figma e changelog oficial.
- **colourcontrast.cc**: quais formatos a chroma-js aceita de fato pelo campo (por exemplo `rgb()` ou `oklch()`); se a URL muda ao digitar no campo de texto (o código só mostra atualização ao soltar controle e ao inverter). Verificaria: testar no navegador.
- **Who Can Use**: se o nível exibido compara o valor arredondado ou o valor bruto (o bundle mostra o arredondamento só na exibição). Verificaria: testar um par com razão entre 4.495 e 4.5.
- **Leonardo**: qual nome acessível os campos da comparação recebem com o `aria-labelledby` apontando para o próprio campo. Verificaria: inspetor de acessibilidade do navegador ou leitor de tela.
- **Leitor de tela em geral**: nenhuma afirmação sobre o que é anunciado de fato foi testada; tudo vem da marcação. Verificaria: teste com NVDA ou VoiceOver em cada ferramenta.
- **Teclado em geral**: a operação por teclado foi inferida dos controles nativos; foco visível e ordem não foram testados. Verificaria: percorrer cada ferramenta só com teclado.
- **Licença do APCA**: se as condições lidas no `LICENSE.md` permitem ao Contrast Lab exibir Lc com a licença que o projeto escolher (é uma interpretação jurídica, não um fato lido). Verificaria: consulta jurídica ou resposta escrita da Myndex.
- **Polypane e Siege Media**: têm verificadores próprios citados por terceiros, mas não fizeram parte desta análise; o colourcontrast.cc não é deles.
