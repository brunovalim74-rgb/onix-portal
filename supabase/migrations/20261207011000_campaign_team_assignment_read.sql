create policy campaign_staff_team_read on public.campaign_staff for select to authenticated using ((select public.is_campaign_staff(array['admin','manager','preparation','delivery','operator'])));
