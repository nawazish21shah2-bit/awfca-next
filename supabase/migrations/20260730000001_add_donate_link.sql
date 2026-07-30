-- Add donate_link column to programs table
-- This allows each program to have a specific donation link from the old website

alter table public.programs 
add column donate_link text;

-- Add comment to document the purpose
comment on column public.programs.donate_link is 'Specific donation link for each program (e.g., https://app.irm.io/awfca.ca/cleanwaterproject)';
