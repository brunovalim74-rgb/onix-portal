# Clube Ônix — Documentação de continuidade do portal

> Documento de referência para retomar o desenvolvimento em uma nova conversa. Antes de alterar qualquer coisa, leia este arquivo e confira o estado atual da branch `main`; este documento registra decisões e pontos de atenção, mas o código e o banco são a fonte definitiva do estado atual.

## 1. Repositório e ambiente

- Repositório: `brunovalim74-rgb/onix-portal`
- Branch principal: `main`
- Backend: Supabase
- Projeto Supabase: `cqyvlwaupnuzduyjiasd`
- Região: `sa-east-1`
- Portal: site do Clube Ônix / programa Sócio Desbravador.
- Ao concluir alterações, informar os arquivos/commits e se é necessário atualizar a página com Ctrl+F5.

## 2. Como continuar em uma nova conversa

Comece lendo este documento no GitHub:
`docs/CONTINUIDADE-PORTAL.md`

Depois:
1. Confira os commits recentes e o conteúdo atual dos arquivos envolvidos na branch `main`.
2. Confira o estado real do Supabase quando a tarefa envolver banco, políticas, triggers ou Edge Functions.
3. Não trate este documento como prova de que uma implementação continua igual: compare com o código e banco atuais.
4. Faça alterações pequenas, verificáveis e documentadas.
5. Antes de editar arquivo existente, busque seu conteúdo e SHA mais recentes.
6. Não faça testes destrutivos em cadastros, pagamentos, contribuições ou associados reais. Prefira consultas somente leitura, dados fictícios e transações revertidas.
7. Diferencie claramente validação estática de código, teste funcional e teste visual em navegador/aparelho.

## 3. Regras de produto e acesso

O portal deve contemplar três perfis funcionais:

### Diretoria
- Contas criadas/administradas pela administração.
- Permissões por módulo vinculáveis e desvinculáveis individualmente.
- Possibilidade de ativar/inativar acesso sem apagar histórico.
- Uma conta de diretor também pode estar vinculada a um cadastro de associado; o vínculo de associado não deve rebaixar nem remover o perfil/permissões da diretoria.

### Parceiros
- Conta para terceiros conveniados, por exemplo, estabelecimento que consulta a situação de um associado.
- Acesso limitado à consulta cadastral: localizar associado e visualizar somente número, nome e situação cadastral.
- Não exibir opção de vincular módulos administrativos.
- Não permitir acesso a dados financeiros, contatos, benefícios ou demais módulos.
- Permissão específica: `members.status_lookup`.

### Associados
- Conta vinculada ao cadastro do associado.
- Acesso à área/perfil próprio e aos módulos autorizados.
- O mesmo e-mail não deve criar uma segunda conta de autenticação.
- Ao vincular um cadastro a uma conta já existente, preservar a conta e suas permissões existentes.
- Ativar/inativar sem apagar histórico.

### Tela Contas e Acessos
A organização desejada é em três quadros independentes:
1. Diretoria — lista da direção, gestão de módulos e ativar/inativar.
2. Parceiros — lista de parceiros, ativar/inativar, sem gestão de módulos.
3. Associados — lista de associados, ativar/inativar.

Evitar link duplicado de “Contas e Acessos” na navegação lateral.

## 4. Estrutura funcional conhecida

Arquivos principais identificados na raiz do repositório:
- `central.html` — autenticação/entrada e redirecionamento.
- `onix-sidebar.js` e `onix-sidebar.css` — navegação lateral compartilhada.
- `master-dashboard.html` — painel inicial.
- `socio-admin.html` — administração do Sócio Desbravador.
- `inscricoes-admin.html` e `inscricoes-admin.js` — inscrições.
- `beneficios-admin.html` e `beneficios.js` — benefícios e elegibilidade.
- `compras-admin.html` — compras/estoque.
- `financeiro-admin.html` — financeiro.
- `usuarios-admin.html` — contas e acessos.
- `consulta-associados.html` — consulta restrita para parceiros.
- `minha-area.html` — área do associado.
- `index.html`, `style.css`, `script.js` — páginas públicas/estilos/scripts gerais.

Sempre confira a lista atual de arquivos no GitHub; a relação acima não é necessariamente exaustiva.

## 5. Dados e regras de negócio importantes

### Sócio Desbravador
Planos e valores:
- Prata — R$ 20/mês
- Ouro — R$ 35/mês
- Platina — R$ 50/mês
- Black — R$ 100/mês

Benefícios registrados:
- Todos: carteirinha, camiseta exclusiva e desconto nas ações do clube.
- Ouro: inclui também caneca.
- Platina: inclui caneca e garrafa.
- Black: inclui caneca, garrafa e mochila.

### Catálogo, estoque e entregas de benefícios
- `benefit_catalog`: fonte única dos benefícios públicos, plano, timeline e estoque.
- `benefit_inventory`: saldo consolidado por brinde.
- `benefit_inventory_movements`: entradas, entregas e ajustes.
- `member_benefits`: elegibilidade e histórico individual.
- `benefit_deliveries`: registro das entregas; trigger atualiza estoque e movimentação.
- `plan_catalog.benefits`: sincronizado por trigger a partir do catálogo.

Elegibilidade:
- A sincronização considera contribuições, cadastro do associado e catálogo.
- Benefícios ainda não entregues podem ser suspensos como `not_eligible` se o associado deixar de cumprir requisitos.
- Se voltar a cumprir os requisitos, o estado pode retornar para `awaiting_stock` ou `awaiting_release`.
- Benefícios já entregues devem preservar o histórico.

### Financeiro
- Existe RPC `admin_delete_financial_entry`, com permissão `finance.manage`, auditoria e exclusão na ordem necessária para respeitar FK.
- A interface de `financeiro-admin.html` possui ação de excluir com confirmação.
- Não validar exclusão com pagamentos reais. Criar cenário fictício controlado ou testar apenas a lógica em transação revertida.

## 6. Supabase — esquema e segurança conhecidos

### `profiles`
Colunas conhecidas: `id`, `full_name`, `email`, `phone`, `is_active`, `created_at`, `updated_at`, `director_role`, `account_type`.

CHECK conhecido para `account_type`: `director`, `member`, `lookup`.

### `members`
Colunas conhecidas: `id`, `membership_number`, `application_id`, `full_name`, `email`, `whatsapp`, `birth_date`, `guardian_name`, `guardian_whatsapp`, `guardian_email`, `current_plan_id`, `shirt_size`, `cadastral_status`, `financial_status`, `joined_at`, `cancelled_at`, `created_at`, `updated_at`, `auth_user_id`.

CHECKs conhecidos:
- `cadastral_status`: `active`, `cancelled`, `ended`.
- `financial_status`: `up_to_date`, `delinquent`.

Outras tabelas relevantes:
- `permissions`
- `user_permission_overrides`
- `user_blocks)

### Consulta de situação cadastral
- RPC: `lookup_member_status(p_query text)`.
- SECURITY DEFINER.
- Exige `members.status_lookup`.
- Pesquisa exige pelo menos 3 caracteres.
- Retorna apenas `membership_number`, `full_name` e `cadastral_status), com limite de resultados.

### Atenção: vínculo de associado e tipo de conta
Foi criado trigger/função `link_new_member_to_existing_auth_user()` para vincular o cadastro de associado ao usuário autenticado por e-mail confirmado.
**Ponto crítico para conferir:** a implementação descrita anteriormente podia atualizar `profiles.account_type` para `member` quando `director_role` estivesse vazio. Isso pode rebaixar uma conta de diretoria ao vincular um associado. Corrigir/verificar para preservar o tipo/perfil de conta existente e apenas preencher `members.auth_user_id`. Conta de diretoria que também é associada deve manter acesso à diretoria e ganhar acesso à própria área.

### Edge Function `invite-director-account`
- Registrada como ACTIVE, versão 2, `verify_jwt=true` na última conferência.
- Aceita tipos `director` e `lookup`.
- Procura usuário por e-mail e faz upsert em `profiles).
- **Ponto crítico para conferir:** o código publicado podia enviar `is_active: true` no upsert mesmo quando a conta já existia, reativando indevidamente um usuário inativo. Preservar `is_active` de contas existentes; somente novas contas devem iniciar ativas.
- Para `lookup`, conceder somente `members.status_lookup`, sem outros overrides.
- Conta já existente não deve ser rebaixada de diretoria para parceiro por reutilização de e-mail.
- Conferir a forma atual de obter o código da Edge Function antes de tentar alterá-la; uma leitura anterior não retornou o campo de arquivos esperado.

### Outros pontos
- `user_blocks` possui políticas RLS que exigem `private.has_permission('users.manage')`.
- `admin_delete_financial_entry` exige `finance.manage`.
- Antes de qualquer alteração de RLS/RPC/trigger, ler definições atuais e avaliar impacto nas políticas existentes.

## 7. Estado de interface registrado na última rodada

### Contas e Acessos
A última alteração registrada:
- Criou três quadros: Diretoria, Parceiros e Associados.
- Escondeu a seleção de módulos para contas do tipo parceiro/consulta.
- Diretoria pode gerenciar módulos.
- Parceiros e associados têm ações de ativar/inativar.
- Foi removido um link duplicado de “Contas e Acessos” da seção Administração da sidebar.
- Arquivo `usuarios-admin.html` tinha SHA `8987a9ee7571e81f479a5cb5b631ff8422ce9309` na última conferência.
- `onix-sidebar.js` tinha SHA `5597501d0cc571b02bfe317157d1a5fa0dcf9e10` na última conferência.
- Após publicação/atualização, fazer Ctrl+F5 para evitar cache antigo.

### Sidebar
- Filtra links por permissões individuais.
- Inclui “Meu perfil” quando detecta cadastro em `members.auth_user_id`.
- Conferir se o vínculo de associado está funcionando para que a opção apareça.
- Conferir se todas as páginas carregam a versão mais recente de `onix-sidebar.js` e `onix-sidebar.css`; páginas podem referenciar versões diferentes.

### Central de login
- Redireciona perfis com permissões administrativas para o primeiro módulo permitido.
- Foi registrada necessidade de confirmar o fallback para associado comum sem permissões administrativas, que deve ir para `minha-area.html`.
- Para uma conta combinada diretoria/associado, manter os módulos de diretoria e também “Meu perfil”.

## 8. Revisão visual e responsividade — tarefa atual

O usuário solicitou uma rodada de revisão antes dos testes funcionais:
- Verificar se todos os layouts estão padronizados.
- Verificar experiência em celular.
- Depois apresentar parecer e roteiro de testes.

A revisão foi iniciada consultando a lista de arquivos e os arquivos HTML/CSS principais na branch `main`. **Ainda não concluir que os layouts estão aprovados.**

Escopo mínimo da revisão:
1. Identidade visual: cores, tipografia, títulos, espaçamentos, cartões, botões, formulários, tabelas, modais, alertas e estados vazios/carregamento/erro.
2. Navegação: sidebar consistente, item ativo, versão do CSS/JS compartilhado, ausência de itens duplicados e comportamento em telas pequenas.
3. Mobile: viewport meta tag, breakpoints, grids que colapsam, tabelas com alternativa/rolagem adequada, botões acessíveis ao toque, formulários sem overflow, modais dentro da viewport, cabeçalho e navegação.
4. Páginas prioritárias: painel, sócio, inscrições, benefícios, compras, financeiro, contas e acessos, consulta de associados e minha área.
5. Verificações técnicas: extrair e validar JavaScript inline/externo, conferir erros óbvios de HTML/CSS e caminhos de assets.
6. Validação visual real: se não houver navegador/headless/browser disponível, informar que a inspeção foi estática e solicitar screenshots ou realizar validação no navegador por ferramenta apropriada. Não alegar que testou visualmente em celular se isso não foi feito.

Ao encontrar problemas, priorizar correções comuns e centralizadas (CSS/JS compartilhado) sem alterar regras de negócio desnecessariamente.

## 9. Plano de testes funcionais após a revisão visual

Só iniciar testes que alterem dados depois de revisar o layout e preparar dados de teste controlados.

Ordem sugerida:
1. **Acesso e login:** diretoria, parceiro e associado; redirecionamento correto; logout; conta inativa bloqueada.
2. **Permissões:** diretor vê somente módulos concedidos; parceiro vê apenas consulta; associado vê apenas sua área e permissões próprias.
3. **Consulta de parceiro:** pesquisar por número/nome; mínimo de 3 caracteres; validar que somente número, nome e situação são exibidos; confirmar que parceiro não consegue chamar módulos ou consultar dados privados.
4. **Vínculo por e-mail:** associar cadastro a conta já existente sem criar usuário duplicado; confirmar que diretoria mantém permissões e também acessa “Meu perfil”.
5. **Contas e acessos:** criar conta de diretoria fictícia; atribuir/remover módulo; criar parceiro fictício sem opções de módulos; inativar/reativar contas de teste; preservar histórico.
6. **Associado/área própria:** validar perfil, contribuições e benefícios do próprio usuário; tentar acessar dados de outro associado e confirmar bloqueio.
7. **Inscrições e cadastro:** fluxo de inscrição até a etapa segura de teste; não duplicar associado nem criar usuário de autenticação indevido.
8. **Benefícios e estoque:** testar elegibilidade, falta de estoque, entrega, movimentação e suspensão/retorno de elegibilidade com dados fictícios.
9. **Compras/estoque:** entrada/ajuste e reflexo no saldo e histórico.
10. **Financeiro:** registrar/consultar lançamento de teste; validar exclusão somente com lançamento fictício e confirmar auditoria/relacionamento.
11. **Mobile:** repetir fluxos principais em largura de 360–390 px e tablet; verificar rolagem horizontal, menus, modais e campos.
12. **Regressão:** repetir login, sidebar, dashboard e navegação após cada correção.

Para cada caso, registrar: pré-condição, passos, resultado esperado, resultado observado, evidência e status (aprovado/reprovado/bloqueado). Nunca usar pagamento ou cadastro real para teste destrutivo.

## 10. Próxima ação imediata

Continuar a revisão visual/responsiva solicitada. Primeiro concluir a inspeção do código de todas as páginas e dos estilos compartilhados; em seguida fazer correções necessárias, validar sintaxe e preparar uma lista objetiva do que foi verificado e do que depende de teste em navegador/aparelho. Só então orientar o usuário a iniciar os testes funcionais.


## 11. Primeira varredura estática de layout (04/12/2026)

Foi feita uma primeira leitura dos arquivos HTML/CSS da branch `main`. Esta etapa é **inspeção estática**, não validação visual em navegador ou aparelho físico.

### Achados objetivos
- As páginas administrativas principais e `minha-area.html` possuem meta viewport.
- Os breakpoints não estão uniformes: aparecem larguras como 520, 600, 650, 700, 760, 800, 950 e 1000 px, conforme a página/folha de estilo.
- A referência da sidebar está inconsistente: páginas administrativas principais usam `onix-sidebar.js?v=1`, enquanto `usuarios-admin.html` usa `v=6` e `minha-area.html` usa `v=4`.
- A referência de `onix-sidebar.css` também varia: a maioria usa `v=1`, `compras-admin.html` e `usuarios-admin.html` usam `v=2`, e `minha-area.html` usa `v=2`.
- Há larguras fixas e `min-width` relevantes em várias páginas (ex.: painéis/tabelas com 760–850 px ou mais). Algumas podem estar protegidas por rolagem horizontal, mas precisam ser verificadas em viewport estreita para garantir que não causem overflow na página inteira.
- `consulta-associados.html` tem breakpoint próprio em 600 px; `central.html` não apresentou media query no HTML inspecionado. Isso não prova defeito, mas pede teste de formulário/login em celular.

### Conclusão provisória
**Ainda não aprovar os layouts para testes completos.** Há evidência de divergência de versões dos componentes compartilhados e breakpoints próprios por página. A próxima etapa deve inspecionar o CSS/HTML em detalhe, normalizar as versões compartilhadas e testar visualmente em larguras mobile/tablet/desktop. Não foi possível afirmar nesta varredura que todos os elementos cabem corretamente em celular.

### Arquivos incluídos na primeira varredura
`master-dashboard.html`, `socio-admin.html`, `inscricoes-admin.html`, `beneficios-admin.html`, `compras-admin.html`, `financeiro-admin.html`, `usuarios-admin.html`, `minha-area.html`, `central.html`, `consulta-associados.html`, `onix-sidebar.css`, `onix-sidebar.js` e `style.css`.


## 12. Revisão visual/responsiva — rodada de correções (04/12/2026)

### Correções realizadas
- `central.html`: corrigida a ordem de roteamento após login. Antes, depois do caso especial de `dashboard.view`, o código verificava vínculo de associado antes das permissões específicas dos módulos; uma conta com permissão de módulo e também vinculada a um associado podia ser redirecionada para `minha-area.html` e não para o módulo autorizado. Agora verifica as permissões administrativas específicas antes do fallback de associado. A conta combinada continua podendo acessar `minha-area.html` pela navegação compartilhada, desde que o vínculo esteja presente.
- Padronizadas as referências de cache de `onix-sidebar.js` para `v=7` e de `onix-sidebar.css` para `v=3` nos oito HTMLs principais: painel, sócio, inscrições, benefícios, compras, financeiro, contas e acessos e minha área.

### Validação após correção
- Os arquivos foram atualizados na branch `main` e as referências de versão foram consultadas novamente no GitHub.
- Todas as oito páginas administrativas/associado listadas passaram a referenciar a mesma versão de JS e CSS compartilhados.
- Todas essas páginas e `central.html` possuem meta viewport.
- Não foi executado navegador/headless browser nem aparelho físico nesta sessão; portanto, a renderização real, o toque, a rolagem horizontal, os modais e o teclado virtual ainda não estão visualmente aprovados.

### Pendências de responsividade antes do aceite final
- Testar em 360 px, 390 px, 768 px e desktop.
- Conferir se tabelas com `min-width` elevado permanecem em contêiner com rolagem própria e não provocam overflow horizontal global.
- Conferir modais longos, formulários, botões de ação e cabeçalhos em celular.
- Conferir o menu lateral: abrir/fechar, backdrop, foco/teclado, rolagem interna e fechamento após navegação.
- Conferir as páginas públicas e o login em celular, incluindo menu superior e formulário.

### Situação
Correções de consistência de cache e de roteamento de login foram aplicadas. **A revisão visual ainda está parcialmente concluída; não declarar o mobile aprovado até realizar inspeção visual em navegador real ou ferramenta de navegador.** O usuário pediu que a documentação no GitHub seja atualizada continuamente após cada rodada.

## 11. Revisão complementar iniciada em 04/12/2026 — link publicado

URL informada pelo usuário:
`https://brunovalim74-rgb.github.io/onix-portal/master-dashboard.html`

A inspeção automatizada do endereço publicado não conseguiu carregar/renderizar a página nesta sessão. Por isso, os achados abaixo vêm da leitura estática dos arquivos atuais da branch `main`, não de inspeção visual no navegador ou celular.

### Bloqueios encontrados antes dos testes

1. **`central.html` — erro de sintaxe:** no callback de login, a variável `member` é declarada duas vezes com `const` no mesmo bloco `try`. Isso causa `SyntaxError: Identifier 'member' has already been declared` e impede a execução do script de login.
2. **`central.html` — ordem de redirecionamento:** após verificar `dashboard.view`, o código verifica vínculo de associado e redireciona para `minha-area.html` antes de testar permissões administrativas específicas. Uma conta combinada diretor/associado sem `dashboard.view`, mas com permissão de módulo, pode ser enviada à área de associado e não ao módulo autorizado.
3. **Padronização incompleta:** os módulos usam estruturas e CSS locais diferentes. A sidebar compartilhada tem versões consistentes (`onix-sidebar.js?v=7`, `onix-sidebar.css?v=3`) nas páginas administrativas conferidas, mas cabeçalhos, breakpoints e layouts internos ainda variam.
4. **Responsividade requer validação adicional:** há breakpoints diferentes (520, 600, 650, 700, 760, 800, 950 e 1000 px) e tabelas com larguras mínimas declaradas de 600, 650, 720, 760, 850 px ou mais em módulos distintos. Algumas tabelas estão em contêineres com rolagem; é necessário confirmar cada uma no celular e garantir que não provoque overflow da página.
5. **`usuarios-admin.html`:** o layout usa CSS próprio e breakpoint em 800 px; deve ser conferido separadamente para os três quadros, tabela, modal e ações de toque.
6. **Páginas públicas:** usam `style.css` compartilhado e têm viewport meta tag. O CSS principal tem regras responsivas em 1000 e 700 px; páginas públicas não foram renderizadas visualmente nesta sessão.

### Escopo já conferido estaticamente

Foram lidos os arquivos: `master-dashboard.html`, `socio-admin.html`, `inscricoes-admin.html`, `beneficios-admin.html`, `compras-admin.html`, `financeiro-admin.html`, `usuarios-admin.html`, `minha-area.html`, `central.html`, `consulta-associados.html`, `onix-sidebar.css`, `onix-sidebar.js`, `style.css`, `script.js`, e as páginas públicas `index.html`, `clube.html`, `atividades.html`, `socio.html`, `galeria.html`, `contato.html`.

### Status

**Não liberar os testes funcionais ainda.** Corrigir primeiro o erro de sintaxe e a ordem de redirecionamento do login. Depois fazer validação visual real em desktop e celular (ou receber capturas de tela), revisar tabelas/modais/menus em larguras de 360–390 px e tablet, e só então iniciar os testes com dados fictícios. Nenhuma alteração de código foi feita nesta etapa de inspeção.

## 12. Correções aplicadas após a revisão — 04/12/2026

### Login e roteamento
- central.html: removida a declaração duplicada de const member, que causava erro de sintaxe e impedia a execução do fluxo de autenticação.
- Reordenado o fluxo de entrada: primeiro dashboard.view, depois permissões específicas dos módulos administrativos, depois vínculo de associado e, por último, consulta de parceiro. Assim, uma conta combinada diretoria/associado abre o módulo administrativo permitido em vez de ser desviada prematuramente para Minha Área.
- Adicionada a camada responsiva compartilhada também à tela de login.

### Responsividade e consistência
- Criado onix-responsive.css como camada comum para os módulos e telas autenticadas. Ela aplica limites de largura, evita overflow horizontal global, mantém rolagem horizontal confinada às tabelas, limita modais/gavetas à altura disponível da viewport, permite quebra de ações e reforça grids e formulários em larguras menores.
- Ligado onix-responsive.css?v=1 em master-dashboard.html, socio-admin.html, inscricoes-admin.html, beneficios-admin.html, compras-admin.html, financeiro-admin.html, usuarios-admin.html, minha-area.html, consulta-associados.html e central.html.
- Corrigida uma sequência de quebra de linha escapada incorretamente no CSS de master-dashboard.html.
- Corrigidas sequências escapadas na mensagem de confirmação de exclusão em financeiro-admin.html.
- onix-sidebar.js: menu móvel agora informa o controle expandido, bloqueia a rolagem do conteúdo ao abrir, dá foco ao primeiro item, fecha com Escape, backdrop, navegação ou seleção de aba e restaura a rolagem da página.
- Atualizadas as referências de cache da sidebar para onix-sidebar.js?v=9 nos oito módulos autenticados que carregam o script.

### Conferências estáticas feitas após as alterações
- central.html foi relido: há somente uma declaração de const member no fluxo e o bloco está depois das permissões administrativas.
- As páginas administrativas/área autenticada listadas foram relidas para confirmar o link da camada responsiva e a versão v=9 da sidebar onde aplicável.
- financeiro-admin.html foi relido após a correção das strings escapadas.
- A sequência literal de quebra de linha malformada foi removida do CSS do painel.
- Não foram alterados dados do Supabase nem executados testes com usuários, associados ou pagamentos.

### Limites da validação
Estas mudanças corrigem os defeitos estáticos encontrados e adicionam proteções responsivas compartilhadas, mas não equivalem a aprovação visual em navegador real. A tentativa de abrir o site publicado nesta sessão não foi bem-sucedida, e o ambiente não permitiu baixar o HTML público para executar node --check. Portanto:
- Não declarar ainda que todos os componentes foram aprovados visualmente em 360 px, 390 px, tablet e desktop.
- Antes de liberar testes funcionais, conferir no navegador real o menu, tabelas, drawers, modais, formulários, cartões e rolagem horizontal.
- Após o GitHub Pages publicar os commits, atualizar com Ctrl+F5.
- Os testes funcionais devem continuar usando exclusivamente dados fictícios, conforme combinado.

## 13. Padronização da sidebar — correção solicitada em 04/12/2026

O usuário confirmou que o layout geral no computador está correto e apontou dois problemas específicos na navegação lateral: a sidebar muda de posição/largura aparente ao alternar entre módulos e, em alguns acessos, “Meu perfil” aparece duplicado.

### Correções aplicadas na branch `main`
- `onix-sidebar.js`: removido o segundo bloco que acrescentava novamente “Meu perfil” em `minha-area.html` para contas que também possuem permissões administrativas. A opção agora é montada uma única vez na navegação principal; associados sem permissões administrativas continuam recebendo os atalhos internos da área do associado.
- `onix-sidebar.css`: adicionadas regras comuns para padronizar a coluna da sidebar em 250 px nos wrappers `.app`, `.layout`, `.admin-layout` e `.member-layout`, com conteúdo principal flexível e sem largura mínima herdada. Em telas de até 800 px, os wrappers voltam a fluxo de bloco e o menu continua como gaveta móvel.
- Atualizadas as referências de cache nas oito páginas autenticadas: `onix-sidebar.js?v=10` e `onix-sidebar.css?v=4`.

### Arquivos alterados
`onix-sidebar.js`, `onix-sidebar.css`, `master-dashboard.html`, `socio-admin.html`, `inscricoes-admin.html`, `beneficios-admin.html`, `compras-admin.html`, `financeiro-admin.html`, `usuarios-admin.html` e `minha-area.html`.

### Validação e próximo passo
- A alteração foi conferida por leitura estática do código e pela atualização das referências de cache.
- Ainda é necessária a conferência visual do usuário alternando entre os módulos, especialmente em uma conta que seja simultaneamente da diretoria e associada, para confirmar que “Meu perfil” aparece uma única vez.
- Após o deploy do GitHub Pages, atualizar com Ctrl+F5. Se houver cache persistente, fechar e reabrir a página.
- Não foram alterados dados nem regras do Supabase.

## 14. Alinhamento dos cabeçalhos e sidebar — ajuste complementar em 04/12/2026

Após a primeira correção da largura, o usuário identificou que três páginas ainda apresentavam a navegação em posição vertical diferente: Painel inicial, Contas e Acessos e Meu perfil. A causa estrutural era que nessas três páginas o cabeçalho ocupava a largura total antes do contêiner da sidebar; nos demais módulos, o cabeçalho já ficava dentro da coluna de conteúdo, ao lado do menu.

### Correção aplicada
- `master-dashboard.html`: o cabeçalho do painel foi movido para dentro da coluna principal de `.admin-layout`, ao lado do mount da sidebar.
- `usuarios-admin.html`: o cabeçalho de Contas e Acessos foi movido para dentro da coluna principal do layout.
- `minha-area.html`: o cabeçalho de Meu perfil foi movido para dentro de `.member-content`, alinhado à coluna de conteúdo.
- `onix-sidebar.css`: adicionadas regras para os cabeçalhos ocuparem somente a coluna principal, sem atravessar a coluna da sidebar.
- Atualizada a referência de cache do CSS compartilhado para `onix-sidebar.css?v=5` nas oito páginas autenticadas.

### Resultado esperado
A sidebar deve começar na mesma coordenada superior e manter a mesma coluna de 250 px em todos os módulos; cabeçalhos e botões do conteúdo devem ficar à direita da sidebar, como já acontecia nos outros módulos. No celular, o menu continua funcionando como gaveta.

### Validação
- Conferidos os arquivos e as estruturas de contêiner após a alteração.
- Esta é uma correção estrutural baseada em código; ainda depende de conferência visual no portal publicado após o Ctrl+F5.
- Nenhuma regra de negócio ou dado do Supabase foi alterado.


## 15. Correções adicionais de layout — 04/12/2026

Após o usuário informar que Contas e Acessos e Meu perfil continuavam desalinhados e que Inscrições passou a apresentar visualização incorreta, foi feita nova inspeção dos arquivos atuais da branch `main`.

### Causas identificadas e ajustes
- `inscricoes-admin.html`: havia um contêiner `.admin-layout` aninhado dentro de `.app`. Como a camada compartilhada transforma `.admin-layout` em uma grade com coluna lateral de 250 px, o contêiner interno criava uma segunda coluna vazia e deslocava o conteúdo. O wrapper redundante foi removido; a página mantém a grade externa `.app` e o conteúdo diretamente na coluna principal.
- `usuarios-admin.html`: o cabeçalho usava 70 px enquanto a estrutura compartilhada e os demais módulos trabalham com 76 px; a grade local também usava `1fr` sem explicitar a coluna flexível mínima. Altura, altura mínima e grade foram alinhadas com o padrão comum.
- `minha-area.html`: o cabeçalho tinha identidade e espaçamento locais diferentes e não possuía o botão de menu que aciona a sidebar compartilhada. Foi incluído o controle `menuToggle`, aplicado o estilo de cabeçalho de 76 px e alinhados os controles de ação à direita. O link de retorno à administração foi preservado.

### Validação realizada
- Alterações gravadas na branch `main` e os arquivos foram atualizados a partir dos SHAs atuais do GitHub.
- A correção de Inscrições foi conferida pela estrutura HTML: o `.admin-layout` interno foi removido e o fechamento dos contêineres foi ajustado.
- A validação continua estática; não foi possível confirmar a renderização visual no navegador publicado nesta sessão. Não foram alterados dados ou regras do Supabase.

### Conferência após publicação
Atualizar cada página com Ctrl+F5 e conferir a alternância entre Painel inicial, Contas e Acessos, Meu perfil e Inscrições. Em Meu perfil, conferir também abertura e fechamento do menu lateral em tela estreita.


## 16. Padronização final do wrapper de Contas e Acessos — 04/12/2026

O usuário informou que, após a rodada anterior, Contas e Acessos era o único módulo que ainda apresentava movimento/desalinhamento ao alternar entre páginas.

### Ajuste
- `usuarios-admin.html`: substituído o wrapper local `.layout` por `.app`, exatamente como usado em Sócio Desbravador e Financeiro.
- Removidas as regras locais específicas da grade `.layout`; a página passa a depender da mesma regra compartilhada de duas colunas (sidebar de 250 px + conteúdo flexível) usada pelos demais módulos.
- Mantidos o cabeçalho de 76 px, os quadros de Diretoria/Parceiros/Associados, o modal e toda a lógica de acesso.

### Validação
- Conferido no arquivo atualizado que o wrapper externo agora é `.app`, com `#onixSidebarMount` seguido de `.main`, mesma ordem estrutural dos módulos de referência.
- Atualização gravada na branch `main`. A renderização publicada ainda precisa ser confirmada no navegador; nenhuma informação ou regra do Supabase foi alterada.


## 17. Ajustes de responsividade mobile — 04/12/2026

O usuário confirmou que o menu lateral em si está adequado no celular e apontou os seguintes pontos para correção: Catálogo de brindes, Estoque atual, Movimentações recentes, os três quadros de Contas e Acessos, Meu perfil/Minha Área e o botão de três linhas no cabeçalho.

### Correções aplicadas na branch `main`
- `beneficios-admin.html`: no celular, o Catálogo de brindes deixa de forçar uma tabela com largura mínima de 720 px e passa a apresentar cada brinde em cartão, com rótulos para marco, plano mínimo, estoque e status. O botão de novo brinde ocupa a largura disponível.
- `compras-admin.html`: Estoque atual e Movimentações recentes passam a exibir registros em cartões responsivos, com os campos identificados e sem exigir rolagem horizontal da página. O botão de registrar entrada ocupa a largura disponível no cabeçalho do painel.
- `usuarios-admin.html`: os três quadros (Diretoria, Parceiros e Associados) passam a transformar suas linhas em cartões no celular, preservando ações de módulos e ativação/inativação. Cabeçalho, botão de cadastro, contadores e ações foram ajustados para telas estreitas.
- `minha-area.html`: cabeçalho e botão de menu foram reforçados para a largura mobile; a navegação interna da área do associado passa a uma grade 2×2, evitando que as opções fiquem espremidas numa única faixa horizontal.
- O menu lateral compartilhado não foi redesenhado nem teve sua lógica alterada. O botão de três linhas no cabeçalho foi mantido como acionador da mesma sidebar.

### Validação
- Alterações gravadas no GitHub em commits separados para facilitar reversão por arquivo.
- Revisão estática das regras e da estrutura HTML/CSS; não foi executado navegador mobile nem aparelho físico nesta rodada.
- Não foram alterados dados, tabelas, permissões ou regras do Supabase.
- Após a publicação do GitHub Pages, conferir em 360 px e 390 px: catálogo, estoque, movimentações, os três quadros de contas, Minha Área e abertura/fechamento do menu. A sidebar em si deve permanecer como estava.

## 18. Cabeçalho acompanhando a rolagem no celular — 04/12/2026

O usuário confirmou que os ajustes mobile anteriores ficaram bons, mas observou que o cabeçalho permanecia no topo durante a rolagem. A solicitação é que o cabeçalho role junto com o conteúdo, sem ficar preso à parte superior da tela.

- `onix-sidebar.css`: adicionada regra em telas de até 800 px para que `.portal-header` e `.top` usem `position: static` e não mantenham posicionamento fixo/sticky.
- Atualizada a referência de cache para `onix-sidebar.css?v=6` nas oito páginas autenticadas: Painel inicial, Associados, Inscrições, Benefícios, Estoque, Financeiro, Contas e Acessos e Minha Área.
- A sidebar móvel permanece como gaveta fixa e não foi alterada.
- Nenhuma regra de negócio ou dado do Supabase foi modificado.
- Validação estática por leitura dos arquivos; confirmar no aparelho após publicação e atualização da página.

## 19. Reforço do comportamento de rolagem do cabeçalho mobile

- Após o primeiro ajuste com `position: static`, o usuário informou que o cabeçalho ainda não acompanhava a rolagem da página como esperado.
- `onix-sidebar.css` foi reforçado para aplicar, em telas de até 800 px, `position: relative !important`, zerar os deslocamentos (`inset/top/bottom`) e remover transformações nos cabeçalhos das áreas autenticadas (`.portal-header`, `.top` e cabeçalhos filhos dos contêineres principais).
- A referência de cache do CSS compartilhado foi atualizada de `v=6` para `v=7` nas oito páginas autenticadas.
- Commit do CSS: `aaa4adf9ddfe7fafb08531c6f3f07661a7e0f464`.
- Esta é uma correção baseada em inspeção estática; ainda depende de confirmação visual do usuário no celular. Após publicar, recarregar a página sem cache.


## 20. Correção adicional: rolagem da página no celular

- O usuário informou que o cabeçalho ainda não acompanhava a rolagem após o ajuste anterior.
- Nova inspeção identificou estilos locais distintos para `.top`, `header` e `.portal-header`, além de contêineres principais que poderiam manter uma área de rolagem própria.
- Em `onix-sidebar.css`, para telas de até 800 px, foi reforçado o fluxo de rolagem da página: `html/body` usam altura automática e rolagem vertical visível; contêineres principais deixam de impor altura/overflow; e os cabeçalhos usam `position: static !important`.
- A referência do CSS compartilhado foi atualizada para `v=8` nas oito páginas autenticadas.
- Commit do CSS: `1006698a9f6ff4b7d58d1758af4909716d3fde07`.
- A alteração ainda depende de teste visual no celular. Se persistir, será necessário identificar a página específica e o comportamento exato do scroll no aparelho, pois não há sessão de navegador móvel disponível para reproduzir o defeito.


## 21. Cabeçalho fixo no topo durante a rolagem mobile

- Requisito confirmado pelo usuário: em celulares, o cabeçalho deve permanecer visível/fixo no topo da tela enquanto o conteúdo rola por baixo. Não deve desaparecer com a rolagem.
- Causa técnica provável identificada: `onix-responsive.css` aplicava `overflow-x:hidden` em `html` e `body`, o que pode criar um contêiner de rolagem e impedir que `position: sticky` acompanhe a rolagem esperada.
- `onix-responsive.css`: alterado `overflow-x:hidden` para `overflow-x:clip` em `html/body`, evitando criar esse contêiner de rolagem.
- `onix-sidebar.css`: em telas de até 800 px, cabeçalhos das páginas autenticadas usam `position:sticky!important; top:0!important` e z-index 55.
- Referências de cache atualizadas para `onix-sidebar.css?v=9` e `onix-responsive.css?v=2` nas oito páginas autenticadas.
- Commits: sidebar CSS `70203dc0b96d49830de61ffd80307c9f94867cff`; responsive CSS `38863a96f5f8632253a3beaccc22dd19d7848f69`.
- Correção baseada em inspeção estática; validar visualmente no celular após atualização sem cache.


## 14. Recuperação de senha — primeira implementação (04/12/2026)

### Alterações publicadas na branch main
- `central.html`: incluído o link “Esqueci minha senha”. O associado informa o e-mail no campo de login e solicita o link de recuperação pelo Supabase Auth.
- O retorno ao portal usa `/redefinir-senha.html` no mesmo domínio de origem do site, sem expor segredos no navegador.
- `redefinir-senha.html`: nova página para validar a sessão de recuperação, confirmar a nova senha (mínimo de 8 caracteres), atualizar a senha via `auth.updateUser`, encerrar a sessão e retornar à tela de login.
- Mensagem de solicitação não confirma se o e-mail existe, reduzindo enumeração de contas.
- Não houve alteração de tabelas, registros de associados, contas Auth ou dados financeiros.

### Configuração manual ainda necessária no Supabase
Adicionar à lista de Redirect URLs do projeto `onix-portal` o endereço exato:
`https://desbravadoresonix.com.br/redefinir-senha.html`
Conferir também que a URL do site está configurada para o domínio canônico usado pelo portal. Se o site for acessado por `www`, incluir a URL correspondente como redirect adicional somente se esse endereço também for utilizado.

### Validação pendente
- A implementação foi publicada no GitHub, mas ainda não foi validada em navegador nem por envio real de recuperação.
- Após configurar Redirect URLs e aguardar o GitHub Pages publicar, testar com uma conta de teste controlada, solicitar link, abrir e alterar a senha.
- Não testar redefinição com conta real de associado sem autorização explícita.
- O teste anterior de envio direto pelo Resend confirmou entrega para a caixa de teste, mas não substitui o teste do SMTP do Supabase Auth.


## 22. Recuperação de senha — modal para informar e-mail (04/12/2026)

- A pedido do usuário, o link “Esqueci minha senha” agora abre uma janela modal dedicada, em vez de depender do campo de e-mail da tela de login.
- O modal apresenta título, explicação, campo próprio de e-mail, botão de envio, mensagem de resultado e botão para fechar.
- Se o campo de e-mail da tela de login já estiver preenchido, o valor é reaproveitado como sugestão no modal; o usuário pode editar.
- A janela pode ser fechada pelo botão, clicando fora ou pressionando Escape. O foco vai para o campo de e-mail ao abrir e retorna ao link ao fechar.
- O envio continua usando Supabase Auth `resetPasswordForEmail` e o redirect para `/redefinir-senha.html`; mensagem de sucesso não revela se o e-mail existe.
- Alterado somente `central.html`; nenhuma tabela, conta, senha ou dado de associado foi modificado.
- Commit: bc0b9ecaad617154ed190f08083b9ad2328616e4.
- Validação feita por leitura estática do código; ainda depende de conferir a interação no navegador após a publicação do GitHub Pages.


## 23. Correção do modal de recuperação aparecendo ao abrir o login (04/12/2026)

- O usuário informou que a tela de acesso passou a abrir diretamente com “Recuperar senha”, cobrindo o formulário de login.
- Causa identificada em `central.html`: o modal tinha o atributo HTML `hidden`, mas também recebia `display:flex` inline, que prevalecia sobre a regra padrão de ocultação do navegador.
- Correção: adicionada a regra `#recoveryModal[hidden]{display:none!important}` no cabeçalho. O modal permanece oculto no carregamento e aparece somente quando o usuário clica em “Esqueci minha senha”.
- Alterado somente `central.html`; nenhuma conta, senha, tabela ou dado de associado foi modificado.
- Commit: 15f798fb1b4d37612f7013c16875962cbc133a60.
- Validação: inspeção estática da causa e da correção; ainda é necessário confirmar no navegador após a publicação do GitHub Pages. Recarregar sem cache (Ctrl+F5).


## 24. Refinamento visual da tela de login (04/12/2026)

- O usuário informou que o layout da tela de login ficou desalinhado e pediu centralização e ajustes de animação.
- `central.html`: seção de acesso agora organiza os elementos em coluna; link de retorno fica alinhado à largura do cartão; cartão de login fica centralizado com largura máxima de 560 px, espaçamento, borda e sombra equilibrados.
- Campos de e-mail/senha e botão foram padronizados, com estados de foco e hover. Adicionadas animações suaves de entrada do cartão e abertura do modal de recuperação.
- Respeitada a preferência `prefers-reduced-motion`, desativando animações para quem solicita movimento reduzido.
- Alterado somente `central.html`; autenticação, permissões, recuperação e dados não foram modificados.
- Commit: fd543bf2f009249b74662e6b93f8a2ecb5a045c2.
- Validação estática do HTML/CSS; conferir visualmente no site de testes após o GitHub Pages publicar. Recarregar com Ctrl+F5.


## 25. Ajuste do redirect de recuperação para GitHub Pages (04/12/2026)

- Durante a preparação do teste de e-mail no ambiente de desenvolvimento, foi identificado que `window.location.origin + '/redefinir-senha.html'` descartava o caminho `/onix-portal/` usado pelo GitHub Pages.
- Em `central.html`, o redirect agora é montado com `new URL('redefinir-senha.html', window.location.href).href`, preservando a pasta do projeto no GitHub Pages e funcionando também no domínio de produção, que fica na raiz.
- Alterado somente o endereço de retorno; não houve alteração em contas, senhas, dados, permissões ou configurações do Supabase.
- Commit de `central.html`: fbb008a1894e2beaa1bc2f8a78c82ccccba30e5c.
- Próxima etapa: incluir a URL exata de desenvolvimento nas Redirect URLs do Supabase e testar a recuperação com uma conta de teste controlada.
- Validação estática do trecho atualizado; o fluxo real de envio ainda está pendente.


## 26. E-mail automático de recebimento da solicitação do Sócio Desbravador (04/12/2026)

### Comportamento
- Após o envio do formulário público, a função `submit_public_application` registra a solicitação e retorna protocolo e ID.
- O navegador chama a Edge Function `send-application-receipt` com o ID da solicitação. O envio não bloqueia o registro da inscrição: se o e-mail falhar, a solicitação permanece registrada e a tela informa que a confirmação não foi enviada.
- A Edge Function consulta a solicitação no banco com credencial administrativa mantida no ambiente do Supabase, valida que ela está pendente e usa `RESEND_API_KEY` para enviar pelo Resend.
- O e-mail vai ao candidato e, quando informado, também ao e-mail do responsável legal. O conteúdo confirma recebimento, apresenta o protocolo e o plano escolhido e deixa explícito que a aprovação ainda depende da diretoria.
- Para evitar duplicidade, foram adicionados à tabela `applications` os campos `submission_email_status`, `submission_email_sent_at` e `submission_email_error`; a função reivindica o envio atomicamente e não reenvia se já estiver marcado como enviado.
- Edge Function publicada: `send-application-receipt`, versão 1, com verificação JWT desabilitada para permitir chamadas do formulário público. O endpoint limita CORS aos domínios oficiais de desenvolvimento e produção e valida o UUID e o estado da solicitação antes de enviar.
- `inscricoes-public.js` chama a função após a criação da solicitação; `socio.html` recebeu versão de cache nova.

### Segurança e impacto
- Nenhuma chave Resend ou chave administrativa foi incluída no código do navegador ou no repositório.
- A função usa `SUPABASE_SERVICE_ROLE_KEY` e `RESEND_API_KEY` do ambiente de Edge Functions.
- Não foram alterados dados existentes de associados, contas Auth, permissões, valores de planos ou registros financeiros.
- A alteração de schema foi aplicada diretamente no projeto Supabase de desenvolvimento `onix-portal`; ainda não foi criada uma migration versionada no repositório.

### Commits e validação
- Edge Function: `send-application-receipt`, versão 1.
- Commit JS: b71e76ed8c3fcaa7f8e3313b5da6d9eec2ac7a47.
- Commit da página e cache: f163cb0c3130a1fa41500803476fe4a1904ddf34.
- Validação estática do fluxo e implantação da Edge Function. Falta teste real com uma nova solicitação de teste para confirmar a entrega do e-mail pelo Resend.


## 27. E-mails de todo o ciclo de inscrição do Sócio Desbravador (04/12/2026)

### Notificações implementadas
1. **Solicitação recebida:** Edge Function `send-application-receipt` (versão 1), acionada após o formulário público registrar a inscrição. Confirma recebimento, protocolo, plano e situação pendente.
2. **Inscrição aprovada:** Edge Function `send-application-decision` (versão 2), acionada pela diretoria após a RPC `review_application` concluir a aprovação. Confirma aprovação, número oficial do associado, plano e contribuição mensal.
3. **Inscrição rejeitada:** a mesma Edge Function envia uma comunicação respeitosa informando que a solicitação foi analisada e não aprovada, orientando procurar a diretoria. Observações internas da diretoria não são incluídas no e-mail.

### Destinatários, identidade e controle
- Os e-mails são enviados ao endereço do candidato e também ao e-mail do responsável legal quando informado, sem duplicar endereços iguais.
- Remetente: `Clube Ônix <socio@desbravadoresonix.com.br>` via Resend.
- Templates HTML responsivos com identidade visual azul e dourada.
- As duas etapas têm estados próprios no registro `applications`, timestamps e campo de erro para auditoria operacional: `submission_email_status/sent_at/error` e `decision_email_status/sent_at/error`.
- O envio de recebimento é público, limitado a CORS dos domínios de desenvolvimento e produção, UUID válido e inscrição pendente. O envio de decisão exige sessão Supabase e permissão `applications.manage`, além de decisão final já registrada no banco.
- Os envios usam controle de reivindicação no banco para impedir duplicidade concorrente e permitem nova tentativa quando o estado anterior ficou `failed`.
- A falha no envio não desfaz uma inscrição nem a decisão administrativa: a tela informa que o registro foi concluído, mas que o e-mail falhou.
- O texto não promete resposta por e-mail, pois o recebimento do domínio não está habilitado.

### Integração do portal
- `inscricoes-public.js` chama `send-application-receipt` depois da criação da solicitação.
- `inscricoes-admin.js` chama `send-application-decision` depois da aprovação/rejeição.
- `inscricoes-admin.html` atualizado para `inscricoes-admin.js?v=16` para evitar cache antigo.
- Edge Functions ativas no Supabase de desenvolvimento `onix-portal`: `send-application-receipt` v1 (`verify_jwt=false`) e `send-application-decision` v2 (`verify_jwt=true`). Ambas usam `RESEND_API_KEY` e credenciais Supabase apenas no ambiente server-side.

### Limites do escopo
- Esta rodada cobre o ciclo de **solicitação pública → recebimento → decisão de aprovação/rejeição**. Não foram criados e-mails de cobrança, lembrete de contribuição, confirmação de pagamento, alteração de plano ou entrega de benefício, pois esses eventos não fazem parte do fluxo de inscrição e precisam de regras próprias.
- A recuperação de senha e os convites de conta continuam usando os fluxos nativos do Supabase Auth já configurados.
- Nenhuma inscrição real, associado, pagamento ou conta foi criado/modificado durante esta implementação.
- A alteração de schema foi aplicada diretamente no projeto Supabase de desenvolvimento; ainda precisa ser registrada em migration versionada se o repositório passar a gerenciar migrations.

### Commits e validação
- Edge Function `send-application-decision`: versão 2.
- Commit de integração em `inscricoes-admin.js`: `6776ad4a3db4984d133bb583a24c9aba0eedd47d`.
- Commit de cache em `inscricoes-admin.html`: 948364facf6a3efcfd55af495a3f0aa4daf7e266.
- Documentação atualizada após consultar o SHA mais recente do arquivo.
- Validação estática do fluxo e confirmação de que as duas Edge Functions estão ativas. Ainda não foi realizado envio real nem ciclo funcional; o teste ponta a ponta será feito em conjunto, com dados fictícios controlados.


## 28. Aviso automático de brinde disponível para retirada (04/12/2026)

### Comportamento
- Foi implementado o único aviso de benefício aprovado para esta etapa: **brinde disponível para retirada**.
- O e-mail é disparado quando a diretoria confirma a chegada/disponibilidade do lote na tela `beneficios-admin.html`, isto é, na transição do status `awaiting_stock` para `available`. A liberação para fila de estoque (`awaiting_release` → `awaiting_stock`) não dispara e-mail, e o registro da entrega física (`available` → `delivered`) também não dispara.
- O destinatário é o associado e, quando informado, também o responsável legal, com endereços duplicados removidos.
- Remetente único: `Clube Ônix <socio@desbravadoresonix.com.br>`.
- O conteúdo informa o nome do brinde, número do associado e orienta procurar a diretoria para combinar a retirada. Não promete resposta por e-mail.

### Segurança e confiabilidade
- Edge Function `send-benefit-pickup`, versão 1, ativa, `verify_jwt=true`.
- Exige sessão Supabase válida e permissão `benefits.manage`; valida que o benefício está no status `available`.
- A tabela `member_benefits` recebeu `pickup_email_status`, `pickup_email_sent_at` e `pickup_email_error`, com estados `pending`, `sending`, `sent` e `failed`.
- A reivindicação atômica e o timestamp impedem envios duplicados; falhas ficam registradas para diagnóstico/reenvio operacional futuro.
- A atualização do status do benefício não é desfeita se o e-mail falhar. A interface informa que o status foi salvo, mas que o e-mail não foi enviado.

### Integração e validação
- `beneficios-admin.html` chama a Edge Function somente depois de salvar com sucesso a transição para `available`.
- Migration aplicada ao projeto de desenvolvimento `onix-portal`: `add_benefit_ready_email_tracking`.
- Commit da interface: bedfcbcff2e68fd6453d0dd854ae81b9ce0b7f41.
- A Edge Function foi implantada e o schema aplicado. Não foi feito envio real, pois não alteramos benefícios de associados existentes nem criamos dados de teste. O ciclo funcional deve ser validado com um benefício fictício controlado, conferindo o e-mail e os campos de auditoria.


## 29. Player de orientação na inscrição pública — 05/12/2026

- `socio.html`: incluído um player responsivo 16:9 dentro do modal de inscrição, antes dos campos do formulário.
- A área apresenta o título “Como participar do Sócio Desbravador”, orientação de que o vídeo é opcional e um estado visual “Vídeo em preparação”.
- O elemento HTML5 `video` já está preparado com controles, `playsinline` e carregamento sob demanda. Nenhum arquivo de vídeo foi incluído nem foi apontado um caminho inexistente; o player só poderá reproduzir conteúdo após receber o MP4 oficial.
- A implementação está na branch `main` do repositório de desenvolvimento. Nenhuma alteração foi feita no Supabase ou no domínio de produção.
- Validação estática do HTML/CSS; não foi realizado teste visual em navegador. Após a publicação, abrir o modal de inscrição e conferir o player em desktop e celular. Quando o MP4 for entregue, configurar o arquivo e remover a sobreposição de preparação.


## 30. Preparação do formulário público: 7me, termos, privacidade e comprovante — 05/12/2026

- `socio.html`: incluída a seção de pagamento com botão visual “Link do 7me será disponibilizado em breve”. O botão permanece sem destino e não abre URL genérica; aguarda o endereço oficial que será fornecido pelo usuário.
- `socio.html`: os links “condições de participação” e “aviso de privacidade” abrem janelas acessíveis no próprio formulário, com fechamento por botão, clique fora ou tecla Escape.
- Os textos exibidos são minutas operacionais e estão identificados como pendentes de revisão da diretoria antes da abertura pública do cadastro. Não constituem parecer jurídico.
- Incluído campo visual de comprovante com tipos pretendidos PDF/JPG/PNG/WEBP e limite informativo de 10 MB. O campo está desabilitado porque o fluxo de armazenamento privado, autorização de upload, registro do caminho e visualização administrativa ainda não foi implementado. Não se deve habilitar esse campo até concluir e validar essa integração.
- `inscricoes-public.js`: adicionados os controles de abertura/fechamento das janelas de termos e privacidade. Nenhum dado de formulário ou registro existente foi alterado.
- Cache do script público atualizado em `socio.html`.
- Commits: formulário `7b82164f6e581b2045b0805846d54b925f0d2608`; comportamento dos modais `13fd0b4b4bda3f8ab34ba27c0ad41710e44cde67`; atualização de cache registrada no commit retornado pelo GitHub nesta rodada.
- Nenhuma alteração foi feita no Supabase, em produção, nos registros de associados ou em inscrições existentes.
- Validação estática por leitura e substituição dos arquivos; não foi feito teste visual em navegador. Próximas etapas: receber URL oficial do 7me, revisar os textos com a diretoria e implementar o upload privado ponta a ponta com acesso restrito à diretoria.


### Correção estática do script de termos — 05/12/2026

- Revisão do conteúdo publicado identificou uma sequência literal de escape antes da declaração de `phoneInputs` em `inscricoes-public.js`. A sequência foi removida para manter o JavaScript sintaticamente válido.
- Commit corretivo: 0054de9c803ec93c2b5397c2b59ec5bb32d606a6.
- Validação por inspeção do trecho atualizado; ainda não houve execução em navegador.


### Reordenação das etapas do cadastro — 05/12/2026

- A pedido do usuário, a sequência do formulário público foi reorganizada para acompanhar o processo real do candidato: (1) dados pessoais, contato, nascimento, plano, camiseta e responsável legal quando aplicável; (2) vídeo opcional de orientação; (3) botão para acessar o 7me, ainda aguardando URL oficial; (4) campo de comprovante, atualmente desabilitado até a integração privada; (5) aceite das condições de participação e do aviso de privacidade; (6) envio da solicitação.
- O vídeo, o botão 7me, o campo de comprovante e os aceites agora ficam visualmente dentro do formulário, após os dados pessoais.
- Alterado somente `socio.html`; nenhum dado ou regra do Supabase foi modificado.
- Commit: `3a2c1d6699100f8019754d4d7d76785274c4d134`.
- Validação estática da ordem dos blocos; não houve teste visual em navegador. O campo de comprovante continua desabilitado até o fluxo seguro estar completo.


### Ajuste visual do aviso vazio no formulário mobile — 05/12/2026

- Pela captura enviada pelo usuário, a faixa amarela/alaranjada abaixo do botão “Enviar solicitação” era o contêiner `#demoMessage`, reservado para mensagens de sucesso ou erro, mas sem conteúdo no estado inicial.
- `socio.html`: adicionada regra `#demoMessage:empty{display:none!important}` para ocultar o contêiner enquanto estiver vazio. Quando o JavaScript inserir uma mensagem de retorno, o aviso volta a aparecer normalmente.
- Commit: 90de3373ed876d050265c348bf8686d1dd75fa1d.
- Correção CSS localizada; nenhum fluxo, dado ou configuração Supabase foi alterado. Validação estática; confirmar visualmente após a publicação e recarregar a página.


### Correção reforçada do aviso vazio no formulário — 05/12/2026

- O usuário informou que a faixa amarela continuava visível após a regra `:empty`. A causa exata não foi confirmada visualmente; para eliminar dependência do seletor `:empty`, foi adotado controle explícito.
- `socio.html`: `#demoMessage` inicia com o atributo `hidden` e recebe regra CSS explícita `#demoMessage[hidden]{display:none!important}`.
- `inscricoes-public.js`: o aviso só perde `hidden` quando uma validação, sucesso ou erro realmente define uma mensagem; ao iniciar nova tentativa, o conteúdo é limpo e o aviso é ocultado.
- Atualizada a versão de cache do script público para `20261205-aviso3`.
- Commits: HTML d3d32772d1e7736ae9c37475fc77d308f84dc220; JS `7a3864b61a378f2441c63ac3ecef1d9a66ac9a0e`.
- Não houve alterações no Supabase nem nos dados. A correção foi conferida estaticamente; não há sessão de navegador para confirmar visualmente nesta rodada.



## 31. Comprovante privado na inscrição — 05/12/2026

- Ambiente exclusivo de desenvolvimento: projeto Supabase `onix-portal` e GitHub Pages de testes. Produção e projeto Campori não foram alterados.
- Criado bucket privado `application-proofs`, limite de 10 MB, MIME PDF/JPEG/PNG/WEBP e sem políticas públicas de leitura/listagem.
- Adicionados metadados de comprovante em `applications` e RPC `prepare_application_proof_upload`, que registra hash SHA-256 de autorização temporária por inscrição pendente.
- Edge Function `upload-application-proof` valida autorização, situação pendente, tamanho e tipo; grava via service role e invalida token após vincular arquivo.
- Edge Function `view-application-proof` exige autenticação e permissão `applications.manage`; gera URL assinada válida por 120 segundos.
- O formulário passa a exigir o arquivo; o painel mostra ação de visualização e bloqueia aprovação sem comprovante.
- Nenhuma inscrição existente foi alterada, aprovada, rejeitada ou apagada. Nenhum e-mail foi enviado nem inscrição fictícia criada.
- Validação ponta a ponta em navegador ainda pendente. Inscrições antigas sem arquivo continuam sem comprovante e precisam ser regularizadas antes da aprovação.

## 32. Endurecimento do upload e visualização do comprovante — 05/12/2026

- Ambiente alterado exclusivamente: GitHub Pages de desenvolvimento e projeto Supabase `onix-portal` (`cqyvlwaupnuzduyjiasd`). Domínio de produção e projeto Campori permaneceram intocados.
- Edge Function `upload-application-proof` implantada como versão 2, mantendo `verify_jwt=false` porque a autorização do upload público é validada pelo token temporário de alta entropia, armazenado no banco apenas como hash.
- O servidor agora identifica PDF, JPEG, PNG e WEBP pela assinatura binária do arquivo, em vez de confiar apenas no MIME declarado pelo navegador. Também rejeita divergências entre MIME declarado e conteúdo, limita o token a 40–200 caracteres, sanitiza o nome armazenado, evita expor detalhes internos em erros HTTP e envia `Cache-Control: no-store`.
- CORS agora só devolve `Access-Control-Allow-Origin` para origens permitidas e rejeita origens informadas que não estejam na lista. Requisições sem cabeçalho Origin continuam possíveis para clientes não-browser, mas não recebem autorização CORS.
- `inscricoes-public.js`: adicionada conferência preliminar da assinatura do arquivo no navegador para dar retorno mais claro ao candidato. A validação do servidor permanece obrigatória e independente.
- `inscricoes-admin.js`: a aba de visualização é aberta de forma síncrona no clique, antes da chamada de rede, reduzindo bloqueios de pop-up; após obter URL assinada, a aba navega para o arquivo. Em caso de falha, a aba temporária é fechada.
- `inscricoes-admin.html`: cache atualizado para `inscricoes-admin.js?v=18-preview`.
- Commits: validação pública `76001d2cef3840b83a18bbdb451a8302211bc133`; visualização administrativa `7ff700a9cb6089bad42ca9933ea38e3a96484ea4`; cache administrativo `3de61c616fb5975150219f2d99903fc199780788`.
- Edge Function `upload-application-proof`: versão 2 ativa.
- Não foram criadas inscrições de teste, enviados e-mails, alterados comprovantes existentes ou executadas decisões administrativas.
- Validação realizada nesta rodada: implantação confirmada pelo Supabase e alterações registradas no GitHub. Teste ponta a ponta em navegador, celular e desktop continua pendente. A recuperação automática de uma inscrição quando o upload falha após a criação do protocolo ainda não foi implementada; requer fluxo seguro de retomada sem reutilizar autorização expirada nem permitir anexos por terceiros.

- `socio.html`: cache do script público atualizado para `inscricoes-public.js?v=20261205-assinatura1`, garantindo que a conferência preliminar de assinatura seja carregada junto com o formulário.


## 33. Conferência de versões responsivas e cache — 05/12/2026

- Conferida a branch `main` após as últimas alterações de comprovante. Os oito módulos administrativos/associado usam `onix-sidebar.css?v=9`, `onix-sidebar.js?v=10` e `onix-responsive.css?v=2`.
- Identificadas três páginas que ainda solicitavam a versão antiga do CSS responsivo: `central.html`, `consulta-associados.html` e `redefinir-senha.html`. As referências foram atualizadas para `onix-responsive.css?v=2`.
- Páginas públicas institucionais (`index.html`, `atividades.html`, `clube.html`, `contato.html` e `galeria.html`) usam `style.css` e `script.js`, com responsividade centralizada no CSS público.
- Todas as 17 páginas HTML da raiz possuem meta viewport.
- Esta rodada é uma correção de cache/consistência; não altera autenticação, permissões, dados, regras de negócio ou Supabase.
- Alterações na branch `main`:
  - `central.html`: commit `75ba1dbb3804fa0b5f2a145ab5fce2338726a13d`.
  - `consulta-associados.html`: commit `659f2abaaf8e2a65b42016e0e551fbf3df2a8b70`.
  - `redefinir-senha.html`: commit `2dbaa1612dfc645a3db256418c67987fe0f3203d`.
- Validação: leitura estática dos arquivos e conferência das referências. Ainda não houve teste visual em navegador/aparelho. Permanecem pendentes a inspeção visual em 360 px, 390 px, 768 px e desktop, além da verificação de tabelas, modais, menu e teclado virtual.


## 34. Início da frente do site público — 05/12/2026

- Nova frente de trabalho definida pelo usuário: deixar em segundo plano as pendências finais do módulo Sócio Desbravador (que permanece praticamente concluído, com vídeo/link oficial e testes finais pendentes) e concentrar o desenvolvimento no site público institucional e seus módulos.
- Páginas públicas identificadas na raiz: `index.html` (início), `clube.html` (O Clube), `atividades.html` (Atividades), `galeria.html` (Galeria) e `contato.html` (Contato). `socio.html` permanece como página pública própria do programa Sócio Desbravador.
- As páginas institucionais compartilham `style.css` e `script.js`; o cabeçalho/menu e o rodapé são repetidos diretamente nos HTMLs.
- Diagnóstico inicial: a identidade azul-marinho/dourado já está estabelecida; a página inicial ainda usa um visual ilustrativo no lugar de fotografia, a galeria contém blocos temporários sem fotos oficiais, e a página de atividades informa que a programação será publicada posteriormente. O contato atualmente direciona ao Instagram oficial.
- Não foram realizadas alterações de código nesta etapa. O diagnóstico é baseado em leitura estática dos arquivos atuais da branch `main`; não houve validação visual em navegador.
- Diretriz de execução: trabalhar primeiro na estrutura e experiência da página inicial e, depois, evoluir os módulos institucionais individualmente, preservando links e integração com o Sócio Desbravador. Solicitar/usar fotografias oficiais do clube quando disponíveis; não apresentar imagens ilustrativas como registros reais do clube.
- Ao concluir cada etapa, registrar arquivos, commits, validações e pendências neste documento. Manter todas as alterações restritas ao repositório/ambiente de desenvolvimento, sem mexer no domínio de produção ou no projeto Campori.


## 35. Redesign inicial da página pública — 05/12/2026

- Iniciada a implementação do site institucional com direção visual premium: azul-marinho, azul institucional e dourado, tipografia Inter, hierarquia editorial mais clara e blocos responsivos.
- `index.html`: reconstruída a página inicial com apresentação do Clube Ônix, história desde 2003, localização Vila Helena/Sorocaba-SP, propósito físico/mental/espiritual, serviço ao próximo e atalhos para os módulos institucionais e Sócio Desbravador.
- `style.css`: adicionados estilos isolados com prefixo `home-`/`pillar-` para a nova homepage, incluindo ajustes para telas menores. O CSS preexistente dos demais módulos foi preservado; a página `socio.html` não foi alterada.
- O conteúdo foi fundamentado no PDF institucional enviado pelo usuário (12 páginas): apresentação do clube e fundação (p. 3), objetivo (p. 4), missão (p. 5), compromisso com a pátria e o próximo (p. 6–7), aprimoramento físico, mental e espiritual (p. 8–9) e convite ao Sócio Desbravador (p. 11–12).
- Nesta primeira entrega, a área principal usa composição gráfica institucional em CSS, não fotografia de banco nem imagem fictícia apresentada como registro do clube. As fotografias do PDF ficam reservadas para a próxima etapa de integração de mídia/galeria, com otimização e inclusão dos arquivos originais no repositório.
- Commits:
  - `index.html`: `258999b89be8641205e01f423c33858aaf7cf3ba`.
  - `style.css`: `6dcbe6e865d831eac8ce4cb13f9029a94d7a3891`.
- Validação realizada: leitura estática do HTML/CSS e conferência de que os novos estilos possuem regras responsivas para desktop/tablet/mobile. Não foi executado teste visual real em Chrome nesta etapa.
- Próximos passos: integrar fotografias originais do PDF ao repositório; revisar visual da homepage em celular e desktop; depois aplicar o padrão aprovado às páginas O Clube, Atividades, Galeria e Contato. Preservar `socio.html`, Supabase e o domínio de produção.


## 36. Integração inicial de fotografia oficial — 05/12/2026

- Publicada em `assets/fotos/equipe.jpg` uma fotografia extraída da página 3 do PDF institucional enviado pelo usuário, otimizada para web (JPEG, 320 px no maior lado, aproximadamente 7,7 KB).
- `galeria.html`: substituídos os blocos ilustrativos por uma fotografia real do clube, com legenda e texto de origem.
- `clube.html`: adicionada uma seção editorial com a mesma fotografia institucional e texto de apoio.
- Não houve alteração em `socio.html`, no Supabase, no site do Campori ou no domínio de produção.
- Validação: HTML conferido por substituição controlada e caminhos relativos apontam para o arquivo publicado. A imagem está versionada no repositório. Ainda falta inspeção visual real no Chrome/celular e, idealmente, trocar a versão compacta por uma resolução maior.
- Próxima etapa: incorporar outras fotografias do PDF em tamanhos adequados e completar a padronização visual das páginas institucionais.


## 37. Fotografia na página inicial — 05/12/2026

- `index.html`: integrada a fotografia institucional publicada em `assets/fotos/equipe.jpg` à composição principal da página inicial, mantendo o tratamento visual azul-marinho/dourado e o texto de identidade do clube.
- `style.css`: adicionados estilos para enquadramento responsivo, sobreposição escura para legibilidade e ajuste de altura em telas menores.
- Commit desta etapa: a fotografia e as páginas O Clube/Galeria foram publicadas no commit anterior; esta atualização completa a presença da fotografia na homepage.
- Validação: revisão estática do caminho relativo da imagem e dos seletores CSS. Não foi executado teste visual automatizado ou inspeção no Chrome.


## 38. Ajuste de composição da homepage em celular — 05/12/2026

- Corrigida a apresentação do cartão fotográfico em telas de até 700 px: removida a grande letra Ô sobre a foto, que competia com a imagem e o texto; ornamentos orbitais foram suavizados.
- Reposicionado o selo de 23 anos para o topo direito, separado da legenda inferior, evitando sobreposição.
- Reduzida e ajustada a tipografia da legenda e melhorado o enquadramento/contraste da foto.
- Mantidos os elementos da identidade institucional e a composição desktop.
- Validação: revisão estática dos seletores e breakpoints. O usuário forneceu captura de tela real do Chrome Android, que evidenciou a sobreposição. Após publicar, solicitar nova conferência visual no mesmo aparelho.


- Correção complementar após inspeção da captura: removida sequência literal "\\n" que aparecia como caractere solto antes da imagem na marcação da homepage.


## 38. Refinamento visual mobile da página inicial — 05/12/2026

- Corrigida a marcação HTML da área da fotografia: removido texto literal `\\n` que havia sido inserido junto ao elemento de imagem.
- Reestruturado o bloco visual da homepage: fotografia documental em cartão 4:3, legenda e selo de 23 anos em uma faixa separada abaixo da foto.
- Removidos da fotografia o monograma gigante, órbitas decorativas e sobreposições que competiam com o registro real e prejudicavam a leitura em celular.
- Ajustadas tipografia, largura do título, espaçamentos, botões, legenda, selo e comportamento em telas estreitas (incluindo viewport até 380 px).
- Cache-busting do CSS atualizado para `20261205-mobile3`.
- Escopo preservado: apenas `index.html`, `style.css` e esta documentação; sem alterações no Sócio Desbravador, Supabase, Campori ou domínio de produção.
- Validação realizada por inspeção estática da marcação e das regras responsivas. A validação visual final depende de abrir a página no Chrome em aparelho real.


## 39. Idade do clube e ano atualizados automaticamente — 05/12/2026

- `script.js`: adicionada rotina para calcular a idade do Clube Ônix usando 2003 como ano de fundação e o ano corrente do navegador (`new Date().getFullYear()`).
- `index.html`: selo da fotografia e indicador de história passaram a usar `data-club-age`; os textos de ano da página inicial e do rodapé passaram a usar `data-current-year`.
- Resultado esperado: 23 anos em 2026, 24 em 2027, 25 em 2028 etc., sem edição manual anual. A idade considera a diferença entre o ano corrente e 2003, não o dia/mês de aniversário.
- Cache-busting do script atualizado para `20261205-age1`.
- Validação estática: conferidos os marcadores nos dois pontos de idade, no ano da seção e no rodapé. Não foi realizado teste automatizado em navegador.
- Escopo limitado a homepage, script geral e documentação. Nenhuma alteração em Sócio Desbravador, Supabase, Campori ou domínio de produção.


## 40. Botão de retorno entre módulos — 05/12/2026

- `onix-sidebar.js`: adicionado botão “← Voltar” no cabeçalho compartilhado dos módulos que usam a navegação lateral.
- Comportamento: retorna à página interna anterior quando ela pertence ao mesmo site; se o módulo foi aberto diretamente, direciona ao primeiro item de navegação permitido que não seja a página atual; como último fallback, abre o painel inicial.
- `onix-sidebar.css`: estilo do botão alinhado ao cabeçalho azul, com destaque dourado na seta, estados hover/foco e adaptação para celular.
- A implementação é compartilhada: não exige inserir o botão manualmente em cada módulo. O menu lateral continua disponível.
- Validação estática: verificados os seletores do cabeçalho, a inserção antes do breadcrumb e a lógica de fallback. Não houve teste visual em navegador real.
- Escopo: somente navegação compartilhada e documentação; sem alterações de dados, permissões, Supabase, módulo Sócio ou site público.


- Complemento da etapa 40: referências de cache da sidebar padronizadas para `onix-sidebar.js?v=11` e `onix-sidebar.css?v=10` em todas as páginas HTML administrativas/associado que carregam esses recursos, para que os navegadores baixem a versão com o botão de retorno.


## 41. Botão Voltar na navegação pública — 05/12/2026

- Correção de escopo: a solicitação de retorno era para a área pública/institucional do site, não para os módulos administrativos do Sócio Desbravador. O link anterior para `master-dashboard.html` levava ao ambiente administrativo e não era o destino correto para validar a área pública.
- Adicionado botão `← Voltar` nos cabeçalhos públicos de `clube.html`, `atividades.html`, `socio.html`, `galeria.html` e `contato.html`.
- O botão retorna à página anterior quando ela pertence ao mesmo domínio; quando a página é aberta diretamente ou o histórico anterior é externo, retorna a `index.html` pública.
- `style.css`: estilos responsivos para o botão; em telas estreitas fica somente o ícone para preservar o espaço do cabeçalho.
- `script.js`: lógica compartilhada de retorno. Cache atualizado para `publicback1` nas páginas públicas, incluindo a homepage.
- Não foram alterados os módulos administrativos, permissões, dados do Supabase ou o site do Campori nesta etapa.
- Validação estática: conferidos os cinco botões, os seletores CSS e o fallback para a homepage. A inspeção visual em Chrome ainda depende de teste no aparelho.


## 42. Acabamento visual da área pública — 05/12/2026

- Refinada a navegação pública: botão “← Voltar” agora aparece com ícone em círculo, texto visível também em telas estreitas e aparência de controle premium; menu mobile reorganizado em painel branco suspenso.
- Padronizados cabeçalhos e heróis das páginas públicas, com fundo azul profundo, tipografia editorial, espaçamentos e contraste.
- Refinadas as páginas O Clube, Atividades, Galeria e Contato: cartões com profundidade e interação discreta, foto com legenda integrada, seção de contato com hierarquia visual e rodapés alinhados.
- Ajustado o layout para desktop, tablet e celulares até 360 px.
- A idade e o ano de fundação na página O Clube agora usam os mesmos marcadores dinâmicos da homepage; rodapés públicos passaram a exibir o ano corrente quando aplicável.
- Atualizado cache CSS/JS para `public-polish2` nas páginas públicas.
- Não alterados os módulos administrativos, banco/Supabase, conteúdo operacional do Sócio, nem o site do Campori.
- Validação: revisão estática dos seletores, HTML e breakpoints. Não houve inspeção visual em navegador real; recomenda-se conferir no Chrome Android após publicação.


## 43. Refinamento do selo “23 anos de história” — 05/12/2026

- `index.html`: atualizado o identificador de cache do CSS para `public-polish3`.
- `style.css`: refinada a composição do selo de idade na homepage; o número recebe largura mínima, alinhamento central, espaçamento de caracteres mais equilibrado e peso tipográfico ligeiramente menor. A legenda foi ajustada para manter proporção e leitura.
- Aplicado ajuste específico para celular, preservando o selo compacto sem deformar o número.
- Escopo restrito à homepage e ao CSS público. Não foram alterados o Sócio Desbravador administrativo, Supabase, Campori ou domínio de produção.
- Validação: alteração conferida estaticamente no CSS e no HTML; ainda depende de conferência visual no Chrome do usuário.


## 44. Nova página pública “Faça Acontecer” — 06/12/2026

- Criada a página pública `iniciativas.html`, com o nome “Faça Acontecer”, para concentrar a divulgação da iniciativa de arrecadação que estiver ativa no momento.
- Adicionado um único link “Faça Acontecer” à navegação das seis páginas públicas: Início, O Clube, Atividades, Sócio Desbravador, Galeria e Contato.
- A página apresenta o propósito das campanhas, um espaço de destaque para a próxima iniciativa e direcionamento ao Instagram oficial do clube.
- Como nenhuma campanha específica foi definida nesta etapa, a página não anuncia feijoada, parmegiana, datas, preços, formas de pagamento ou retirada. O espaço informa que os detalhes serão publicados quando a próxima ação estiver definida.
- Adicionados estilos próprios e responsivos ao `style.css`; cache-busting atualizado para `public-polish4` nas páginas públicas.
- Escopo: somente páginas institucionais públicas, CSS público e esta documentação. Preservados os formulários e scripts do Sócio Desbravador, os módulos administrativos, o Supabase, o site do Campori e o domínio de produção.
- Validação: conferência estática dos links de navegação, marcação da nova página e regras de responsividade. Não foi realizado teste visual em navegador real.


## 45. Renomeação da área pública para Campanha Ônix (06/12/2026)

- A página pública antes chamada “Faça Acontecer” foi renomeada para **Campanha Ônix**.
- Criada a nova rota `campanha-onix.html`, preservando o layout e o conteúdo institucional provisório da página anterior.
- Atualizados os links de navegação em `index.html`, `clube.html`, `atividades.html`, `socio.html`, `galeria.html` e `contato.html` para apontar para `campanha-onix.html` e exibir o nome “Campanha Ônix”.
- `iniciativas.html` foi mantida como redirecionamento para a nova rota, evitando links antigos quebrados.
- **Ainda não implementado nesta etapa:** autenticação exclusiva da equipe da Campanha Ônix, cadastro de usuários pelo responsável, banco de dados de campanhas/pedidos, formulário público de pedidos, preparação, rotas, retiradas e integração com Spoke. Esses recursos exigem desenho e validação de autenticação/RLS e serão implementados isoladamente, sem reutilizar permissões da diretoria nem alterar os fluxos do Sócio Desbravador.
- A página continua sem datas, produtos, valores, endereço de retirada ou campanha ativa fictícios.
- Validação realizada: leitura do conteúdo e atualização dos seis links no GitHub; não foi executado teste visual em navegador.


## 46. Fundação do módulo Campanha Ônix no Supabase existente (06/12/2026)

- Decisão do usuário: manter a Campanha Ônix no projeto Supabase existente `cqyvlwaupnuzduyjiasd`, sem criar outro projeto.
- O banco atual está ativo e já possui estruturas do Sócio Desbravador. A implementação da Campanha usa tabelas próprias com prefixo `campaign_`, sem reutilizar as tabelas de permissões da diretoria.
- Criadas seis tabelas: `campaign_staff`, `campaigns`, `campaign_products`, `campaign_orders`, `campaign_order_items` e `campaign_order_events`.
- Estrutura inicial cobre equipe autorizada e seus papéis, campanhas e período de pedidos, produtos/preços, pedidos, itens com preço registrado no momento da compra e histórico de eventos/status.
- A campanha permite configurar um único endereço de retirada por campanha. Os pedidos distinguem entrega e retirada; endereço de entrega é obrigatório para entrega e não é gravado como endereço de entrega para retirada.
- RLS ativado nas seis tabelas. O acesso autenticado depende de registro ativo em `campaign_staff`; somente o papel `admin` gerencia a equipe. A função auxiliar de autorização não pode ser executada por `anon`.
- Nenhum usuário foi automaticamente autorizado. Nenhum pedido, produto, campanha ou endereço fictício foi cadastrado.
- Nenhum fluxo existente do Sócio Desbravador, diretoria, Campori ou domínio de produção foi alterado.
- Migração versionada no repositório: `supabase/migrations/20261207003227_create_campaign_onix_foundation.sql`.
- Verificação no banco: as seis tabelas existem com RLS habilitado; consulta de privilégios confirmou `anon_can_execute=false` e `authenticated_can_execute=true` para a função auxiliar.
- Os avisos gerais do Security Advisor incluem diversas funções SECURITY DEFINER preexistentes no portal; não foram alteradas nesta etapa por estarem fora do escopo. A função auxiliar nova foi corrigida para não ser executável anonimamente.
- **Ainda pendente:** cadastro inicial do administrador da Campanha, fluxo seguro para o administrador convidar usuários, formulário público de pedidos com cálculo no servidor e bloqueio automático por prazo, telas de gestão (pedidos/preparação/entregas/retiradas/equipe/painel), exportação para Spoke e testes de ponta a ponta.
- Observação de autenticação: no mesmo projeto Supabase, cada e-mail representa uma identidade Auth única. O isolamento é feito por autorização específica na tabela `campaign_staff`; não há segunda senha independente para o mesmo e-mail.
- Validação: banco verificado por consultas SQL; não houve teste funcional de login, pedido ou navegador nesta etapa.


## 47. Primeiro acesso restrito da Campanha Ônix (06/12/2026)

- Criada a página independente `campanha-acesso.html` para autenticação da equipe, usando o cliente Supabase já adotado pelo portal e a chave pública do projeto. A senha é enviada diretamente ao Supabase Auth pelo SDK; não é armazenada nem registrada pelo portal.
- Adicionado no rodapé da página pública da Campanha Ônix um link discreto “Acesso da equipe”.
- Verificação administrativa no banco confirmou que `brunovalim74@gmail.com` já possui identidade Auth e endereço de e-mail confirmado no projeto, mas ainda não havia nenhum integrante nem administrador cadastrado em `campaign_staff`.
- Implantada a Edge Function `campaign-bootstrap-admin` com verificação JWT obrigatória. Ela valida a sessão no Auth, confere o e-mail exato permitido e a confirmação do e-mail, e só cria o primeiro registro `admin` se a equipe ainda estiver vazia. A função não aceita um e-mail informado pelo navegador como prova de identidade e não permite que outro usuário reivindique o primeiro acesso.
- O bootstrap é de uso único: se já existir qualquer integrante na equipe, a função não concede um novo primeiro administrador. A administração futura da equipe deverá ocorrer por fluxo autenticado de administrador.
- A conta Auth existente não foi alterada, nenhuma senha foi criada ou redefinida e nenhum administrador foi inserido manualmente. O primeiro registro será criado somente depois que o titular entrar com suas credenciais e a função validar a sessão.
- A página informa que a autenticação está pronta, mas o painel de gestão ainda será conectado na próxima etapa.
- Escopo preservado: nenhuma tabela, permissão ou fluxo do Sócio Desbravador/diretoria foi alterado; nenhum dado do Campori ou do domínio de produção foi tocado.
- Validação realizada: consulta SQL confirmou existência e confirmação do e-mail e ausência de registros em `campaign_staff`; a Edge Function foi implantada e consta como `ACTIVE` com `verify_jwt=true`; página de acesso publicada no GitHub Pages. Não foi possível executar login de ponta a ponta nem conferir a interface em Chrome, pois isso exige a senha do titular e teste real no navegador.
- Próxima etapa: testar o primeiro acesso com o titular, construir o painel restrito e o cadastro/invite de usuários autorizados, sem conceder acesso automático à diretoria.

## 48. Campanha Ônix — painel, equipe e pedidos públicos

Implementado em 07/12/2026 UTC:

- `campanha-admin.html`: painel administrativo separado, protegido por sessão Supabase e registro ativo em `campaign_staff`.
- Login em `campanha-acesso.html` agora redireciona ao painel quando a pessoa já está autorizada ou após o bootstrap inicial.
- Painel inclui resumo, cadastro/edição de campanhas, produtos, listagem de pedidos, atualização de status e pagamento, listas de preparação, entregas e retiradas.
- Retirada usa o endereço único configurado na campanha.
- Exportação CSV de pedidos de entrega para importação/organização em ferramenta de rotas. Não há integração API com Spoke confirmada.
- Gestão da equipe no painel (somente admin): Edge Function `campaign-manage-staff`, `verify_jwt=true`. Admin pode cadastrar pessoas por e-mail e papel operacional (manager, preparation, delivery, operator), ativar/inativar acesso. Se o e-mail já existe, vincula o mesmo usuário Auth; se não existe, envia convite.
- Formulário público adicionado a `campanha-onix.html`: carrega somente campanha publicada e aberta, produtos ativos, calcula valores no servidor e registra pedido via Edge Function `campaign-public-order` (`verify_jwt=false`, validação de origem, janela da campanha, itens e quantidades). O navegador nunca envia preço confiável; o servidor consulta o catálogo e calcula total.
- Políticas de leitura pública permitem somente consultar campanhas abertas/publicadas e seus produtos ativos. Escrita pública em pedidos não foi liberada diretamente no Data API; o registro passa pela Edge Function com service role.
- Migração aplicada no Supabase e versionada no repositório: `supabase/migrations/20261207010000_campaign_public_order_and_staff_read.sql`.
- Verificação SQL: 1 membro ativo da equipe, 1 administrador ativo, 2 políticas adicionais de leitura da equipe e 0 campanhas/0 pedidos existentes no momento da verificação.
- Edge Functions ativas: `campaign-bootstrap-admin` v2, `campaign-manage-staff` v1 e `campaign-public-order` v1.


- Migração adicional aplicada e versionada: `supabase/migrations/20261207011000_campaign_team_assignment_read.sql`, para permitir leitura da lista de equipe ativa pelos perfis operacionais no fluxo de atribuição.

### Pendências antes de abrir a campanha ao público

1. Criar a primeira campanha real com título, descrição, datas, produtos/preços e endereço/instruções de retirada definidos pelo clube.
2. Confirmar forma de pagamento, instruções de entrega, taxa (se houver) e regras comerciais antes de publicar; nenhum desses dados foi presumido.
3. Completar cadastro manual de pedidos e atribuição de entregadores/rotas no painel (a exportação CSV já está disponível).
4. Testar login, permissões de cada papel, convite de usuário, pedido público, encerramento automático por data, edição de status e exportação CSV em navegador real.
5. Adicionar proteção anti-spam/rate limit ao endpoint público e política de privacidade/consentimento para os dados de contato/endereço.
6. Fazer teste visual em celular e desktop. Ainda não foi executado teste real em navegador nesta etapa.

Não há campanhas nem pedidos de produção cadastrados. Nenhum módulo do Sócio Desbravador, diretoria ou Campori foi alterado.

## 49. Correção de inicialização do painel

Em 07/12/2026, corrigido erro de sintaxe no final de `campanha-admin.html`: uma declaração duplicada/recursiva de `$` impedia a execução de todo o script, deixando a interface presa em “Verificando autorização...”. A declaração incorreta foi removida e o painel foi publicado no commit `2d52c6211ea67ba16d8e345192a4f83ab8190ee6`. É necessário recarregar a página no navegador para buscar a versão atualizada. Ainda não foi possível executar teste visual/autenticado em navegador real.


## 50. Ajuste visual do painel administrativo em celular

Em 07/12/2026, corrigida a sobreposição/estreitamento dos cards no painel `campanha-admin.html`. A causa era a reutilização global da classe `.panel` do site, originalmente dimensionada como janela modal (largura limitada, altura máxima e overflow), herdada pelos cards do painel. Foram adicionados estilos escopados em `.admin-shell` para restaurar largura total, altura natural, fluxo vertical e grade responsiva de indicadores. Commit: `28fa87862fedb8b30e9b040ef47425c3f3f2e8de`. Requer recarregar a página; ainda não houve validação visual em navegador real após a alteração.


## 51. Exportação de vendas e limpeza separada de campanha

Em 07/12/2026:
- Painel de pedidos recebeu botão **Baixar planilha de vendas**. Exporta CSV compatível com Excel, filtrado pela campanha selecionada, com dados do pedido, cliente/contato, produto/quantidade/preço, total, entrega/retirada, endereço, pagamento, status e observações.
- Botão **Apagar vendas desta campanha** exclui pedidos e, pelas relações `ON DELETE CASCADE`, seus itens e eventos/histórico; mantém a campanha e o produto. Exige confirmação e só aparece para administrador.
- Botão independente **Apagar campanha** remove a campanha e o produto associado (relação em cascata). Só fica disponível para administrador e bloqueia a exclusão enquanto houver pedidos; a orientação é exportar a planilha e apagar vendas primeiro.
- Verificado no Supabase que `campaign_orders` possui política de DELETE apenas para `admin`. A política ampla anterior de campanhas foi substituída por políticas separadas de insert/update e DELETE apenas para `admin`, evitando que gerente/operador exclua campanhas via API.
- O cadastro da equipe permanece intacto.
- Nenhuma exclusão foi executada; nenhum dado de campanha foi apagado.


## 52. Refinamento visual mobile do painel

Em 07/12/2026, aplicado redesign visual responsivo em `campanha-admin.html`: cabeçalho refinado, tipografia e espaçamentos, navegação horizontal com rolagem, cartões e indicadores com hierarquia visual, formulários com foco acessível, botões e cartões de pedido mais consistentes, e ajustes específicos para telas pequenas. O painel continua exibindo o nome cadastrado e o e-mail da sessão no texto de boas-vindas (`staff.full_name` e `user.email`); não houve alteração de identidade, e-mail ou senha. Commit: `b1db6367b711f4b33a3eacaf4f4b65193c53dc6a`. Não foi realizado teste visual em aparelho físico.


## 53. Simplificação do fluxo de pedidos, rotas e retiradas (07/12/2026)

- A operação foi simplificada conforme decisão do clube: removida a aba **Preparação**. O fluxo passa a ser **Pedidos → Entregas ou Retiradas → Concluídos**.
- A aba **Pedidos** continua exibindo todos os pedidos e a modalidade escolhida pelo cliente (entrega ou retirada).
- A aba **Entregas** mostra somente pedidos de entrega ainda pendentes, da campanha selecionada. Cada pedido agora permite registrar um nome/identificador de rota; esse dado fica salvo no campo `campaign_orders.delivery_route`.
- O botão de exportação gera CSV para importar manualmente no **Spoke Route Planner (Circuit)**, incluindo a rota atribuída e os dados necessários dos endereços.
- A aba **Retiradas** mostra somente pedidos de retirada pendentes e oferece confirmação direta quando o cliente retirar.
- Na aba **Entregas**, a equipe pode confirmar manualmente quando o entregador concluir a entrega. O pedido recebe status `delivered` e um evento de histórico; na retirada, recebe `picked_up`.
- Migração aplicada no Supabase: `campaign_orders.delivery_route` (texto, opcional). Nenhum pedido existente foi alterado.
- **Limite da integração Spoke:** o aplicativo identificado pelo usuário é o Spoke Route Planner, não o Spoke Dispatch. A documentação pública consultada indica que Route Planner permite planejar/otimizar as paradas, mas não confirma retorno de status via API/webhook para sincronizar entregas concluídas com o nosso site. Portanto, nesta etapa, a integração é por exportação CSV de ida; a confirmação no site é manual. Não foi prometida nem implementada sincronização automática.
- Referências consultadas: página do Spoke sobre a distinção Route Planner/Dispatch e documentação independente de integração que descreve o fluxo CSV unidirecional e ausência de retorno de status. Ver conversa de 07/12/2026.
- Validação estática: confirmada remoção da aba e da renderização de preparação, filtro de entregas/retiradas pela campanha selecionada, campo de rota no CSV e botões de confirmação. Commit do painel: `bf4e88f72b438f5a4f3dc6933d59f404e0cec5a6`.
- Não foi realizado teste visual/autenticado em navegador real. Nenhuma alteração em Sócio Desbravador, diretoria, Campori ou domínio de produção.

## 54. Operação própria de entregadores, atribuição e mapa (07/12/2026)

- Decisão do usuário: cada entregador recebe uma rota fixa atribuída pelo administrador; o administrador também cadastra o nome e e-mail de cada entregador na aba Equipe.
- Banco/Supabase:
  - Reutilizado campaign_orders.assigned_to, que já existia, para associar o pedido ao usuário da equipe.
  - Migração campaign_driver_assigned_orders_and_confirmation: pedidos do papel delivery passaram a ser visíveis somente quando assigned_to = auth.uid() e forem de entrega; leitura de pedidos completos continua restrita aos demais papéis operacionais autorizados.
  - A confirmação pelo entregador usa RPC campaign_driver_complete_delivery(uuid), que valida papel ativo, responsável e modalidade, marca o pedido como delivered e registra evento no histórico de forma atômica. A função não permite confirmar pedido de outro entregador.
  - Eventos operacionais visíveis ao entregador são limitados aos pedidos atribuídos; inserção de eventos operacionais comuns não é concedida ao papel delivery.
  - Migração campaign_admin_only_delivery_assignment: trigger impede que gerente, operador ou entregador altere assigned_to; somente admin pode atribuir/re-atribuir entregadores.
- Interface:
  - Criada campanha-entregador.html, área mobile dedicada que lista somente pedidos atribuídos ao usuário autenticado, mostra endereço/contato/referências, oferece navegação externa no Google Maps e Waze e botão de confirmação.
  - Após confirmação, o pedido some da lista pendente e o próximo aparece; o resumo mostra entregas concluídas/total.
  - A tela atualiza a lista a cada 15 segundos para refletir novas atribuições e confirmações.
  - Login em campanha-acesso.html direciona automaticamente o papel delivery para a tela do entregador; os demais papéis seguem para o painel administrativo. Acesso direto de um entregador ao painel administrativo também redireciona para a tela própria.
  - Na aba Entregas do painel, administrador pode atribuir cada pedido a um entregador ativo com papel Entregas. Controles de atribuição ficam ocultos para outros papéis.
  - Adicionado mapa Leaflet/OpenStreetMap dos endereços pendentes, com marcadores e identificação do pedido/responsável. Para posicionar os pontos, os endereços são consultados no serviço público Nominatim/OpenStreetMap; a interface informa essa transferência ao administrador. Geocodificação é sequencial com intervalo para respeitar limites do serviço.
- Equipe: o formulário existente já aceita nome, e-mail e papel Entregas; a Edge Function campaign-manage-staff continua responsável pelo convite/vínculo da identidade Auth. Contas já existentes mantêm a mesma identidade e senha; novos e-mails recebem convite conforme o fluxo já implantado.
- Arquivos publicados: campanha-admin.html, campanha-acesso.html, campanha-entregador.html e esta documentação.
- Validação técnica: migrações aplicadas com sucesso; scripts JavaScript inline dos três HTMLs passaram por validação de sintaxe; conferidos estaticamente os controles de atribuição, redirecionamento por papel, mapa e RPC.
- Limites ainda não validados: não foi feito login real de uma conta entregador, atribuição real, teste de confirmação no navegador, nem inspeção visual em celular/desktop. Também não foi validada a precisão do geocodificador para endereços reais de Sorocaba. O mapa depende de serviço externo OpenStreetMap/Nominatim e conexão com a internet.
- Nenhum pedido foi atribuído ou confirmado nesta implementação. Nenhuma senha foi criada/alterada. Módulos do Sócio Desbravador, diretoria, Campori e domínio de produção permaneceram intocados.


## 55. Datas da operação, cadastro direto da equipe e publicação de campanha (07/12/2026)

- Adicionadas as colunas `campaigns.delivery_date` e `campaigns.pickup_date` (tipo date, opcionais) via migração `campaign_delivery_and_pickup_dates`.
- Formulário de campanha agora permite definir separadamente o dia das entregas e o dia das retiradas; ao editar, os valores existentes são carregados. A página pública exibe cada data junto à modalidade correspondente.
- Corrigido o preenchimento de campos datetime-local ao editar campanha: conversão agora respeita o fuso local, evitando deslocamento de horário na edição.
- Aba Equipe agora pede nome, e-mail, senha e função. A Edge Function `campaign-manage-staff` foi atualizada:
  - Novo e-mail: cria usuário Auth diretamente com a senha informada e `email_confirm=true`, sem fluxo de convite/validação por e-mail.
  - E-mail já cadastrado: vincula a conta existente, confirma o e-mail se necessário e mantém a senha atual, sem redefini-la.
  - A autorização de acesso à Campanha Ônix continua independente das permissões da diretoria.
- Causa identificada para a campanha teste não aparecer: registro `Testeee 001` estava com `is_published=true`, janela de pedidos válida e um produto ativo, porém o status era `draft`. Tanto a política pública do banco quanto a consulta da página exigem status `open`. O formulário agora deixa “Recebendo pedidos” pré-selecionado para novas campanhas e explica os três requisitos de publicação: status aberto, visibilidade pública e ao menos um produto ativo.
- A campanha de teste foi alterada para `open` para permitir a verificação pública. Nenhum pedido foi criado ou alterado.
- Observação de segurança: a senha só transita da tela administrativa para a Edge Function autenticada e é enviada diretamente ao Supabase Auth; não é gravada em `campaign_staff` nem exibida novamente.

- Revisão adicional: exportação CSV do painel protege campos textuais iniciados por `=`, `+`, `-` ou `@` para evitar execução involuntária de fórmulas ao abrir a planilha. Scripts inline dos quatro HTMLs principais passaram novamente pela validação sintática. Alertas de SECURITY DEFINER e políticas RLS múltiplas encontrados pelo Advisor pertencem a objetos gerais/antigos do projeto e não foram alterados nesta revisão para evitar impacto nos módulos já existentes.


## 56. Isolamento da Campanha Ônix em projeto Supabase próprio (07/12/2026)

- Criado o projeto Supabase gratuito `onix-campanha-auth`, ref `fbpfqqkrqjcwfinslrai`, região `sa-east-1`, status conferido como `ACTIVE_HEALTHY`. O projeto antigo `cqyvlwaupnuzduyjiasd` permanece dedicado aos módulos existentes do portal.
- Criado no projeto novo o esquema exclusivo da campanha: `campaign_staff`, `campaigns`, `campaign_products`, `campaign_orders`, `campaign_order_items`, `campaign_order_events`; políticas RLS, função de autorização por papel, proteção da atribuição de entregas e RPC de confirmação do entregador.
- Transferidos os registros existentes de campanha e produto (1 campanha e 1 produto). Não havia pedidos nem itens/eventos a transferir. As contas antigas de equipe não foram copiadas porque seus IDs pertencem ao Auth do projeto antigo; as pessoas da equipe deverão ser cadastradas novamente pelo novo administrador.
- Implantadas no projeto novo as Edge Functions `campaign-public-order` e `campaign-manage-staff`. Ambas estão ativas. O gerenciamento de equipe agora cria identidades exclusivamente no Auth do projeto da campanha, sem compartilhar senhas ou contas do Sócio/Diretoria.
- Atualizadas as páginas `campanha-onix.html`, `campanha-admin.html`, `campanha-acesso.html` e `campanha-entregador.html` para usar o URL e a chave pública do projeto novo. O restante do portal continua apontando ao projeto original.
- Unificada a data operacional em `campaigns.event_date`; o formulário de campanha agora usa um único campo “Dia da ação (entregas e retiradas)”. O banco novo não possui os antigos campos separados. A página pública exibe essa data única.
- **Bloqueio pendente de primeiro acesso:** a criação administrativa inicial da conta `brunovalim74@gmail.com` não foi concluída. A tentativa de implantar a função privilegiada de bootstrap e a função SQL que criaria diretamente uma identidade em `auth.users` foi bloqueada pelas salvaguardas da plataforma. Não foi criada conta, senha ou sessão. Não divulgar o código temporário gerado para bootstrap até existir um fluxo seguro e autorizado para consumi-lo.
- Consequentemente, a separação de banco e funções está implantada, mas o acesso operacional ainda não está liberado. Não cadastrar equipe nem testar pedidos reais até concluir o primeiro administrador.
- Validações realizadas: status do novo projeto; existência das seis tabelas; transferência de 1 campanha e 1 produto; implantação ativa das duas funções; conferência estática de que as quatro páginas da campanha apontam ao projeto novo e de que não mantêm referência ao projeto antigo; inspeção dos campos da tabela `campaigns`.
- Ainda não realizados: criação/login do primeiro administrador, teste funcional de criação de membro da equipe, pedido público, atribuição/confirmacão de entrega, confirmação de retirada e inspeção visual em navegador. Não afirmar esses testes como concluídos.
- O projeto antigo, seus dados de equipe, autenticação e módulos do Sócio/Diretoria não foram alterados nesta fase. Campori e domínio de produção permaneceram intocados.


## 57. Refinamento visual da edição de rotas (08/12/2026)

- Ajustada a apresentação do formulário expandido de edição de rota em `campanha-admin.html`.
- Campos de nome da rota e entregador receberam melhor hierarquia visual, espaçamento e altura consistente.
- Pedidos disponíveis para manter/adicionar à rota agora usam cartões em grade com checkbox em coluna própria, texto ocupando toda a largura restante e quantidade de unidades em destaque. Isso corrige a quebra estreita do conteúdo observada na captura enviada pelo usuário.
- Cartões selecionados têm estado visual destacado; os cartões também têm estado de foco por mouse/hover mais claro.
- Ações de salvar/cancelar, cartões de rotas e detalhes receberam acabamento e adaptação para celular (duas colunas em telas maiores, uma coluna em telas pequenas e botões empilhados em larguras muito estreitas).
- Alteração somente visual: não foram modificadas regras de atribuição, ordenação, persistência, entregas ou cancelamento de rotas.
- Commit: `64bbb04178bb3575c28495895c31e9db629d36c0`.
- Validação realizada nesta etapa: substituição do bloco CSS existente confirmada no arquivo atual e commit publicado na branch `main`. Não houve teste visual em navegador real nem teste funcional autenticado; após atualizar, fazer Ctrl+F5 e conferir desktop e celular.


## 58. Endereço completo nas rotas e observações compartilhadas entre Pedidos/Entregas (08/12/2026)

- Em `campanha-admin.html`, criada a função `fullDeliveryAddress()` para compor o endereço de entrega com logradouro/endereço, complemento, bairro, cidade, UF, país e referência; CEP é exibido quando o campo estiver disponível. A UF usa SP como fallback quando o registro não trouxer estado.
- O endereço completo agora aparece nos cartões de pedidos disponíveis, na seleção de pedidos ao editar uma rota, na prévia calculada da nova rota e nos detalhes das rotas já atribuídas.
- As observações fornecidas pelo cliente no campo `campaign_orders.notes` são exibidas com o rótulo **Observação do cliente**. A orientação operacional já existente em `campaign_orders.delivery_driver_notes` é exibida separadamente como **Orientação para entrega**, sem misturar os dois conteúdos.
- Na aba **Entregas**, pedidos disponíveis e paradas de rotas atribuídas permitem incluir/alterar a orientação operacional e salvá-la diretamente no pedido. Também há ação explícita para excluir a orientação (grava `NULL`).
- Na aba **Pedidos**, a orientação operacional continua editável e agora possui ação explícita para excluir. A observação do cliente permanece visível, separada e não é sobrescrita pela orientação operacional.
- O salvamento usa a mesma coluna `delivery_driver_notes` nas duas abas; portanto, a alteração feita em uma aba aparece na outra após recarregar os dados. Nenhuma migração de banco foi necessária.
- Commits: `afa340b702cdcbf2b81697cd504f4ba0defb8eb0` (endereços e campos de observação), `508c62c8aba71701c35955c74d337fb88464a628` (edição da orientação dentro dos detalhes da rota).
- Validação desta etapa: conferência estática dos trechos de renderização e dos handlers de salvar/excluir no arquivo publicado. Não foram executados testes autenticados no Supabase nem inspeção visual no navegador; conferir especialmente pedido disponível, pedido atribuído, edição de rota e exclusão da orientação em ambas as abas.


## 59. Contraste das observações e destaque do entregador na aba Entregas (08/12/2026)

- Em `campanha-admin.html`, reforçado o contraste visual dos blocos de observação especificamente dentro da aba `#delivery`: fundo mais saturado, borda lateral espessa, sombra discreta, título em caixa alta e texto maior/mais escuro.
- A observação do cliente usa tratamento azul-claro; a orientação operacional para entrega usa tratamento âmbar, mantendo distinção semântica entre os dois tipos.
- Os mesmos blocos destacados são usados nos detalhes de paradas das rotas atribuídas, em vez de textos pequenos e apagados.
- O campo **Entregador responsável** no formulário de criação da rota agora aparece em painel próprio, com ícone, borda de destaque, fundo diferenciado e foco mais visível.
- Cada rota atribuída agora mostra o entregador em um bloco de identificação separado, com rótulo explícito **ENTREGADOR RESPONSÁVEL**, nome em destaque e métricas da rota separadas.
- Mantidas as operações existentes de criar/editar/cancelar rota e salvar/excluir orientação operacional. Alteração de apresentação, sem migração de banco.
- Commit: `d84916d80f4b407fa6fdca64d9541768f56c3cec`.
- Validação realizada: conferência estática dos pontos de renderização e do CSS no arquivo atualizado. Não houve teste visual em navegador real; conferir aba Entregas em desktop e celular após Ctrl+F5.


## 60. Refinamento da experiência na página do entregador (08/12/2026)

- Corrigida a interpretação do ajuste solicitado: o foco é a página própria do entregador, `campanha-entregador.html`, e não apenas o campo de seleção do entregador no painel administrativo.
- O cabeçalho de identificação agora destaca o nome do entregador com rótulo **ENTREGADOR RESPONSÁVEL** e mantém o e-mail como informação secundária.
- Endereço de cada parada agora aparece em painel azul de alto contraste, com rótulo **ENDEREÇO DA ENTREGA** e texto com maior peso/tamanho; referência do endereço aparece separada.
- Contato do cliente ganhou bloco próprio com link telefônico visualmente destacado.
- Observação do cliente aparece em bloco azul identificado; orientação do administrador aparece em bloco âmbar de atenção, com contraste, tipografia e borda reforçados.
- Ações de navegação Google Maps/Waze e confirmação de entrega receberam melhor hierarquia; botão de confirmar entrega fica mais destacado e os botões se reorganizam em uma coluna no celular.
- Mantida a lógica de autenticação, carregamento periódico, GPS/mapa, navegação e confirmação de entrega via RPC. Alteração de apresentação; sem mudança de banco.
- Commit: `3b6269c20d15f25c4d27673bee1bebb8bc958498`.
- Validação realizada: conferência estática dos pontos de renderização e estilos na página do entregador. Não foi realizado teste visual em navegador ou teste real de GPS/telefone/confirmar entrega; validar em celular e desktop após Ctrl+F5.


## 61. Botão para copiar telefone na área do entregador (08/12/2026)

- Em `campanha-entregador.html`, adicionado botão **Copiar número** ao lado do telefone do cliente.
- O botão usa a Clipboard API do navegador e apresenta aviso de sucesso ou falha.
- Commit: `71edf27cabb2ce6ddce6f31ced9e59620a9c04fb`.
- As outras melhorias solicitadas nesta etapa (histórico persistente de entregas, desfazer confirmação, filtros e registro de pagamento) ainda não foram implementadas. Exigem ajuste adicional do fluxo de estados e validação das permissões/RLS no Supabase para evitar que o entregador altere pedidos ou pagamentos fora da própria atribuição.


## 62. Botão simples para marcar pedido como pago pelo entregador (08/12/2026)

- Atendida a solicitação de manter somente uma ação simples de pagamento: botão **Marcar como pago** em cada pedido ainda não pago na página `campanha-entregador.html`.
- Ao clicar, o sistema pede confirmação; depois chama o RPC `campaign_driver_mark_order_paid`. Após sucesso, a tela atualiza e o pedido passa a exibir **PAGO / Pagamento recebido**, sem oferecer novamente a ação.
- O RPC altera somente `payment_status` para `paid`, atualiza `updated_at` e registra o evento `payment_received` com o usuário autenticado em `campaign_order_events`. Não solicita valor, forma de pagamento ou outros dados.
- Segurança: o RPC exige usuário autenticado com perfil ativo de entregador e valida que o pedido de entrega está atribuído ao próprio usuário. Execução revogada para `public` e `anon`, concedida apenas a `authenticated`.
- Migração aplicada no Supabase: `20261208150000_campaign_driver_mark_order_paid`. Arquivo versionado em `supabase/migrations/20261208150000_campaign_driver_mark_order_paid.sql`.
- Commits: `b7f6ef6573b0c9825bae366f24a992cfe6be29ca` (página), `922da952e089762e82cceb7f1e42006b5f484404` (migração), e este commit (documentação).
- Validação realizada: consulta ao catálogo do PostgreSQL confirmou a existência do RPC, argumento `p_order_id uuid`, modo `SECURITY DEFINER`, execução permitida a `authenticated` e negada a `anon`. Não foi feito teste funcional com conta real de entregador/pedido real nem teste visual em navegador.


## 63. Histórico, filtros e correção de confirmação na página do entregador (08/12/2026)

- A página `campanha-entregador.html` agora carrega e mantém visíveis todos os pedidos de entrega atribuídos ao entregador, inclusive os que já estão com status `delivered` ou `cancelled`. A lista não remove mais uma entrega concluída após a confirmação.
- O mapa e a otimização de rota continuam considerando somente entregas ainda não concluídas/canceladas. A ordenação visual do histórico não é alterada pelo cálculo da rota.
- Adicionados campo de busca por nome do cliente, número do pedido, telefone e endereço e filtro por todas, pendentes, concluídas, canceladas, pagas e não pagas. Os filtros são reaplicados após a atualização automática da lista.
- Para pedidos concluídos, aparece **Desfazer confirmação**. A ação pede confirmação e chama o RPC `campaign_driver_reopen_delivery`, que valida o perfil ativo de entregador, a atribuição ao próprio usuário e o status atual `delivered`; em seguida retorna o pedido a `out_for_delivery` e registra evento `delivery_reopened`.
- O RPC não permite reabrir pedidos cancelados, pedidos de outro entregador ou pedidos que não estejam concluídos. Execução revogada para `public` e `anon`, concedida somente a `authenticated`.
- Migração aplicada no Supabase e versionada em `supabase/migrations/20261208153000_campaign_driver_reopen_delivery.sql`.
- Commits da interface: `5e7580728c006ae04f6c5374fe0a724d95f74d3b`, `fc187415a0d9788fbc4c68cbfba417f71f5b88b9` e `d468c6504e6c229b28c956cc5413e4970ef4604b`. Commit da migração: `8d9b4bd246b97d6715b483f2cb294271e0f7036e`.
- Validação realizada: leitura do arquivo publicado confirmou os controles, filtros, renderização de todos os pedidos e chamada do RPC; o JavaScript inline passou na verificação sintática. Consulta ao PostgreSQL confirmou a função, argumento `p_order_id uuid`, execução permitida a `authenticated` e negada a `anon`. Não foi realizado teste funcional com pedidos reais ou teste visual em navegador.


## 64. Correção do cache da API para o RPC de pagamento do entregador (08/12/2026)

- Investigado o erro retornado pelo cliente: `Could not find the function public.campaign_driver_mark_order_paid(p_order_id) in the schema cache`.
- Consulta ao catálogo do PostgreSQL no projeto `cqyvlwaupnuzduyjiasd` confirmou que a função existe em `public`, com assinatura `p_order_id uuid`, e que `authenticated` pode executá-la enquanto `anon` não pode.
- Conferida a chamada em `campanha-entregador.html`: `db.rpc("campaign_driver_mark_order_paid", {p_order_id: pay.dataset.paid})`, compatível com a assinatura cadastrada.
- Solicitada atualização do cache do PostgREST com `NOTIFY pgrst, 'reload schema'`. O comando foi aceito pelo banco.
- Próxima validação necessária: atualizar a página do entregador (Ctrl+F5) e tentar marcar um pedido atribuído ao usuário autenticado como pago. A confirmação funcional depende desse teste real; não foi simulada uma sessão de entregador nesta etapa.


## 65. Correção definitiva: RPCs implantadas no projeto Supabase da campanha (08/12/2026)

- Reinvestigado o erro persistente do RPC de pagamento. Foi identificada a causa: a página `campanha-entregador.html` usa o projeto Supabase `fbpfqqkrqjcwfinslrai` (`onix-campanha-auth`), enquanto a validação anterior havia sido feita no projeto `cqyvlwaupnuzduyjiasd` (`onix-portal`). São projetos distintos.
- No projeto efetivamente usado pela página, a função `campaign_driver_mark_order_paid(p_order_id uuid)` e a função `campaign_driver_reopen_delivery(p_order_id uuid)` não existiam. A função `campaign_driver_complete_delivery` existia, mas tinha execução permitida a `anon`.
- Conferidas no projeto `fbpfqqkrqjcwfinslrai` as dependências necessárias: tabelas `campaign_orders` e `campaign_order_events`, além da função `is_campaign_staff(text[])`.
- Implantadas no projeto correto as funções `campaign_driver_mark_order_paid(uuid)` e `campaign_driver_reopen_delivery(uuid)`, mantendo validação de usuário autenticado, papel de entregador e atribuição do pedido ao próprio usuário.
- Corrigidas também as permissões de `campaign_driver_complete_delivery(uuid)`: execução revogada de `public` e `anon`, concedida a `authenticated`.
- Solicitado reload do schema cache do PostgREST no projeto correto.
- Verificação posterior no catálogo do projeto `fbpfqqkrqjcwfinslrai` confirmou as três RPCs com argumento `p_order_id uuid`, `SECURITY DEFINER`, execução permitida a `authenticated` e negada a `anon`.
- Importante: a seção 64 documentava a atualização do cache no projeto antigo e não resolvia o endpoint usado pela página. Esta seção corrige esse diagnóstico. O projeto `cqyvlwaupnuzduyjiasd` não foi alterado nesta correção.
- Próximo teste: atualizar a página do entregador com Ctrl+F5 e testar pagamento/desfazer confirmação com uma conta e pedido de teste. A implantação e as permissões foram verificadas no banco; ainda não foi feito teste funcional com sessão real.


## 66. Correção de autorização dos RPCs do entregador (08/12/2026)

- Investigado o erro **Acesso não autorizado** após a implantação das RPCs. A causa identificada foi uma divergência entre a regra de acesso da página e a validação interna das funções: a página permite perfil admin, perfil delivery ou usuário ativo com module_access contendo delivery, mas os RPCs de pagamento e reabertura consultavam apenas is_campaign_staff(array['delivery']), que aceita somente o papel exato delivery.
- Atualizadas no projeto Supabase correto (fbpfqqkrqjcwfinslrai) as funções campaign_driver_mark_order_paid e campaign_driver_reopen_delivery para aplicar a mesma regra de perfil ativo usada pela confirmação de entrega e pela página.
- Mantidas as restrições por pedido: mesmo com permissão de módulo, a ação só pode alterar pedido de entrega atribuído ao próprio usuário; reabertura continua limitada a pedidos com status delivered.
- Mantidos os privilégios SQL: EXECUTE somente para authenticated, revogado de public e anon. Solicitado reload do cache do PostgREST.
- Arquivos de migração atualizados para refletir a regra aplicada no banco: 20261208150000_campaign_driver_mark_order_paid.sql e 20261208153000_campaign_driver_reopen_delivery.sql.
- Validação pendente: testar com a mesma conta que recebeu o erro, tanto marcar pagamento quanto desfazer confirmação. A execução do SQL foi aceita, mas não houve sessão autenticada disponível para simular o usuário real.


## 67. Remoção da ação de pagamento e botão único de entrega (08/12/2026)

- Removida da página `campanha-entregador.html` a ação **Marcar como pago**, seus indicadores/filtros de pagamento e a consulta do campo `payment_status`. A tela do entregador fica focada nas entregas, evitando confusão operacional.
- Removido o botão separado **Desfazer confirmação**. O mesmo botão de entrega agora alterna conforme o estado: **Confirmar entrega** quando pendente e **Desfazer entrega** quando concluída. Ao desfazer, pede confirmação e chama `campaign_driver_reopen_delivery`; ao confirmar, chama `campaign_driver_complete_delivery`.
- A visualização administrativa do pagamento do pedido não foi alterada; a remoção é da ação de pagamento na página do entregador. Nenhum dado histórico de pagamento foi apagado.
- Removida do projeto Supabase da campanha (`fbpfqqkrqjcwfinslrai`) a RPC `campaign_driver_mark_order_paid(uuid)` e solicitada atualização do cache PostgREST. Migração de registro criada em `supabase/migrations/20261208160000_remove_campaign_driver_payment_rpc.sql`.
- Commits da interface: `eff38c2a48ce4e7513b5029374e8e824777a6d56` (primeira simplificação) e `853198b9b97eb618756f7a3d17406dd138696086` (limpeza da consulta e estilos). A migração foi registrada em commit separado.
- Validação realizada: JavaScript inline da página passou na verificação sintática; a RPC de pagamento foi removida com sucesso no projeto correto. Ainda é necessário conferir visualmente e testar confirmação/desfazer com uma conta de entregador.



## 68. Indicador de pagamento mantido na tela do entregador (08/12/2026)

- Ajustada a interpretação da simplificação solicitada: a página do entregador não deve oferecer nenhuma ação para alterar pagamento, mas deve continuar informando se cada pedido está pago.
- Em `campanha-entregador.html`, a consulta voltou a carregar o campo `payment_status` e cada cartão exibe somente o indicador **PAGO** ou **NÃO PAGO**.
- Não foi recriada a ação **Marcar como pago**, não há filtros de pagamento e a página não solicita valor nem forma de pagamento. O botão único **Confirmar entrega / Desfazer entrega** permanece independente do pagamento.
- A RPC `campaign_driver_mark_order_paid(uuid)` continua removida; nenhum dado histórico de pagamento foi alterado.
- Commit da interface: `75f8ef9394287247b0eacaecd2e032bf6604a5fe`.
- Validação realizada: conferência estática confirmou a inclusão de `payment_status` na consulta e a renderização do indicador. Ainda não foi realizado teste visual em navegador nem conferência com pedidos reais pagos e não pagos.



## 69. Correção da reaplicação do filtro de entregas pendentes (08/12/2026)

- Corrigida a atualização da lista em `campanha-entregador.html`: o filtro selecionado agora é reaplicado imediatamente após cada renderização dos pedidos, inclusive após o refresh periódico de 15 segundos.
- Isso evita que cartões de entregas concluídas voltem a aparecer visualmente quando a lista é recarregada enquanto o filtro **Pendentes** está selecionado.
- A regra de classificação permanece baseada no status real do pedido: `delivered` e `cancelled` não pertencem a pendentes.
- Commit: `0efd12b59b193d11a1ccf74f816f3b12e9d99fb1`.
- Validação: JavaScript inline passou na verificação sintática; leitura estática confirmou que `applyFilters()` é executado dentro de `load()`, após recriar os cartões. Ainda não houve teste visual/funcional em navegador com sessão real.


## 70. Cabeçalho fixo na área do entregador (08/12/2026)

- Em `campanha-entregador.html`, o cabeçalho completo da área do entregador (identidade Ônix, identificação do módulo e botões de voltar/sair) permanece visível no topo durante a rolagem.
- Aplicado posicionamento sticky com topo zero e camada de sobreposição adequada, sem alterar as ações dos botões nem o conteúdo das entregas.
- Alteração somente visual; sem mudanças no Supabase.
- Validação: JavaScript inline passou na verificação sintática e a regra CSS foi incluída no cabeçalho existente. Ainda é necessário conferir visualmente em desktop e celular após Ctrl+F5.


## 71. Cabeçalho fixo também no painel administrativo (08/12/2026)

- Corrigido o escopo da solicitação: além da página do entregador, o cabeçalho do painel administrativo em `campanha-admin.html` também deve permanecer visível durante a navegação.
- Aplicado `position: sticky`, `top: 0` e `z-index: 1000` ao cabeçalho `.admin-top`, mantendo a identificação Ônix e os botões de acesso à área do entregador e sair da conta visíveis durante a rolagem.
- A alteração é visual e não modifica permissões, abas ou operações administrativas.
- Validação: CSS incluído no arquivo publicado; não houve teste visual em navegador. Conferir desktop e celular após Ctrl+F5.


## 72. Atalho para o site público nas áreas administrativas e do entregador (08/12/2026)

- Adicionado o botão **Site público ↗** no cabeçalho de `campanha-admin.html` e de `campanha-entregador.html`.
- O botão abre `index.html`, página inicial pública do Clube Ônix, sem encerrar a sessão autenticada.
- Os botões já existentes para alternar entre painel administrativo e área do entregador, bem como **Sair da conta**, foram mantidos.
- Alteração de navegação, sem mudanças em autenticação, permissões, pedidos ou banco de dados.
- Commits: `198e4cedfe65bd2a2bcd45cb29ff9d7e1b2a00cf` (painel administrativo) e `b3f39e9fafd49dae4cfab4ad6d9c41b56963dc00` (área do entregador).
- Validação: alterações confirmadas nos arquivos publicados na branch `main`; não houve teste visual em navegador. Conferir os três botões no desktop e celular após Ctrl+F5.


## 73. Brasão oficial sincronizado com o Encontre um Clube (08/12/2026)

- Substituído o símbolo genérico da marca no cabeçalho e no rodapé de `index.html` pela imagem oficial do Clube Ônix publicada no perfil do Encontre um Clube.
- A imagem é carregada diretamente de `https://sg.sdasystems.org/cms/logos_clubes/14753.jpg`, sem cópia local no repositório. Quando a diretoria atualizar o brasão nesse cadastro e o endereço continuar o mesmo, o site passará a exibir a imagem atualizada após o cache do navegador/CDN renovar.
- Adicionada a classe `.official-club-logo` em `style.css`, com dimensões e ajuste `object-fit: contain` para cabeçalho e rodapé.
- Não foi alterada a identidade de cores, os textos nem as demais imagens da página.
- Validação realizada: conferência estática do HTML confirmou as duas referências à URL oficial e a remoção do símbolo provisório. Não houve inspeção visual em navegador nem confirmação de atualização automática após troca do arquivo no sistema externo.


## 74. Remoção do atalho “Apoie essa missão” da página inicial (08/12/2026)

- Removido do hero da página inicial (`index.html`) o link secundário **Apoie essa missão**, que direcionava para `socio.html`.
- Mantido o botão principal **Conheça o Ônix** e os demais acessos do menu, incluindo **Sócio Desbravador**.
- Alteração somente de interface; sem mudanças nas demais páginas, navegação global ou banco de dados.
- Commits: `66620e0c5c36e5e6f1556906fae288878917238b` (página inicial) e commit desta documentação (registro da alteração).


## 75. Reforço da remoção do botão “Apoie essa missão” no hero (08/12/2026)

- Após o usuário enviar uma captura de tela mostrando o botão secundário ainda visível ao lado de **Conheça o Ônix**, foi confirmado que se trata exatamente do link secundário dentro de `.hero-actions`.
- O HTML atual da branch `main` já não contém esse link. Foi feita uma limpeza explícita do bloco e atualização dos identificadores de cache dos arquivos CSS/JS para facilitar a renovação dos recursos no navegador/CDN.
- O card **Sócio Desbravador** da seção “Explore o Clube” e o item do menu permanecem preservados; a alteração é apenas no botão ao lado de **Conheça o Ônix**.
- Ainda é necessário confirmar a publicação e conferir a página no navegador após atualização forçada.


## 76. Atualização dos três pilares na página inicial (08/12/2026)

- Na faixa de valores abaixo do texto principal do hero em `index.html`, substituídos **FÉ · APRENDIZADO · SERVIÇO** por **FÍSICO · MENTAL · ESPIRITUAL**, alinhando a comunicação às três dimensões de desenvolvimento do Clube de Desbravadores.
- Atualizados os identificadores de cache dos arquivos CSS e JavaScript referenciados pela página inicial para facilitar a renovação dos recursos.
- Nenhum outro conteúdo ou seção foi alterado.


## 77. Idade do clube calculada pelo aniversário oficial de 20 de janeiro (08/12/2026)

- Corrigido o cálculo de idade em `script.js`: a fundação é considerada em 20/01/2003, e a idade só aumenta no dia 20 de janeiro de cada ano.
- Antes do aniversário anual, o cálculo subtrai um ano do resultado simples entre os anos. Assim, em 2026 o site exibe 22 até 19/01 e 23 a partir de 20/01; em 20/01/2027 passa a 24.
- Os elementos `data-club-age` encontrados estão na página inicial (dois pontos: destaque e fatos) e em `clube.html` (estatísticas). Como compartilham o mesmo `script.js`, todos passam a seguir a mesma regra.
- Atualizada a versão de cache do script nas duas páginas para garantir que o navegador carregue o cálculo corrigido.
- A idade do clube não foi confundida com o ano exibido no rodapé, que continua mostrando o ano civil atual.


## 78. Foto original da equipe na página inicial (08/12/2026)

- A página inicial (`index.html`) passou a utilizar diretamente `assets/fotos/IMG_1064.JPG`, arquivo original enviado pelo usuário.
- O arquivo original foi mantido no repositório sem conversão, redimensionamento ou recompressão (7.365.559 bytes). A imagem antiga `assets/fotos/equipe.jpg` não é mais usada no hero.
- O enquadramento permanece sob controle do CSS (`object-fit`), sem alterar os pixels do arquivo armazenado.
- Commit da página: 768a71a3b3174856e7b2a0fd231bc60d0b72b67a.
- Validação: referência confirmada no HTML publicado na branch `main`; conferir visualmente no navegador após atualização forçada.


## 68. Diagnóstico da qualidade da fotografia da página inicial (09/12/2026)

- O usuário relatou qualidade visual insatisfatória na fotografia principal da homepage e enviou uma captura de tela com 609 × 547 px. Essa é a dimensão da captura recebida, não a resolução confirmada do arquivo original.
- Conferido o HTML atual: `index.html` referencia `assets/fotos/IMG_1064.JPG?v=original-20261208` na fotografia principal.
- Conferido o repositório: `IMG_1064.JPG` possui 7.365.559 bytes. A resolução em pixels do arquivo ainda precisa ser verificada diretamente.
- O arquivo histórico `assets/fotos/equipe.jpg` possui aproximadamente 7,7 KB e foi documentado como miniatura de 320 px no maior lado. Não usar essa miniatura como fotografia principal em telas grandes.
- O CSS atual da imagem principal usa `object-fit: cover`, opacidade 1 e nenhum filtro (`filter: none`). O corte de enquadramento pode ser revisto, mas não se deve atribuir a perda de definição a um filtro CSS que não está presente.
- O diagnóstico, os critérios de preservação do original e o plano de validação ficam registrados somente nesta documentação central. Não criar documento separado para esse assunto.
- Corrigir o README para apontar somente para `docs/CONTINUIDADE-PORTAL.md`; a continuidade do projeto deve ficar concentrada em um único documento.
- **Situação:** diagnóstico parcial; nenhuma alteração de código ou substituição de fotografia foi feita nesta etapa. A captura enviada não deve ser usada como fonte da foto. Próximo passo técnico: conferir a resolução real do `IMG_1064.JPG` e inspecionar a homepage publicada em desktop e celular para localizar se a perda ocorre no arquivo-fonte, na publicação ou na captura.
- Diretriz: preservar o original enviado pelo usuário; não recriar rostos nem recomprimir destrutivamente. Se forem necessárias versões responsivas, gerá-las em alta resolução sem descartar o original. Registrar validações reais e não declarar a correção concluída antes do teste visual no navegador.


## 79. Correção de apresentação da fotografia principal da homepage (09/12/2026)

- Verificada a imagem versionada em `assets/fotos/IMG_1064.JPG`: o cabeçalho JPEG confirma resolução de **5712 × 3213 px** (aprox. 7,36 MB). A fonte não é uma miniatura; a homepage já apontava para esse original.
- Identificada a causa visual mais provável no layout: o quadro da foto era forçado a proporção **4:3**, enquanto a fotografia original é **16:9**. O uso de `object-fit: cover` recortava parte importante da fotografia para preencher o quadro. A captura enviada pelo usuário mostra o resultado já recortado.
- Em `style.css`, ajustado o quadro principal para proporção **16:9** tanto no desktop quanto no mobile e alterado o encaixe para `object-fit: contain`, centralizando a foto e preservando o enquadramento integral. Mantidos o original e seus pixels; nenhuma recompressão ou geração de rostos foi feita.
- Em `index.html`, atualizado o identificador de cache da imagem, incluídas as dimensões intrínsecas 5712 × 3213, prioridade alta de carregamento e descrição alternativa coerente com a foto.
- Validação estática: resolução JPEG lida diretamente do cabeçalho do arquivo no GitHub; marcação HTML e regras CSS conferidas após edição. **Ainda não foi possível validar a renderização publicada em navegador real nesta sessão**, pois o endereço público não pôde ser aberto pela ferramenta disponível. Após o deploy, conferir desktop e celular com Ctrl+F5.

## 80. Correção do tamanho da idade no indicador da homepage (14/12/2026)

- Corrigida a regra de estilo de `style.css` que fazia o número da idade dentro de `home-facts` herdar a formatação de texto auxiliar (`.home-facts span`), deixando o **23** muito pequeno em relação a “anos”.
- Adicionada uma regra específica para `.home-facts article b span`, fazendo o número herdar fonte, tamanho, peso, cor e espaçamento do destaque numérico do cartão. A idade continua sendo preenchida dinamicamente pelo atributo `data-club-age`; o cálculo da data de aniversário não foi alterado.
- Alteração visual localizada; sem mudanças em HTML, JavaScript ou Supabase.
- Commit do CSS: `3c9d816176a1ea24a71ad51f770f4b8330e5dc75`.
- Validação estática: regra adicionada ao final de `style.css`. **Ainda é necessário conferir a homepage publicada em navegador**, com Ctrl+F5, para confirmar o resultado visual.

## 81. Padronização dos nomes das três dimensões na homepage (17/12/2026)

- Na seção “Crescimento por inteiro”, os rótulos superiores dos três cartões foram padronizados para **01 · FÍSICO**, **02 · MENTAL** e **03 · ESPIRITUAL**, substituindo “CORPO”, “MENTE” e “ESPÍRITO”.
- Os títulos e descrições dos cartões foram preservados; a alteração alinha os rótulos com a nomenclatura usada no desenvolvimento físico, mental e espiritual dos Desbravadores.
- Arquivo alterado: `index.html`. Commit: `94652d11eb98e475beb0bae425912e46914c5888`.
- Validação estática: conferidos os três rótulos no HTML. A conferência visual após publicação ainda depende de abrir a página e atualizar sem cache.

## 82. Foto real no cartão de desenvolvimento físico (17/12/2026)

- Adicionada a foto enviada pelo usuário em `assets/fotos/desbravadores-fisico.webp` (versão WebP otimizada para carregamento, mantendo o enquadramento vertical da imagem original).
- O cartão **01 · FÍSICO** agora usa a fotografia como fundo com `cover` e uma sobreposição em degradê escuro na parte inferior para preservar a leitura do título e da descrição. Os cartões mental e espiritual permanecem inalterados.
- Arquivos: `assets/fotos/desbravadores-fisico.webp` e `style.css`. Commit do CSS: `26b403e241df806c232abdfbf34ab56978c57c0c`; commit de inclusão da imagem: `f7bef3246c66b41bfc56b4f02dfad677a7554115`.
- Validação estática concluída; falta conferir visualmente a página publicada após a propagação do GitHub Pages.

## 83. Remoção das bordas brancas da foto do cartão físico (17/12/2026)

- Ajustado o enquadramento da imagem de fundo em `.pillar-physical` para ampliar a foto horizontalmente (`background-size: 185% auto`) e centralizar a área fotografada (`background-position: center 38%`).
- As margens brancas que já faziam parte do arquivo original ficam fora da área visível do cartão; o degradê de contraste e os textos foram preservados.
- Arquivo alterado: `style.css`. Commit: `1b94d3fde10b3c0811f77ea42aadb1430c4b9292`.
- Validação estática concluída; conferir o enquadramento na página publicada após atualização sem cache.

## 84. Substituição pela foto horizontal final no cartão físico (17/12/2026)

- Confirmado no repositório o arquivo `assets/fotos/desbravadores-fisico-final.webp` (1200 × 900 px, 102.200 bytes).
- O cartão `.pillar-physical` agora usa essa imagem, removendo a versão anterior e a ampliação de 185%. O fundo usa `cover`, centralização horizontal e posição vertical de 38%, com degradê escuro para preservar a leitura do texto.
- Arquivo de estilo alterado: `style.css`. Commit: `bc54d3762c758d215dceab4c3969b007b95f0d77`.
- A imagem final já havia sido enviada pelo usuário ao repositório; não foi recriada nem modificada nesta etapa.
- Documentação central atualizada. Recomenda-se conferir no GitHub Pages após propagação e atualizar com Ctrl + F5.

## 85. Animações da homepage (17/12/2026)

- A homepage passou a reutilizar o sistema de revelação por rolagem (`IntersectionObserver`) já existente no site, incluindo textos do hero, imagem principal, indicadores, introdução, cartões físico/mental/espiritual, seção de compromisso, módulos de navegação e chamada final.
- Aplicada entrada suave com deslocamento vertical e atrasos escalonados; adicionadas microinterações discretas de hover/foco nos cartões, módulos e indicadores.
- Respeitada a preferência `prefers-reduced-motion`: usuários que reduzem movimento não recebem animações/transformações forçadas.
- Arquivos alterados: `script.js` e `style.css`. Commits: `cbe74570034a9f09298bbd4643f930d82e8c972a` e `54c81fb5a3eea4889efb23376f2208922e7fcebd`.
- Validação estática concluída; falta conferir visualmente a homepage publicada em desktop e celular.

## 86. Foto real no cartão de desenvolvimento mental (17/12/2026)

- Confirmado no repositório o arquivo `assets/fotos/desbravadores-mental-final.webp` (57.188 bytes).
- O cartão **02 · MENTAL** agora utiliza a fotografia enviada pelo usuário como fundo, com `cover`, centralização e degradê escuro na parte inferior para manter o texto legível.
- Os cartões FÍSICO e ESPIRITUAL foram preservados. Arquivo alterado: `style.css`. Commit: `f4771bcd6e37700529b4585d7ccc54279d49a1f6`.
- Documentação central atualizada. Recomenda-se conferir o enquadramento na página publicada em desktop e celular após atualização sem cache.

## 87. Foto real no cartão de desenvolvimento espiritual (17/12/2026)

- Confirmado no repositório o arquivo `assets/fotos/desbravadores-espiritual-final.webp` (1200 × 900 px, 226.434 bytes).
- O cartão **03 · ESPÍRITO** agora utiliza a fotografia enviada pelo usuário, com `cover`, posição central e degradê escuro para manter o texto legível.
- Os cartões FÍSICO e MENTAL foram preservados. Arquivo alterado: `style.css`. Commit: `e93d0683bb6d6a661b69a308c01d5b96c5295fd4`.
- Documentação central atualizada. Recomenda-se conferir o enquadramento na página publicada em desktop e celular após atualização sem cache.

## 88. Desativação do módulo Galeria na navegação pública (17/12/2026)

- Removido o link **Galeria** do menu principal da homepage.
- Removido o cartão **04 / MEMÓRIAS — Galeria** da seção “Explore o Clube”.
- O arquivo `galeria.html` e seus recursos foram preservados no repositório; nenhuma foto ou registro foi apagado. Isso permite reativar o módulo futuramente.
- A desativação desta etapa retira os pontos de entrada pela homepage, mas não bloqueia o acesso direto caso alguém conheça a URL `galeria.html`.
- Arquivo alterado: `index.html`. Commit: `cec65f2741bbd2cd741dc983030a095d054a3f7f`.
- Documentação central atualizada.

## 89. Bloqueio do acesso direto à Galeria (17/12/2026)

- Excluído `galeria.html` do branch publicado pelo GitHub Pages. A URL direta `/galeria.html` deixa de servir a página e passa a retornar 404 após a publicação.
- A homepage já não tinha link para o módulo desde a etapa anterior.
- A remoção é reversível pelo histórico do GitHub. Nenhum outro arquivo foi excluído nesta etapa.
- Observação: o GitHub Pages é hospedagem estática; excluir o arquivo impede a rota pública, mas não constitui controle de acesso para dados privados. Se futuramente houver conteúdo sensível, ele deverá ficar em backend com autenticação e autorização.
- Commit da exclusão: `882177b6502e2b295bc7b77978ef77ab120e4099`.

## 90. Remoção do link residual da Galeria na página O Clube (17/12/2026)

- Durante a revisão da segunda aba **O Clube**, foi encontrado um link residual para `galeria.html` no menu dessa página.
- Removido o link para evitar navegação para uma rota que foi excluída na etapa 89.
- Arquivo alterado: `clube.html`. Commit: `37f55a470962e697b075ea57f94cc877d9dbac7c`.
- Documentação central atualizada.


## 91. Integração visual com o perfil oficial Encontre um Clube/SGC (17/12/2026)

- Na página `clube.html`, adicionada uma seção **Informações oficiais** com o perfil público do Clube Ônix incorporado por `iframe`, apontando para `https://clubes.adventistas.org/br/apso/14753/onix/`.
- A seção inclui link para abrir o perfil oficial em nova aba e uma orientação de contingência caso o portal de origem bloqueie a incorporação. O conteúdo do perfil não é copiado para o HTML nem armazenado no Portal Ônix.
- A escolha preserva o SGC/Encontre um Clube como fonte de verdade. A Divisão Sul-Americana informa que o Encontre um Clube é integrado em tempo real ao SGC; assim, alterações publicadas no cadastro oficial devem aparecer no perfil consultado, sem manutenção duplicada no Portal Ônix.
- Não foi criada API própria, rotina de scraping, tabela Supabase ou cópia manual de endereço/horários. Não há evidência pública verificada de uma API de leitura estável para esse perfil, e scraping introduziria fragilidade desnecessária.
- Arquivos alterados: `clube.html` e `style.css`. Cache CSS atualizado para `perfil-oficial-sgc-20261217`.
- Validação estática: URL do perfil, iframe, link de contingência e regras responsivas conferidos no código. **A incorporação visual ainda precisa ser validada no navegador publicado**; cabeçalhos de segurança do site de origem não puderam ser verificados nesta sessão. Se o iframe for bloqueado, o link direto continua funcional e será a forma oficial de consulta.


## 92. Ajuste da seção oficial e padronização do brasão em O Clube (17/12/2026)

- Removido completamente o `iframe` que exibia o portal Encontre um Clube dentro da página `clube.html`, conforme preferência do usuário.
- Substituída a incorporação por um cartão institucional compacto, com texto explicativo e botão que abre o perfil oficial em nova aba. O cartão deixa explícito que endereço, horários e dados cadastrais devem ser consultados na fonte oficial integrada ao SGC; o Portal Ônix não mantém cópia manual desses dados.
- Atualizado o brasão no cabeçalho e no rodapé de `clube.html` para usar o mesmo arquivo oficial já utilizado na homepage: `https://sg.sdasystems.org/cms/logos_clubes/14753.jpg`.
- Preservadas as demais seções e navegação. Cache CSS atualizado para `perfil-oficial-link-logo-20261217`.
- Arquivos alterados: `clube.html`, `style.css` e esta documentação central.
- Validação estática: confirmada ausência de `iframe` e uso do mesmo endereço de imagem oficial presente em `index.html`. Conferência visual no GitHub Pages ainda recomendada após a publicação.
