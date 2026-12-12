// Recap buổi học. Ai đã đăng nhập trang này đều được xem; chỉ Admin được thêm / xoá.
const { env, serviceHeaders, getCaller, noStore } = require("./_lib");

const UUID = /^[0-9a-f-]{36}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_HTML = 3500000; // ~3.5 MB (Vercel nhận tối đa ~4.5 MB mỗi lần gửi)

async function readJson(r) {
  try {
    return await r.json();
  } catch (e) {
    return {};
  }
}

module.exports = async (req, res) => {
  noStore(res);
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
  const table = url + "/rest/v1/ielts_recaps";
  const missing = j => /ielts_recaps|relation|schema cache/i.test(String(j.message || j.hint || ""));

  try {
    if (req.method === "GET") {
      const id = String((req.query && req.query.id) || "");
      if (id) {
        if (!UUID.test(id)) throw new Error("Mã buổi học không hợp lệ.");
        const r = await fetch(table + "?select=id,lesson_date,title,html&id=eq." + id, { headers: serviceHeaders() });
        const rows = await readJson(r);
        if (!r.ok) throw new Error(missing(rows) ? "Chưa tạo bảng recap (chạy tệp supabase/3-ielts-recaps.sql)." : "Không tải được recap.");
        if (!rows[0]) {
          res.status(404).json({ error: "Không tìm thấy buổi học này." });
          return;
        }
        res.status(200).json(rows[0]);
        return;
      }
      const r = await fetch(table + "?select=id,lesson_date,title,created_at&order=lesson_date.desc,created_at.desc", {
        headers: serviceHeaders(),
      });
      const rows = await readJson(r);
      if (!r.ok) throw new Error(missing(rows) ? "Chưa tạo bảng recap (chạy tệp supabase/3-ielts-recaps.sql)." : "Không tải được danh sách recap.");
      res.status(200).json({ recaps: rows });
      return;
    }

    if (req.method !== "POST") {
      res.status(405).json({ error: "Phương thức không hỗ trợ." });
      return;
    }
    if (caller.role !== "admin") {
      res.status(403).json({ error: "Chỉ Admin mới được thêm hoặc xoá recap." });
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

    if (b.action === "create") {
      const lesson_date = String(b.lesson_date || "");
      const title = String(b.title || "").trim().slice(0, 200);
      const html = String(b.html || "");
      if (!DATE.test(lesson_date)) throw new Error("Ngày học không hợp lệ.");
      if (!html.trim()) throw new Error("File recap trống.");
      if (html.length > MAX_HTML) throw new Error("File quá lớn (thường do nhiều hình). Cô bớt hình hoặc giảm kích thước hình rồi thử lại.");
      const r = await fetch(table, {
        method: "POST",
        headers: Object.assign({ Prefer: "return=representation" }, serviceHeaders()),
        body: JSON.stringify({ lesson_date, title, html }),
      });
      const j = await readJson(r);
      if (!r.ok) throw new Error(missing(j) ? "Chưa tạo bảng recap (chạy tệp supabase/3-ielts-recaps.sql)." : j.message || "Không lưu được recap.");
      res.status(200).json({ ok: true, id: j[0] && j[0].id });
      return;
    }

    if (b.action === "delete") {
      const id = String(b.id || "");
      if (!UUID.test(id)) throw new Error("Mã buổi học không hợp lệ.");
      const r = await fetch(table + "?id=eq." + id, { method: "DELETE", headers: serviceHeaders() });
      if (!r.ok) {
        const j = await readJson(r);
        throw new Error(j.message || "Không xoá được recap.");
      }
      res.status(200).json({ ok: true });
      return;
    }

    res.status(400).json({ error: "Yêu cầu không hợp lệ." });
  } catch (e) {
    res.status(400).json({ error: e.message || "Có lỗi xảy ra." });
  }
};
