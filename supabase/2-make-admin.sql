-- BƯỚC 2: Sau khi đã tạo tài khoản của cô trong Supabase → Authentication → Users,
-- thay email bên dưới bằng email đó rồi bấm Run.

update public.profiles
set role = 'admin'
where email = lower('EMAIL_CUA_CO@example.com');

-- Kiểm tra: dòng của cô phải hiện role = admin
select email, role from public.profiles order by role, email;
