# Área privada por usuário e senha

O acesso é feito por nome de usuário e senha. O Supabase Auth exclusivo do site continua responsável pelas credenciais e pela sessão. O GitHub hospeda somente a interface pública; arquivos e permissões ficam no backend.

## Estado atual

Projeto exclusivo `site-abencoada`, referência `pqrnjjyfrtnjdudnazxp`, em São Paulo. Estrutura e RLS aplicadas e verificadas no PostgreSQL hospedado. O primeiro administrador com identidade de e-mail foi validado em produção antes da mudança para usuário.

Em 16/12/2026, o usuário pediu entrada por `abencoada`, uma senha específica e interface centralizada, sem títulos ou apresentação. O frontend foi adaptado e verificado localmente. A nova identidade precisa ser criada no painel pelo titular, com sua própria senha, para liberar as permissões e validar a entrada. O usuário autorizou publicar o novo formulário em 16/12/2026 mesmo com essa ativação pendente. A senha não é registrada no Git. O mínimo foi alterado para 11 caracteres após aprovação expressa do usuário.

## Identidade técnica

`src/login-identifier.js` aceita usuários de 3 a 64 caracteres: letras ASCII, números, ponto, hífen e sublinhado, iniciando com letra ou número. O valor é normalizado para minúsculas. E-mails e outros caracteres são rejeitados.

Para compatibilidade com o Supabase Auth, o nome é associado internamente a `<usuario>@login.abencoadaagricola.com.br`. Esse endereço é um identificador técnico, sem dependência de caixa postal. Na tela, o usuário informa somente seu nome de usuário. Exemplo: `abencoada` corresponde a `abencoada@login.abencoadaagricola.com.br`.

A conta técnica deve ser criada por operador autorizado no painel Auth → Users → Add user → Create new user, com confirmação administrativa e sem envio de e-mail. O titular define a senha diretamente no painel. Não habilitar cadastro público ou acesso anônimo.

## Permissões

Uma conta do Auth, sozinha, não dá acesso à biblioteca. É necessária uma participação ativa em `site_members`. O UUID deve corresponder exatamente ao usuário criado no Auth.

- `reader`: lê somente arquivos publicados com liberação em `site_file_grants`.
- `admin`: lê todos os arquivos publicados.
- Nenhum usuário da interface, inclusive admin, pode alterar membros, promover papéis ou subir arquivos pela API do navegador. A administração inicial é feita pelo painel Supabase.

`site_files` mantém os metadados. O conteúdo fica no bucket privado `site-files`. A RLS do armazenamento consulta a mesma autorização dos metadados. Desativar o membro ou retirar uma liberação bloqueia novas leituras mesmo com JWT ainda válido. Downloads já feitos não podem ser recolhidos.

## Sessão e interface

`login.html` apresenta Usuário, Senha, Mostrar e Entrar em um cartão centralizado. A senha é transmitida ao Supabase Auth por HTTPS e não é mantida pelo código após a tentativa. A sessão usa `sessionStorage`, sem opção de lembrar o acesso. Esse armazenamento é acessível ao JavaScript da origem; não equivale a cookies HttpOnly.

As páginas privadas usam CSP, SDK empacotado localmente e metadados inseridos por `textContent`. Não adicionar publicidade ou scripts externos. O shell de `arquivos.html` é público, mas não contém dados privados; a proteção real está na API e na RLS. Sair limpa a interface e encerra a sessão. Acesso direto sem sessão volta ao login.

A biblioteca oferece busca, categoria, paginação e download autenticado. Não há relatórios ou análises fictícios. O nome mostrado vem de `site_members.display_name`; sem nome cadastrado, aparece Usuário, sem exibir o identificador interno.

## Configuração pública do build

Variáveis do repositório GitHub Actions:

```text
VITE_SUPABASE_URL=https://REFERENCIA_DO_PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

As duas são públicas e entram no bundle. A segurança depende das permissões do servidor. O build rejeita chaves secretas nessa configuração. Nunca usar `service_role`, `sb_secret_`, senha do banco ou token pessoal no frontend. Desenvolvimento usa `.env.local`, ignorado pelo Git.

A migration inicial é `supabase/migrations/202612150001_private_files.sql`, já aplicada no projeto exclusivo. Não a executar novamente ou em outro projeto.

## Publicar arquivos

1. Enviar o documento pelo painel Storage ao bucket privado `site-files`, com caminho único.
2. Criar metadados em `site_files`: título, descrição opcional, categoria (`documento`, `relatorio`, `analise`), nome original, caminho exato e tamanho real em bytes. Limite inicial de 25 MiB, também aplicado no bucket.
3. Cadastrar os pares `file_id` e `user_id` autorizados em `site_file_grants`. Admin não precisa de liberação individual.
4. Marcar `published=true` quando estiver pronto. Rascunhos ficam ocultos. Para retirar do portal, marcar `published=false`.

Download usa endpoint autenticado e blob local, sem URL pública. O arquivo não é inserido como HTML na página.

## Senhas e e-mails

O mínimo atual é de 11 caracteres, aprovado pelo usuário. A interface não oferece cadastro ou recuperação por e-mail. A redefinição é administrativa e o titular deve concluir a definição da credencial diretamente no fluxo autorizado. Não solicitar ou publicar senhas em documentação, logs ou prints.

SMTP da Locaweb não é requisito para o login por usuário. A configuração preparada anteriormente não foi concluída; envio de convites e recuperação por e-mail não devem ser apresentados como funcionais. O suporte a links administrativos de definição de senha permanece no código, mas não cria um botão de recuperação por e-mail na entrada.

## Verificação

`pnpm check`, `pnpm test`, `pnpm format:check` e `pnpm build`. Os testes aplicam a migration em PostgreSQL via PGlite; tabelas internas de Auth/Storage são representadas de forma mínima, portanto a verificação hospedada também é necessária.

Isolamento entre leitores, rascunhos, conta sem participação, membro desativado, impedimento de escrita e de promoção foram verificados no PostgreSQL hospedado. A conta por e-mail anterior teve login, logout, filtro e bloqueio sem sessão validados. O novo usuário deve repetir entrada/saída/bloqueio antes da publicação. Download e paginação com arquivos reais ainda dependem de haver conteúdo cadastrado.
