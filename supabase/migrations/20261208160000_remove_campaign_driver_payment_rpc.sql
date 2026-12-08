-- Remove a ação de marcar pagamento pela página do entregador.
drop function if exists public.campaign_driver_mark_order_paid(uuid);
