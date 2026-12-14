/* Đăng nhập + phân quyền (Admin / Học sinh) bằng Supabase cho trang IELTS Intensive.
   Học sinh: tên đăng nhập + mã PIN 6 số. Admin (cô An): email + mật khẩu. */
(function () {
  const main = document.querySelector("main");
  const head = document.querySelector("header .wrap");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // "Nguyễn Văn An" → "nguyenvanan" (dùng khi cô để trống tên đăng nhập)
  const slug = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 30);
  let sb = null, profile = null, readyOk, domain = "";
  const shortName = email => (domain && String(email).endsWith("@" + domain) ? email.slice(0, -domain.length - 1) : email);
  const ready = new Promise(r => (readyOk = r));

  // Nội dung bài học ẩn cho đến khi đăng nhập xong.
  main.hidden = true;
  const box = document.createElement("section");
  box.className = "wrap au-area";
  main.after(box);

  const css = document.createElement("style");
  css.textContent = `
.au-area{padding:28px 20px 40px}
.au-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px}
.au-login{max-width:420px;margin:10px auto}
.au-login h2{font-size:28px;margin-bottom:4px}
.au-area label{display:block;font-weight:600;font-size:15px;margin-top:12px}
.au-in,.au-area textarea{display:block;width:100%;margin-top:4px;min-height:44px;border:1px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink);font:inherit;font-size:16px}
.au-area textarea{min-height:130px}
.au-btn{background:var(--btn);color:#fff}
.au-ghost{background:var(--card);color:var(--ink);border:1.5px solid var(--line)}
.au-err{color:var(--red);font-weight:600;margin:10px 0 0}
.au-ok{color:#2f9e5b;font-weight:600;margin:10px 0 0}
.au-note{font-size:14px;color:var(--soft);margin:10px 0 0}
.au-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:14px}
.au-bar span{font-weight:600;margin-right:4px}
.au-bar button{min-height:40px;padding:0 14px;font-size:15px}
.au-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px;align-items:start}
.au-two>div{display:grid;gap:16px}
.au-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
.au-list{display:grid;gap:8px;margin-top:10px}
.au-u{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--bg)}
.au-u b{font:600 16px "Be Vietnam Pro",sans-serif}.au-u small{display:block;color:var(--soft);font-size:13px}
.au-u button{min-height:36px;padding:0 12px;font-size:14px}
.au-role{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:2px 10px;background:var(--band);color:var(--bandink);margin-left:6px}
.au-role.a{background:var(--btn);color:#fff}
.au-pins{width:100%;border-collapse:collapse;margin:10px 0;font-size:15px}
.au-pins th,.au-pins td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line)}
.au-pins td.p{font:700 18px "Be Vietnam Pro",sans-serif;letter-spacing:2px;color:var(--blue)}
.au-area h3{font:700 20px "Be Vietnam Pro",sans-serif;margin:0}`;
  document.head.appendChild(css);

  async function token() {
    const { data } = await sb.auth.getSession();
    return data.session ? data.session.access_token : null;
  }

  /* Tải tài liệu (writing-forecast.json, speaking.json) qua máy chủ, kèm thẻ đăng nhập. */
  async function get(path) {
    await ready;
    const t = await token();
    if (!t) { location.reload(); throw new Error("Chưa đăng nhập"); }
    const r = await fetch("/api/content?f=" + encodeURIComponent(path), { headers: { Authorization: "Bearer " + t }, cache: "no-store" });
    if (r.status === 401) { await sb.auth.signOut(); location.reload(); throw new Error("Hết phiên"); }
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }

  async function signOut() {
    try { await sb.auth.signOut(); } catch (e) {}
    location.hash = "";
    location.reload();
  }

  function fail(msg, withSignOut) {
    box.innerHTML = `<div class="au-card au-login" style="text-align:center"><p class="au-err" style="margin:0">${esc(msg)}</p>${withSignOut ? '<button class="au-ghost" style="margin-top:12px" id="auSo">Đăng xuất</button>' : ""}</div>`;
    if (withSignOut) document.getElementById("auSo").onclick = signOut;
  }

  /* ---------- Màn hình đăng nhập ---------- */
  function loginView() {
    box.innerHTML = `<form class="au-card au-login" id="lf" autocomplete="on">
      <h2>Đăng nhập</h2>
      <p class="tag" style="margin:0">Nhập tên đăng nhập và mã PIN cô An cấp cho em.</p>
      <label>Tên đăng nhập<input class="au-in" name="login" type="text" required autocomplete="username" autocapitalize="off" spellcheck="false"></label>
      <label>Mã PIN<input class="au-in" name="password" type="password" required autocomplete="current-password"></label>
      <button class="au-btn" style="width:100%;margin-top:14px" id="lb">Đăng nhập</button>
      <p class="au-err" id="le" hidden></p>
      <p class="au-note">Quên mã PIN? Em nhắn cô An để được cấp mã mới.</p></form>`;
    const f = document.getElementById("lf"), e = document.getElementById("le"), b = document.getElementById("lb");
    f.onsubmit = async ev => {
      ev.preventDefault();
      e.hidden = true; b.disabled = true; b.textContent = "Đang đăng nhập…";
      let login = f.login.value.trim().toLowerCase();
      if (!login.includes("@")) login += "@" + domain; // học sinh: tên đăng nhập ngắn; cô An: email
      const { error } = await sb.auth.signInWithPassword({ email: login, password: f.password.value.trim() });
      if (error) {
        e.textContent = /invalid/i.test(error.message) ? "Tên đăng nhập hoặc mã PIN không đúng."
          : /rate|many/i.test(error.message) ? "Thử sai quá nhiều lần. Em đợi vài phút rồi thử lại."
          : "Không đăng nhập được: " + error.message;
        e.hidden = false; b.disabled = false; b.textContent = "Đăng nhập";
        return;
      }
      location.reload();
    };
  }

  /* ---------- Thanh tài khoản dưới tiêu đề ---------- */
  function showLessons() { box.innerHTML = ""; box.hidden = true; main.hidden = false; }

  function userBar() {
    if (!head) return;
    const d = document.createElement("div");
    d.className = "au-bar";
    d.innerHTML = `<span>👤 ${esc(profile.full_name || shortName(profile.email))}</span>` +
      (profile.role === "admin" ? `<button type="button" class="au-btn" id="auAdm">Quản lý tài khoản</button>` : "") +
      `<button type="button" class="au-ghost" id="auOut">Đăng xuất</button>`;
    head.appendChild(d);
    d.querySelector("#auOut").onclick = signOut;
    const a = d.querySelector("#auAdm");
    if (a) a.onclick = () => {
      if (box.hidden) { a.textContent = "← Về trang học"; adminView(); }
      else { a.textContent = "Quản lý tài khoản"; showLessons(); }
    };
  }

  /* ---------- Trang Quản lý (chỉ Admin) ---------- */
  async function api(body) {
    const t = await token();
    const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + t }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Lỗi " + r.status);
    return j;
  }

  function adminView() {
    main.hidden = true; box.hidden = false;
    box.innerHTML = `<div style="margin-bottom:16px"><h2 style="font-size:clamp(24px,4vw,32px)">Quản lý tài khoản</h2><p class="tag" style="margin:4px 0 0">Tạo tài khoản học sinh (tên đăng nhập + mã PIN 6 số), cấp lại PIN hoặc xoá tài khoản.</p></div>
    <div class="au-card" id="out" hidden style="margin-bottom:16px"></div>
    <div class="au-two"><div><div class="au-card"><div class="au-row"><h3>Danh sách tài khoản</h3><span class="tag" id="ucount"></span></div><div class="au-list" id="ul"><p class="tag">Đang tải…</p></div></div></div>
    <div><form class="au-card" id="cf"><h3>Tạo 1 tài khoản học sinh</h3>
      <label>Họ và tên<input class="au-in" name="full_name" required></label>
      <label>Tên đăng nhập <span class="tag">(để trống = tự tạo từ họ tên)</span><input class="au-in" name="username" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ví dụ: dongnhi"></label>
      <label>Mã PIN 6 số <span class="tag">(để trống = tự tạo ngẫu nhiên)</span><input class="au-in" name="pin" inputmode="numeric" maxlength="6" autocomplete="off"></label>
      <button class="au-btn" style="margin-top:14px">Tạo tài khoản</button><p id="cm" hidden></p></form>
    <form class="au-card" id="bf"><h3>Tạo cho cả lớp</h3>
      <p class="au-note" style="margin:6px 0 8px">Mỗi dòng một học sinh. Chỉ cần <b>họ tên</b>; tên đăng nhập và mã PIN sẽ tự tạo.<br>Muốn tự đặt tên đăng nhập thì ghi thêm sau dấu phẩy, ví dụ: <b>Nguyễn Văn A, vana</b></p>
      <textarea name="list" required placeholder="Nguyễn Văn A&#10;Trần Thị B&#10;Lê Minh C"></textarea>
      <button class="au-btn" style="margin-top:12px">Tạo tất cả</button><p id="bm" hidden></p></form></div></div>`;

    const say = (el, ok, msg) => { el.hidden = false; el.className = ok ? "au-ok" : "au-err"; el.textContent = msg; };
    const ul = document.getElementById("ul");

    /* Bảng tên đăng nhập + PIN vừa tạo, để cô sao chép gửi học sinh. PIN chỉ hiện một lần. */
    function showPins(rows, title) {
      const out = document.getElementById("out");
      if (!out || !rows.length) return;
      out.hidden = false;
      out.innerHTML = `<div class="au-row"><h3>${esc(title)}</h3><div class="au-row" style="gap:8px"><button class="au-btn" id="cp">Sao chép danh sách</button><button class="au-ghost" id="cx">Đóng</button></div></div>
        <p class="au-note"><b>Mã PIN chỉ hiện một lần.</b> Bấm "Sao chép danh sách" rồi dán vào Excel/Word để lưu và gửi cho học sinh.</p>
        <table class="au-pins"><tr><th>Họ tên</th><th>Tên đăng nhập</th><th>Mã PIN</th></tr>${rows.map(r => `<tr><td>${esc(r.name)}</td><td>${esc(r.username)}</td><td class="p">${esc(r.pin)}</td></tr>`).join("")}</table>`;
      document.getElementById("cp").onclick = async () => {
        const text = "Họ tên\tTên đăng nhập\tMã PIN\n" + rows.map(r => `${r.name}\t${r.username}\t${r.pin}`).join("\n");
        try { await navigator.clipboard.writeText(text); document.getElementById("cp").textContent = "Đã sao chép ✓"; }
        catch (e) { prompt("Bấm ⌘C để sao chép:", text.replace(/\n/g, " | ")); }
      };
      document.getElementById("cx").onclick = () => { if (confirm("Cô đã lưu các mã PIN chưa? Đóng lại sẽ không xem lại được.")) out.hidden = true; };
      out.scrollIntoView({ block: "start" });
    }

    async function load() {
      if (!document.getElementById("ul")) return;
      try {
        const { users, me } = await api({ action: "list" });
        if (!document.getElementById("ul")) return;
        document.getElementById("ucount").textContent = users.filter(u => u.role === "student").length + " học sinh";
        ul.innerHTML = users.map(u => {
          const nm = esc(u.full_name || shortName(u.email));
          return `<div class="au-u"><div><b>${esc(u.full_name || "(chưa có tên)")}</b><span class="au-role${u.role === "admin" ? " a" : ""}">${u.role === "admin" ? "Admin" : "Học sinh"}</span><small>${u.role === "admin" ? "" : "Tên đăng nhập: "}${esc(shortName(u.email))}</small></div>${u.role === "student" && u.id !== me ? `<div class="au-row" style="gap:6px"><button class="au-ghost" data-reset="${esc(u.id)}" data-name="${nm}" data-user="${esc(shortName(u.email))}">Cấp PIN mới</button><button class="au-ghost" style="color:var(--red)" data-del="${esc(u.id)}" data-name="${nm}">Xoá</button></div>` : ""}</div>`;
        }).join("") || `<p class="tag">Chưa có tài khoản nào.</p>`;
      } catch (e) {
        ul.innerHTML = `<p class="au-err">${esc(e.message)}</p>`;
      }
    }

    ul.onclick = async e => {
      const r = e.target.closest("[data-reset]"), d = e.target.closest("[data-del]");
      try {
        if (r) {
          if (!confirm(`Cấp mã PIN mới cho ${r.dataset.name}? Mã cũ sẽ không dùng được nữa.`)) return;
          const j = await api({ action: "reset", id: r.dataset.reset });
          showPins([{ name: r.dataset.name, username: r.dataset.user, pin: j.pin }], "Mã PIN mới");
        } else if (d) {
          if (!confirm(`Xoá vĩnh viễn tài khoản của ${d.dataset.name}? Không thể hoàn tác.`)) return;
          await api({ action: "delete", id: d.dataset.del });
          load();
        }
      } catch (err) { alert(err.message); }
    };

    const cf = document.getElementById("cf");
    cf.onsubmit = async e => {
      e.preventDefault();
      const m = document.getElementById("cm"), btn = cf.querySelector("button");
      const name = cf.full_name.value.trim(), username = cf.username.value.trim().toLowerCase() || slug(name);
      btn.disabled = true;
      try {
        const j = await api({ action: "create", full_name: name, username, pin: cf.pin.value.trim() });
        say(m, true, "Đã tạo tài khoản cho " + name + ".");
        showPins([{ name, username: j.username, pin: j.pin }], "Tài khoản vừa tạo");
        cf.reset(); load();
      } catch (err) { say(m, false, err.message); }
      btn.disabled = false;
    };

    const bf = document.getElementById("bf");
    bf.onsubmit = async e => {
      e.preventDefault();
      const m = document.getElementById("bm"), btn = bf.querySelector("button");
      const lines = bf.list.value.split("\n").map(s => s.trim()).filter(Boolean);
      btn.disabled = true;
      const made = [], bad = [];
      for (let i = 0; i < lines.length; i++) {
        const p = lines[i].split(/[,\t]/).map(s => s.trim());
        const name = p[0], username = (p[1] || "").toLowerCase() || slug(name);
        say(m, true, `Đang tạo ${i + 1}/${lines.length}…`);
        try {
          const j = await api({ action: "create", full_name: name, username, pin: p[2] || "" });
          made.push({ name, username: j.username, pin: j.pin });
        } catch (err) { bad.push(`${name}: ${err.message}`); }
      }
      say(m, !bad.length, `Đã tạo ${made.length}/${lines.length} tài khoản.` + (bad.length ? " Chưa tạo được: " + bad.join("; ") : ""));
      if (!bad.length) bf.reset();
      btn.disabled = false;
      showPins(made, `Đã tạo ${made.length} tài khoản`);
      load();
    };

    load();
  }

  /* ---------- Khởi động ---------- */
  async function init() {
    box.innerHTML = `<p class="tag" style="text-align:center">Đang tải…</p>`;
    let cfg;
    try {
      const r = await fetch("/api/config", { cache: "no-store" });
      cfg = await r.json();
      if (!r.ok || !cfg.url || !cfg.key) throw new Error(cfg.error || "cfg");
      if (!window.supabase) throw new Error("lib");
    } catch (e) {
      return fail("Chưa kết nối được hệ thống đăng nhập. Vui lòng thử lại sau.");
    }
    domain = cfg.studentDomain || "";
    sb = window.supabase.createClient(cfg.url, cfg.key);
    const { data } = await sb.auth.getSession();
    if (!data.session) return loginView();
    const { data: p, error } = await sb.from("profiles").select("id,role,full_name,email").eq("id", data.session.user.id).maybeSingle();
    if (error || !p) return fail("Tài khoản này chưa được cấp quyền. Hãy liên hệ cô An.", true);
    // Supabase dùng chung với trang Lớp 9: học sinh lớp khác không vào trang này.
    if (p.role === "student" && !String(p.email || "").toLowerCase().endsWith("@" + domain))
      return fail("Tài khoản này không thuộc lớp IELTS Intensive. Hãy liên hệ cô An.", true);
    profile = p;
    userBar();
    showLessons();
    readyOk();
  }

  window.AUTH = {
    ready, get, signOut, shortName, token,
    profile: () => profile,
    isAdmin: () => !!profile && profile.role === "admin",
  };
  init();
})();
