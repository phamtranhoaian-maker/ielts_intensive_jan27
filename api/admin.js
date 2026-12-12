// Account management for Admin only: list, create student, reset password, delete student.
// Every request is checked on the server: the caller must be logged in AND have role "admin".
const crypto = require("crypto");
const { env, serviceHeaders, getCaller, noStore, STUDENT_DOMAIN, isOurStudent } = require("./_lib");

const USERNAME = /^[a-z0-9][a-z0-9._-]{1,29}$/;
const PIN = /^\d{6}$/;
const UUID = /^[0-9a-f-]{36}$/i;

// Random 6-digit PIN (000000–999999), made with a secure random generator.
const newPin = () => String(crypto.randomInt(0, 1000000)).padStart(6, "0");

async function readJson(r) {
  try {
    return await r.json();
  } catch (e) {
    return {};
  }
}

async function targetRole(id) {
  const { url } = env();
  const r = await fetch(url + "/rest/v1/profiles?select=role,email&id=eq." + encodeURIComponent(id), {
    headers: serviceHeaders(),
  });
  const rows = await readJson(r);
  const row = Array.isArray(rows) && rows[0];
  if (!row) return null;
  // Students of the Lớp 9 site live in the same Supabase project: never touch them from here.
  if (row.role === "student" && !isOurStudent(row.email)) return "other-class";
  return row.role;
}

module.exports = async (req, res) => {
  noStore(res);
  if (req.method !== "POST") {
    res.status(405).json({ error: "Chỉ hỗ trợ POST." });
    return;
  }
  const { url, service } = env();
  if (!url || !service) {
    res.status(500).json({ error: "Thiếu khoá dịch vụ Supabase trên Vercel." });
    return;
  }
  let caller = null;
  try {
    caller = await getCaller(req);
  } catch (e) {
    caller = null;
  }
  if (!caller) {
    res.status(401).json({ error: "Cần đăng nhập." });
    return;
  }
  if (caller.role !== "admin") {
    res.status(403).json({ error: "Chỉ Admin mới được dùng chức năng này." });
    return;
  }

  let b = req.body || {};
  if (typeof b === "string") {
    try {
      b = JSON.parse(b);
    } catch (e) {
      b = {};
    }
  }
  const action = String(b.action || "");

  try {
    if (action === "list") {
      const r = await fetch(
        url + "/rest/v1/profiles?select=id,email,full_name,role,created_at&order=role.asc,full_name.asc",
        { headers: serviceHeaders() }
      );
      const rows = await readJson(r);
      if (!r.ok) throw new Error(rows.message || "Không tải được danh sách.");
      // Shared Supabase project: show the admins and only this site's students.
      const mine = rows.filter(u => u.role === "admin" || isOurStudent(u.email));
      res.status(200).json({ users: mine, me: caller.id });
      return;
    }

    if (action === "create") {
      const username = String(b.username || "").trim().toLowerCase();
      const full_name = String(b.full_name || "").trim().slice(0, 120);
      const pin = String(b.pin || "").trim() || newPin();
      if (!USERNAME.test(username))
        throw new Error("Tên đăng nhập không hợp lệ: \"" + username + "\" (2–30 ký tự: chữ không dấu, số, dấu . _ -).");
      if (!PIN.test(pin)) throw new Error("Mã PIN phải gồm đúng 6 chữ số.");
      const email = username + "@" + STUDENT_DOMAIN;
      const password = pin;
      // New accounts are always created as "student" (the database trigger sets the role).
      const r = await fetch(url + "/auth/v1/admin/users", {
        method: "POST",
        headers: serviceHeaders(),
        body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { full_name } }),
      });
      const j = await readJson(r);
      if (!r.ok) {
        const m = String(j.msg || j.message || j.error_description || j.error || "");
        if (/already|exists|registered/i.test(m)) throw new Error("Tên đăng nhập đã có người dùng: " + username);
        if (/weak|pwned|leaked|password/i.test(m)) throw new Error("Supabase từ chối mã PIN này (" + m + ").");
        throw new Error(m || "Không tạo được tài khoản.");
      }
      res.status(200).json({ ok: true, id: j.id, username, pin });
      return;
    }

    if (action === "reset" || action === "delete") {
      const id = String(b.id || "");
      if (!UUID.test(id)) throw new Error("Tài khoản không hợp lệ.");
      if (id === caller.id) throw new Error("Không thể thao tác trên chính tài khoản của bạn ở đây.");
      const role = await targetRole(id);
      if (role !== "student") throw new Error("Chỉ thao tác được với tài khoản học sinh.");
      let password = "";
      if (action === "reset") {
        password = String(b.pin || "").trim() || newPin();
        if (!PIN.test(password)) throw new Error("Mã PIN phải gồm đúng 6 chữ số.");
        const r = await fetch(url + "/auth/v1/admin/users/" + id, {
          method: "PUT",
          headers: serviceHeaders(),
          body: JSON.stringify({ password }),
        });
        if (!r.ok) {
          const j = await readJson(r);
          throw new Error(j.msg || j.message || "Không đổi được mật khẩu.");
        }
      } else {
        const r = await fetch(url + "/auth/v1/admin/users/" + id, {
          method: "DELETE",
          headers: serviceHeaders(),
        });
        if (!r.ok) {
          const j = await readJson(r);
          throw new Error(j.msg || j.message || "Không xoá được tài khoản.");
        }
      }
      res.status(200).json(action === "reset" ? { ok: true, pin: password } : { ok: true });
      return;
    }

    res.status(400).json({ error: "Yêu cầu không hợp lệ." });
  } catch (e) {
    res.status(400).json({ error: e.message || "Có lỗi xảy ra." });
  }
};
