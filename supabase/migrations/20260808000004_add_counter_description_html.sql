-- Add descriptionHtml field to achievement_counters table for rich text editor support
-- This allows storing HTML content from the rich text editor alongside plain text

alter table public.achievement_counters
add column if not exists description_html text;

-- Add comment to document the new field
comment on column public.achievement_counters.description_html is 'HTML version of the description from rich text editor (for formatted counter descriptions)';
