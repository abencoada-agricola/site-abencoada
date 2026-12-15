# Abençoada Agrícolas

Site institucional com visual escuro, superfícies de vidro e uma colheita 3D controlada pela rolagem.

- **Site:** https://abencoada-agricola.github.io/site-abencoada/
- **Repositório:** https://github.com/abencoada-agricola/site-abencoada
- **Login provisório:** https://abencoada-agricola.github.io/site-abencoada/login.html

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

A câmera acompanha uma colhedora e um caminhão. Rolar avança a máquina, corta a cana na faixa de trabalho e aumenta a carga. Rolar de volta restaura a sequência. Cabine, esteiras, rolos helicoidais, divisores, despontador, extrator, elevador, pneus, grades e tubulações têm geometria própria. O trator complementa a cena.

As máquinas são **modelos ilustrativos originais feitos em código**, inspirados em referências reais. Não são digitalizações fotogramétricas nem reproduções certificadas de modelos de fabricantes ou bens da empresa. Fotografias reais são utilizadas nas seções institucionais e na galeria, com créditos e licenças em [docs/assets.md](docs/assets.md).

O botão de pausa suspende os efeitos contínuos. A posição da colheita segue a rolagem. Com movimento reduzido, a rolagem atualiza a cena diretamente, sem interpolação. Renderização suspensa fora da tela e com a aba oculta; vegetação usa instâncias e densidade menor no celular. Sem WebGL, uma ilustração em CSS mantém a apresentação.

## Conteúdo e edição

- `index.html`: informações da empresa, links, seções, galeria e privacidade.
- `login.html`: página de destino provisória. Não coleta credenciais nem oferece autenticação.
- `src/style.css`, `src/dark.css`, `src/fonts.css`: layout, visual e fontes locais.
- `src/landscape.js`: terreno, lavoura, câmera e sincronização com a rolagem.
- `src/machines.js`: modelos de colhedora, caminhão e trator.
- `public/assets/`: logos originais, fontes e fotografias.

Contatos e logos vieram da base privada `abencoada-agricola/config`, revisão `5c41c7355e0ceaab51fcd86f1282ecee1192bec7`. Somente os materiais institucionais necessários foram reutilizados. Não publicar a cópia local dessa base.

Sem cookies de publicidade, analytics, backend, formulário ou integração com sistemas internos. As fontes são hospedadas com o próprio site. WhatsApp, Instagram, mapa e e-mail abrem os serviços correspondentes.

Veja [a direção visual e as fontes](docs/design.md) e [a validação e os limites](docs/quality.md).
