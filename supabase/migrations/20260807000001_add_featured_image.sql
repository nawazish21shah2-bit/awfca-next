-- Add a separate "featured image" that appears in the program detail content area.
-- The existing image_url/image_asset_id remain the cover (PageHero background).

alter table public.programs
  add column if not exists featured_image_url text,
  add column if not exists featured_image_asset_id uuid references public.media_assets (id) on delete set null;
