# Validação

## Refinamento de interação — Kites Motion, 16/12/2026

Menu conferido no Chrome em 390 × 844 e 320 × 568: abertura e fechamento animados, fundo escurecido, navegação por Enter, fechamento ao tocar fora e ausência de rolagem horizontal. Abertura transfere o foco ao primeiro link; Tab alcança Contato; Escape fecha e devolve o foco ao botão. Retorno ao desktop restaura os links e remove `inert`. Maior contraste confirmado com `backdrop-filter: none`; movimento reduzido remove a transição do menu. Emulações e tamanho temporário restaurados.

Prévia local descartável dos estados de login e download e de linhas de arquivo em desktop e 320 px: texto legível, botão Baixar visível e indicador animado. Com movimento reduzido, indicador sem giro e transições em 0 s. Usados somente exemplos de teste, sem documentos privados e sem alteração no Supabase. A prévia ficou apenas no `dist` local ignorado e foi removida pelo build seguinte. Downloads autenticados com conteúdo real não foram repetidos nesta revisão.

Os 26 testes passaram. Três novos testes executam o envio do formulário com respostas controladas, verificando bloqueio de duplicação, recuperação após falha, limpeza da senha, espera pela permissão e confirmação somente antes de navegar após a aprovação. Não substituem um novo login no serviço real. Check, build, formatação e diff também conferidos. Rolagem do vídeo voltou de 0,636 / 5,058 s para 0,000 / 0 s; nenhum erro no console observado.

## Leitura e vídeo pela rolagem — 16/12/2026

Vídeo controlado exclusivamente pela posição da página, sem reprodução automática após soltar a rolagem. Chrome desktop: progresso 0,333 selecionou 2,651 s e permaneceu nesse quadro; pausa por Enter manteve o quadro ao rolar para 0,620; reativação selecionou 4,937 s. Retorno ao início levou a 0,000 e ao primeiro quadro; final do percurso selecionou 7,958 s sem repetir o início. Vídeo original de 8 segundos preservado.

Layout conferido em desktop, 390 × 844, 320 × 568 e 740 × 390, sem rolagem horizontal. Título do desktop em 116 px na janela verificada, contato em 20 px; login compilado em 320 px com campos em 17,8 px e sem estouro. Menu móvel aberto e Contato ativado por Enter; menu fechou ao navegar. Âncoras internas conferidas, sem destino inexistente. Movimento reduzido emulado: vídeo permaneceu em 0 s durante a rolagem; emulação e viewport temporário removidos ao terminar. Sem erros no console da versão compilada durante a verificação. Testes adicionais cobrem pausa, rolagem reversa, destino mais recente durante decodificação, aba oculta, vídeo fora da tela, movimento reduzido, metadados tardios e redimensionamento.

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

## Área privada por convite — implementação de 15/12/2026

Passaram pnpm check, pnpm test (17 testes), pnpm format:check, pnpm build e git diff --check. Os testes aplicam a migration real em PostgreSQL via PGlite com representação mínima das tabelas internas de Auth/Storage: anon sem acesso, leitor isolado por arquivo, rascunhos ocultos, conta sem participação bloqueada, impossibilidade de elevar papel, criar liberações ou escrever objetos, e revogação de participação/liberação com efeito imediato. Nomes de download também são verificados. O build rejeitou configuração com chave secreta fictícia e compilou o cliente habilitado com configuração pública não funcional de teste, em pasta local ignorada.

Preview do build em desktop, 390 px e 320 px: sem rolagem horizontal, logo preservado, campos rotulados e desabilitados sem backend, biblioteca sem vazamento de conteúdo antes de validar o acesso, console sem erros observados. Não foram feitos login, envio de convite, recuperação, download ou teste de RLS no serviço hospedado: o projeto exclusivo ainda precisa ser criado e configurado. Essa pendência impede considerar o acesso ativo ou homologado em produção. Instruções em docs/area-privada/README.md.

Também foi aberto um build local isolado com URL e chave pública fictícias, sem servidor real: validação de e-mail vazio, mostrar/ocultar senha, alternância para recuperação e retorno ao login funcionaram. Acesso direto a arquivos.html sem sessão redirecionou ao login. Esses testes de interface não enviaram credenciais, convites ou e-mails e não substituem a homologação dos fluxos reais.

## Conexão do Supabase exclusivo — 15/12/2026

Projeto site-abencoada, referência pqrnjjyfrtnjdudnazxp, região sa-east-1, confirmado no painel antes de qualquer escrita. Banco sem as tabelas do site e sem usuários no início. Migration aplicada via SQL Editor com sucesso; GitHub Actions recebeu somente URL e chave publishable como variáveis públicas. Nenhuma chave secreta foi copiada ao projeto.

Teste transacional no PostgreSQL hospedado passou: isolamento entre dois leitores, rascunho oculto, ausência de acesso para conta sem participação ou desativada, impedimento de upload e de alteração de papel, bucket privado e metadados indisponíveis para anon. Os registros temporários ficaram dentro de uma transação encerrada com rollback. Verificação HTTP com chave pública: tabelas retornaram 401/42501 sem usuário; listagem do armazenamento retornou zero objetos. Tentativa de cadastro na API retornou signup_disabled.

Preview conectado ao serviço real recusou credenciais fictícias com mensagem genérica, limpou o campo de senha e redirecionou arquivos.html ao login quando não havia sessão. pnpm check, pnpm test (17 testes) e pnpm build passaram com a configuração pública real. Login válido, convite, recuperação e download autenticado continuam pendentes até concluir o SMTP e a primeira conta; os testes de banco não substituem esses fluxos.

## Primeiro acesso do administrador — 16/12/2026

Conta criada pelo titular no Supabase e confirmada no painel. A participação foi ativada como admin somente para a conta autorizada, com verificação conjunta do UUID, e-mail e confirmação do Auth. Nenhuma senha foi alterada pelo agente ou gravada em arquivos do projeto.

No site publicado: login válido abriu arquivos.html com o nome do administrador; lista vazia retornou sem erro; filtro Relatórios mostrou Nenhum arquivo encontrado; Sair encerrou a sessão; acesso direto posterior a arquivos.html retornou ao login; nova entrada funcionou. Layout autenticado verificado em 390 px, sem rolagem horizontal. A área privada ficou aberta como resultado. Não há arquivos cadastrados, portanto download autenticado e paginação com conteúdo ainda não foram homologados. Convites e recuperação por e-mail continuam pendentes de SMTP Locaweb.

## Login simplificado por usuário — 16/12/2026

Removidos o bloco lateral, o título, BEM-VINDO, o texto de apresentação do formulário e o aviso de convite. Cartão centralizado em uma coluna de até 510 px. Preview verificado no desktop e em 390 px, sem rolagem horizontal. O envio vazio mostrou Informe um usuário válido.

Entrada adaptada para usuário com identificador técnico interno no Supabase. E-mails não são aceitos no campo. Removido o botão de recuperação por e-mail. Passaram pnpm check, pnpm test (19 testes), pnpm build, pnpm format:check e git diff --check. Mínimo de senha de 11 caracteres aprovado pelo usuário e salvo no Supabase. A nova conta abencoada ficou preparada no painel para o titular definir a senha; login válido e liberação de administrador desse novo usuário estão pendentes. Publicação das alterações do frontend autorizada em 16/12/2026. A ativação da conta e o teste de entrada do novo usuário continuam pendentes.
