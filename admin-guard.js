/* Proteção de páginas administrativas do Clube Ônix.
   O controle visual complementa, mas não substitui, as políticas RLS do Supabase. */
(() => {
  const PERMISSIONS = {
    "socio-admin.html": "members.view",
    "inscricoes-admin.html": "applications.manage",
    "beneficios-admin.html": "benefits.manage",
    "compras-admin.html": "inventory.manage",
    "financeiro-admin.html": "finance.view"
  };
  const permission = PERMISSIONS[location.pathname.split("/").pop()] || "dashboard.view";
  const URL = "https://cqyvlwaupnuzduyjiasd.supabase.co";
  const KEY = "sb_publishable_jRiTO94xNW7eCfChtiLHfg_G2IKRRCd";
  const reveal = () => { document.documentElement.style.visibility = "visible"; };
  const deny = (message) => {
    document.body.innerHTML = '<main style="max-width:560px;margin:12vh auto;padding:28px;font:15px system-ui;color:#10213b;background:#fff;border:1px solid #e1e8f0;border-radius:18px"><h1 style="color:#061d45">Acesso não autorizado</h1><p>'+message+'</p><a href="central.html" style="display:inline-block;padding:11px 16px;background:#082f73;color:white;border-radius:9px;text-decoration:none;font-weight:700">Voltar ao login</a></main>';
    reveal();
  };
  async function verify() {
    if (!window.supabase?.createClient) throw new Error("Não foi possível carregar o serviço de autenticação.");
    const client = window.supabase.createClient(URL, KEY);
    const { data: { session }, error } = await client.auth.getSession();
    if (error || !session) { location.replace("central.html"); return; }
    const { data: profile, error: profileError } = await client.from("profiles").select("is_active").eq("id", session.user.id).maybeSingle();
    if (profileError || !profile?.is_active) { await client.auth.signOut(); deny("Seu perfil não está ativo. Solicite a liberação à administração."); return; }
    const { data: allowed, error: permissionError } = await client.rpc("current_user_has_permission", { p_permission: permission });
    if (permissionError || allowed !== true) { deny("Sua conta não possui a permissão necessária para este módulo ("+permission+")."); return; }
    const top = document.querySelector(".portal-header, .top");
    if (top && !document.getElementById("adminSignOut") && !document.getElementById("logout")) {
      let actions = top.querySelector(".portal-actions");
      if (!actions) {
        actions = document.createElement("div");
        actions.className = "portal-actions";
        top.appendChild(actions);
      }
      const signOut = document.createElement("button");
      signOut.id = "adminSignOut";
      signOut.className = "logout";
      signOut.textContent = "Sair da conta ↗";
      signOut.type = "button";
      actions.appendChild(signOut);
      signOut.addEventListener("click", async () => {
        signOut.disabled = true;
        signOut.textContent = "Saindo…";
        await client.auth.signOut();
        location.replace("central.html");
      });
    }
    reveal();
  }
  verify().catch(() => { deny("Não foi possível validar sua sessão. Confira sua conexão e tente novamente."); });
})();