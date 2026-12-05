const db=window.supabase.createClient("https://cqyvlwaupnuzduyjiasd.supabase.co","sb_publishable_jRiTO94xNW7eCfChtiLHfg_G2IKRRCd");
let requests=[],selected=null,tab="all",decision="";
const $=id=>document.getElementById(id), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const menuToggle=$("menuToggle"),sidebar=$("adminSidebar"),sidebarBackdrop=$("sidebarBackdrop");
function closeSidebar(){sidebar?.classList.remove("open");sidebarBackdrop?.classList.remove("open")}
menuToggle?.addEventListener("click",()=>{sidebar?.classList.toggle("open");sidebarBackdrop?.classList.toggle("open")});
sidebarBackdrop?.addEventListener("click",closeSidebar);
sidebar?.querySelectorAll("a").forEach(a=>a.addEventListener("click",closeSidebar));
const label=s=>s==="approved"?"Aprovada":s==="rejected"?"Rejeitada":"Aguardando análise";
const pill=s=>'<span class="pill '+(s==="approved"?"approved":s==="rejected"?"rejected":"pending")+'">'+label(s)+'</span>';
const dateBR=s=>s?new Date(s+"T12:00:00").toLocaleDateString("pt-BR"):"—";
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),3200)}
async function load(){
 $("rows").innerHTML='<tr><td colspan="6" class="empty">Carregando solicitações...</td></tr>';
 ["pendingCount","approvedCount","rejectedCount","duplicateCount"].forEach(id=>$(id).textContent="—");
 $("count").textContent="Consultando o banco de dados...";
 const {data:apps,error:appsError}=await db.from("applications").select("*").order("created_at",{ascending:false});
 if(appsError){$("rows").innerHTML='<tr><td colspan="6" class="empty">Falha ao consultar inscrições: '+esc(appsError.message)+'</td></tr>';$("count").textContent="Não foi possível atualizar os indicadores.";toast("Erro ao carregar inscrições: "+appsError.message);return;}
 const {data:plans,error:plansError}=await db.from("plan_catalog").select("id,name,plan_key,monthly_amount");
 if(plansError){$("rows").innerHTML='<tr><td colspan="6" class="empty">Falha ao consultar planos: '+esc(plansError.message)+'</td></tr>';$("count").textContent="Falha ao carregar dados complementares.";toast("Erro ao carregar planos: "+plansError.message);return;}
 const planMap=new Map((plans||[]).map(p=>[p.id,p]));
 requests=(apps||[]).map(r=>{const plan=planMap.get(r.plan_id)||{};return {...r,plan:plan.name||"Plano não identificado",planKey:plan.plan_key||"",planAmount:Number(plan.monthly_amount||0),date:r.created_at?.slice(0,10)||"",hasDuplicate:false};});
 const pending=requests.filter(r=>r.status==="pending");
 const checks=await Promise.all(pending.map(async r=>{const {data:matches,error}=await db.rpc("find_application_duplicates",{p_application_id:r.id});return {id:r.id,duplicate:!error&&Array.isArray(matches)&&matches.length>0};}));
 const ids=new Set(checks.filter(x=>x.duplicate).map(x=>x.id));requests.forEach(r=>{r.hasDuplicate=ids.has(r.id)});render();
}


function render(){
 const q=$("search").value.toLocaleLowerCase("pt-BR"),f=$("filter").value,p=$("planFilter").value;
 const arr=requests.filter(r=>[r.full_name,r.protocol,r.email,r.whatsapp].join(" ").toLocaleLowerCase("pt-BR").includes(q)&&(!f||r.status===f)&&(!p||r.plan===p)&&(tab==="all"||(tab==="pending"&&r.status==="pending")||(tab==="approved"&&r.status==="approved")||(tab==="rejected"&&r.status==="rejected")||(tab==="duplicates"&&r.hasDuplicate)));
 const cardMarkup=r=>'<article class="application-card"><div class="application-card-head"><div><b>'+esc(r.protocol||"—")+' · '+esc(r.full_name)+'</b><small>'+dateBR(r.date)+'</small></div>'+pill(r.status)+'</div><div class="application-card-meta"><div><small>Plano</small><span>'+esc(r.plan)+'</span></div><div><small>Conferência</small><span>'+(r.hasDuplicate?'<b style="color:#a66b08">Possível duplicidade</b>':'Sem alerta')+'</span></div></div><button class="application-card-action" data-open="'+r.id+'">Analisar solicitação ↗</button></article>';
 $("rows").innerHTML=arr.map(r=>'<tr><td><div class="person"><div class="initial">'+esc(r.full_name.split(" ").map(x=>x[0]).slice(0,2).join(""))+'</div><div><b>'+esc(r.protocol||"—")+'</b><small>'+esc(r.full_name)+'</small></div></div></td><td>'+esc(r.plan)+'</td><td>'+dateBR(r.date)+'</td><td>'+pill(r.status)+'</td><td><span class="muted">'+(r.hasDuplicate?'<b style="color:#a66b08">Possível duplicidade</b>':'Sem alerta')+'</span></td><td><button class="row-action" data-open="'+r.id+'">Analisar ↗</button></td></tr>').join("");
 $("applicationCards").innerHTML=arr.length?arr.map(cardMarkup).join(""):'<div class="empty">Nenhuma solicitação encontrada.</div>';
 $("empty").hidden=arr.length>0;$("count").textContent="Exibindo "+arr.length+" de "+requests.length+" solicitações";
 $("pendingCount").textContent=requests.filter(r=>r.status==="pending").length;$("approvedCount").textContent=requests.filter(r=>r.status==="approved").length;$("rejectedCount").textContent=requests.filter(r=>r.status==="rejected").length;$("duplicateCount").textContent=requests.filter(r=>r.hasDuplicate).length;
 document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>open(b.dataset.open));
 document.querySelectorAll("[data-stat]").forEach(b=>b.classList.toggle("active",b.dataset.stat===tab));
 document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
}

async function open(id){selected=requests.find(r=>r.id===id);if(!selected)return;$("dName").textContent=selected.full_name;$("dProtocol").textContent=(selected.protocol||"—")+" · "+label(selected.status);const {data:matches,error}=await db.rpc("find_application_duplicates",{p_application_id:selected.id});const pending=requests.filter(r=>r.id!==selected.id&&r.status==="pending"&&(r.email.toLowerCase()===selected.email.toLowerCase()||r.whatsapp.replace(/\D/g,"")===selected.whatsapp.replace(/\D/g,"")));const dup=(matches||[]).map(m=>'<div class="compare-card"><small>Associado #'+esc(String(m.member_number).padStart(3,"0"))+'</small><b>'+esc(m.full_name)+'</b><span>'+esc(m.email)+'</span><span>'+esc(m.whatsapp)+'</span><span class="match-label">Contato coincidente: '+esc(m.match_type)+'</span></div>').join("")+pending.map(m=>'<div class="compare-card"><small>Solicitação '+esc(m.protocol)+'</small><b>'+esc(m.full_name)+'</b><span>'+esc(m.email)+'</span><span>'+esc(m.whatsapp)+'</span><span class="match-label">Possível duplicidade</span></div>').join("");const fields=[["Nome completo",selected.full_name],["E-mail",selected.email],["WhatsApp",selected.whatsapp],["Nascimento",dateBR(selected.birth_date)],["Plano",selected.plan],["Tamanho da camiseta",selected.shirt_size||"Não informado"],["Data da solicitação",dateBR(selected.date)],["Responsável",selected.guardian_name||"Não informado"],["WhatsApp do responsável",selected.guardian_whatsapp||"Não informado"],["E-mail do responsável",selected.guardian_email||"Não informado"]];$("dBody").innerHTML='<h3 class="section-title">Dados enviados pelo candidato</h3><div class="details">'+fields.map(x=>'<div class="detail"><small>'+esc(x[0])+'</small><b>'+esc(x[1])+'</b></div>').join("")+'</div>'+(dup?'<section class="duplicate-box"><h3>⚠ Possível duplicidade</h3><p>O alerta não bloqueia a inscrição. Confira se é a mesma pessoa ou um contato compartilhado.</p><div class="compare-grid">'+dup+'</div></section>':(error?'<p class="notice">Não foi possível verificar duplicidades.</p>':'<p class="notice">Nenhuma coincidência encontrada.</p>'))+'<div class="panel" style="margin-top:16px;padding:16px"><h3 class="section-title">Autorizações e consentimentos</h3><div class="consent-list"><div class="consent-row"><span>Termos de participação</span><b class="'+(selected.consent_terms?"consent-ok":"consent-no")+'">'+(selected.consent_terms?"Aceitos":"Não aceitos")+'</b></div><div class="consent-row"><span>Aviso de privacidade</span><b class="'+(selected.consent_privacy?"consent-ok":"consent-no")+'">'+(selected.consent_privacy?"Aceito":"Não aceito")+'</b></div><div class="consent-row"><span>Autorização do responsável</span><b class="'+(selected.guardian_authorization?"consent-ok":"consent-no")+'">'+(selected.guardian_authorization?"Confirmada":"Não se aplica / não informada")+'</b></div></div></div>';$("approve").style.display=selected.status==="pending"?"inline-block":"none";$("approve").disabled=selected.status==="pending"&&!selected.proof_path;$("approve").title=$("approve").disabled?"Falta comprovante":"";$("reject").style.display=selected.status==="pending"?"inline-block":"none";$("edit").style.display=selected.status==="pending"?"inline-block":"none";const proofPanel=document.createElement("section");proofPanel.className="panel";proofPanel.style.cssText="margin-top:16px;padding:16px";
proofPanel.innerHTML=selected.proof_path?'<h3 class="section-title">Comprovante enviado</h3><p>'+esc(selected.proof_file_name||"Arquivo anexado")+'</p><button type="button" class="primary" id="viewProof">Visualizar comprovante ↗</button>':'<h3 class="section-title">Comprovante</h3><p>Não foi anexado comprovante.</p>';
$("dBody").appendChild(proofPanel);
const proofButton=$("viewProof");if(proofButton)proofButton.onclick=async()=>{
 const applicationId=selected.id;
 const preview=window.open("about:blank","_blank");
 if(!preview){toast("O navegador bloqueou a nova aba. Permita pop-ups para visualizar o comprovante.");return}
 preview.opener=null;
 preview.document.title="Abrindo comprovante · Clube Ônix";
 preview.document.body.innerHTML='<p style="font:14px system-ui;padding:24px;color:#10213b">Carregando comprovante seguro…</p>';
 proofButton.disabled=true;
 try{
  const {data,error}=await db.functions.invoke("view-application-proof",{body:{application_id:applicationId}});
  if(error||!data?.url)throw error||new Error(data?.error||"Falha ao abrir.");
  preview.location.replace(data.url);
 }catch(err){
  preview.close();
  toast(err.message||"Falha ao abrir comprovante");
 }finally{proofButton.disabled=false}
};
$("back").classList.add("open");$("drawer").classList.add("open")}
function close(){$("back").classList.remove("open");$("drawer").classList.remove("open")}
$("close").onclick=close;$("close2").onclick=close;$("back").onclick=close;$("search").oninput=render;$("filter").onchange=render;$("planFilter").onchange=render;
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});document.querySelectorAll("[data-stat]").forEach(b=>b.onclick=()=>{tab=b.dataset.stat;render();document.querySelector(".panel")?.scrollIntoView({behavior:"smooth",block:"start"})});
$("edit").onclick=()=>{const r=selected;$("eName").value=r.full_name;$("eEmail").value=r.email;$("ePhone").value=r.whatsapp;$("eBirth").value=r.birth_date;$("ePlan").value=r.planKey;$("eSize").value=r.shirt_size||"";$("eGuardian").value=r.guardian_name||"";$("eGuardianPhone").value=r.guardian_whatsapp||"";$("eGuardianEmail").value=r.guardian_email||"";$("editModal").classList.add("open")};
$("cancelEdit").onclick=()=>$("editModal").classList.remove("open");
$("saveEdit").onclick=async()=>{if(!selected)return;const id=selected.id;const edits={full_name:$("eName").value.trim(),email:$("eEmail").value.trim(),whatsapp:$("ePhone").value.trim(),birth_date:$("eBirth").value,plan_key:$("ePlan").value.toLowerCase(),shirt_size:$("eSize").value.trim(),guardian_name:$("eGuardian").value.trim(),guardian_whatsapp:$("eGuardianPhone").value.trim(),guardian_email:$("eGuardianEmail").value.trim()};const {error}=await db.rpc("review_application",{p_application_id:id,p_decision:"pending",p_notes:"Dados revisados pela diretoria.",p_edits:edits});if(error){toast(error.message);return}$("editModal").classList.remove("open");await load();toast("Dados atualizados. O original foi preservado.");await open(id)};
function ask(d){decision=d;$("decisionTitle").textContent=d==="approve"?"Aprovar inscrição?":"Rejeitar inscrição?";$("decisionText").textContent=d==="approve"?"Será criado o cadastro do associado e atribuído o próximo número permanente.":"A solicitação será rejeitada e o protocolo preservado.";$("decisionNote").value="";$("decisionModal").classList.add("open")}
$("approve").onclick=()=>{if(selected&&!selected.proof_path){toast("Não é possível aprovar sem comprovante.");return}ask("approve")};$("reject").onclick=()=>ask("reject");$("cancelDecision").onclick=()=>$("decisionModal").classList.remove("open");
$("confirmDecision").onclick=async()=>{if(!selected)return;const id=selected.id;const {data,error}=await db.rpc("review_application",{p_application_id:id,p_decision:decision==="approve"?"approved":"rejected",p_notes:$("decisionNote").value.trim(),p_edits:{}});if(error){toast(error.message);return}$("decisionModal").classList.remove("open");const result=Array.isArray(data)?data[0]:data;let emailOk=false,emailMessage="";try{const {data:mail,error:mailError}=await db.functions.invoke("send-application-decision",{body:{application_id:id}});if(mailError||mail?.success!==true)throw mailError||new Error(mail?.error||"Falha no envio.");emailOk=true}catch(mailError){console.error("Decisão registrada, mas o e-mail não foi enviado:",mailError);emailMessage=" Atenção: não foi possível enviar o e-mail; a decisão foi salva normalmente."}await load();const msg=decision==="approve"?"Inscrição aprovada. Associado nº "+String(result.membership_number).padStart(3,"0")+" criado.":"Inscrição rejeitada. Protocolo preservado.";toast(msg+(emailOk?" E-mail enviado.":emailMessage));await open(id)};
$("export").onclick=()=>{const csv="\uFEFF"+[["Protocolo","Nome","E-mail","WhatsApp","Plano","Data","Situação"],...requests.map(r=>[r.protocol,r.full_name,r.email,r.whatsapp,r.plan,r.date,label(r.status)])].map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(";")).join("\n");const a=document.createElement("a");a.href=window.URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="inscricoes-onix.csv";a.click();window.URL.revokeObjectURL(a.href)};
load();