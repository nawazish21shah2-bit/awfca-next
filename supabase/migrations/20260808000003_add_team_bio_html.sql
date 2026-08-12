-- Add bioHtml field to team_members table for rich text editor support
-- This allows storing HTML content from the rich text editor alongside plain text

alter table public.team_members
add column if not exists bio_html text;

-- Add comment to document the new field
comment on column public.team_members.bio_html is 'HTML version of the biography from rich text editor (for formatted team member bios)';
