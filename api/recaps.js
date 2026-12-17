// Recap buổi học. Ai đã đăng nhập trang này đều được xem; chỉ Admin được thêm / xoá.
// Tài liệu đính kèm (PDF, Word…) nằm trong kho file riêng tư của Supabase (bucket "ielts-recap-files");
// người xem nhận một đường dẫn tạm thời (1 giờ) để mở file.
const { env, serviceHeaders, getCaller, noStore } = require("./_lib");

const UUID = /^[0-9a-f-]{36}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_HTML = 3500000; // ~3.5 MB (Vercel nhận tối đa ~4.5 MB mỗi lần gửi)
const MAX_FILE = 3 * 1024 * 1024; // 3 MB mỗi file đính kèm
const BUCKET = "ielts-recap-files";
const NEED_SQL = "Chưa chuẩn bị Supabase cho mục Recap (chạy tệp supabase/3-ielts-recaps.sql).";

async function readJson(r) {
  try {
    return await r.json();
  } catch (e) {
    return {};
  }
}

const encPath = p => p.split("/").map(encodeURIComponent).join("/");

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
  const storage = url + "/storage/v1";
  const missing = j => /ielts_recaps|relation|schema cache|column/i.test(String(j.message || j.hint || ""));

  async function getRow(id, cols) {
    const r = await fetch(table + "?select=" + cols + "&id=eq." + id, { headers: serviceHeaders() });
    const rows = await readJson(r);
    if (!r.ok) throw new Error(missing(rows) ? NEED_SQL : "Không tải được recap.");
    return rows[0] || null;
  }
  async function setFiles(id, files) {
    const r = await fetch(table + "?id=eq." + id, {
      method: "PATCH",
      headers: serviceHeaders(),
      body: JSON.stringify({ files }),
    });
    if (!r.ok) {
      const j = await readJson(r);
      throw new Error(missing(j) ? NEED_SQL : j.message || "Không cập nhật được danh sách tài liệu.");
    }
  }
  async function removeObjects(paths) {
    if (!paths.length) return;
    await fetch(storage + "/object/" + BUCKET, {
      method: "DELETE",
      headers: serviceHeaders(),
      body: JSON.stringify({ prefixes: paths }),
    });
  }

  try {
    if (req.method === "GET") {
      const id = String((req.query && req.query.id) || "");
      const file = String((req.query && req.query.file) || "");
      if (id) {
        if (!UUID.test(id)) throw new Error("Mã buổi học không hợp lệ.");
        if (file) {
          // Đường dẫn tạm để mở một tài liệu của buổi này.
          const row = await getRow(id, "files");
          const f = row && (row.files || []).find(x => x.path === file);
          if (!f) {
            res.status(404).json({ error: "Không tìm thấy tài liệu này." });
            return;
          }
          const r = await fetch(storage + "/object/sign/" + BUCKET + "/" + encPath(f.path), {
            method: "POST",
            headers: serviceHeaders(),
            body: JSON.stringify({ expiresIn: 3600 }),
          });
          const j = await readJson(r);
          const signed = j.signedURL || j.signedUrl;
          if (!r.ok || !signed) throw new Error("Không mở được tài liệu (" + (j.message || j.error || r.status) + ").");
          res.status(200).json({ url: storage + signed });
          return;
        }
        const row = await getRow(id, "id,lesson_date,title,html,files");
        if (!row) {
          res.status(404).json({ error: "Không tìm thấy buổi học này." });
          return;
        }
        res.status(200).json(row);
        return;
      }
      const r = await fetch(table + "?select=id,lesson_date,title,files,created_at&order=lesson_date.desc,created_at.desc", {
        headers: serviceHeaders(),
      });
      const rows = await readJson(r);
      if (!r.ok) throw new Error(missing(rows) ? NEED_SQL : "Không tải được danh sách recap.");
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
      if (html.length > MAX_HTML) throw new Error("File quá lớn (thường do nhiều hình). Cô bớt hình hoặc giảm kích thước hình rồi thử lại.");
      const r = await fetch(table, {
        method: "POST",
        headers: Object.assign({ Prefer: "return=representation" }, serviceHeaders()),
        body: JSON.stringify({ lesson_date, title, html }),
      });
      const j = await readJson(r);
      if (!r.ok) throw new Error(missing(j) ? NEED_SQL : j.message || "Không lưu được recap.");
      res.status(200).json({ ok: true, id: j[0] && j[0].id });
      return;
    }

    if (b.action === "sethtml") {
      // Thay nội dung recap bằng bản đọc lại từ file Word (giữ ngày, tên, tài liệu).
      const id = String(b.id || "");
      const html = String(b.html || "");
      if (!UUID.test(id)) throw new Error("Mã buổi học không hợp lệ.");
      if (!html.trim()) throw new Error("File không có nội dung.");
      if (html.length > MAX_HTML) throw new Error("File quá lớn (thường do nhiều hình). Cô bớt hình hoặc giảm kích thước hình rồi thử lại.");
      const r = await fetch(table + "?id=eq." + id, {
        method: "PATCH",
        headers: Object.assign({ Prefer: "return=representation" }, serviceHeaders()),
        body: JSON.stringify({ html }),
      });
      const j = await readJson(r);
      if (!r.ok) throw new Error(missing(j) ? NEED_SQL : j.message || "Không lưu được recap.");
      if (!Array.isArray(j) || !j.length) throw new Error("Không tìm thấy buổi học này.");
      res.status(200).json({ ok: true });
      return;
    }

    if (b.action === "attach") {
      const id = String(b.id || "");
      if (!UUID.test(id)) throw new Error("Mã buổi học không hợp lệ.");
      const name = String(b.name || "tai-lieu").replace(/[\\/\u0000-\u001f]/g, "_").slice(0, 150) || "tai-lieu";
      const type = /^[\w.+-]+\/[\w.+-]+$/.test(String(b.type || "")) ? String(b.type) : "application/octet-stream";
      const buf = Buffer.from(String(b.data || ""), "base64");
      if (!buf.length) throw new Error("File trống.");
      if (buf.length > MAX_FILE) throw new Error(`"${name}" lớn hơn 3 MB. Cô nén file rồi thử lại.`);
      const row = await getRow(id, "files");
      if (!row) throw new Error("Không tìm thấy buổi học này.");
      // Tên lưu trong kho chỉ dùng chữ không dấu; tên hiển thị giữ nguyên.
      const safe = name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(-80) || "file";
      const path = id + "/" + Date.now() + "-" + safe;
      const up = await fetch(storage + "/object/" + BUCKET + "/" + encPath(path), {
        method: "POST",
        headers: Object.assign({}, serviceHeaders(), { "Content-Type": type, "x-upsert": "false" }),
        body: buf,
      });
      if (!up.ok) {
        const j = await readJson(up);
        const m = String(j.message || j.error || up.status);
        throw new Error(/bucket not found/i.test(m) ? NEED_SQL : "Không tải được file lên (" + m + ").");
      }
      const files = (row.files || []).concat([{ path, name, size: buf.length, type }]);
      try {
        await setFiles(id, files);
      } catch (e) {
        await removeObjects([path]);
        throw e;
      }
      res.status(200).json({ ok: true, files });
      return;
    }

    if (b.action === "detach") {
      const id = String(b.id || "");
      const path = String(b.path || "");
      if (!UUID.test(id)) throw new Error("Mã buổi học không hợp lệ.");
      const row = await getRow(id, "files");
      if (!row) throw new Error("Không tìm thấy buổi học này.");
      const files = row.files || [];
      if (!files.some(f => f.path === path)) throw new Error("Không tìm thấy tài liệu này.");
      await removeObjects([path]);
      await setFiles(id, files.filter(f => f.path !== path));
      res.status(200).json({ ok: true });
      return;
    }

    if (b.action === "delete") {
      const id = String(b.id || "");
      if (!UUID.test(id)) throw new Error("Mã buổi học không hợp lệ.");
      const row = await getRow(id, "files");
      if (row) await removeObjects((row.files || []).map(f => f.path));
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
