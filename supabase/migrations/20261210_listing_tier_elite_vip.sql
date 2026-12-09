-- Unify commercial listing tiers to free | elite | vip (ELITE $199 / VIP $299).
-- Safe to re-run. Legacy managed → elite, enterprise → vip.

begin;

-- Normalize existing rows before tightening the check constraint.
update public.venues
set
  listing_tier = case
    when listing_tier in ('enterprise', 'vip') then 'vip'
    when listing_tier in ('managed', 'elite') then 'elite'
    else 'free'
  end,
  custom_highlights = coalesce(custom_highlights, '{}'::jsonb) || jsonb_build_object(
    'tier',
    case
      when coalesce(custom_highlights->>'tier', listing_tier, '') in ('enterprise', 'vip') then 'vip'
      when coalesce(custom_highlights->>'tier', listing_tier, '') in ('managed', 'elite') then 'elite'
      when is_managed = true and coalesce(custom_highlights->>'managedBadge', '') = 'vip' then 'vip'
      when is_managed = true then 'elite'
      else 'free'
    end
  ),
  updated_at = now()
where true;

alter table public.venues drop constraint if exists venues_listing_tier_check;

alter table public.venues
  add constraint venues_listing_tier_check
  check (listing_tier in ('free', 'elite', 'vip'));

comment on column public.venues.listing_tier is
  'Commercial listing tier: free (unpaid) | elite ($199/mo) | vip ($299/mo).';

commit;
