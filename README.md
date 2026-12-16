# Abençoada Agrícolas

Site institucional com visual escuro, superfícies de vidro e um vídeo de colheita criado no Google Flow com reprodução e controle pela rolagem.

- **Site:** https://abencoada-agricola.github.io/site-abencoada/
- **Repositório:** https://github.com/abencoada-agricola/site-abencoada
- **Login:** https://abencoada-agricola.github.io/site-abencoada/login.html

## Desenvolvimento

Node.js 24 e pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm build
pnpm preview
```

`dist/` recebe a versão de produção. O workflow publica automaticamente cada atualização de `main` no GitHub Pages. O caminho relativo do Vite permite hospedar sob `/site-abencoada/`.

## Experiência

A abertura utiliza o vídeo criado pelo usuário no Google Flow e fornecido para publicação. O arquivo original foi copiado sem recompressão: 1920 × 1080, 24 fps e 8 segundos. A cena é ilustrativa, gerada com inteligência artificial; não é apresentada como registro da frota ou da operação da Abençoada. Autoria e origem em [docs/assets.md](docs/assets.md).

O vídeo avança conforme a rolagem e volta ao trecho correspondente ao subir a página. Ao parar de rolar, o quadro permanece no lugar, sem reprodução automática ou retorno ao início. A pausa congela o vídeo inclusive durante a rolagem; ao reativar, ele acompanha a posição atual da página. Movimento reduzido inicia com a animação desativada e permite ativação explícita. As atualizações são suspensas fora da tela e com a aba oculta. O enquadramento móvel preserva o quadro completo.

A cidade aparece somente no endereço de contato e no link do mapa. Os textos de serviços não limitam a atuação a Orindiúva nem declaram uma área atendida sem confirmação.

O código geométrico anterior em src/machines.js foi preservado como estudo e não é carregado pela abertura. Uma fotografia de referência permanece na seção institucional; autoria e licença estão documentadas em `docs/assets.md`.

## Conteúdo e edição

- `index.html`: informações da empresa, links, contato e privacidade.
- `login.html`: login por usuário e senha, com Supabase Auth exclusivo do site.
- `arquivos.html`: biblioteca privada de arquivos; conteúdo consultado somente após validar o usuário e sua participação ativa.
- `src/style.css`, `src/dark.css`, `src/fonts.css`: layout, visual e fontes locais.
- `src/interface.css`: tipografia de sistema com pesos mais fortes, tamanhos ampliados e animações dos botões, com alternativa sem movimento.
- `src/motion.css`: menu móvel com transição, reflexos dos botões e estados visuais de login e download; referências em `docs/design.md`.
- `src/auth.js`, `src/login.js`, `src/portal.js`, `src/private.css`: acesso por convite, sessão e biblioteca de arquivos.
- `src/landscape.js`: reprodução, pausa e sincronização da filmagem com a rolagem.
- `src/machines.js`: estudo geométrico anterior, fora da abertura atual.
- `public/assets/`: logos originais, fontes e fotografias.

Contatos e logos vieram da base privada `abencoada-agricola/config`, revisão `5c41c7355e0ceaab51fcd86f1282ecee1192bec7`. Somente os materiais institucionais necessários foram reutilizados. Não publicar a cópia local dessa base.

Sem cookies de publicidade, analytics ou integração com sistemas internos. A área privada usa Supabase Auth e Storage, com permissões por usuário. As fontes são hospedadas com o próprio site. WhatsApp, Instagram, mapa e e-mail abrem os serviços correspondentes.

Veja [a direção visual e as fontes](docs/design.md) e [a validação e os limites](docs/quality.md).

## Área privada

Implementação e instruções de ativação em [docs/area-privada/README.md](docs/area-privada/README.md). O projeto exclusivo site-abencoada foi provisionado em São Paulo e conectado ao site. Estrutura, RLS e bloqueio de cadastro público foram verificados. O primeiro administrador foi criado e teve login, biblioteca e logout validados no site publicado. A entrada foi adaptada para usuário e senha, com contas criadas pelo administrador. SMTP não é necessário para esse fluxo. Sem configuração pública válida, o formulário fica desabilitado. Chaves secretas, senhas e documentos privados não vão para o GitHub. `pnpm test` executa os testes de permissões em PostgreSQL.
