-- Permite ao entregador desfazer uma confirmação incorreta, somente em pedidos atribuídos a ele.
create or replace function public.campaign_driver_reopen_delivery(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.campaign_orders%rowtype;
begin
  if (select auth.uid()) is null or not exists (
    select 1 from public.campaign_staff s
    where s.user_id = (select auth.uid())
      and s.is_active
      and (s.role in ('admin','delivery') or s.module_access @> array['delivery']::text[])
  ) then
    raise exception 'Acesso não autorizado';
  end if;

  select * into v_order
  from public.campaign_orders
  where id = p_order_id
    and assigned_to = (select auth.uid())
    and fulfillment_method = 'delivery'
  for update;

  if not found then
    raise exception 'Pedido não encontrado nesta rota';
  end if;

  if v_order.status <> 'delivered' then
    raise exception 'Somente uma entrega concluída pode ser reaberta';
  end if;

  update public.campaign_orders
  set status = 'out_for_delivery',
      updated_at = now()
  where id = p_order_id;

  insert into public.campaign_order_events(order_id,event_type,description,created_by)
  values (p_order_id,'delivery_reopened','Confirmação de entrega desfeita pelo entregador.',(select auth.uid()));
end;
$$;

revoke all on function public.campaign_driver_reopen_delivery(uuid) from public, anon;
grant execute on function public.campaign_driver_reopen_delivery(uuid) to authenticated;
