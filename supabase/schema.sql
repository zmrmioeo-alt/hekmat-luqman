-- Hekmat Luqman platform schema starter
-- Apply only after creating a Supabase project and reviewing the policies.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'عضو حکمت',
  avatar_url text,
  bio text,
  interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null default 'community',
  description text not null,
  logo_url text,
  is_public boolean not null default true,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member','volunteer','moderator','admin')),
  joined_at timestamptz not null default now(),
  primary key (organization_id,user_id)
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete set null,
  title text not null,
  description text not null,
  category text not null default 'social',
  status text not null default 'draft' check (status in ('draft','published','completed','cancelled')),
  location_label text,
  starts_at timestamptz,
  ends_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.volunteer_signups (
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  note text,
  status text not null default 'pending' check (status in ('pending','accepted','withdrawn','completed')),
  created_at timestamptz not null default now(),
  primary key (campaign_id,user_id)
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete set null,
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  venue text,
  meeting_url text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.event_registrations (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'registered' check (status in ('registered','cancelled','attended')),
  created_at timestamptz not null default now(),
  primary key (event_id,user_id)
);

create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  name text not null,
  is_private boolean not null default false,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.channel_members (
  channel_id uuid not null references public.channels(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (channel_id,user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.channels(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  edited_at timestamptz
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text,
  level text not null default 'general',
  is_published boolean not null default false,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  content text,
  position integer not null default 0
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.impact_logs (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.campaigns(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  metric text not null,
  value numeric not null default 0 check (value >= 0),
  unit text not null,
  evidence_url text,
  recorded_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create index if not exists campaigns_public_idx on public.campaigns(status, starts_at);
create index if not exists events_starts_idx on public.events(starts_at);
create index if not exists messages_channel_created_idx on public.messages(channel_id, created_at desc);
create index if not exists notifications_user_created_idx on public.notifications(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.campaigns enable row level security;
alter table public.volunteer_signups enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.channels enable row level security;
alter table public.channel_members enable row level security;
alter table public.messages enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.notifications enable row level security;
alter table public.impact_logs enable row level security;

create policy "profiles readable by signed-in users" on public.profiles for select to authenticated using (true);
create policy "users insert own profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "users update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "public orgs and own orgs readable" on public.organizations for select to authenticated using (is_public or created_by = (select auth.uid()) or exists (select 1 from public.organization_members m where m.organization_id = id and m.user_id = (select auth.uid())));
create policy "signed-in users create orgs" on public.organizations for insert to authenticated with check (created_by = (select auth.uid()));
create policy "org creator updates org" on public.organizations for update to authenticated using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));
create policy "org creator deletes org" on public.organizations for delete to authenticated using (created_by = (select auth.uid()));

create policy "memberships visible to self or org creator" on public.organization_members for select to authenticated using (user_id = (select auth.uid()) or exists (select 1 from public.organizations o where o.id = organization_id and o.created_by = (select auth.uid())));
create policy "users join as themselves" on public.organization_members for insert to authenticated with check (user_id = (select auth.uid()) and role = 'member');
create policy "users leave own membership" on public.organization_members for delete to authenticated using (user_id = (select auth.uid()));

create policy "published campaigns readable" on public.campaigns for select to authenticated using (status = 'published' or created_by = (select auth.uid()));
create policy "users create campaigns" on public.campaigns for insert to authenticated with check (created_by = (select auth.uid()));
create policy "campaign creator updates" on public.campaigns for update to authenticated using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));
create policy "campaign creator deletes" on public.campaigns for delete to authenticated using (created_by = (select auth.uid()));

create policy "users view own volunteer signups" on public.volunteer_signups for select to authenticated using (user_id = (select auth.uid()) or exists (select 1 from public.campaigns c where c.id = campaign_id and c.created_by = (select auth.uid())));
create policy "users volunteer for themselves" on public.volunteer_signups for insert to authenticated with check (user_id = (select auth.uid()));
create policy "users update own signup" on public.volunteer_signups for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "users withdraw own signup" on public.volunteer_signups for delete to authenticated using (user_id = (select auth.uid()));

create policy "events readable to signed-in users" on public.events for select to authenticated using (true);
create policy "event creator inserts" on public.events for insert to authenticated with check (created_by = (select auth.uid()));
create policy "event creator updates" on public.events for update to authenticated using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));
create policy "event creator deletes" on public.events for delete to authenticated using (created_by = (select auth.uid()));

create policy "registrations visible to self or event creator" on public.event_registrations for select to authenticated using (user_id = (select auth.uid()) or exists (select 1 from public.events e where e.id = event_id and e.created_by = (select auth.uid())));
create policy "users register themselves" on public.event_registrations for insert to authenticated with check (user_id = (select auth.uid()));
create policy "users update own registration" on public.event_registrations for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "users cancel own registration" on public.event_registrations for delete to authenticated using (user_id = (select auth.uid()));

create policy "channels visible to members or public" on public.channels for select to authenticated using (not is_private or created_by = (select auth.uid()) or exists (select 1 from public.channel_members cm where cm.channel_id = id and cm.user_id = (select auth.uid())));
create policy "channel creator creates" on public.channels for insert to authenticated with check (created_by = (select auth.uid()));
create policy "channel creator updates" on public.channels for update to authenticated using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));
create policy "channel creator deletes" on public.channels for delete to authenticated using (created_by = (select auth.uid()));

create policy "channel members visible to channel members" on public.channel_members for select to authenticated using (user_id = (select auth.uid()) or exists (select 1 from public.channel_members mine where mine.channel_id = channel_id and mine.user_id = (select auth.uid())));
create policy "users add themselves to channels" on public.channel_members for insert to authenticated with check (user_id = (select auth.uid()));
create policy "users leave channels" on public.channel_members for delete to authenticated using (user_id = (select auth.uid()));

create policy "messages readable by channel members" on public.messages for select to authenticated using (exists (select 1 from public.channel_members cm where cm.channel_id = channel_id and cm.user_id = (select auth.uid())) or exists (select 1 from public.channels c where c.id = channel_id and not c.is_private));
create policy "channel members send messages" on public.messages for insert to authenticated with check (sender_id = (select auth.uid()) and exists (select 1 from public.channel_members cm where cm.channel_id = channel_id and cm.user_id = (select auth.uid())));
create policy "senders edit own messages" on public.messages for update to authenticated using (sender_id = (select auth.uid())) with check (sender_id = (select auth.uid()));
create policy "senders delete own messages" on public.messages for delete to authenticated using (sender_id = (select auth.uid()));

create policy "published courses readable" on public.courses for select to authenticated using (is_published or created_by = (select auth.uid()));
create policy "course creators manage courses" on public.courses for insert to authenticated with check (created_by = (select auth.uid()));
create policy "course creators update courses" on public.courses for update to authenticated using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));
create policy "course creators delete courses" on public.courses for delete to authenticated using (created_by = (select auth.uid()));
create policy "lessons of published courses readable" on public.lessons for select to authenticated using (exists (select 1 from public.courses c where c.id = course_id and (c.is_published or c.created_by = (select auth.uid()))));
create policy "course owners create lessons" on public.lessons for insert to authenticated with check (exists (select 1 from public.courses c where c.id = course_id and c.created_by = (select auth.uid())));
create policy "course owners update lessons" on public.lessons for update to authenticated using (exists (select 1 from public.courses c where c.id = course_id and c.created_by = (select auth.uid()))) with check (exists (select 1 from public.courses c where c.id = course_id and c.created_by = (select auth.uid())));
create policy "course owners delete lessons" on public.lessons for delete to authenticated using (exists (select 1 from public.courses c where c.id = course_id and c.created_by = (select auth.uid())));

create policy "users read own notifications" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "users update own notifications" on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "impact logs readable by signed-in users" on public.impact_logs for select to authenticated using (true);
create policy "users record impact logs" on public.impact_logs for insert to authenticated with check (recorded_by = (select auth.uid()));
