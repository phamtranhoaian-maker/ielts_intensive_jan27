-- Recap buổi học cho trang IELTS Intensive.
-- Chạy toàn bộ tệp này MỘT LẦN trong Supabase → SQL Editor → Run.
-- Chỉ máy chủ của trang web (khoá dịch vụ) đọc/ghi bảng này; trình duyệt không truy cập trực tiếp.

create table if not exists public.ielts_recaps (
  id uuid primary key default gen_random_uuid(),
  lesson_date date not null,
  title text not null default '',
  html text not null,
  created_at timestamptz not null default now()
);

alter table public.ielts_recaps enable row level security;

revoke all on public.ielts_recaps from anon, authenticated;
grant all on public.ielts_recaps to service_role;

-- Kiểm tra: bảng trống, chưa có buổi nào
select count(*) as so_buoi_recap from public.ielts_recaps;
