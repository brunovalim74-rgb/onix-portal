/* Menu lateral único e sensível às permissões do usuário. */
(async()=>{
 const URL='https://cqyvlwaupnuzduyjiasd.supabase.co',KEY='sb_publishable_jRiTO94xNW7eCfChtiLHfg_G2IKRRCd';
 const path=location.pathname.split('/').pop()||'index.html',mount=document.getElementById('onixSidebarMount');if(!mount)return;
 const client=window.supabase?.createClient?window.supabase.createClient(URL,KEY):null;
 let hasDashboard=false,hasMember=false;
 try{const {data:{session}}=await client.auth.getSession();if(session){const {data:m}=await client.from('members').select('id').eq('auth_user_id',session.user.id).maybeSingle();hasMember=!!m;const {data:p}=await client.rpc('current_user_has_permission',{p_permission:'dashboard.view'});hasDashboard=p===true;}}catch(e){console.warn('Menu: consulta de permissões indisponível.',e)}
 const allAdmin=[['master-dashboard.html','⌂','Painel inicial','dashboard.view'],['socio-admin.html','♙','Associados','members.view'],['inscricoes-admin.html','◷','Inscrições','applications.manage'],['beneficios-admin.html','◇','Benefícios','benefits.manage'],['compras-admin.html','▣','Estoque de brindes','inventory.manage'],['financeiro-admin.html','＄','Financeiro','finance.view'],['usuarios-admin.html','♧','Contas e acessos','users.manage']];
 const admin=[];for(const x of allAdmin){if(x[3]==='dashboard.view'&&!hasDashboard)continue;try{const {data}=await client.rpc('current_user_has_permission',{p_permission:x[3]});if(data===true)admin.push(x)}catch(e){}}
 
 const link=(h,i,t,a=false)=>'<a href="'+h+'" class="'+(a?'active':'')+'"><span>'+i+'</span>'+t+'</a>';
 let h='<div class="onix-brand"><div class="onix-gem">✦</div><div><b>ÔNIX</b><small>CLUBE DE DESBRAVADORES</small></div></div>';
 if(admin.length>0||path!=='minha-area.html'){h+='<div class="onix-section">NAVEGAÇÃO PRINCIPAL</div><nav class="onix-nav">';admin.forEach(x=>h+=link(x[0],x[1],x[2],path===x[0]));if(hasMember)h+=link('minha-area.html','♙','Meu perfil',path==='minha-area.html');h+='</nav><div class="onix-section">ADMINISTRAÇÃO</div><nav class="onix-nav">'+link('index.html','↗','Site público')+'</nav>';}
 else h+='<div class="onix-section">MINHA CONTA</div><nav class="onix-nav"><button type="button" class="active" data-tab="overview"><span>▦</span>Visão geral</button><button type="button" data-tab="profile"><span>♙</span>Meu cadastro</button><button type="button" data-tab="contributions"><span>▤</span>Contribuições</button><button type="button" data-tab="benefits"><span>◇</span>Benefícios</button></nav>';
 h+='<div class="onix-note"><b>CLUBE ÔNIX</b>Não se constrói um grande clube sozinho.<br><small>Ambiente de testes</small></div>';
 mount.innerHTML='<aside class="onix-sidebar" id="onixSidebar">'+h+'</aside><div class="onix-sidebar-backdrop" id="onixSidebarBackdrop"></div>';

 // Botão de retorno rápido: volta ao módulo anterior ou ao primeiro módulo permitido.
 const header=document.querySelector('.portal-header');
 if(header&&!header.querySelector('.onix-back-button')){
  const backButton=document.createElement('button');
  backButton.type='button';
  backButton.className='onix-back-button';
  backButton.setAttribute('aria-label','Voltar ao módulo anterior');
  backButton.innerHTML='<span aria-hidden="true">←</span><b>Voltar</b>';
  backButton.addEventListener('click',()=>{
   const ref=document.referrer;
   let internal=false;
   try{internal=!!ref&&new URL(ref).origin===location.origin&&new URL(ref).pathname!==location.pathname;}catch(e){}
   if(internal&&history.length>1){history.back();return;}
   const fallback=side.querySelector('.onix-nav a:not(.active)')||side.querySelector('.onix-nav a');
   if(fallback){location.href=fallback.href;return;}
   location.href='master-dashboard.html';
  });
  const crumb=header.querySelector('.portal-crumb');
  if(crumb)header.insertBefore(backButton,crumb);else header.appendChild(backButton);
 }

 
 const side=document.getElementById('onixSidebar'),back=document.getElementById('onixSidebarBackdrop'),toggle=document.querySelector('.onix-menu-toggle')||document.getElementById('menuToggle')||document.getElementById('mobileMenu');
 side.setAttribute('aria-label','Navegação do portal');
 const close=()=>{side.classList.remove('open');back.classList.remove('open');toggle?.setAttribute('aria-expanded','false');document.body.style.overflow='';};
 const open=()=>{side.classList.add('open');back.classList.add('open');toggle?.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';side.querySelector('a,button')?.focus();};
 if(toggle){toggle.classList.add('onix-menu-toggle');toggle.setAttribute('aria-controls','onixSidebar');toggle.setAttribute('aria-expanded','false');toggle.addEventListener('click',()=>side.classList.contains('open')?close():open());}
 back.addEventListener('click',close);
 side.querySelectorAll('a,button[data-tab]').forEach(a=>a.addEventListener('click',close));
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&side.classList.contains('open')){close();toggle?.focus();}});
})();
