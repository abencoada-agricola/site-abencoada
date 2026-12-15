# Imagens, fontes e licenças

## Marca

`public/assets/logo-abencoada.png` e `Logo.png`: originais fornecidos pela Abençoada por meio da base privada `abencoada-agricola/config`. Cores e proporções preservadas. A marca pertence à empresa.

`logo-site.png` e `favicon.png`: cópias menores para o site, com proporções e cores preservadas. Os originais continuam no repositório.

## Fotografias reais

São referências ilustrativas e não fotos da frota ou da operação da Abençoada.

| Arquivo | Autor / origem | Licença | Transformações |
| --- | --- | --- | --- |
| colheita-real.webp | USDA / Lance Cheung | Domínio público, obra de funcionário federal dos EUA | Redimensionamento e conversão WebP; recorte e tratamento por CSS |
| colheita-detalhe.webp | USDA / Lance Cheung | Domínio público, obra de funcionário federal dos EUA | Conversão WebP; enquadramento e tratamento por CSS |
| trator-campo.webp | MARCO AURÉLIO ESPARZ… | CC BY-SA 3.0 | Conversão WebP; enquadramento e tratamento por CSS. A imagem e suas adaptações permanecem sob CC BY-SA 3.0 |

Fontes:

- https://commons.wikimedia.org/wiki/File:John_Deere_CH570_Sugar_Cane_Harvester_(51837046491).jpg
- https://commons.wikimedia.org/wiki/File:John_Deere_CH570_Sugar_Cane_Harvester_(51837442299).jpg
- https://commons.wikimedia.org/wiki/File:Colheita_mecanizada_da_cana_de_a%C3%A7ucar_-_Mechanized_harvesting_of_sugarcane_-_panoramio.jpg
- Licença da terceira imagem: https://creativecommons.org/licenses/by-sa/3.0/

A fotografia institucional mantém a autoria e a licença registradas neste documento. A galeria com as outras duas imagens foi retirada da página por solicitação do usuário. Não há alegação de parceria ou endosso de fabricantes, autores ou órgãos públicos.

## Estudo anterior de modelagem 3D (fora da abertura atual)

Geometria original preservada em `src/machines.js`; a versão anterior de `src/landscape.js` foi substituída pelo controlador de vídeo. Não foi baixado um modelo comercial nem utilizado arquivo com licença restrita. Formato e componentes foram orientados por fotografias reais de colheita. Não se trata de reprodução oficial de um equipamento.

Revisão de 15/12/2026: anatomia da colhedora consultada na [CH570 oficial](https://www.deere.com.br/pt/colheitadeiras/colhedora-de-cana/ch570/) e proporções do trator no [catálogo oficial da série 7J](https://www.deere.com/assets/pdfs/region-1/products/tractors/7J%20English%20Brochure.pdf). As imagens dos fabricantes servem apenas de referência visual e não foram copiadas para os assets. Transbordo genérico, sem marca ou capacidade declarada. Novos pictogramas SVG são desenhos originais feitos para o site. Não foram adicionadas imagens ou fontes externas, nem arquivos da base privada.

## Fontes

DM Sans e Manrope hospedadas localmente, sob SIL Open Font License. Licenças preservadas em `public/assets/fonts/*-LICENSE.txt`. Origem: https://github.com/google/fonts.

A interface prioriza fontes do sistema disponíveis no aparelho (`-apple-system`, `BlinkMacSystemFont`, `Segoe UI`) e mantém DM Sans local como alternativa. Não foi distribuído arquivo da fonte SF da Apple nem acrescentada chamada a serviço externo de fontes.

## Bibliotecas

Three.js e Vite: MIT. Versões e integridades fixadas em `pnpm-lock.yaml`. Os direitos sobre a marca e as fotos não são alterados pelas licenças das bibliotecas.

## Vídeo atual da abertura — Google Flow

- Arquivo: public/assets/colheita-flow-1080p.mp4. Capa: public/assets/colheita-flow-poster.jpg.
- Origem/autoria declarada: vídeo criado pelo usuário no Google Flow, fornecido em 15/12/2026 com autorização expressa para inclusão no site e publicação no GitHub.
- Arquivo recebido: se_nao_tivesse_as_arvores_cf34adc2_1080p.mp4. Conteúdo ilustrativo gerado com IA, sem alegação de registro da operação real ou de reprodução certificada da frota.
- Uso no projeto autorizado pelo usuário. Não foi atribuída uma licença aberta ou uma licença de terceiros ao vídeo. As condições da plataforma de origem continuam aplicáveis.
- Vídeo preservado sem recompressão, recorte, alteração de cores ou remoção de elementos. 1920 × 1080, H.264/yuv420p, 24 fps, duração de 8 segundos. O arquivo conserva seu áudio original, mas o site o reproduz sempre sem som.
- SHA-256 do original e da cópia publicada: 9470140ed66e406a428f6b580d57c162c5e5a547a2fe348191dbf8f7d3c254b3.
- Capa JPEG extraída aos 0,5 segundo do vídeo. A origem permanece registrada neste documento; as identificações visíveis foram removidas por solicitação do usuário.
- A filmagem anterior de Filo gèn’ e os estudos de imagens geradas foram retirados dos assets públicos e preservados somente na pasta local ignorada pelo Git. Seus créditos não são associados ao vídeo atual.

## Área privada

SDK oficial @supabase/supabase-js 2.120.0, licença MIT, empacotado localmente pelo Vite. PGlite 0.6.3, licença Apache-2.0, é usado somente nos testes de PostgreSQL e não é enviado ao navegador. Os novos ícones de cadeado, escudo, pasta e documento são SVGs originais simples criados no projeto. Nenhuma nova fotografia ou fonte foi adicionada.
