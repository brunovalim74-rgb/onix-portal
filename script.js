const nav=document.getElementById('nav'),toggle=document.getElementById('menuToggle');
if(toggle&&nav){toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')))}
const reg=document.getElementById('registerModal'),login=document.getElementById('loginModal');
function show(m){if(m){m.classList.add('open');document.body.style.overflow='hidden'}}
function hide(m){if(m){m.classList.remove('open');document.body.style.overflow=''}}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>hide(b.closest('.modal'))));
[reg,login].filter(Boolean).forEach(m=>m.addEventListener('click',e=>{if(e.target===m)hide(m)}));
document.querySelectorAll('[data-plan]').forEach(b=>b.addEventListener('click',()=>{
 const card=b.closest('.plan');
 document.querySelectorAll('.plan').forEach(p=>{p.classList.remove('is-selected');p.querySelector('button')?.setAttribute('aria-pressed','false')});
 card.classList.add('is-selected');b.setAttribute('aria-pressed','true');
 const select=document.getElementById('planSelect');if(select)select.value=b.dataset.plan;show(reg)
}));
// O envio real do formulário do Sócio Desbravador é tratado em inscricoes-public.js.
// O formulário de login é tratado pelo módulo Supabase em central.html.
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.modal.open').forEach(hide)});
const revealTargets=document.querySelectorAll('.section-label,.about-layout,.stats,.section-intro,.experience-card,.plan,.timeline div,.gallery-tile,.contact-layout,.module-card,.panel,.home-intro-grid h2,.home-intro-grid>div,.home-facts article,.pillar-card,.home-service>div,.home-discover .section-intro,.home-module,.home-cta>div,.home-cta>.gold-btn,.home-hero-text,.home-hero-visual,.home-hero-foot');
revealTargets.forEach((el,i)=>{el.classList.add('reveal-ready');el.style.transitionDelay=(i%4)*65+'ms'});
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.12});revealTargets.forEach(el=>observer.observe(el))}
else revealTargets.forEach(el=>el.classList.add('is-visible'));
const current=location.pathname.split('/').pop()||'index.html';nav?.querySelectorAll('a').forEach(a=>{if(a.getAttribute('href')===current)a.setAttribute('aria-current','page')});


// Renderiza a linha do tempo a partir de beneficios.js, sem datas de calendário
const timelineRoot=document.getElementById('benefitsTimeline');
if(timelineRoot&&Array.isArray(window.ONIX_BENEFITS)){
 timelineRoot.innerHTML=window.ONIX_BENEFITS.map((benefit,index)=>`
  <article class="timeline-step">
   <span class="timeline-node" aria-hidden="true">${index+1}</span>
   <span class="timeline-month">Após ${benefit.month} ${benefit.month===1?'mês':'meses'}</span>
   <strong class="timeline-gift">${benefit.item}</strong>
   <span class="timeline-plans">${benefit.plans}</span>
  </article>`).join('');
}


// Idade do Clube Ônix: considera a data oficial de fundação (20 de janeiro de 2003).
(function(){
 const foundationDate=new Date(2003,0,20);
 const today=new Date();
 const currentYear=today.getFullYear();
 let age=currentYear-foundationDate.getFullYear();
 const anniversaryPassed=today.getMonth()>foundationDate.getMonth() ||
  (today.getMonth()===foundationDate.getMonth() && today.getDate()>=foundationDate.getDate());
 if(!anniversaryPassed) age--;
 age=Math.max(0,age);
 document.querySelectorAll('[data-club-age]').forEach(el=>{el.textContent=String(age)});
 document.querySelectorAll('[data-current-year]').forEach(el=>{el.textContent=String(currentYear)});
})();

 
// Retorno entre páginas da área pública: mantém o visitante no site do Clube Ônix.
document.querySelectorAll('[data-public-back]').forEach(button=>{
 button.addEventListener('click',()=>{
  let previousIsPublicPage=false;
  try{const previous=document.referrer?new URL(document.referrer):null;previousIsPublicPage=!!previous&&previous.origin===location.origin&&previous.pathname!==location.pathname;}catch(error){}
  if(previousIsPublicPage&&history.length>1){history.back();return;}
  location.href='index.html';
 });
});
