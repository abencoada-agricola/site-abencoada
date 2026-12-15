# Validação

## Vídeo do Google Flow — 15/12/2026

- Vídeo fornecido pelo usuário: 1920 × 1080, H.264/yuv420p, 24 fps, 8 segundos. Cópia sem recompressão, com SHA-256 idêntico ao original.
- pnpm check, pnpm build, pnpm format:check e git diff --check executados.
- Chrome desktop: reprodução efetiva, readyState=4, dimensões decodificadas 1920 × 1080 e duração de 8 segundos confirmadas. Sem erros no console observado.
- Pausa por Enter, retomada pelo botão e controle de posição pela rolagem verificados. Na rolagem reversa, o progresso retornou de 0,476 para 0,000.
- Celular em 390 × 844: sem rolagem horizontal; enquadramento completo do vídeo. Menu aberto por Enter, âncora de Serviços e fechamento do menu ao navegar conferidos.
- Login e retorno ao site conferidos; página provisória, sem campos de senha.
- Movimento reduzido emulado: vídeo iniciou pausado, com aria-pressed=true. Emulação removida após o teste.
- Conteúdo de Orindiúva mantido somente no endereço de contato e no link do mapa; ausente da abertura e dos metadados de apresentação.
- Mídia local, reprodução sem áudio, suspensão fora da tela e com a aba oculta. Fontes e logos locais preservados.

## Limites

O vídeo é uma cena gerada com inteligência artificial pelo usuário no Google Flow e autorizada para publicação. Não comprova um modelo exato de equipamento, patrimônio ou registro da operação da Abençoada. A origem está registrada em docs/assets.md; os avisos visíveis foram retirados por solicitação do usuário. O arquivo original tem cerca de 11,8 MB; o carregamento depende da conexão. Não houve homologação em todos os aparelhos físicos.

## Publicação

Publicação autorizada expressamente pelo usuário em 15/12/2026. O GitHub Actions compila main e publica dist no GitHub Pages. A conclusão deve ser confirmada pelo workflow e pela verificação da página e do vídeo públicos. Arquivos de .local e .reference-config ficam fora do Git e da distribuição.

## Tipografia e animações — 15/12/2026

Chrome desktop: títulos com peso 750 e cerca de 100 px na abertura; corpo em 18 px. No botão principal, conferidos elevação de 3 px, sombra e passagem do brilho no hover. Celulares em 390 × 844 e 320 × 740: sem rolagem horizontal ou textos ultrapassando os próprios blocos; Login e retorno ao site conferidos. Menu aberto por Enter e âncora de Serviços acionada por teclado. Rolagem reversa retornou de 0,476 a 0,000. Movimento reduzido conferido com duração de transição 0s e brilho oculto; emulação removida após o teste. Sem erros no console observado.

## Simplificação e interação — 15/12/2026

Após retirar a galeria, legendas e textos indicados pelo usuário: pnpm check, pnpm build, pnpm format:check e git diff --check passaram. Verificação visual em desktop e 390 px, sem rolagem horizontal; menu aberto e link Serviços ativado por Enter; botão do vídeo alternou pausa/reprodução; retorno ao início restaurou o progresso de rolagem de 1.000 para 0.000. Emulação de movimento reduzido pausou o vídeo e maior contraste removeu o blur e tornou o cabeçalho sólido. Console sem erros durante essas interações.

Remoção da seção de serviços em 15/12/2026: pnpm check, pnpm build, pnpm format:check e git diff --check passaram. Conferidos o novo destino Fale conosco por Enter, menu móvel por teclado, ausência de âncoras internas quebradas e de rolagem horizontal em 390 px. Retorno ao início manteve progresso 0.000.

Retirada dos títulos institucionais em 15/12/2026: pnpm check, pnpm build, pnpm format:check e git diff --check passaram. Foto centralizada verificada visualmente em desktop e 390 px, sem coluna vazia ou rolagem horizontal. Removida a referência aria-labelledby ao título excluído; seção mantém nome acessível e âncora sobre.
