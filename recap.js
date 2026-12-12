/* Mục "Recap" buổi học.
   - Học sinh: xem danh sách các buổi và đọc recap từng buổi.
   - Admin (cô An): tải file Word (.docx) lên, trang tự chuyển thành giao diện web; xoá buổi cũ. */
(function () {
  const sec = document.getElementById("recap");
  if (!sec) return;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MAMMOTH = "lib/mammoth.browser.min.js";
  let list = null;

  const css = document.createElement("style");
  css.textContent = `
@media (max-width:560px){.tabs{gap:6px}.tabs .tab{font-size:14px;min-height:52px;padding:0 2px;border-radius:12px}}
.rc-head{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between;margin-bottom:16px}
.rc-head h2{font-size:clamp(24px,4vw,32px)}
.rc-head p{margin:4px 0 0;color:var(--soft);font-size:15px}
.rc-btn{background:var(--btn);color:#fff}
.rc-ghost{background:var(--card);color:var(--ink);border:1.5px solid var(--line)}
.rc-list{display:grid;gap:10px}
.rc-item{display:flex;align-items:center;gap:14px;background:var(--card);border:1px solid var(--line);border-left:5px solid var(--blue);border-radius:14px;padding:12px 16px;cursor:pointer;text-align:left;width:100%;color:var(--ink);min-height:72px;font-weight:400}
.rc-item:hover{border-color:var(--blue)}
.rc-date{flex:none;text-align:center;background:var(--band);color:var(--bandink);border-radius:12px;padding:6px 12px;min-width:74px}
.rc-date b{display:block;font:700 24px/1.1 Lexend,sans-serif}.rc-date span{font-size:12px;font-weight:600}
.rc-item .t{flex:1;font:600 17px "Be Vietnam Pro",sans-serif}
.rc-item .t small{display:block;font-weight:400;font-size:14px;color:var(--soft)}
.rc-del{flex:none;min-height:36px;padding:0 12px;font-size:14px;background:var(--card);color:var(--red);border:1.5px solid var(--line)}
.rc-form{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px;margin-bottom:18px}
.rc-form h3{font:700 20px Lexend,sans-serif;margin:0 0 6px}
.rc-form label{display:block;font-weight:600;font-size:15px;margin-top:12px}
.rc-form input{display:block;width:100%;margin-top:4px;min-height:44px;border:1px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink)}
.rc-form .row{display:grid;grid-template-columns:minmax(0,180px) minmax(0,1fr);gap:12px}
@media (max-width:560px){.rc-form .row{grid-template-columns:1fr}}
.rc-msg{font-weight:600;margin:10px 0 0}.rc-msg.err{color:var(--red)}.rc-msg.ok{color:#2f9e5b}
.rc-prev{margin-top:14px;border:2px dashed var(--line);border-radius:14px;padding:12px;max-height:60vh;overflow:auto;background:var(--bg)}
.rc-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px}
.rc-title{background:var(--band);color:var(--bandink);border-radius:16px;padding:16px 20px;margin-bottom:16px}
.rc-title .d{font-size:14px;font-weight:600;opacity:.85}.rc-title h2{font-size:clamp(22px,4vw,30px);margin-top:4px}
/* ---- Nội dung recap (chuyển từ Word) ---- */
.rc-doc{font-size:16px;line-height:1.65}
.rc-doc p{margin:8px 0}
.rc-doc ul,.rc-doc ol{margin:6px 0 10px;padding-left:22px}.rc-doc li{margin:4px 0}
.rc-doc img{max-width:100%;height:auto;border-radius:10px}
.rc-doc table{width:100%;border-collapse:separate;border-spacing:0;margin:10px 0 14px;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;font-size:15px}
.rc-doc td,.rc-doc th{padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top;text-align:left}
.rc-doc tr:last-child td{border-bottom:0}
.rc-doc td p{margin:0}
.rc-doc .rc-band{background:var(--btn);color:#fff;border-radius:12px;padding:10px 16px;margin:26px 0 12px;font:700 20px Lexend,sans-serif;letter-spacing:.02em}
.rc-doc .rc-band:first-child{margin-top:0}
.rc-doc .rc-q{font:700 19px Lexend,sans-serif;color:var(--blue);margin:22px 0 8px;padding-top:14px;border-top:2px solid var(--line)}
.rc-doc .rc-sub{font:700 13px Lexend,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--soft);margin:14px 0 6px}
.rc-doc .rc-box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin:10px 0}
.rc-doc .rc-model{background:light-dark(#eef7fc,#122d3f);border:1px solid var(--line);border-left:5px solid var(--blue);border-radius:12px;padding:12px 16px;margin:8px 0 12px;font-size:17px;line-height:1.75}
.rc-doc .rc-tip{background:light-dark(#fff7dc,#3a3216);border-left:5px solid #f2d24b;border-radius:10px;padding:10px 14px;margin:10px 0}
.rc-doc .rc-good{background:light-dark(#e6f6ec,#163626);border-left:5px solid #2f9e5b;border-radius:12px;padding:12px 16px;margin:10px 0}
.rc-doc .rc-note{font-size:14px;color:var(--soft);background:var(--card);border:1px dashed var(--line);border-radius:10px;padding:10px 14px}
.rc-doc .rc-big{font:700 clamp(26px,5vw,36px) Lexend,sans-serif;margin:0}
.rc-doc table.rc-err th{background:var(--band);color:var(--bandink);font-weight:700}
.rc-doc table.rc-err th *{font-weight:700}
.rc-doc table.rc-err tbody td:nth-child(1){color:light-dark(#a8443c,#f0a29b);width:32%}
.rc-doc table.rc-err tbody td:nth-child(2){color:light-dark(#1f7a45,#7fd6a3);font-weight:600;width:34%}
.rc-doc table.rc-err tbody td:nth-child(3){color:var(--soft);font-size:14px}
.rc-doc table.rc-err tbody td *{font-weight:inherit}
@media (max-width:640px){
  .rc-doc table.rc-err,.rc-doc table.rc-err tbody,.rc-doc table.rc-err tr,.rc-doc table.rc-err td{display:block;width:auto!important}
  .rc-doc table.rc-err thead{display:none}
  .rc-doc table.rc-err tr{border-bottom:1px solid var(--line);padding:8px 12px}
  .rc-doc table.rc-err td{border:0;padding:3px 0}
  .rc-doc table.rc-err td:nth-child(1)::before{content:"Em nói: ";font-weight:700}
  .rc-doc table.rc-err td:nth-child(2)::before{content:"Sửa: ";font-weight:700}
  .rc-doc table.rc-err td:nth-child(3)::before{content:"Vì sao: ";font-weight:700}
}`;
  document.head.appendChild(css);

  /* ---------- Gọi máy chủ ---------- */
  async function call(method, query, body) {
    await AUTH.ready;
    const t = await AUTH.token();
    const r = await fetch("/api/recaps" + (query || ""), {
      method,
      headers: Object.assign({ Authorization: "Bearer " + t }, body ? { "Content-Type": "application/json" } : {}),
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Lỗi " + r.status);
    return j;
  }

  /* ---------- Ngày tháng ---------- */
  const WD = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  function parts(iso) {
    const [y, m, d] = String(iso).split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return { dm: d + "/" + m, y, wd: WD[dt.getDay()], full: `${WD[dt.getDay()]}, ${d}/${m}/${y}` };
  }
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

  /* ---------- Làm đẹp nội dung chuyển từ Word ---------- */
  function clean(html) {
    return window.DOMPurify ? DOMPurify.sanitize(html, { FORBID_TAGS: ["style", "form", "input", "button"], FORBID_ATTR: ["style"] }) : esc(html);
  }
  const txt = el => el.textContent.replace(/\s+/g, " ").trim();
  const allBold = el => { const t = txt(el); if (!t) return false; let b = ""; el.querySelectorAll("strong,b").forEach(s => (b += s.textContent)); return b.replace(/\s+/g, " ").trim().length >= t.length * 0.9; };

  function decorate(root) {
    // Bảng 1 ô (khung trang trí trong Word) → khung bình thường.
    root.querySelectorAll("table").forEach(tb => {
      const cells = tb.querySelectorAll("td,th");
      if (cells.length === 1) {
        const box = document.createElement("div");
        box.className = "rc-box";
        box.innerHTML = cells[0].innerHTML;
        tb.replaceWith(box);
      }
    });
    // Bảng sửa lỗi 3 cột.
    root.querySelectorAll("table").forEach(tb => {
      const first = tb.querySelector("tr");
      if (!(first && /your wording|em nói|sửa|correction/i.test(txt(first)) && first.children.length === 3)) return;
      tb.classList.add("rc-err");
      // Dòng tiêu đề luôn nằm trong <thead> với ô <th>.
      if (!tb.querySelector("thead")) {
        const th = document.createElement("thead");
        const row = document.createElement("tr");
        [...first.children].forEach(c => { const h = document.createElement("th"); h.innerHTML = c.innerHTML; row.appendChild(h); });
        th.appendChild(row);
        first.remove();
        tb.prepend(th);
      }
    });
    let model = false;
    root.querySelectorAll("p").forEach(p => {
      const t = txt(p);
      if (!t) return;
      const box = p.parentElement && p.parentElement.classList.contains("rc-box") ? p.parentElement : null;
      const set = c => (box && box.children.length === 1 ? box.className = c : p.classList.add(c));
      if (/^(speaking|writing)?\s*lesson recap$/i.test(t)) { p.classList.add("rc-big"); return; }
      const head = t.split("|")[0].trim();
      if (/^(part\s*\d|priorities|homework|bài tập)/i.test(head) && head === head.toUpperCase()) { set("rc-band"); model = false; return; }
      if (/^\d{1,2}\.\s/.test(t) && t.length < 140 && allBold(p)) { p.classList.add("rc-q"); model = false; return; }
      if (/^(0\d\s*[·.]|complete model answer|vocabulary bank|feedback on|practice routine|điểm làm tốt|you should say)/i.test(t) && t.length < 80) {
        p.classList.add("rc-sub");
        model = /model answer/i.test(t);
        return;
      }
      if (/^(tip|mẹo)\s*:/i.test(t)) { set("rc-tip"); model = false; return; }
      if (/^(lưu ý|note)\s*:/i.test(t)) { set("rc-note"); return; }
      if (model && !p.closest("li,td")) { p.classList.add("rc-model"); return; }
    });
    // Khung ngay sau "Điểm làm tốt" → khung xanh.
    root.querySelectorAll(".rc-sub").forEach(s => {
      if (/điểm làm tốt/i.test(txt(s))) {
        const n = s.nextElementSibling;
        if (n) n.classList.add("rc-good");
      }
    });
    root.querySelectorAll("a").forEach(a => { a.target = "_blank"; a.rel = "noopener"; });
  }

  function render(el, html) {
    el.innerHTML = clean(html);
    el.classList.add("rc-doc");
    decorate(el);
  }

  /* ---------- Đọc file Word ---------- */
  function loadMammoth() {
    if (window.mammoth) return Promise.resolve();
    return new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = MAMMOTH; s.onload = ok; s.onerror = () => no(new Error("Không tải được công cụ đọc file Word. Kiểm tra mạng rồi thử lại."));
      document.head.appendChild(s);
    });
  }
  async function docxToHtml(buf) {
    await loadMammoth();
    const r = await mammoth.convertToHtml({ arrayBuffer: buf });
    return r.value;
  }

  /* ---------- Các màn hình ---------- */
  function shell(inner) {
    sec.innerHTML = `<div class="rc-head"><div><h2>Recap buổi học</h2><p>Sửa lỗi, bài mẫu và từ vựng sau mỗi buổi. Bấm vào một buổi để xem.</p></div>${AUTH.isAdmin() ? '<button class="rc-btn" id="rcAdd">+ Thêm recap</button>' : ""}</div><div id="rcForm"></div>${inner}`;
    const add = document.getElementById("rcAdd");
    if (add) add.onclick = () => form();
  }

  async function showList() {
    shell(`<div class="rc-list" id="rcList"><p class="tag">Đang tải…</p></div>`);
    const box = document.getElementById("rcList");
    try {
      list = (await call("GET")).recaps;
    } catch (e) {
      box.innerHTML = `<p class="rc-msg err">${esc(e.message)}</p>`;
      return;
    }
    if (!list.length) {
      box.innerHTML = `<div class="empty">Chưa có recap nào.${AUTH.isAdmin() ? " Cô bấm <b>+ Thêm recap</b> để tải file Word của buổi học lên." : ""}</div>`;
      return;
    }
    box.innerHTML = list.map(r => {
      const p = parts(r.lesson_date);
      return `<div class="rc-item" role="button" tabindex="0" data-id="${esc(r.id)}"><div class="rc-date"><b>${esc(p.dm)}</b><span>${esc(p.wd)}</span></div><div class="t">${esc(r.title || "Recap buổi học")}<small>${esc(p.full)}</small></div>${AUTH.isAdmin() ? `<button class="rc-del" data-del="${esc(r.id)}">Xoá</button>` : ""}</div>`;
    }).join("");
    box.onclick = async e => {
      const del = e.target.closest("[data-del]");
      if (del) {
        e.stopPropagation();
        const r = list.find(x => x.id === del.dataset.del);
        if (!confirm(`Xoá recap buổi ${parts(r.lesson_date).dm} "${r.title}"? Không thể hoàn tác.`)) return;
        try { await call("POST", "", { action: "delete", id: r.id }); showList(); } catch (err) { alert(err.message); }
        return;
      }
      const it = e.target.closest("[data-id]");
      if (it) open(it.dataset.id);
    };
    box.onkeydown = e => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset.id) { e.preventDefault(); open(e.target.dataset.id); } };
  }

  async function open(id) {
    sec.innerHTML = `<p class="tag">Đang tải…</p>`;
    try {
      const r = await call("GET", "?id=" + encodeURIComponent(id));
      const p = parts(r.lesson_date);
      sec.innerHTML = `<div class="rc-top"><button class="rc-ghost" id="rcBack">← Tất cả buổi học</button><button class="rc-ghost" id="rcPrint">🖨 In / Lưu PDF</button></div>
        <div class="rc-title"><div class="d">${esc(p.full)}</div><h2>${esc(r.title || "Recap buổi học")}</h2></div><article id="rcDoc"></article>
        <div style="margin-top:20px"><button class="rc-ghost" id="rcBack2">← Tất cả buổi học</button></div>`;
      render(document.getElementById("rcDoc"), r.html);
      document.getElementById("rcBack").onclick = document.getElementById("rcBack2").onclick = () => { showList(); sec.scrollIntoView({ block: "start" }); };
      document.getElementById("rcPrint").onclick = () => print();
      sec.scrollIntoView({ block: "start" });
    } catch (e) {
      sec.innerHTML = `<p class="rc-msg err">${esc(e.message)}</p><button class="rc-ghost" id="rcBack">← Tất cả buổi học</button>`;
      document.getElementById("rcBack").onclick = showList;
    }
  }

  function form() {
    const f = document.getElementById("rcForm");
    if (f.innerHTML) { f.innerHTML = ""; return; }
    f.innerHTML = `<form class="rc-form" id="rcF"><h3>Thêm recap buổi học</h3>
      <p class="tag" style="margin:0">Chọn ngày, đặt tên và chọn file Word (.docx). Trang sẽ hiện bản xem trước trước khi lưu.</p>
      <div class="row"><label>Ngày học<input type="date" name="d" required value="${today()}"></label>
      <label>Tên buổi học<input name="t" required maxlength="200" placeholder="ví dụ: Speaking Part 1 & 2 – Đông Nhi"></label></div>
      <label>File recap (.docx)<input type="file" name="f" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required></label>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="rc-btn" id="rcSave" disabled>Lưu recap</button><button type="button" class="rc-ghost" id="rcCancel">Huỷ</button></div>
      <p class="rc-msg" id="rcMsg" hidden></p><div id="rcPrevWrap" hidden><p class="rc-sub" style="margin-top:14px;font:700 13px Lexend,sans-serif;color:var(--soft)">XEM TRƯỚC</p><div class="rc-prev" id="rcPrev"></div></div></form>`;
    const F = document.getElementById("rcF"), msg = document.getElementById("rcMsg"), save = document.getElementById("rcSave");
    const say = (ok, m) => { msg.hidden = false; msg.className = "rc-msg " + (ok ? "ok" : "err"); msg.textContent = m; };
    let html = "";
    document.getElementById("rcCancel").onclick = () => (f.innerHTML = "");
    F.f.onchange = async () => {
      html = ""; save.disabled = true; document.getElementById("rcPrevWrap").hidden = true;
      const file = F.f.files[0];
      if (!file) return;
      if (!/\.docx$/i.test(file.name)) return say(false, "Cô chọn file Word đuôi .docx nhé (file .doc cũ hoặc PDF chưa hỗ trợ).");
      if (!F.t.value.trim()) F.t.value = file.name.replace(/\.docx$/i, "");
      say(true, "Đang đọc file…");
      try {
        html = await docxToHtml(await file.arrayBuffer());
        if (!html.trim()) throw new Error("File không có nội dung.");
        render(document.getElementById("rcPrev"), html);
        document.getElementById("rcPrevWrap").hidden = false;
        save.disabled = false;
        say(true, "Đã đọc xong. Cô xem bản xem trước bên dưới rồi bấm Lưu recap.");
      } catch (e) { say(false, e.message || "Không đọc được file này."); }
    };
    F.onsubmit = async e => {
      e.preventDefault();
      if (!html) return;
      save.disabled = true; say(true, "Đang lưu…");
      try {
        await call("POST", "", { action: "create", lesson_date: F.d.value, title: F.t.value.trim(), html: clean(html) });
        f.innerHTML = "";
        showList();
      } catch (err) { say(false, err.message); save.disabled = false; }
    };
    F.t.focus();
  }

  window.RECAP = { show: showList, _render: render, _docxToHtml: docxToHtml };
})();
