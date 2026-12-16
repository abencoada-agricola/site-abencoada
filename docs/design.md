# Direção e fontes

## Produto

Site institucional para apresentar a Abençoada Agrícolas, sua atividade de plantio e colheita de cana-de-açúcar e seus canais de contato. O botão Login abre a área privada por convite. A autenticação e os arquivos usam um Supabase exclusivo, conforme o novo escopo aprovado em 15/12/2026.

## Direção aprovada na conversa

Fundo escuro, vidro com blur, uma colheita com máquina e transporte acompanhada pela rolagem, imagens reais de referência e bom nível de detalhes. Verde profundo, branco e dourado vegetal são escolhas deste projeto, não uma paleta oficial presumida. Vermelho é proibido. Não usar emojis.

Tipografia nativa de interface, com aparência próxima à SF da Apple, margens generosas, superfícies translúcidas e linhas discretas. Logo original fornecido pela empresa. A mídia de referência não apresenta dados de produção nem comprova equipamentos da empresa.

Estudo inicial de 15/12/2026, substituído na abertura: colhedora orientada pela John Deere CH570 e trator pela família 7J, presentes nas referências de equipamentos disponíveis. Carenagens, esteiras, cabine, rodados e implemento são geometria original. O transbordo é genérico: marca, capacidade e configuração exata do implemento não foram confirmadas. Não apresentar a cena como reprodução exata de uma unidade. Ícones SVG de plantio, colheita e acesso com traços arredondados; links e botões sem setas decorativas. Enquadramento móvel mantém o conjunto visível.

## Referências consultadas

- https://github.com/abencoada-agricola/config — logos, atividade, frase, contato e endereço; base privada consultada por Git autenticado.
- https://profitize.com.br/ — hierarquia tipográfica, abertura de impacto, ritmo das seções e acabamento.
- https://integra.arsenalpages.com/ — profundidade, elementos 3D, animação e superfícies de interface. Não foram copiados componentes pagos.
- https://github.com/f/prompts.chat — referência para estruturar objetivo, contexto, restrições e resultado. Não é uma dependência do site.
- https://github.com/soumatheusgomes/vibe-coding-toolkit — documentação proporcional, implementação verificável, revisão e evidências.
- https://github.com/affaan-m/ECC — pesquisar, planejar, implementar, revisar e verificar. Não foram instalados hooks, serviços ou ferramentas extras.
- https://github.com/blader/humanizer — revisão editorial aplicada ao português: títulos diretos, menos repetições e frases genéricas. Mantidos os fatos existentes, a frase institucional, os créditos e os avisos. A referência orienta a edição; não é uma dependência do site.
- https://threejs.org/docs/ — renderização, geometria instanciada, materiais e ambiente.
- https://vite.dev/guide/static-deploy.html#github-pages — build estático e publicação.
- https://docs.github.com/en/rest/pages/pages — configuração do Pages.

As referências técnicas informaram o processo. O projeto não importa suas bases, não redistribui prompts e não depende de plataformas ou assinaturas desses projetos.

## Vídeo do Google Flow aprovado para publicação

Em 15/12/2026, o usuário forneceu o vídeo criado no Google Flow e pediu sua inclusão e publicação no GitHub. A abertura usa essa cena em Full HD, preservada sem recompressão. A mídia anterior de baixa definição e os recortes em camadas foram substituídos. A origem está documentada em docs/assets.md; não atribuir a criação a uma filmagem real nem comprovar modelos exatos da frota. Manter os controles de pausa, rolagem e movimento reduzido.

Orindiúva foi removida da abertura, da legenda, do rodapé de apresentação, dos metadados e do texto institucional. A cidade permanece somente no endereço de contato e no mapa. Não inventar outras localidades ou abrangência territorial.

## Tipografia e botões

Revisão de 15/12/2026: usar a fonte nativa com `-apple-system`, `BlinkMacSystemFont` e `Segoe UI`, com DM Sans local como alternativa. Não redistribuir arquivos da SF nem importar fontes externas. Títulos com peso 700–750, corpo em 18 px, texto dos botões principais em 18 px no desktop e 15 px no celular. Legendas, créditos, navegação e contatos também ampliados.

Botões têm elevação curta, brilho de passagem única, resposta de pressão e foco visível por teclado. Links de texto recebem sublinhado animado. Não usar pulsação contínua. Movimento reduzido remove deslocamento, brilho e transições; áreas dos controles têm no mínimo 44 px. Regras compartilhadas pela página inicial e pelo Login provisório em `src/interface.css`.

## Refinamento de interação e simplificação

Revisão de 15/12/2026 orientada pela skill apple-design de https://github.com/emilkowalski/skills: dimensionamento óptico da fonte, resposta curta dos botões, navegação por transformação do sublinhado e alternativas sólidas ao vidro para preferências de contraste e transparência. A referência orienta a implementação; não adiciona dependências.

Por solicitação do usuário, retirados os textos sobrepostos ao vídeo, contador de etapas, progresso visual, aviso do rodapé, galeria com duas fotos de referência, legenda da foto institucional, dois parágrafos da seção A empresa e seu link para Instagram. Mantidos o vídeo, a sincronização com rolagem, o controle de pausa e reprodução, o título e a foto institucional. Origem e licenças continuam em docs/assets.md.

Em 15/12/2026, a seção de serviços foi removida integralmente por solicitação do usuário. O item Serviços saiu do menu, e o botão principal passou a ser Fale conosco, com destino à seção de contato, evitando links para uma seção inexistente.

Em 15/12/2026, removidos os textos A EMPRESA, o título Abençoada Agrícolas da seção institucional e o rótulo FÉ QUE NOS MOVE, conforme solicitado. A foto foi centralizada sem coluna vazia; a frase institucional permanece.

## Revisão de leitura e rolagem — 16/12/2026

A abertura usa exclusivamente a rolagem para selecionar os quadros do vídeo, sem retomada automática ao parar. O percurso considera a altura real do palco fixado, inclusive em telas baixas, e mantém somente o destino mais recente enquanto o navegador decodifica um quadro. A pausa preserva o quadro; reativar sincroniza com a posição atual. O texto da abertura desaparece sem transição atrasada e seus links saem da navegação por teclado quando ocultos.

Fonte de sistema preservada, base ampliada para 20 px; navegação e links em 18 px, botões principais em 20 px no desktop, contatos em 20 px e títulos maiores com peso 700. Celular mantém controles legíveis, vídeo inteiro e distribuição específica para telas baixas. Logos e mídia original preservados.

## Refinamento de movimento — Kites Motion, 16/12/2026

Menu móvel em painel translúcido com entrada curta, links em sequência e fundo escurecido. Links fechados ficam fora do teclado por `inert`; ao abrir, o foco vai ao primeiro link e Escape devolve ao botão do menu. Clique fora e navegação também fecham; redimensionar restaura a navegação de desktop. Botões ganham reflexo suave no hover e no foco, preservando a resposta curta ao pressionar.

Login exibe Entrando… durante a requisição e Acesso confirmado somente após validar a participação ativa. Os campos permanecem bloqueados até navegar; falhas restauram o botão e limpam a senha. Downloads têm indicador de andamento e confirmação Iniciado somente depois de iniciar o download autorizado. Linhas destacam por hover e foco; Baixar permanece disponível em telas de toque. Movimento reduzido remove transições e giro do indicador; estados continuam legíveis em texto.

CSS original, sem dependências novas, cópia de clipes ou instalação de skills. Referências de interação consultadas:

- https://kitesmotion.com/a/mega-menu-that-blurs-the-hero-694034 — Gabriel (@gabriell_lab), abertura do menu.
- https://kitesmotion.com/a/buttons-that-light-up-before-you-click-366854 — JohnPhamous, referência de iluminação adaptada a hover/foco sem previsão de cursor.
- https://kitesmotion.com/a/button-that-morphs-through-loading-to-done-181568 — Nitish Khagwal, transição de estados.
- https://kitesmotion.com/a/download-list-row-that-expands-on-hover-409567 — Vitalii F (@arty_xx), destaque da linha adaptado sem mudança de escala do layout.

## Área privada por convite

Escopo autorizado em 15/12/2026: substituir o Login provisório por entrada com e-mail e senha, recuperação, convite e biblioteca privada para arquivos, futuros relatórios e análises. Interface escura com verde e dourado vegetal, logo original, campos rotulados e resposta sem vermelho. Layout em duas colunas no desktop e uma no celular; página de arquivos com busca, categoria, lista e estado vazio. Não apresentar arquivos ou indicadores fictícios. A proteção real fica em Auth e RLS no backend exclusivo; não basta esconder a página. Configuração e limites em docs/area-privada/README.md.

Em 16/12/2026, removido o bloco lateral de apresentação do login e a frase de introdução do formulário. O cartão de entrada usa uma coluna, largura máxima de 510 px e centralização no espaço entre cabeçalho e rodapé. Descrições de orientação aparecem somente na recuperação e na definição de senha.

Ainda em 16/12/2026, o usuário pediu acesso por nome de usuário e senha e retirou BEM-VINDO, o título da entrada e a mensagem de solicitação de convite. O cartão padrão apresenta apenas os campos Usuário e Senha, controle Mostrar e botão Entrar. Sem bloco lateral ou recuperação por e-mail na interface. Usuários são normalizados e associados a identificadores técnicos internos do Auth; permissões e arquivos continuam protegidos no servidor. Mínimo de 11 caracteres aprovado expressamente pelo usuário; a senha escolhida não é registrada no repositório.
