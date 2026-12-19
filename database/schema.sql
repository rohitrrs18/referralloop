create extension if not exists "pgcrypto";

create table if not exists public.facilities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('clinic','hospital')),
  address text not null,
  city text not null,
  phone text not null,
  email text not null,
  status text not null default 'approved' check (status in ('pending','approved','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('clinic','hospital','admin')),
  facility_id uuid references public.facilities(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referral_code text not null unique,
  qr_token text not null unique,
  patient_name text not null,
  patient_age int not null check (patient_age >= 0 and patient_age <= 130),
  patient_contact text,
  referring_facility_id uuid not null references public.facilities(id),
  receiving_facility_id uuid not null references public.facilities(id),
  reason text not null,
  department text not null,
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  referral_date date not null,
  notes text,
  consent_confirmed boolean not null default false,
  status text not null default 'created' check (status in (
    'created','sent','acknowledged','appointment_scheduled',
    'patient_attended','consultation_completed','feedback_sent',
    'closed','rejected','cancelled'
  )),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  acknowledgement_deadline_hours int not null default 48,
  appointment_date date,
  consultation_date date,
  closed_at timestamptz
);

create index if not exists idx_referrals_referring on public.referrals(referring_facility_id);
create index if not exists idx_referrals_receiving on public.referrals(receiving_facility_id);
create index if not exists idx_referrals_status on public.referrals(status);
create index if not exists idx_referrals_created on public.referrals(created_at desc);

create table if not exists public.referral_status_history (
  id uuid primary key default gen_random_uuid(),
  referral_id uuid not null references public.referrals(id) on delete cascade,
  status text not null,
  changed_by uuid not null references auth.users(id),
  changed_by_name text not null,
  note text,
  timestamp timestamptz not null default now()
);
create index if not exists idx_history_referral on public.referral_status_history(referral_id);

create table if not exists public.referral_feedback (
  id uuid primary key default gen_random_uuid(),
  referral_id uuid not null unique references public.referrals(id) on delete cascade,
  consultation_completed boolean not null,
  consultation_date date not null,
  outcome_category text not null,
  follow_up_required boolean not null default false,
  notes text,
  submitted_by uuid not null references auth.users(id),
  submitted_by_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.referral_alerts (
  id uuid primary key default gen_random_uuid(),
  referral_id uuid not null references public.referrals(id) on delete cascade,
  alert_type text not null,
  reason text not null,
  recommended_action text not null,
  reviewed boolean not null default false,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_alerts_referral on public.referral_alerts(referral_id);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  user_email text,
  action text not null,
  entity_type text not null,
  entity_id text,
  details text,
  created_at timestamptz not null default now()
);

create or replace function public.current_user_role()
returns text language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.current_user_facility()
returns uuid language sql stable security definer set search_path = public
as $$ select facility_id from public.profiles where id = auth.uid() $$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists trg_facilities_updated on public.facilities;
create trigger trg_facilities_updated before update on public.facilities
for each row execute function public.touch_updated_at();

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
for each row execute function public.touch_updated_at();

drop trigger if exists trg_referrals_updated on public.referrals;
create trigger trg_referrals_updated before update on public.referrals
for each row execute function public.touch_updated_at();

alter table public.facilities enable row level security;
alter table public.profiles enable row level security;
alter table public.referrals enable row level security;
alter table public.referral_status_history enable row level security;
alter table public.referral_feedback enable row level security;
alter table public.referral_alerts enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "facilities read" on public.facilities;
create policy "facilities read" on public.facilities
for select to authenticated using (true);

drop policy if exists "facilities insert own" on public.facilities;
create policy "facilities insert own" on public.facilities
for insert to authenticated with check (true);

drop policy if exists "facilities update admin" on public.facilities;
create policy "facilities update admin" on public.facilities
for update to authenticated using (public.current_user_role() = 'admin');

drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own" on public.profiles
for select to authenticated using (id = auth.uid() or public.current_user_role() = 'admin');

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles
for insert to authenticated with check (id = auth.uid());

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
for update to authenticated using (id = auth.uid() or public.current_user_role() = 'admin');

drop policy if exists "referrals read" on public.referrals;
create policy "referrals read" on public.referrals
for select to authenticated using (
  public.current_user_role() = 'admin'
  or (public.current_user_role() = 'clinic' and referring_facility_id = public.current_user_facility())
  or (public.current_user_role() = 'hospital' and receiving_facility_id = public.current_user_facility())
);

drop policy if exists "referrals insert clinic" on public.referrals;
create policy "referrals insert clinic" on public.referrals
for insert to authenticated with check (
  public.current_user_role() = 'clinic'
  and referring_facility_id = public.current_user_facility()
  and created_by = auth.uid()
);

drop policy if exists "referrals update" on public.referrals;
create policy "referrals update" on public.referrals
for update to authenticated using (
  public.current_user_role() = 'admin'
  or (public.current_user_role() = 'clinic' and referring_facility_id = public.current_user_facility())
  or (public.current_user_role() = 'hospital' and receiving_facility_id = public.current_user_facility())
);

drop policy if exists "history read" on public.referral_status_history;
create policy "history read" on public.referral_status_history
for select to authenticated using (
  exists (select 1 from public.referrals r where r.id = referral_id)
);

drop policy if exists "history insert" on public.referral_status_history;
create policy "history insert" on public.referral_status_history
for insert to authenticated with check (
  exists (select 1 from public.referrals r where r.id = referral_id)
  and changed_by = auth.uid()
);

drop policy if exists "feedback read" on public.referral_feedback;
create policy "feedback read" on public.referral_feedback
for select to authenticated using (
  exists (select 1 from public.referrals r where r.id = referral_id)
);

drop policy if exists "feedback insert hospital" on public.referral_feedback;
create policy "feedback insert hospital" on public.referral_feedback
for insert to authenticated with check (
  public.current_user_role() = 'hospital'
  and submitted_by = auth.uid()
  and exists (
    select 1 from public.referrals r
    where r.id = referral_id and r.receiving_facility_id = public.current_user_facility()
  )
);

drop policy if exists "alerts read" on public.referral_alerts;
create policy "alerts read" on public.referral_alerts
for select to authenticated using (
  exists (select 1 from public.referrals r where r.id = referral_id)
);

drop policy if exists "alerts insert" on public.referral_alerts;
create policy "alerts insert" on public.referral_alerts
for insert to authenticated with check (
  exists (select 1 from public.referrals r where r.id = referral_id)
);

drop policy if exists "alerts update" on public.referral_alerts;
create policy "alerts update" on public.referral_alerts
for update to authenticated using (
  exists (select 1 from public.referrals r where r.id = referral_id)
);

drop policy if exists "audit read admin" on public.audit_logs;
create policy "audit read admin" on public.audit_logs
for select to authenticated using (public.current_user_role() = 'admin');

drop policy if exists "audit insert" on public.audit_logs;
create policy "audit insert" on public.audit_logs
for insert to authenticated with check (true);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role, facility_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    coalesce(new.raw_user_meta_data->>'role', 'clinic'),
    (new.raw_user_meta_data->>'facility_id')::uuid
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();