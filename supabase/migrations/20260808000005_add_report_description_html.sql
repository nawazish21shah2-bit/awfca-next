-- Add descriptionHtml field to reports table for rich text editor support
-- This allows storing HTML content from the rich text editor alongside plain text

alter table public.reports
add column if not exists description_html text;

-- Add comment to document the new field
comment on column public.reports.description_html is 'HTML version of the description from rich text editor (for formatted report descriptions)';
