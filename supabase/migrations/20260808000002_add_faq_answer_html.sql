-- Add answerHtml field to faq_items table for rich text editor support
-- This allows storing HTML content from the rich text editor alongside plain text

alter table public.faq_items
add column if not exists answer_html text;

-- Add comment to document the new field
comment on column public.faq_items.answer_html is 'HTML version of the answer from rich text editor (for formatted FAQ answers)';
