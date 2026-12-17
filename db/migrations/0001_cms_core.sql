-- 日月數位行銷 CMS 核心資料表
-- 所有 CMS 資料放在獨立的 cms schema：Supabase 的 Data API（PostgREST）預設只開放 public schema，
-- 因此瀏覽器端的 anon / authenticated 金鑰完全無法讀寫這些資料；只有伺服器端以資料庫連線存取。
-- 另外每張表都啟用 RLS 且不建立任何對外 policy，作為第二道防線。

create extension if not exists pgcrypto;

create schema if not exists cms;

-- ── 管理員與登入 ─────────────────────────────────────────────
create table cms.admins (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text not null,
  password_hash text not null,
  role text not null check (role in ('owner', 'admin', 'editor', 'viewer')),
  is_active boolean not null default true,
  failed_logins integer not null default 0,
  locked_until timestamptz,
  password_changed_at timestamptz not null default now(),
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index admins_email_key on cms.admins (lower(email));

create table cms.sessions (
  id text primary key,                 -- SHA-256(token)，資料庫不保存原始 token
  admin_id uuid not null references cms.admins(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null,
  ip_hash text,
  user_agent text
);
create index sessions_admin_idx on cms.sessions (admin_id);
create index sessions_expires_idx on cms.sessions (expires_at);

create table cms.login_attempts (
  id bigserial primary key,
  key text not null,                   -- 'ip:<hash>' 或 'email:<lower email>'
  success boolean not null,
  created_at timestamptz not null default now()
);
create index login_attempts_key_idx on cms.login_attempts (key, created_at desc);

create table cms.password_resets (
  id text primary key,                 -- SHA-256(token)
  admin_id uuid not null references cms.admins(id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

-- ── 內容 ─────────────────────────────────────────────────────
-- 單一頁面型內容（首頁、關於我們、聯絡資訊、網站設定、SEO、GEO…）
create table cms.singletons (
  key text primary key,
  data jsonb not null default '{}'::jsonb,          -- 編輯中（草稿）
  published_data jsonb,                              -- 已發布版本（官網讀取）
  published_at timestamptz,                          -- 發布時間（可為未來時間＝排程）
  version integer not null default 1,
  updated_by uuid references cms.admins(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 列表型內容（服務、文章、案例、FAQ、Banner、公告…）
create table cms.entries (
  id uuid primary key default gen_random_uuid(),
  collection text not null,
  slug text,
  title text not null,
  data jsonb not null default '{}'::jsonb,
  published_data jsonb,
  published_at timestamptz,
  sort_order integer not null default 0,
  version integer not null default 1,
  deleted_at timestamptz,                            -- 資源回收筒（可還原）
  created_by uuid references cms.admins(id) on delete set null,
  updated_by uuid references cms.admins(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index entries_slug_key on cms.entries (collection, slug) where deleted_at is null and slug is not null;
create index entries_collection_idx on cms.entries (collection, sort_order) where deleted_at is null;
create index entries_public_idx on cms.entries (collection, published_at) where deleted_at is null and published_data is not null;

-- 版本紀錄（每次儲存、發布、還原都保存一份完整快照）
create table cms.revisions (
  id bigserial primary key,
  target_type text not null check (target_type in ('entry', 'singleton')),
  target_id text not null,
  version integer not null,
  action text not null,
  title text,
  data jsonb not null,
  created_by uuid references cms.admins(id) on delete set null,
  created_at timestamptz not null default now()
);
create index revisions_target_idx on cms.revisions (target_type, target_id, id desc);

-- 媒體庫
create table cms.media (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  url text not null,
  kind text not null check (kind in ('image', 'video', 'file')),
  mime text not null,
  size_bytes integer not null,
  width integer,
  height integer,
  original_name text,
  alt text not null default '',
  title text not null default '',
  deleted_at timestamptz,
  created_by uuid references cms.admins(id) on delete set null,
  created_at timestamptz not null default now()
);
create index media_created_idx on cms.media (created_at desc) where deleted_at is null;

-- 操作紀錄（只能新增，不能修改或刪除）
create table cms.audit_logs (
  id bigserial primary key,
  admin_id uuid references cms.admins(id) on delete set null,
  admin_email text,
  action text not null,
  target_type text,
  target_id text,
  summary text,
  ip_hash text,
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on cms.audit_logs (created_at desc);

create or replace function cms.audit_logs_immutable() returns trigger language plpgsql as $$
begin
  raise exception '操作紀錄不可修改或刪除';
end $$;
create trigger audit_logs_no_update before update or delete on cms.audit_logs
  for each row execute function cms.audit_logs_immutable();

-- 備份紀錄
create table cms.backups (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('manual', 'auto', 'pre-restore')),
  storage_path text,
  size_bytes integer not null default 0,
  summary jsonb not null default '{}'::jsonb,
  payload jsonb,                                     -- 未設定檔案儲存時，備份內容直接存在資料庫
  created_by uuid references cms.admins(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ── 權限隔離 ─────────────────────────────────────────────────
alter table cms.admins enable row level security;
alter table cms.sessions enable row level security;
alter table cms.login_attempts enable row level security;
alter table cms.password_resets enable row level security;
alter table cms.singletons enable row level security;
alter table cms.entries enable row level security;
alter table cms.revisions enable row level security;
alter table cms.media enable row level security;
alter table cms.audit_logs enable row level security;
alter table cms.backups enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on schema cms from anon';
    execute 'revoke all on all tables in schema cms from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on schema cms from authenticated';
    execute 'revoke all on all tables in schema cms from authenticated';
  end if;
end $$;
revoke all on schema cms from public;
