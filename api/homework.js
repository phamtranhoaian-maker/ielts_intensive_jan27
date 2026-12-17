// Nộp bài tập về nhà của từng buổi recap bằng link Google Drive.
// - Học sinh: xem / nộp / sửa bài của chính mình.
// - Admin: xem mọi bài nộp của buổi đó và ghi nhận xét.
const { env, serviceHeaders, getCaller, noStore } = require("./_lib");

const UUID = /^[0-9a-f-]{36}$/i;
const NEED_SQL = "Chưa chuẩn bị Supabase cho mục Nộp bài tập (chạy tệp supabase/5-ielts-homework.sql).";

async function readJson(r) {
  try {
    return await r.json();
  } catch (e) {
    return {};
  }
}

// Chỉ nhận link Google Drive / Docs / Sheets / Slides để bấm vào là an toàn.
function cleanLink(s) {
  let u;
  try {
    u = new URL(String(s || "").trim());
  } catch (e) {
    return null;
  }
  if (u.protocol !== "https:") return null;
  if (!/^(drive|docs)\.google\.com$/i.test(u.hostname)) return null;
  return u.href.slice(0, 1000);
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
  const table = url + "/rest/v1/ielts_homework";
  const missing = j => /ielts_homework|relation|schema cache|column/i.test(String(j.message || j.hint || ""));
  const admin = caller.role === "admin";
  const COLS = "id,recap_id,student_id,student_name,link,note,submitted_at,feedback,feedback_at";

  try {
    if (req.method === "GET") {
      const recap = String((req.query && req.query.recap) || "");
      if (!UUID.test(recap)) throw new Error("Mã buổi học không hợp lệ.");
      let q = table + "?select=" + COLS + "&recap_id=eq." + recap + "&order=submitted_at.asc";
      if (!admin) q += "&student_id=eq." + caller.id;
      const r = await fetch(q, { headers: serviceHeaders() });
      const rows = await readJson(r);
      if (!r.ok) throw new Error(missing(rows) ? NEED_SQL : "Không tải được bài nộp.");
      res.status(200).json({ items: rows });
      return;
    }

    if (req.method !== "POST") {
      res.status(405).json({ error: "Phương thức không hỗ trợ." });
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

    if (b.action === "submit") {
      if (admin) throw new Error("Tài khoản cô không nộp bài; hãy đăng nhập bằng tài khoản học sinh để thử.");
      const recap = String(b.recap || "");
      if (!UUID.test(recap)) throw new Error("Mã buổi học không hợp lệ.");
      const link = cleanLink(b.link);
      if (!link) throw new Error("Link chưa đúng. Em dán link Google Drive (bắt đầu bằng https://drive.google.com hoặc https://docs.google.com).");
      const note = String(b.note || "").trim().slice(0, 1000);
      // Lấy họ tên từ hồ sơ để cô dễ nhận ra.
      const p = await fetch(url + "/rest/v1/profiles?select=full_name,email&id=eq." + caller.id, { headers: serviceHeaders() });
      const prof = ((await readJson(p)) || [])[0] || {};
      const student_name = String(prof.full_name || "").trim() || String(caller.email || "").split("@")[0];
      const r = await fetch(table + "?on_conflict=recap_id,student_id", {
        method: "POST",
        headers: Object.assign({ Prefer: "resolution=merge-duplicates,return=representation" }, serviceHeaders()),
        body: JSON.stringify({ recap_id: recap, student_id: caller.id, student_name, link, note, submitted_at: new Date().toISOString() }),
      });
      const j = await readJson(r);
      if (!r.ok) throw new Error(missing(j) ? NEED_SQL : /foreign key/i.test(String(j.message)) ? "Không tìm thấy buổi học này." : j.message || "Không nộp được bài.");
      res.status(200).json({ ok: true, item: j[0] });
      return;
    }

    if (b.action === "feedback") {
      if (!admin) {
        res.status(403).json({ error: "Chỉ Admin mới được nhận xét." });
        return;
      }
      const id = String(b.id || "");
      if (!UUID.test(id)) throw new Error("Mã bài nộp không hợp lệ.");
      const feedback = String(b.feedback || "").trim().slice(0, 5000);
      const r = await fetch(table + "?id=eq." + id, {
        method: "PATCH",
        headers: Object.assign({ Prefer: "return=representation" }, serviceHeaders()),
        body: JSON.stringify({ feedback, feedback_at: feedback ? new Date().toISOString() : null }),
      });
      const j = await readJson(r);
      if (!r.ok) throw new Error(missing(j) ? NEED_SQL : j.message || "Không lưu được nhận xét.");
      if (!Array.isArray(j) || !j.length) throw new Error("Không tìm thấy bài nộp này.");
      res.status(200).json({ ok: true, item: j[0] });
      return;
    }

    res.status(400).json({ error: "Yêu cầu không hợp lệ." });
  } catch (e) {
    res.status(400).json({ error: e.message || "Có lỗi xảy ra." });
  }
};
