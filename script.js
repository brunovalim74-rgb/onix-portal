const nav=document.getElementById('nav'),toggle=document.getElementById('menuToggle');toggle.addEventListener('click',()=>nav.classList.toggle('open'));nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
const reg=document.getElementById('registerModal'),login=document.getElementById('loginModal');function show(m){m.classList.add('open');document.body.style.overflow='hidden'}function hide(m){m.classList.remove('open');document.body.style.overflow=''}document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>hide(b.closest('.modal'))));[reg,login].forEach(m=>m.addEventListener('click',e=>{if(e.target===m)hide(m)}));
document.querySelectorAll('[data-plan]').forEach(b=>b.addEventListener('click',()=>{
 const card=b.closest('.plan');
 document.querySelectorAll('.plan').forEach(p=>{p.classList.remove('is-selected');p.querySelector('button').setAttribute('aria-pressed','false')});
 card.classList.add('is-selected');b.setAttribute('aria-pressed','true');
 document.getElementById('planSelect').value=b.dataset.plan;show(reg)
}));document.getElementById('openLogin').addEventListener('click',()=>show(login));
document.getElementById('registerForm').addEventListener('submit',e=>{e.preventDefault();document.getElementById('demoMessage').textContent='Teste concluído! O formulário está funcionando, mas os dados não foram enviados nem armazenados. A integração será feita em outra etapa.'});document.getElementById('loginForm').addEventListener('submit',e=>{e.preventDefault();alert('Demonstração: o login ainda não está conectado ao Supabase. Nenhuma credencial foi transmitida.')});document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.modal.open').forEach(hide)});

// Entradas suaves conforme as seções aparecem na tela
const revealTargets=document.querySelectorAll('.section-label,.about-layout,.stats,.section-intro,.experience-card,.plan,.timeline div,.gallery-tile,.contact-layout');
revealTargets.forEach((el,i)=>{el.classList.add('reveal-ready');el.style.transitionDelay=(i%4)*75+'ms'});
if('IntersectionObserver' in window){
 const revealObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}});
 },{threshold:.12});
 revealTargets.forEach(el=>revealObserver.observe(el));
}else{revealTargets.forEach(el=>el.classList.add('is-visible'))}
