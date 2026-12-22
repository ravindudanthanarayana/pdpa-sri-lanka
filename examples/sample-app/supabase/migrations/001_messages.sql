-- Chat between parents and tutors (Supabase project region: ap-southeast-1)
create table public.messages (
  id bigserial primary key,
  sender_id uuid not null,
  recipient_id uuid not null,
  body text not null,
  created_at timestamptz default now()
);
-- TODO: add policies later
