-- Recap buổi học + tài liệu đính kèm cho trang IELTS Intensive.
-- Chạy toàn bộ tệp này trong Supabase → SQL Editor → Run.
-- Chạy lại nhiều lần cũng không sao (không mất dữ liệu đã có).
-- Chỉ máy chủ của trang web (khoá dịch vụ) đọc/ghi; trình duyệt không truy cập trực tiếp.

create table if not exists public.ielts_recaps (
  id uuid primary key default gen_random_uuid(),
  lesson_date date not null,
  title text not null default '',
  html text not null default '',
  files jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Nếu bảng đã được tạo bằng bản cũ của tệp này thì bổ sung phần còn thiếu.
alter table public.ielts_recaps add column if not exists files jsonb not null default '[]'::jsonb;
alter table public.ielts_recaps alter column html set default '';

alter table public.ielts_recaps enable row level security;
revoke all on public.ielts_recaps from anon, authenticated;
grant all on public.ielts_recaps to service_role;

-- Kho file riêng tư cho tài liệu đính kèm (không ai mở được nếu không qua trang web).
insert into storage.buckets (id, name, public, file_size_limit)
values ('ielts-recap-files', 'ielts-recap-files', false, 10485760)
on conflict (id) do update set public = false;

-- Kiểm tra: phải thấy 1 dòng ielts-recap-files và số buổi recap hiện có
select (select count(*) from public.ielts_recaps) as so_buoi_recap,
       (select id from storage.buckets where id = 'ielts-recap-files') as kho_file;
