-- BƯỚC 1: Chạy toàn bộ tệp này MỘT LẦN trong Supabase → SQL Editor → Run.
-- Tạo bảng "profiles" lưu vai trò (admin / student) của mỗi tài khoản, có bảo mật hàng (RLS).

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'student' check (role in ('admin', 'student')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Mỗi tài khoản mới tự động có một dòng profile với vai trò student.
-- Vai trò KHÔNG lấy từ dữ liệu người dùng gửi lên, nên không ai tự phong mình làm admin được.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Người đã đăng nhập chỉ được ĐỌC profile của chính mình. Không ai sửa/xoá được từ trình duyệt.
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

revoke all on public.profiles from anon;
revoke insert, update, delete on public.profiles from authenticated;
grant select on public.profiles to authenticated;
-- Máy chủ trang web (khoá dịch vụ) cần quyền này cho trang Quản lý tài khoản.
grant select, insert, update, delete on public.profiles to service_role;

-- Tạo profile cho các tài khoản đã có sẵn (nếu có).
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;
