/* Menu lateral único e sensível às permissões do usuário. */
(async()=>{
 const URL='https://cqyvlwaupnuzduyjiasd.supabase.co',KEY='sb_publishable_jRiTO94xNW7eCfChtiLHfg_G2IKRRCd';
 const path=location.pathname.split('/').pop()||'index.html',mount=document.getElementById('onixSidebarMount');if(!mount)return;
 const client=window.supabase?.createClient?window.supabase.createClient(URL,KEY):null;
 let isMaster=false,hasMember=false;
 try{const {data:{session}}=await client.auth.getSession();if(session){const {data:m}=await client.from('members').select('id').eq('auth_user_id',session.user.id).maybeSingle();hasMember=!!m;const {data:p}=await client.rpc('current_user_has_permission',{p_permission:'dashboard.view'});isMaster=p===true;}}catch(e){console.warn('Menu: consulta de permissões indisponível.',e)}
 const allAdmin=[['master-dashboard.html','⌂','Painel inicial','dashboard.view'],['socio-admin.html','♙','Associados','members.view'],['inscricoes-admin.html','◷','Inscrições','applications.manage'],['beneficios-admin.html','◇','Benefícios','benefits.manage'],['compras-admin.html','▣','Compras em lote','inventory.manage'],['financeiro-admin.html','＄','Financeiro','finance.view']];
 const admin=[];for(const x of allAdmin){if(x[3]==='dashboard.view'&&!isMaster)continue;try{const {data}=await client.rpc('current_user_has_permission',{p_permission:x[3]});if(data===true)admin.push(x)}catch(e){}}
 if(isMaster){admin.length=0;admin.push(...allAdmin)}
 const link=(h,i,t,a=false)=>'<a href="'+h+'" class="'+(a?'active':'')+'"><span>'+i+'</span>'+t+'</a>';
 let h='<div class="onix-brand"><div class="onix-gem">✦</div><div><b>ÔNIX</b><small>CLUBE DE DESBRAVADORES</small></div></div>';
 if(isMaster||path!=='minha-area.html'){h+='<div class="onix-section">NAVEGAÇÃO PRINCIPAL</div><nav class="onix-nav">';admin.forEach(x=>h+=link(x[0],x[1],x[2],path===x[0]));if(hasMember)h+=link('minha-area.html','♙','Meu perfil',path==='minha-area.html');h+='</nav><div class="onix-section">ADMINISTRAÇÃO</div><nav class="onix-nav">'+(isMaster||admin.some(x=>x[3]==='users.manage')?link('master-dashboard.html#accounts','♧','Contas e acessos'):'')+link('index.html','↗','Site público')+'</nav>';if(path==='minha-area.html')h+='<div class="onix-section">MINHA ÁREA</div><nav class="onix-nav"><button type="button" data-tab="overview"><span>▦</span>Visão geral</button><button type="button" data-tab="profile"><span>♙</span>Meu cadastro</button><button type="button" data-tab="contributions"><span>▤</span>Contribuições</button><button type="button" data-tab="benefits"><span>◇</span>Benefícios</button></nav>';}
 else h+='<div class="onix-section">MINHA CONTA</div><nav class="onix-nav"><button type="button" class="active" data-tab="overview"><span>▦</span>Visão geral</button><button type="button" data-tab="profile"><span>♙</span>Meu cadastro</button><button type="button" data-tab="contributions"><span>▤</span>Contribuições</button><button type="button" data-tab="benefits"><span>◇</span>Benefícios</button></nav>';
 h+='<div class="onix-note"><b>CLUBE ÔNIX</b>Não se constrói um grande clube sozinho.<br><small>Ambiente de testes</small></div>';
 mount.innerHTML='<aside class="onix-sidebar" id="onixSidebar">'+h+'</aside><div class="onix-sidebar-backdrop" id="onixSidebarBackdrop"></div>';
 if(path==='minha-area.html'){mount.querySelectorAll('[data-tab]').forEach(btn=>btn.addEventListener('click',()=>{mount.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===btn));document.querySelectorAll('.member-panel').forEach(panel=>panel.classList.toggle('active',panel.id==='tab-'+btn.dataset.tab));}));}
 const side=document.getElementById('onixSidebar'),back=document.getElementById('onixSidebarBackdrop'),toggle=document.querySelector('.onix-menu-toggle')||document.getElementById('menuToggle')||document.getElementById('mobileMenu');
 const close=()=>{side.classList.remove('open');back.classList.remove('open');toggle?.setAttribute('aria-expanded','false')};
 if(toggle){toggle.classList.add('onix-menu-toggle');toggle.addEventListener('click',()=>{side.classList.toggle('open');back.classList.toggle('open');toggle.setAttribute('aria-expanded',String(side.classList.contains('open')))})}
 back.addEventListener('click',close);side.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
})();
