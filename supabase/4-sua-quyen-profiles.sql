-- Sửa lỗi "permission denied for table profiles" ở trang Quản lý tài khoản.
-- Cho phép MÁY CHỦ của trang web (khoá dịch vụ, không bao giờ gửi tới trình duyệt)
-- đọc danh sách tài khoản để hiện, cấp lại PIN và xoá học sinh.
-- Chạy MỘT LẦN trong Supabase → SQL Editor → Run. Chạy lại cũng không sao.

grant select, insert, update, delete on public.profiles to service_role;

-- Kiểm tra: phải thấy danh sách tài khoản (cô là admin, các em là student)
select email, role from public.profiles order by role, email;
