(() => {
 const form=document.getElementById("registerForm");
 if(!form) return;
 const URL="https://cqyvlwaupnuzduyjiasd.supabase.co";
 const KEY="sb_publishable_jRiTO94xNW7eCfChtiLHfg_G2IKRRCd";
 const client=window.supabase.createClient(URL,KEY);
 const birth=form.querySelector('input[type="date"]');
 const guardian=document.getElementById("guardianFields");
 const message=document.getElementById("demoMessage");
 const submit=form.querySelector('button[type="submit"]');
 const ageAt=(date)=>{const d=new Date(date+"T12:00:00"),n=new Date();let a=n.getFullYear()-d.getFullYear();if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))a--;return a};
 function toggleGuardian(){const minor=birth.value&&ageAt(birth.value)<18;guardian.hidden=!minor;guardian.querySelector('input[name="guardian_name"]').required=!!minor;guardian.querySelector('input[name="guardian_whatsapp"]').required=!!minor;const auth=document.getElementById("guardianAuthorization");if(auth)auth.required=!!minor}
 birth.addEventListener("change",toggleGuardian);toggleGuardian();
 form.addEventListener("submit",async e=>{
  e.preventDefault();message.textContent="";
  const v=form.querySelectorAll("input,select");
  const value=(selector)=>form.querySelector(selector)?.value?.trim()||"";
  const minor=value('input[type="date"]')&&ageAt(value('input[type="date"]'))<18;
  if(minor&&!document.getElementById("guardianAuthorization").checked){message.textContent="Para menores de 18 anos, é necessária a autorização do responsável.";return}
  submit.disabled=true;submit.textContent="Enviando solicitação...";
  try{
   const {data,error}=await client.rpc("submit_public_application",{
    p_full_name:value('input[name="full_name"]'),p_email:value('input[name="email"]'),
    p_whatsapp:value('input[name="whatsapp"]'),p_birth_date:value('input[name="birth_date"]'),
    p_plan_key:value("#planSelect"),p_shirt_size:value('input[name="shirt_size"]'),
    p_guardian_name:value('input[name="guardian_name"]'),p_guardian_whatsapp:value('input[name="guardian_whatsapp"]'),
    p_guardian_email:value('input[name="guardian_email"]'),
    p_guardian_authorization:minor?document.getElementById("guardianAuthorization").checked:false,
    p_consent_terms:document.getElementById("consentTerms").checked,
    p_consent_privacy:document.getElementById("consentPrivacy").checked
   });
   if(error) throw error;
   const result=Array.isArray(data)?data[0]:data;
   form.reset();toggleGuardian();
   message.innerHTML='<strong>Solicitação enviada com sucesso!</strong><br>Seu protocolo é <b>'+result.protocol+'</b>. Guarde esse número para acompanhar com a diretoria.';
   message.classList.add("success");
  }catch(err){message.textContent=err.message||"Não foi possível enviar. Tente novamente."}
  finally{submit.disabled=false;submit.textContent="Enviar solicitação ↗"}
 });
})();