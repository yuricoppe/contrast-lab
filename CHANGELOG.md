# Changelog

Tudo o que cada versão lançada mudou para quem usa o Contrast Lab, da mais nova para a mais antiga. As versões seguem versionamento semântico.

## [0.2.0] - 2026-12-19

### Novo
- Ver a Correção de um par que não passa: a cor mais próxima que chega ao Alvo, mais clara ou mais escura, com o mesmo tom e a mesma transparência e a mudança de luminosidade escrita; quando nenhuma cor chega, o motivo. (#33)
- Aplicar uma Correção ao par e desfazer. (#34)
- Escolher o Alvo (uso e nível) e qual cor muda, o primeiro plano ou o fundo; quando a cor escolhida não chega ao Alvo, corrigir a outra. O link guarda essas escolhas. (#35)

## [0.1.0] - 2026-12-19

### Novo
- Verificar um par de cores em hex: a razão de contraste e o resultado de cada uso (texto normal, texto grande, elemento gráfico) em AA e AAA, com o critério e o mínimo escritos. (#18)
- Inverter as cores e abrir a explicação dos critérios. (#18)
- Saber no próprio campo quando o valor não é uma cor; um texto transparente é avaliado como aparece sobre o fundo, e um fundo transparente é recusado com o motivo. (#19)
- O endereço guarda o par: recarregar não perde nada, e "Copiar link" compartilha o mesmo par e o mesmo resultado. (#20)
