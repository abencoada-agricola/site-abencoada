# Área privada do site

Acesso por convite, com e-mail e senha no Supabase Auth. Projeto exclusivo do site: não reutilizar o Supabase do aplicativo, o GMAIS ou a base privada de configuração.

## Estado da entrega

Interface e integração implementadas. Projeto exclusivo site-abencoada criado em São Paulo e conectado ao build. A migration foi aplicada no projeto pqrnjjyfrtnjdudnazxp. Cadastro público e entrada anônima desativados; mínimo de senha de 12 caracteres e troca segura de senha habilitados. URLs de retorno configuradas somente para o login publicado e sua recuperação. O primeiro administrador foi criado diretamente pelo titular no painel e sua participação foi ativada. Login, listagem vazia, filtro e logout foram validados no site publicado em 16/12/2026. SMTP Locaweb, convites e recuperação por e-mail ainda precisam ser concluídos e homologados. Sem as duas variáveis públicas, os campos do login permanecem desabilitados e arquivos privados não são consultados. Não há usuários ou documentos de demonstração no site.

## O que foi construído

- `login.html`: entrada, recuperação de acesso e definição de senha após convite/recuperação.
- `arquivos.html`: biblioteca com busca, categorias, paginação, download e saída da sessão.
- `src/auth.js`: cliente oficial Supabase, validação do usuário no servidor e verificação de participação ativa.
- `supabase/migrations/202612150001_private_files.sql`: membros, metadados, permissões individuais e bucket privado.
- `tests/access.test.mjs`: executa a migration em PostgreSQL via PGlite e verifica isolamento, revogação e impedimento de escrita/elevação de permissões. As tabelas internas de Auth/Storage são representadas de forma mínima neste teste; ele não substitui a homologação no Supabase hospedado.

## Modelo de acesso

A conta no Auth, sozinha, não dá acesso. É necessária uma linha ativa em `site_members`. `reader` vê somente arquivos publicados com liberação em `site_file_grants`. `admin` vê todos os arquivos publicados. Nem mesmo o administrador pode alterar membros ou subir arquivos pela API do navegador; a administração inicial é feita pelo painel Supabase por um operador autorizado.

`site_files` mantém apenas os metadados. O arquivo está no bucket privado `site-files`, protegido por RLS que consulta a mesma permissão. Não há URLs públicas ou arquivos privados no GitHub. Retirar uma liberação ou desativar um membro bloqueia novas consultas e downloads, inclusive com um JWT ainda não expirado. Downloads já realizados não podem ser recolhidos.

Senhas são tratadas pelo Supabase Auth, não por uma tabela de senhas do site. Não há cadastro público na interface. O cadastro público e a entrada anônima também devem ser desativados no serviço.

A sessão usa `sessionStorage`, sem opção de lembrar neste computador, em vez de persistência em `localStorage`. Esse armazenamento continua acessível ao JavaScript da origem e não oferece a proteção de cookies HttpOnly. A interface adota CSP nas páginas privadas, texto de metadados inserido com `textContent`, SDK empacotado localmente e remoção de credenciais da URL após o retorno de autenticação. Não adicionar scripts de publicidade ou terceiros à área privada. Dados de sessão nunca devem ser registrados em logs.

## Configuração do projeto exclusivo

1. Criar projeto `site-abencoada` no Supabase, preferindo São Paulo se disponível no plano. O titular define e guarda a senha do banco fora do Git. Não contratar um plano pago sem autorização.
2. Manter Data API habilitada; não conceder acesso automático a novas tabelas. Ativar RLS automática para novas tabelas, se a opção estiver disponível.
3. Executar uma única vez `supabase/migrations/202612150001_private_files.sql` no SQL Editor do projeto novo. Confirmar o nome do projeto antes de executar.
4. Auth: desativar **Allow new users to sign up**, Anonymous Sign-Ins e provedores sociais que não serão usados. Manter e-mail/senha habilitados e mínimo de 12 caracteres no servidor. Manter limites de tentativas do serviço; ativar proteção contra senhas vazadas se o plano oferecer. Recomenda-se MFA na conta dos operadores do painel.
5. Configurar Site URL como `https://abencoada-agricola.github.io/site-abencoada/login.html`. Allow list de redirects: esse mesmo endereço e `https://abencoada-agricola.github.io/site-abencoada/login.html?mode=recovery`. Para teste local, adicionar somente a URL exata de login na porta usada; retirar após homologar.
6. Configurar SMTP de domínio autorizado e testar a entrega. O envio padrão do Supabase é restrito e não deve ser tratado como e-mail de produção para convidados externos. Não colocar senha SMTP no Git ou em variáveis `VITE_`.
7. Para permitir abrir os links em outro dispositivo, usar nos templates de e-mail os links abaixo, substituindo somente o texto visível. Os placeholders são do Supabase:

Convite:

```html
<a href="{{ .SiteURL }}?token_hash={{ .TokenHash }}&amp;type=invite">Definir minha senha</a>
```

Recuperação:

```html
<a href="{{ .SiteURL }}?token_hash={{ .TokenHash }}&amp;type=recovery">Definir nova senha</a>
```

A página também trata o retorno padrão por fragmento de convite/recuperação e o fluxo PKCE de recuperação. Links têm validade e uso único definidos pelo serviço. Não reutilizar links de teste ou incluir tokens em prints, logs ou chamados.

8. Em Settings → API Keys, usar somente a chave **publishable**. Em Settings → Data API, obter a URL do projeto. Criar as variáveis de repositório no GitHub Actions:

```text
VITE_SUPABASE_URL=https://REFERENCIA_DO_PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Esses dois valores são públicos por definição e vão para o bundle; a segurança depende de RLS. Nunca fornecer `service_role`, chave `sb_secret_`, senha do banco ou token pessoal do Supabase ao frontend. Para desenvolvimento, usar `.env.local`, ignorado pelo Git.

9. Rodar os testes e o build, publicar e executar a homologação abaixo. Não informar que o login está ativo antes de concluir esses passos.

## Convidar e liberar usuários

No projeto exclusivo, Auth → Users → Invite user. Usar o e-mail confirmado pelo responsável. Não enviar convites reais ou e-mails de teste sem autorização. O usuário define sua própria senha pelo convite; o operador não precisa conhecer a senha.

Antes de o convidado abrir o link, cadastrar sua participação no Table Editor de `site_members`: `user_id` deve ser exatamente o UUID gerado no Auth, `role=reader`, `active=true` e nome opcional. Promover a `admin` somente quando autorizado. Não usar metadados editáveis pelo usuário para decidir permissões.

Desativar `site_members.active` para bloquear arquivos imediatamente; também banir a conta/revogar sessões em Auth ao retirar definitivamente o acesso. Uma conta excluída remove sua participação e liberações por cascade.

## Disponibilizar um arquivo

1. Enviar o documento pelo painel Storage ao bucket privado `site-files`. Usar caminho único, por exemplo UUID/nome-do-arquivo.pdf. Não sobrescrever um objeto que pertença a outro registro.
2. Criar linha em `site_files`, com título, descrição opcional, categoria (`documento`, `relatorio` ou `analise`), nome original, caminho idêntico ao objeto e tamanho real em bytes. O limite inicial é 25 MiB, aplicado também no bucket.
3. Cadastrar em `site_file_grants` os pares `file_id`/`user_id` autorizados. `admin` não precisa de liberação individual.
4. Marcar `published=true` quando o arquivo estiver pronto. Rascunhos ficam ocultos.
5. Para retirar do portal, marcar `published=false`. Para excluir definitivamente, usar procedimento administrativo próprio; exclusão não faz parte da interface entregue.

O download usa endpoint autenticado e salva um blob local, sem criar links públicos ou inserir HTML de documentos na página. O conteúdo do arquivo é responsabilidade de quem o disponibiliza.

## Homologação antes de liberar uso

- Dois leitores com arquivos diferentes: cada um vê e baixa apenas o seu. Tentar caminho do outro e API direta deve falhar.
- Sem login, sem participação ativa, com participação desativada e com sessão expirada: arquivos e metadados inacessíveis.
- Convite: definir senha, sair e entrar com a senha criada. Repetir o link deve falhar.
- Recuperação: testar com entrega real de e-mail, incluindo outro dispositivo; link inválido/expirado e senha recusada pelo servidor.
- Tentativa de cadastro pela API bloqueada; usuário não consegue promover papel, criar permissões ou subir objetos.
- Busca, filtro, paginação, download, logout, retorno pelo histórico e acesso direto a `arquivos.html`.
- Celular, teclado, foco, estado vazio, erros de conexão e preferências de movimento/contraste.

Sem configuração/credenciais do projeto exclusivo, esses fluxos hospedados ficam pendentes. O shell HTML de `arquivos.html` é público por ser hospedado em Pages; nenhum documento ou dado de usuário vem embutido nele. A proteção real está no servidor.

## Referências

- https://supabase.com/docs/guides/auth/passwords
- https://supabase.com/docs/guides/auth/password-security
- https://supabase.com/docs/guides/auth/auth-email-templates
- https://supabase.com/docs/guides/auth/sessions
- https://supabase.com/docs/guides/storage/security/access-control
- https://supabase.com/docs/guides/auth/auth-smtp
