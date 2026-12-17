-- Jalankan script ini di Supabase Dashboard -> SQL Editor -> New Query -> Run

create table if not exists public.matches (
  id bigint generated always as identity primary key,
  turnamen text not null default 'PIALA REKTOR',
  cabor text not null check (cabor in ('Futsal', 'Pingpong', 'MLBB', 'Basket')),
  babak text not null,
  tim_a text not null,
  tim_b text not null,
  skor_a integer not null default 0 check (skor_a >= 0),
  skor_b integer not null default 0 check (skor_b >= 0),
  status text not null default 'Akan Datang' check (status in ('LIVE', 'Akan Datang', 'Selesai')),
  waktu text not null,
  venue text not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.matches enable row level security;

-- Kebijakan akses: hanya pengguna yang sudah Login (authenticated) yang bisa akses CRUD
drop policy if exists "auth_select_matches" on public.matches;
create policy "auth_select_matches"
  on public.matches for select
  to authenticated
  using (true);

drop policy if exists "auth_insert_matches" on public.matches;
create policy "auth_insert_matches"
  on public.matches for insert
  to authenticated
  with check (true);

drop policy if exists "auth_update_matches" on public.matches;
create policy "auth_update_matches"
  on public.matches for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "auth_delete_matches" on public.matches;
create policy "auth_delete_matches"
  on public.matches for delete
  to authenticated
  using (true);

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.matches to authenticated;

-- Data awal sesuai rancangan Figma Arena Kampus (Piala Rektor)
insert into public.matches (turnamen, cabor, babak, tim_a, tim_b, skor_a, skor_b, status, waktu, venue)
values
  ('PIALA REKTOR', 'Futsal', 'Perempat final', 'PVNKRECORD', 'Panitia Rewel', 3, 0, 'LIVE', 'Babak kedua • 32''', 'GOR Universitas'),
  ('PIALA REKTOR', 'Futsal', 'Perempat final', 'Sains', 'Arsitektur', 0, 0, 'Akan Datang', '16:00 WIB', 'GOR Universitas'),
  ('PIALA REKTOR', 'Futsal', 'Perempat final', 'Teknik', 'Ekonomi', 4, 2, 'Selesai', '13:30 WIB', 'GOR Universitas'),
  ('PIALA REKTOR', 'Futsal', 'Perempat final', 'Kedokteran', 'FISIP', 0, 0, 'Akan Datang', '17:30 WIB', 'GOR Universitas'),
  ('PIALA REKTOR', 'Pingpong', 'Semifinal', 'TI United', 'Matematika FC', 2, 1, 'LIVE', 'Set ke-3', 'Aula Saintek'),
  ('PIALA REKTOR', 'MLBB', 'Semifinal', 'Ar-Raniry Esport', 'Syiah Squad', 1, 2, 'Selesai', '14:00 WIB', 'Auditorium Ali Hasjmy');
