# Histórico de alterações — Campanha Ônix

> Registro complementar da documentação de continuidade. Atualizar este arquivo ao concluir novas alterações na Campanha Ônix. O código publicado e o estado atual do Supabase continuam sendo as fontes definitivas; commits e validações devem ser conferidos antes de retomar o trabalho.

## Escopo e páginas

- Repositório: `brunovalim74-rgb/onix-portal`, branch `main`.
- Página pública: `campanha-onix.html`.
- Acesso da equipe: `campanha-acesso.html`.
- Administração: `campanha-admin.html`.
- Operação do entregador: `campanha-entregador.html`.
- Backend isolado da campanha: Supabase `fbpfqqkrqjcwfinslrai` (região `sa-east-1`).
- O projeto Supabase antigo `cqyvlwaupnuzduyjiasd` permanece separado para os módulos institucionais/Sócio Desbravador. Não alterar esse projeto ao trabalhar na campanha.

## Atualizações recentes do painel administrativo — 08/12/2026

### Indicadores independentes dos filtros
- Os indicadores/resumos de pedidos devem representar todos os pedidos da campanha selecionada, sem mudar quando o usuário aplica filtros de busca ou status na listagem.
- A correção passou a calcular os indicadores usando a coleção completa de pedidos da campanha (`allList`), em vez da lista filtrada.
- Commit registrado: `b507644be1e0275edb5f3c976f91b63dcd500ac0`.

### Exportação de pedidos
- O botão de exportação deve exportar os pedidos da campanha selecionada, independentemente dos filtros atualmente aplicados na tela.
- A exportação é CSV com separador compatível com Excel; não é um arquivo XLSX nativo.
- A implementação anterior com `URL.createObjectURL` falhou no ambiente do usuário com o erro `URL.createObjectURL is not a function`.
- Foi substituída por geração de URL `data:text/csv` codificada e acionamento de link de download, sem usar `Blob` nem `URL.createObjectURL`.
- Commit mais recente registrado para essa correção: `73120316ece6649e0e3bb2fa94b6b52dc9d4c3b1`.
- A rotina de download precisa ser confirmada no navegador do usuário. Não registrar como funcionalmente aprovada até o usuário confirmar que o arquivo foi baixado e aberto corretamente.

### Filtros e estados visuais
- A listagem administrativa recebeu filtros para facilitar a localização dos pedidos.
- Estados de pagamento e entrega foram diferenciados visualmente por cores, mantendo ações diretas para marcar como pago/não pago e entregue/pendente.
- O painel recebeu ajustes visuais e responsivos em rodadas anteriores, incluindo hierarquia de cartões, navegação, botões e adaptação para telas menores.
- Commits anteriores relacionados ao painel incluem `32721d3`, `b1db6367b711f4b33a3eacaf4f4b65193c53dc6a` e `28fa87862fedb8b30e9b040ef47425c3f3f2e8de`. Conferir os commits e o conteúdo atual antes de atribuir a cada um um escopo mais específico.

## Funcionalidades já documentadas anteriormente

O documento principal `docs/CONTINUIDADE-PORTAL.md` registra a evolução da Campanha Ônix, incluindo:
- autenticação independente da equipe e papéis operacionais;
- campanhas, catálogo de produtos e pedidos públicos;
- gestão de equipe e permissões;
- entregas, retiradas, atribuição de entregadores e mapa;
- exportação CSV para organização de rotas;
- isolamento do backend da campanha em projeto Supabase próprio.

Consultar especialmente as seções 48 a 56 do documento principal para arquitetura, decisões e limitações registradas.

## Validação e pendências conhecidas

- As alterações recentes de indicadores e exportação foram verificadas por inspeção/validação estática do código e commitadas na branch `main`.
- **Não foi realizado teste funcional completo no navegador pelo assistente.**
- A exportação CSV ainda depende de confirmação no navegador do usuário, após recarregar a página sem cache (Ctrl+F5).
- Confirmar que os indicadores permanecem estáveis ao aplicar/remover filtros.
- Confirmar que o CSV baixa, abre no Excel e contém todos os pedidos da campanha selecionada, mesmo com filtros ativos.
- Continuam pendentes os testes de ponta a ponta de login por papel, atribuição/execução de entregas, confirmação de retirada e revisão visual real em desktop/celular, conforme o documento principal.
- Não afirmar que o módulo está pronto para abertura pública sem concluir os testes pendentes e revisar proteção anti-spam e privacidade do formulário público.

## Procedimento obrigatório para próximas alterações

1. Buscar a versão atual dos arquivos na branch `main` antes de editar.
2. Implementar a alteração no escopo solicitado e preservar os demais módulos.
3. Validar sintaxe e referências afetadas; distinguir validação estática de teste real.
4. Fazer commit no GitHub.
5. Atualizar este histórico com data, comportamento, arquivos, SHA do commit e validações/pendências.
6. Se a arquitetura, segurança, banco ou decisões de produto mudarem, atualizar também `docs/CONTINUIDADE-PORTAL.md`.
7. Informar ao usuário o commit, o que foi documentado e o que ainda precisa ser testado.


## Rotas persistentes e seleção de entregas — 08/12/2026

- O painel separa pedidos disponíveis (sem entregador/rota) dos pedidos já atribuídos. Somente pedidos disponíveis exibem checkbox e podem entrar em uma nova rota; pedidos atribuídos deixam de ser selecionáveis.
- As rotas atribuídas são reconstruídas a partir dos campos já persistidos (`delivery_route`, `assigned_to` e `delivery_stop_order`), permanecendo visíveis após recarregar o painel.
- Cada rota mostra quantidade total de entregas e quantidade pendente. O botão **Ver detalhes** expande a sequência de paradas, endereço e status de entrega/pagamento em uma linha do tempo vertical.
- Arquivo alterado: `campanha-admin.html`.
- Commit: `05c68684777692b5ad23560c2ad85cfece3f322d`.
- Validação: alteração aplicada sobre a versão atual da branch `main` e conferida por correspondência dos trechos substituídos. Não houve teste funcional em navegador nem teste real de geocodificação/mapa; confirmar no painel após Ctrl+F5.


## Edição de rotas e quantidade de itens — 08/12/2026

- As rotas salvas agora exibem, além do número de entregas, a soma das unidades de produtos dos pedidos daquela rota.
- Ao expandir os detalhes de uma rota, cada parada apresenta os produtos e suas quantidades, além dos estados de entrega e pagamento.
- O botão **Editar rota** permite alterar o nome e o entregador, incluir pedidos ainda disponíveis e retirar pedidos da rota. Pedidos retirados voltam à lista de pedidos disponíveis; os pedidos mantidos e adicionados recebem uma sequência de paradas atualizada.
- A contagem utiliza os itens já carregados de `campaign_order_items` (campos `product_name` e `quantity`), sem alteração no banco de dados ou no projeto Supabase.
- Arquivo alterado: `campanha-admin.html`.
- Commit do painel: `cda97c02d6d355f83d8661867c4e81f8becc1114`.
- Validação: conferência estática dos trechos de edição e cálculo de quantidades. Não houve teste funcional no navegador nem gravação real no Supabase; confirmar com uma rota de teste após Ctrl+F5. A edição mantém a ordem atual dos pedidos que já estavam na rota e acrescenta os novos ao final; não há recurso de arrastar para reordenar paradas.


## Recalcular sequência ao editar rota — 08/12/2026

- Ao salvar uma edição com inclusão ou remoção de pedidos, o painel recalcula a sequência das paradas pendentes usando distâncias viárias do OSRM, em vez de acrescentar automaticamente os novos pedidos ao final.
- As entregas já concluídas permanecem no início da sequência; a otimização é aplicada às paradas ainda pendentes. O primeiro pedido pendente da sequência anterior é mantido como ponto inicial e as demais paradas são reorganizadas para reduzir o percurso.
- Se algum endereço não estiver geolocalizado ou o serviço de rotas falhar, a edição não é gravada e o painel informa o problema.
- Arquivo alterado: `campanha-admin.html`.
- Commit do painel: `b86c49ff9e995e0c4121f0a3881994fac5e28bfe`.
- Validação: conferência estática do código. Não foi realizado teste funcional no navegador nem gravação real no Supabase.

## Cancelamento de rota — 08/12/2026

- Cada rota salva agora apresenta a ação **Cancelar rota**, separada da edição.
- Ao confirmar o cancelamento, o painel limpa em todos os pedidos da rota os campos `assigned_to`, `delivery_route` e `delivery_stop_order`. Assim, os pedidos pendentes deixam de pertencer à rota/entregador e retornam à lista de pedidos disponíveis para nova atribuição.
- Pedidos que já tenham sido concluídos também são desvinculados da rota, mas continuam com o status de conclusão; portanto, não voltam à lista de atribuição de entregas pendentes.
- O cancelamento exige confirmação explícita e, em caso de erro no Supabase, mantém a rota na tela e informa a falha.
- Arquivo alterado: `campanha-admin.html`.
- Commit do painel: `96958aa16c9bd337dfc3af4d777798afe191ab37`.
- Validação: conferência estática da ação e do update por rota. Não houve teste funcional no navegador nem atualização real no Supabase; confirmar com uma rota de teste após Ctrl+F5.
