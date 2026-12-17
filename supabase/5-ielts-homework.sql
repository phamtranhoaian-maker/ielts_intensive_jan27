-- Nộp bài tập về nhà (link Google Drive) cho từng buổi recap của trang IELTS Intensive.
-- Chạy toàn bộ tệp này trong Supabase → SQL Editor → Run.
-- Chạy lại nhiều lần cũng không sao (không mất dữ liệu đã có).
-- Chỉ máy chủ của trang web (khoá dịch vụ) đọc/ghi; trình duyệt không truy cập trực tiếp.

create table if not exists public.ielts_homework (
  id uuid primary key default gen_random_uuid(),
  recap_id uuid not null references public.ielts_recaps (id) on delete cascade,
  student_id uuid not null references auth.users (id) on delete cascade,
  student_name text not null default '',
  link text not null,
  note text not null default '',
  submitted_at timestamptz not null default now(),
  feedback text not null default '',
  feedback_at timestamptz,
  unique (recap_id, student_id)
);

alter table public.ielts_homework enable row level security;
revoke all on public.ielts_homework from anon, authenticated;
grant all on public.ielts_homework to service_role;

-- Kiểm tra: phải thấy số 0 (hoặc số bài đã nộp)
select count(*) as so_bai_da_nop from public.ielts_homework;
