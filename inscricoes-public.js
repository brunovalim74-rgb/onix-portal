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
 const showMessage=text=>{message.textContent=text;message.hidden=false;};

 document.querySelectorAll("[data-open-legal]").forEach(link=>link.addEventListener("click",e=>{e.preventDefault();const dialog=document.getElementById(link.dataset.openLegal==="terms"?"termsDialog":"privacyDialog");if(dialog)dialog.hidden=false;}));
 document.querySelectorAll("[data-close-legal]").forEach(button=>button.addEventListener("click",()=>{const dialog=button.closest(".legal-dialog");if(dialog)dialog.hidden=true;}));
 document.querySelectorAll(".legal-dialog").forEach(dialog=>dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.hidden=true;}));
 document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".legal-dialog:not([hidden])").forEach(dialog=>dialog.hidden=true);});
 const phoneInputs=form.querySelectorAll('input[name="whatsapp"],input[name="guardian_whatsapp"]');
 const formatPhone=raw=>{const d=raw.replace(/\D/g,"").slice(0,11);if(d.length<=2)return d.length?"("+d:d;if(d.length<=7)return "("+d.slice(0,2)+") "+d.slice(2);return "("+d.slice(0,2)+") "+d.slice(2,7)+"-"+d.slice(7)};
 phoneInputs.forEach(i=>i.addEventListener("input",()=>{i.value=formatPhone(i.value)}));
 const validEmail=v=>/^[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}$/i.test(v);
 const validPhone=v=>/^[1-9][0-9]9[0-9]{8}$/.test(v.replace(/\D/g,""));
 const ageAt=(date)=>{const d=new Date(date+"T12:00:00"),n=new Date();let a=n.getFullYear()-d.getFullYear();if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))a--;return a};
 function toggleGuardian(){const minor=birth.value&&ageAt(birth.value)<18;guardian.hidden=!minor;guardian.querySelector('input[name="guardian_name"]').required=!!minor;guardian.querySelector('input[name="guardian_whatsapp"]').required=!!minor;const auth=document.getElementById("guardianAuthorization");if(auth)auth.required=!!minor}
 birth.addEventListener("change",toggleGuardian);toggleGuardian();
 form.addEventListener("submit",async e=>{
  e.preventDefault();message.textContent="";message.hidden=true;
  const v=form.querySelectorAll("input,select");
  const value=(selector)=>form.querySelector(selector)?.value?.trim()||"";
  const minor=value('input[type="date"]')&&ageAt(value('input[type="date"]'))<18;
  if(!validEmail(value('input[name="email"]'))){showMessage("Informe um endereço de e-mail válido.");return}
  if(!validPhone(value('input[name="whatsapp"]'))){showMessage("Informe um WhatsApp válido com DDD e 9 dígitos. Ex.: (15) 91234-5678.");return}
  if(minor&&!document.getElementById("guardianAuthorization").checked){showMessage("Para menores de 18 anos, é necessária a autorização do responsável.");return}
  if(minor&&!validPhone(value('input[name="guardian_whatsapp"]'))){showMessage("Informe um WhatsApp válido do responsável.");return}
  if(value('input[name="guardian_email"]')&&!validEmail(value('input[name="guardian_email"]'))){showMessage("Informe um e-mail válido do responsável.");return}
  const proof=document.getElementById("paymentProof").files[0];
  if(!proof){showMessage("Anexe o comprovante para enviar a inscrição.");return}
  if(proof.size>10485760){showMessage("O comprovante deve ter até 10 MB.");return}
  if(!["application/pdf","image/jpeg","image/png","image/webp"].includes(proof.type)){showMessage("Formato não permitido. Envie PDF, JPG, PNG ou WEBP.");return}
  const signature=new Uint8Array(await proof.slice(0,12).arrayBuffer());
  const starts=(...bytes)=>bytes.every((byte,index)=>signature[index]===byte);
  const validSignature=
   (proof.type==="application/pdf"&&starts(0x25,0x50,0x44,0x46,0x2d))||
   (proof.type==="image/jpeg"&&starts(0xff,0xd8,0xff))||
   (proof.type==="image/png"&&starts(0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a))||
   (proof.type==="image/webp"&&starts(0x52,0x49,0x46,0x46)&&signature[8]===0x57&&signature[9]===0x45&&signature[10]===0x42&&signature[11]===0x50);
  if(!validSignature){showMessage("O conteúdo do arquivo não corresponde a um PDF, JPG, PNG ou WEBP válido.");return}
  submit.disabled=true;submit.textContent="Enviando solicitação e comprovante...";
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
   const token=Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,"0")).join("");
   const {error:prepError}=await client.rpc("prepare_application_proof_upload",{p_application_id:result.application_id,p_token:token});
   if(prepError)throw new Error("Solicitação registrada. Guarde o protocolo "+result.protocol+" e contate a diretoria para concluir o envio do comprovante.");
   const uploadBody=new FormData();uploadBody.append("application_id",result.application_id);uploadBody.append("upload_token",token);uploadBody.append("file",proof,proof.name);
   const {data:uploadData,error:uploadError}=await client.functions.invoke("upload-application-proof",{body:uploadBody});
   if(uploadError||uploadData?.success!==true)throw new Error("Solicitação registrada, mas o comprovante não foi anexado. Guarde o protocolo "+result.protocol+" e contate a diretoria.");
   let emailSent=false;
   try{
    const {data:mailData,error:mailError}=await client.functions.invoke("send-application-receipt",{body:{application_id:result.application_id}});
    if(mailError||mailData?.success!==true)throw mailError||new Error(mailData?.error||"Não foi possível enviar o e-mail.");
    emailSent=true;
   }catch(mailError){console.warn("Solicitação registrada, mas o e-mail de confirmação não foi enviado:",mailError)}
   form.reset();toggleGuardian();
   message.hidden=false;message.innerHTML='<strong>Solicitação enviada com sucesso!</strong><br>Seu protocolo é <b>'+result.protocol+'</b>. '+(emailSent?'Enviamos uma confirmação para o e-mail informado.':'Guarde seu protocolo. Não conseguimos enviar o e-mail de confirmação agora; a solicitação foi registrada normalmente.')+' A diretoria fará a análise.';
   message.classList.add("success");
  }catch(err){showMessage(err.message||"Não foi possível enviar. Tente novamente.")}
  finally{submit.disabled=false;submit.textContent="Enviar solicitação ↗"}
 });
})();