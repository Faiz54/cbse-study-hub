-- Enable extensions
create extension if not exists pgcrypto;

-- Subjects table
create table if not exists public.subjects (
	id uuid primary key default gen_random_uuid(),
	title text not null,
	slug text not null unique,
	created_at timestamp with time zone default now()
);

-- Chapters table
create table if not exists public.chapters (
	id uuid primary key default gen_random_uuid(),
	subject_id uuid not null references public.subjects(id) on delete cascade,
	title text not null,
	slug text not null,
	objectives text[] default '{}',
	key_points text[] default '{}',
	important_questions text[] default '{}',
	pdf_url text,
	created_at timestamp with time zone default now(),
	unique(subject_id, slug)
);

-- Row Level Security
alter table public.subjects enable row level security;
alter table public.chapters enable row level security;

-- Read policies for anon
drop policy if exists "Subjects are readable by anyone" on public.subjects;
create policy "Subjects are readable by anyone" on public.subjects
	for select using (true);

drop policy if exists "Chapters are readable by anyone" on public.chapters;
create policy "Chapters are readable by anyone" on public.chapters
	for select using (true);

-- Write policies (restrict to service role by default)
-- Rely on service_role key for writes (no general insert/update/delete policies)

-- Helpful indexes
create index if not exists idx_subjects_slug on public.subjects(slug);
create index if not exists idx_chapters_subject on public.chapters(subject_id);
create index if not exists idx_chapters_slug on public.chapters(slug);

-- Download requests log
create table if not exists public.download_requests (
	id uuid primary key default gen_random_uuid(),
	chapter_id uuid not null references public.chapters(id) on delete cascade,
	name text not null,
	email text not null,
	phone text not null,
	created_at timestamptz default now()
);

alter table public.download_requests enable row level security;
drop policy if exists "Insert via service role only" on public.download_requests;
create policy "Insert via service role only" on public.download_requests
	for insert with check (auth.role() = 'service_role');

-- Seed example data (optional)
-- insert into public.subjects (title, slug) values ('Mathematics', 'mathematics') on conflict do nothing;
-- insert into public.chapters (subject_id, title, slug) select id, 'Real Numbers', 'real-numbers' from public.subjects where slug='mathematics' on conflict do nothing;

-- User-related tables
create table if not exists public.user_profiles (
	user_id uuid primary key,
	full_name text,
	created_at timestamptz default now()
);

alter table public.user_profiles enable row level security;

drop policy if exists "User can read own profile" on public.user_profiles;
create policy "User can read own profile" on public.user_profiles
	for select using (auth.uid() = user_id);

drop policy if exists "User can upsert own profile" on public.user_profiles;
create policy "User can upsert own profile" on public.user_profiles
	for insert with check (auth.uid() = user_id);

drop policy if exists "User can update own profile" on public.user_profiles;
create policy "User can update own profile" on public.user_profiles
	for update using (auth.uid() = user_id);

-- Bookmarks
create table if not exists public.bookmarks (
	user_id uuid not null,
	chapter_id uuid not null references public.chapters(id) on delete cascade,
	created_at timestamptz default now(),
	primary key (user_id, chapter_id)
);

alter table public.bookmarks enable row level security;

drop policy if exists "User manages own bookmarks" on public.bookmarks;
create policy "User manages own bookmarks" on public.bookmarks
	for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Progress
create table if not exists public.progress (
	user_id uuid not null,
	chapter_id uuid not null references public.chapters(id) on delete cascade,
	status text not null check (status in ('not_started','in_progress','completed')),
	updated_at timestamptz default now(),
	primary key (user_id, chapter_id)
);

alter table public.progress enable row level security;

drop policy if exists "User manages own progress" on public.progress;
create policy "User manages own progress" on public.progress
	for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
