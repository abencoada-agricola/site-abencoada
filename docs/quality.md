# Validação

## Verificações

- Sintaxe dos módulos e build de produção em Vite.
- Formatação consistente com Prettier, verificada no workflow.
- Desktop no Chrome e inspeção inicial no navegador integrado.
- Celular em 390 × 844: layout, ausência de rolagem horizontal, Login e destino provisório.
- Rolagem altera a posição da colheita, a faixa cortada e a carga; retorno reverte o estado.
- O destino de Login não coleta credenciais.
- As imagens possuem textos alternativos e os links externos usam `noopener noreferrer`.
- Pausa, movimento reduzido, visibilidade da aba e saída da cena controlam a renderização.
- Pausa, navegação por âncoras, menu móvel, abertura/fechamento de privacidade e ida/volta do Login verificados no Chrome.
- Rolagem reversa verificada: a carga e o número de plantas cortadas diminuem ao retornar.

## Limites

Os modelos são ilustrações originais, não modelos industriais fotogramétricos. Fotografias reais aparecem separadamente com indicação de referência e autoria. Não houve teste em todos os aparelhos físicos; desempenho depende da GPU e de WebGL. O módulo Three.js é carregado separadamente e tem aproximadamente 145 kB gzip. O aviso de tamanho de chunk informa o peso da biblioteca 3D; não impede o build.

O Login é somente uma página provisória. Não existe autenticação, backend, área de colaboradores nem integração com GMAIS.

## Publicação

GitHub Actions compila `main` e publica `dist/` no Pages. A publicação só está concluída quando o workflow termina com sucesso e as páginas públicas respondem corretamente.
