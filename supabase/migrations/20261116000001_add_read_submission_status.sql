-- Add 'read' status to submission_status enum if not already present
alter type public.submission_status add value if not exists 'read' after 'new';

