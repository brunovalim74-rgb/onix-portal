# Qualidade das fotografias — página inicial do Portal Ônix

**Data da análise:** 09/12/2026  
**Repositório:** `brunovalim74-rgb/onix-portal`  
**Branch:** `main`

## Problema relatado

O usuário informou que a fotografia exibida na área principal da página inicial está com qualidade visual insatisfatória e enviou uma captura da página.

A captura recebida nesta conversa mede **609 × 547 px**. Essa dimensão pertence à captura enviada, não comprova a resolução do arquivo original utilizado pelo site.

## Estado encontrado no GitHub

- `index.html` utiliza atualmente `assets/fotos/IMG_1064.JPG?v=original-20261208` como fotografia principal da homepage.
- O arquivo `assets/fotos/IMG_1064.JPG` está versionado no repositório e possui **7.365.559 bytes**. A resolução em pixels do arquivo ainda precisa ser conferida diretamente.
- Também existe `assets/fotos/equipe.jpg`, arquivo de aproximadamente **7,7 KB**, descrito no histórico como uma versão otimizada com apenas **320 px no maior lado**, extraída do PDF institucional em 05/12/2026. Essa versão é pequena e não deve ser usada como fotografia principal em telas grandes.
- O CSS atual da fotografia principal usa `width: 100%`, `height: 100%`, `object-fit: cover`, `opacity: 1` e `filter: none`, dentro de um quadro com proporção 4:3. Portanto, não há filtro CSS de redução de saturação ou opacidade aplicado atualmente à foto principal; o enquadramento `cover` pode cortar partes da imagem, mas não aumenta sua resolução.
- O HTML já aponta para o arquivo maior `IMG_1064.JPG`, não para a miniatura `equipe.jpg`.

## Diretrizes obrigatórias para corrigir

1. Não usar captura de tela, imagem de prévia do chat ou miniatura como arquivo fotográfico principal.
2. Preservar o arquivo original enviado pelo usuário, sem recriar rostos, aplicar filtros generativos ou recomprimir de forma destrutiva.
3. Conferir as dimensões reais do arquivo-fonte e compará-las com a maior dimensão em que será exibido no desktop e no celular.
4. Manter o arquivo original como fonte principal; se necessário, gerar derivados otimizados em alta resolução (por exemplo, variantes responsivas), sem substituir ou descartar o original.
5. Conferir o enquadramento e o ponto focal em desktop e celular. Usar `object-fit: cover` somente quando o corte não eliminar pessoas ou elementos importantes; caso contrário, ajustar a proporção ou o posicionamento.
6. Validar o arquivo efetivamente publicado e a página no navegador. Não declarar a qualidade corrigida com base apenas em inspeção estática do HTML/CSS.
7. Após qualquer alteração, atualizar o cache-busting dos recursos afetados quando necessário e registrar arquivos, commit, testes realizados e pendências nesta documentação e em `docs/CONTINUIDADE-PORTAL.md`.

## Situação desta análise

**Diagnóstico parcial; correção visual ainda não validada.**

Foi confirmado que a homepage já referencia o arquivo maior `IMG_1064.JPG`, enquanto a miniatura histórica `equipe.jpg` tem apenas 320 px no maior lado. A captura enviada, por si só, não permite medir a resolução do arquivo original nem provar se a perda de qualidade ocorre no arquivo-fonte, no processo de publicação ou na captura/visualização.

Antes de substituir qualquer imagem, é necessário conferir a resolução real de `IMG_1064.JPG` e comparar com o resultado no navegador. Não substituir a fotografia por esta captura de 609 × 547 px.
