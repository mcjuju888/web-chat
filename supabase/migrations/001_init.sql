-- Zeno Chatbot SaaS — initial schema

create table clients (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  system_prompt text not null,
  brand_color   text default '#6366f1',
  greeting      text default 'Hi! How can I help you today?',
  allowed_domains text[] default '{}',
  active        boolean default true,
  created_at    timestamptz default now()
);

create table messages (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid references clients(id) on delete cascade,
  session_id    text not null,
  channel       text not null default 'web',
  role          text not null check (role in ('user', 'assistant')),
  content       text not null,
  created_at    timestamptz default now()
);

create index on messages(session_id);
create index on messages(client_id, created_at desc);

-- Seed: test client for immediate widget testing
insert into clients (name, system_prompt, greeting, brand_color, allowed_domains)
values (
  'Test Dealership',
  'You are a helpful assistant for Test Dealership, a car dealership. Help customers with questions about inventory, pricing, financing, and booking test drives. Be friendly and concise. If you don''t know something specific, direct them to call (555) 123-4567.',
  'Hi! Welcome to Test Dealership. How can I help you today?',
  '#2563eb',
  '{}'
);
