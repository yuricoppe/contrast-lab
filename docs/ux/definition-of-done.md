# Definição de pronto de UX

Uma mudança de interface só está pronta quando cumpre tudo abaixo, com evidência no PR:

- Todo estado do fluxo em [flows.md](./flows.md) está desenhado e construído, inclusive vazio, erro e carregando.
- A copy segue [voice.md](./voice.md) e usa os termos do [GLOSSARY.md](../../GLOSSARY.md).
- Toda ação funciona pelo teclado, na ordem visual, sem armadilha de foco, com o foco visível.
- Todo controle expõe papel, nome e estado ao leitor de tela, e mudanças fora do foco são anunciadas.
- Texto com contraste de 4.5:1, e controles e indicadores de foco com 3:1.
- Áreas de toque com pelo menos 24 por 24 px CSS.
- Funciona com movimento reduzido e com texto em 200%.
- Os estados vazio e de erro são alcançáveis num teste.
- O PR traz capturas de antes e depois, ou o link do preview.

- A **Razão de contraste** exibida confere com valores de referência publicados pelo W3C ou com outra implementação conhecida, nos casos de teste, incluindo a fronteira (4,499 falha, 4,5 passa). [princípio 5] [decisão do dono, 2026-12-18]
- Todo texto novo do produto passa em 7:1 nos dois temas. [princípio 5]
