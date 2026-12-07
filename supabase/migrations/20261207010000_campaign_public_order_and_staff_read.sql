-- Leitura pública apenas do catálogo da campanha que está aberta e publicada.
grant select on public.campaigns, public.campaign_products to anon;
create policy campaigns_public_open_read on public.campaigns for select to anon, authenticated using (status='open' and is_published=true and (opens_at is null or now() >= opens_at) and (closes_at is null or now() <= closes_at));
create policy campaign_products_public_open_read on public.campaign_products for select to anon, authenticated using (is_active=true and exists (select 1 from public.campaigns c where c.id=campaign_id and c.status='open' and c.is_published=true and (c.opens_at is null or now() >= c.opens_at) and (c.closes_at is null or now() <= c.closes_at)));
-- Equipe ativa pode consultar catálogo operacional; escrita segue restrita.
create policy campaigns_staff_read on public.campaigns for select to authenticated using ((select public.is_campaign_staff(array['admin','manager','preparation','delivery','operator'])));
create policy campaign_products_staff_read on public.campaign_products for select to authenticated using ((select public.is_campaign_staff(array['admin','manager','preparation','delivery','operator'])));
