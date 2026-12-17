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
.rc-date b{display:block;font:700 24px/1.1 "Be Vietnam Pro",sans-serif}.rc-date span{font-size:12px;font-weight:600}
.rc-item .t{flex:1;font:600 17px "Be Vietnam Pro",sans-serif}
.rc-item .t small{display:block;font-weight:400;font-size:14px;color:var(--soft)}
.rc-del{flex:none;min-height:36px;padding:0 12px;font-size:14px;background:var(--card);color:var(--red);border:1.5px solid var(--line)}
.rc-form{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px;margin-bottom:18px}
.rc-form h3{font:700 20px "Be Vietnam Pro",sans-serif;margin:0 0 6px}
.rc-form label{display:block;font-weight:600;font-size:15px;margin-top:12px}
.rc-form input{display:block;width:100%;margin-top:4px;min-height:44px;border:1px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink)}
.rc-form .row{display:grid;grid-template-columns:minmax(0,180px) minmax(0,1fr);gap:12px}
@media (max-width:560px){.rc-form .row{grid-template-columns:1fr}}
.rc-hw{background:var(--card);border:1px solid var(--line);border-left:5px solid var(--blue);border-radius:16px;padding:16px 18px;margin-top:28px;scroll-margin-top:90px}
.rc-hw h3{font:700 20px "Be Vietnam Pro",sans-serif;margin:0 0 6px}
.rc-hw label{display:block;font-weight:600;font-size:15px;margin-top:12px}
.rc-hw input,.rc-hw textarea{display:block;width:100%;margin-top:4px;min-height:44px;border:1px solid var(--line);border-radius:10px;padding:8px 12px;background:var(--bg);color:var(--ink);font:inherit;font-size:16px}
.rc-hw-steps{margin:6px 0 0;padding-left:20px;font-size:15px;color:var(--soft)}.rc-hw-steps li{margin:3px 0}
.rc-hw-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px}.rc-hw-bar .rc-msg{margin:0}
.rc-hw-done p{margin:8px 0}.rc-hw-done a{font-weight:600}
.rc-hw-fb{background:#e6f6ec;border-left:5px solid #2f9e5b;border-radius:12px;padding:10px 14px;margin-top:12px}.rc-hw-fb p{margin:6px 0 0}
.rc-hw-list{display:grid;gap:12px;margin-top:12px}
.rc-hw-item{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--bg)}
.rc-hw-item textarea{background:var(--card)}
.rc-hw-head{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.rc-hw-head b{font:600 17px "Be Vietnam Pro",sans-serif}.rc-hw-head small{display:block;color:var(--soft);font-size:13px}
a.rc-hw-open{display:inline-flex;align-items:center;min-height:42px;padding:0 16px;border-radius:var(--r);text-decoration:none;font-weight:600}
.rc-hw-note{margin:8px 0 0;font-style:italic;color:var(--soft)}
@media print{.rc-hw{display:none}}
.rc-hwb{display:inline-block;margin-left:8px;font-size:13px;font-weight:700;border-radius:999px;padding:1px 10px;background:var(--band);color:var(--bandink)}
.rc-hwb.new{background:#fde8eb;color:var(--red)}
.rc-hw-st{font-weight:700}.rc-hw-st.new{color:var(--red)}.rc-hw-st.ok{color:#2f9e5b}
.rc-redo{display:inline-flex;align-items:center;cursor:pointer;min-height:48px;padding:0 18px;border-radius:var(--r);font-weight:600;font-size:15px}
.rc-msg{font-weight:600;margin:10px 0 0}.rc-msg.err{color:var(--red)}.rc-msg.ok{color:#2f9e5b}
.rc-prev{margin-top:14px;border:2px dashed var(--line);border-radius:14px;padding:12px;max-height:60vh;overflow:auto;background:var(--bg)}
.rc-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px}
.rc-title{background:var(--band);color:var(--bandink);border-radius:16px;padding:16px 20px;margin-bottom:16px}
.rc-files{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-bottom:18px}
.rc-files h3{font:700 18px "Be Vietnam Pro",sans-serif;margin:0}
.rc-flist{display:grid;gap:8px;margin-top:10px}
.rc-file{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:12px;padding:8px 10px;background:var(--bg)}
.rc-file .i{font-size:24px;flex:none}.rc-file .n{flex:1;font-weight:600;overflow-wrap:anywhere}.rc-file .n small{display:block;font-weight:400;font-size:13px;color:var(--soft)}
.rc-file button{flex:none;min-height:38px;padding:0 14px;font-size:15px}
.rc-attach{display:inline-flex;align-items:center;margin-top:12px;min-height:44px;padding:0 16px;border:2px dashed var(--blue);border-radius:10px;color:var(--blue);font-weight:600;cursor:pointer}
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
.rc-doc .rc-band{background:var(--btn);color:#fff;border-radius:12px;padding:10px 16px;margin:26px 0 12px;font:700 20px "Be Vietnam Pro",sans-serif;letter-spacing:.02em}
.rc-doc .rc-band:first-child{margin-top:0}
.rc-doc .rc-q{font:700 19px "Be Vietnam Pro",sans-serif;color:var(--blue);margin:22px 0 8px;padding-top:14px;border-top:2px solid var(--line)}
.rc-doc .rc-sub{font:700 13px "Be Vietnam Pro",sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--soft);margin:14px 0 6px}
.rc-doc .rc-box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin:10px 0}
.rc-doc .rc-model{background:#eef7fc;border:1px solid var(--line);border-left:5px solid var(--blue);border-radius:12px;padding:12px 16px;margin:8px 0 12px;font-size:17px;line-height:1.75}
.rc-doc .rc-tip{background:#E7F0FB;border-left:5px solid #BCD7F5;border-radius:10px;padding:10px 14px;margin:10px 0}
.rc-doc .rc-good{background:#e6f6ec;border-left:5px solid #2f9e5b;border-radius:12px;padding:12px 16px;margin:10px 0}
.rc-doc .rc-note{font-size:14px;color:var(--soft);background:var(--card);border:1px dashed var(--line);border-radius:10px;padding:10px 14px}
.rc-doc mark{background:#fff27a;color:inherit;border-radius:3px;padding:0 2px;cursor:auto;text-decoration:none;outline:0}
.rc-doc mark.hl-green{background:#b6f3a8}.rc-doc mark.hl-cyan{background:#a9eef5}.rc-doc mark.hl-magenta{background:#f7b9ef}
.rc-doc mark.hl-red{background:#ffb3ad}.rc-doc mark.hl-blue{background:#b5cdff}.rc-doc mark.hl-lightgray{background:#e4e4e4}
.rc-doc mark.hl-darkyellow{background:#e6d36a}.rc-doc mark.hl-darkgreen{background:#8fd18f}.rc-doc mark.hl-darkcyan{background:#86d1d1}
.rc-doc mark.hl-darkmagenta{background:#d9a0d9}.rc-doc mark.hl-darkred{background:#f09a9a}.rc-doc mark.hl-darkblue{background:#9fb4ee}.rc-doc mark.hl-darkgray{background:#c4c4c4}
.rc-doc .rc-big{font:700 clamp(26px,5vw,36px) "Be Vietnam Pro",sans-serif;margin:0}
.rc-doc table.rc-err th{background:var(--band);color:var(--bandink);font-weight:700}
.rc-doc table.rc-err th *{font-weight:700}
.rc-doc table.rc-err tbody td:nth-child(1){color:#a8443c;width:32%}
.rc-doc table.rc-err tbody td:nth-child(2){color:#1f7a45;font-weight:600;width:34%}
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
    // Run đánh dấu đoạn (căn giữa, nền đoạn / nền ô bảng) → áp vào đoạn hoặc ô rồi bỏ.
    root.querySelectorAll("span.zp").forEach(m => {
      const p = m.closest("p,h1,h2,h3,h4,h5,h6,li"), cell = m.closest("td,th");
      m.classList.forEach(c => {
        let x;
        if ((x = /^za-(center|right)$/.exec(c)) && p) p.style.textAlign = x[1];
        if ((x = /^zf-([0-9A-F]{6})$/.exec(c))) {
          if (cell) cell.style.background = "#" + x[1];
          else if (p) { p.style.background = "#" + x[1]; p.style.padding = "6px 12px"; p.style.borderRadius = "8px"; }
        }
      });
      m.remove();
    });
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
    // Màu chữ / nền chữ từ Word.
    const lum = h => { const n = parseInt(h, 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
    const darkBg = el => { for (let a = el; a && a !== root.parentNode; a = a.parentElement) { const m = /^#([0-9A-F]{6})$/i.exec(a.dataset.bg || ""); if (m) return lum(m[1]) < 0.55; } return false; };
    root.querySelectorAll("td[style],th[style],p[style],h1[style],h2[style],h3[style],h4[style],h5[style],h6[style],li[style]").forEach(c => { const m = /rgb\((\d+), (\d+), (\d+)\)/.exec(c.style.background); if (m) c.dataset.bg = "#" + [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, "0")).join("").toUpperCase(); });
    root.querySelectorAll("span[class*='zb-']").forEach(s => s.classList.forEach(c => { const x = /^zb-([0-9A-F]{6})$/.exec(c); if (x) { s.style.background = "#" + x[1]; s.style.borderRadius = "3px"; s.style.padding = "0 2px"; s.dataset.bg = "#" + x[1]; } }));
    root.querySelectorAll("span[class*='zc-']").forEach(s => s.classList.forEach(c => {
      const x = /^zc-([0-9A-F]{6})$/.exec(c);
      if (!x) return;
      // Chữ trắng/rất nhạt chỉ giữ khi nằm trên nền tối, để không bị "tàng hình".
      if (lum(x[1]) > 0.8 && !darkBg(s)) return;
      s.style.color = "#" + x[1];
    }));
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
  // Mammoth mặc định bỏ highlight và gạch chân của Word → giữ lại bằng styleMap.
  // (Highlight "white"/"none" không có trong danh sách nên được bỏ qua.)
  const HL = ["yellow", "green", "cyan", "magenta", "red", "blue", "lightGray", "darkYellow", "darkGreen", "darkCyan", "darkMagenta", "darkRed", "darkBlue", "darkGray"];
  const HL_MAP = HL.map(c => `highlight[color='${c}'] => mark.hl-${c.toLowerCase()}:fresh`).concat(["u => u", "p[style-name='Title'] => h1:fresh"]);

  /* Mammoth cũng bỏ màu chữ, nền chữ, nền ô bảng và căn giữa. Trước khi đọc, ta sửa
     word/document.xml: mỗi run có màu được gắn một "character style" riêng (zr…), mỗi đoạn
     căn giữa / có nền được thêm một run đánh dấu (zp…). styleMap biến chúng thành class,
     rồi decorate() đổi class thành màu thật. */
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const kid = (el, n) => { for (let c = el && el.firstElementChild; c; c = c.nextElementSibling) if (c.localName === n && c.namespaceURI === W) return c; return null; };
  const wval = (el, a = "val") => (el ? el.getAttributeNS(W, a) || el.getAttribute("w:" + a) : null);
  const hex = v => (v && /^[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : null);

  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function unzip(buf) {
    const dv = new DataView(buf), u8 = new Uint8Array(buf);
    let e = u8.length - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error("not a zip");
    const n = dv.getUint16(e + 10, true), out = [];
    let p = dv.getUint32(e + 16, true);
    for (let i = 0; i < n; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error("bad zip");
      const fl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      const nameBytes = u8.slice(p + 46, p + 46 + fl), csize = dv.getUint32(p + 20, true);
      const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
      out.push({ name: new TextDecoder().decode(nameBytes), nameBytes, method: dv.getUint16(p + 10, true), crc: dv.getUint32(p + 16, true), csize, usize: dv.getUint32(p + 24, true), data: u8.slice(ds, ds + csize) });
      p += 46 + fl + xl + cl;
    }
    return out;
  }
  async function inflate(e) {
    if (e.method === 0) return e.data;
    const s = new Blob([e.data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  function zip(entries) {
    const parts = [], cen = []; let off = 0;
    for (const e of entries) {
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, e.method, true);
      h.setUint32(14, e.crc, true); h.setUint32(18, e.csize, true); h.setUint32(22, e.usize, true); h.setUint16(26, e.nameBytes.length, true);
      parts.push(h.buffer, e.nameBytes, e.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(10, e.method, true);
      c.setUint32(16, e.crc, true); c.setUint32(20, e.csize, true); c.setUint32(24, e.usize, true); c.setUint16(28, e.nameBytes.length, true); c.setUint32(42, off, true);
      cen.push(c.buffer, e.nameBytes);
      off += 30 + e.nameBytes.length + e.data.length;
    }
    const z = new DataView(new ArrayBuffer(22));
    z.setUint32(0, 0x06054b50, true); z.setUint16(8, entries.length, true); z.setUint16(10, entries.length, true);
    z.setUint32(12, cen.reduce((a, b) => a + b.byteLength, 0), true); z.setUint32(16, off, true);
    return new Blob([...parts, ...cen, z.buffer]).arrayBuffer();
  }
  // Màu chữ khai báo trong style (Heading, style riêng…), có tính kế thừa basedOn.
  function styleColors(xml) {
    const own = {}, base = {}, res = {};
    const d = new DOMParser().parseFromString(xml, "application/xml");
    for (const s of d.getElementsByTagNameNS(W, "style")) {
      const id = wval(s, "styleId"), c = kid(kid(s, "rPr"), "color");
      if (c) own[id] = hex(wval(c)) || "";
      base[id] = wval(kid(s, "basedOn"));
    }
    const get = (id, k) => (!id || k > 15 ? null : id in own ? own[id] || null : get(base[id], k + 1));
    Object.keys(base).forEach(id => (res[id] = get(id, 0)));
    return res;
  }
  function prep(xml, sc) {
    const d = new DOMParser().parseFromString(xml, "application/xml");
    if (d.getElementsByTagName("parsererror").length) throw new Error("xml");
    const map = new Set();
    const mk = n => d.createElementNS(W, "w:" + n);
    const setRStyle = (r, id) => {
      let pr = kid(r, "rPr");
      if (!pr) { pr = mk("rPr"); r.insertBefore(pr, r.firstChild); }
      let s = kid(pr, "rStyle");
      if (!s) { s = mk("rStyle"); pr.insertBefore(s, pr.firstChild); }
      s.setAttributeNS(W, "w:val", id);
    };
    const parOf = el => { while (el && !(el.localName === "p" && el.namespaceURI === W)) el = el.parentNode; return el; };
    const pStyle = p => wval(kid(kid(p, "pPr"), "pStyle"));
    for (const r of [...d.getElementsByTagNameNS(W, "r")]) {
      const pr = kid(r, "rPr"), p = parOf(r);
      let col = hex(wval(kid(pr, "color")));
      if (!kid(pr, "color")) col = sc[wval(kid(pr, "rStyle"))] || (p && sc[pStyle(p)]) || null;
      let fill = hex(wval(kid(pr, "shd"), "fill"));
      if (col === "000000") col = null;
      if (fill === "FFFFFF") fill = null;
      if (!col && !fill) continue;
      const id = `zr${col || "x"}${fill || "x"}`;
      setRStyle(r, id);
      map.add(`r.${id} => span${col ? ".zc-" + col : ""}${fill ? ".zb-" + fill : ""}`);
    }
    for (const p of [...d.getElementsByTagNameNS(W, "p")]) {
      const ppr = kid(p, "pPr");
      let al = wval(kid(ppr, "jc"));
      al = al === "center" ? "center" : al === "right" || al === "end" ? "right" : null;
      let fill = hex(wval(kid(ppr, "shd"), "fill"));
      for (let a = p.parentNode; !fill && a && a.nodeType === 1; a = a.parentNode)
        if (a.localName === "tc" && a.namespaceURI === W) { fill = hex(wval(kid(kid(a, "tcPr"), "shd"), "fill")); break; }
      if (fill === "FFFFFF") fill = null;
      if (!al && !fill) continue;
      const id = `zp${al || "x"}${fill || "x"}`;
      const r = mk("r"), t = mk("t");
      t.textContent = "​";
      r.appendChild(t);
      setRStyle(r, id);
      p.insertBefore(r, ppr ? ppr.nextSibling : p.firstChild);
      map.add(`r.${id} => span.zp${al ? ".za-" + al : ""}${fill ? ".zf-" + fill : ""}:fresh`);
    }
    return { xml: new XMLSerializer().serializeToString(d), map: [...map] };
  }
  async function keepLook(buf) {
    const es = unzip(buf), td = new TextDecoder();
    const doc = es.find(e => e.name === "word/document.xml"), st = es.find(e => e.name === "word/styles.xml");
    const sc = st ? styleColors(td.decode(await inflate(st))) : {};
    const r = prep(td.decode(await inflate(doc)), sc);
    const data = new TextEncoder().encode(r.xml);
    Object.assign(doc, { method: 0, data, csize: data.length, usize: data.length, crc: crc32(data) });
    return { buf: await zip(es), map: r.map };
  }
  async function docxToHtml(buf) {
    await loadMammoth();
    let map = HL_MAP;
    try { const k = await keepLook(buf); buf = k.buf; map = k.map.concat(HL_MAP); }
    catch (e) { console.warn("Không giữ được màu từ Word, dùng cách đọc thường:", e); }
    const r = await mammoth.convertToHtml({ arrayBuffer: buf }, { styleMap: map });
    return r.value;
  }

  /* ---------- Tài liệu đính kèm (PDF, Word, hình…) ---------- */
  const MAX_FILE = 3 * 1024 * 1024; // 3 MB mỗi file
  const icon = n => (/\.pdf$/i.test(n) ? "📕" : /\.(docx?|odt)$/i.test(n) ? "📘" : /\.(pptx?|key)$/i.test(n) ? "📙" : /\.(png|jpe?g|gif|webp|heic)$/i.test(n) ? "🖼" : /\.(mp3|m4a|wav)$/i.test(n) ? "🎧" : "📄");
  const size = b => (b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");
  function b64(buf) {
    const u = new Uint8Array(buf); let s = "";
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }
  async function attach(id, file) {
    if (file.size > MAX_FILE) throw new Error(`"${file.name}" lớn hơn 3 MB. Cô nén file (ví dụ dùng ilovepdf.com → Compress) rồi thử lại.`);
    await call("POST", "", { action: "attach", id, name: file.name, type: file.type || "application/octet-stream", data: b64(await file.arrayBuffer()) });
  }
  async function openFile(id, path) {
    const w = window.open("", "_blank"); // mở tab ngay khi bấm để trình duyệt không chặn
    try {
      const { url } = await call("GET", "?id=" + encodeURIComponent(id) + "&file=" + encodeURIComponent(path));
      if (w) w.location = url; else location.href = url;
    } catch (e) { if (w) w.close(); alert(e.message); }
  }

  /* ---------- Các màn hình ---------- */
  function shell(inner) {
    sec.innerHTML = `<div class="rc-head"><div><h2>Recap buổi học</h2><p>Sửa lỗi, bài mẫu, từ vựng và tài liệu của mỗi buổi. Bấm vào một buổi để xem.</p></div>${AUTH.isAdmin() ? '<button class="rc-btn" id="rcAdd">+ Thêm buổi học</button>' : ""}</div><div id="rcForm"></div>${inner}`;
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
      box.innerHTML = `<div class="empty">Chưa có buổi học nào.${AUTH.isAdmin() ? " Cô bấm <b>+ Thêm buổi học</b> để tải recap và tài liệu lên." : ""}</div>`;
      return;
    }
    box.innerHTML = list.map(r => {
      const p = parts(r.lesson_date), n = (r.files || []).length;
      return `<div class="rc-item" role="button" tabindex="0" data-id="${esc(r.id)}"><div class="rc-date"><b>${esc(p.dm)}</b><span>${esc(p.wd)}</span></div><div class="t">${esc(r.title || "Recap buổi học")}<small>${esc(p.full)}${n ? ` · 📎 ${n} tài liệu` : ""}</small></div>${AUTH.isAdmin() ? `<button class="rc-del" data-del="${esc(r.id)}">Xoá</button>` : ""}</div>`;
    }).join("");
    box.onclick = async e => {
      const del = e.target.closest("[data-del]");
      if (del) {
        e.stopPropagation();
        const r = list.find(x => x.id === del.dataset.del);
        if (!confirm(`Xoá cả buổi ${parts(r.lesson_date).dm} "${r.title}" (recap và tài liệu đính kèm)? Không thể hoàn tác.`)) return;
        try { await call("POST", "", { action: "delete", id: r.id }); showList(); } catch (err) { alert(err.message); }
        return;
      }
      const it = e.target.closest("[data-id]");
      if (it) open(it.dataset.id);
    };
    box.onkeydown = e => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset.id) { e.preventDefault(); open(e.target.dataset.id); } };
    if (AUTH.isAdmin()) hwBadges(box);
  }
  // Admin: số bài nộp / chưa chấm bên cạnh mỗi buổi.
  async function hwBadges(box) {
    let counts;
    try { counts = (await hwCall("GET", "?summary=1")).counts || {}; } catch (e) { return; }
    box.querySelectorAll(".rc-item[data-id]").forEach(it => {
      const c = counts[it.dataset.id];
      if (!c) return;
      const b = document.createElement("span");
      b.className = "rc-hwb" + (c.pending ? " new" : "");
      b.textContent = c.pending ? `📮 ${c.pending} bài chưa chấm` : `✅ ${c.total} bài đã chấm`;
      (it.querySelector(".t small") || it.querySelector(".t")).appendChild(b);
    });
  }

  function filesBox(r) {
    const files = r.files || [], admin = AUTH.isAdmin();
    if (!files.length && !admin) return "";
    return `<div class="rc-files"><h3>📎 Tài liệu buổi học</h3>
      ${files.length ? `<div class="rc-flist">${files.map(f => `<div class="rc-file"><span class="i">${icon(f.name)}</span><span class="n">${esc(f.name)}<small>${esc(size(f.size || 0))}</small></span><button class="rc-btn" data-open="${esc(f.path)}">Mở</button>${admin ? `<button class="rc-del" data-rm="${esc(f.path)}" data-name="${esc(f.name)}">Xoá</button>` : ""}</div>`).join("")}</div>` : `<p class="tag" style="margin:6px 0 0">Chưa có tài liệu nào.</p>`}
      ${admin ? `<label class="rc-attach">+ Đính kèm file (PDF, Word, PowerPoint, hình…)<input type="file" id="rcAtt" multiple hidden></label><p class="rc-msg" id="rcAttMsg" hidden></p>` : ""}</div>`;
  }

  /* ---------- Nộp bài tập về nhà (link Google Drive) ---------- */
  async function hwCall(method, query, body) {
    await AUTH.ready;
    const t = await AUTH.token();
    const r = await fetch("/api/homework" + (query || ""), {
      method,
      headers: Object.assign({ Authorization: "Bearer " + t }, body ? { "Content-Type": "application/json" } : {}),
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Lỗi " + r.status);
    return j;
  }
  const driveLink = s => { try { const u = new URL(String(s || "").trim()); return u.protocol === "https:" && /^(drive|docs)\.google\.com$/i.test(u.hostname) ? u.href : null; } catch (e) { return null; } };
  const when = iso => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }); };
  const nl = s => esc(s).replace(/\n/g, "<br>");
  const hwPending = it => !it.feedback_at || new Date(it.submitted_at) > new Date(it.feedback_at);

  async function hw(recapId) {
    const box = document.getElementById("rcHwBody");
    if (!box) return;
    let items;
    try { items = (await hwCall("GET", "?recap=" + encodeURIComponent(recapId))).items || []; }
    catch (e) { box.innerHTML = `<p class="rc-msg err">${esc(e.message)}</p>`; return; }
    if (AUTH.isAdmin()) hwAdmin(box, items);
    else hwStudent(box, recapId, items[0] || null, false);
  }

  function hwStudent(box, recapId, it, editing) {
    if (it && !editing) {
      box.innerHTML = `<div class="rc-hw-done"><p><b>✅ Em đã nộp bài</b> <span class="tag">lúc ${esc(when(it.submitted_at))}</span></p>
        <p><a href="${esc(driveLink(it.link) || "#")}" target="_blank" rel="noopener">Mở bài em đã nộp ↗</a></p>
        ${it.note ? `<p class="tag">Lời nhắn: ${nl(it.note)}</p>` : ""}
        <button class="rc-ghost" id="hwEdit">Sửa link / nộp lại</button></div>
        ${it.feedback ? `<div class="rc-hw-fb"><b>💬 Nhận xét của cô</b><p>${nl(it.feedback)}</p></div>` : `<p class="tag" style="margin-top:12px">Cô sẽ nhận xét trực tiếp trong file Drive của em hoặc ngay tại đây.</p>`}`;
      document.getElementById("hwEdit").onclick = () => hwStudent(box, recapId, it, true);
      return;
    }
    box.innerHTML = `<form id="hwF" novalidate>
      <ol class="rc-hw-steps"><li>Làm bài trên Google Docs, hoặc tải file bài làm lên Google Drive.</li>
      <li>Bấm <b>Chia sẻ</b> → ở mục <b>Quyền truy cập chung</b> chọn <b>Bất kỳ ai có đường liên kết</b>, vai trò <b>Người nhận xét</b>.</li>
      <li>Bấm <b>Sao chép đường liên kết</b> rồi dán vào ô dưới đây.</li></ol>
      <label>Link Google Drive<input name="link" type="url" inputmode="url" autocomplete="off" placeholder="https://docs.google.com/…" value="${esc(it ? it.link : "")}"></label>
      <label>Lời nhắn cho cô <span class="tag">(không bắt buộc)</span><textarea name="note" rows="2" maxlength="1000">${esc(it ? it.note : "")}</textarea></label>
      <div class="rc-hw-bar"><button class="rc-btn" id="hwSave">${it ? "Lưu" : "Nộp bài"}</button>${it ? '<button type="button" class="rc-ghost" id="hwCancel">Huỷ</button>' : ""}</div>
      <p class="rc-msg" id="hwMsg" hidden></p></form>`;
    const F = document.getElementById("hwF"), msg = document.getElementById("hwMsg"), save = document.getElementById("hwSave");
    const say = (ok, t) => { msg.hidden = false; msg.className = "rc-msg " + (ok ? "ok" : "err"); msg.textContent = t; };
    const cancel = document.getElementById("hwCancel");
    if (cancel) cancel.onclick = () => hwStudent(box, recapId, it, false);
    F.onsubmit = async e => {
      e.preventDefault();
      if (!driveLink(F.link.value)) return say(false, "Link chưa đúng. Em dán link Google Drive (bắt đầu bằng https://drive.google.com hoặc https://docs.google.com).");
      save.disabled = true; say(true, "Đang nộp…");
      try {
        const j = await hwCall("POST", "", { action: "submit", recap: recapId, link: F.link.value.trim(), note: F.note.value });
        hwStudent(box, recapId, j.item, false);
      } catch (err) { say(false, err.message); save.disabled = false; }
    };
  }

  function hwAdmin(box, items) {
    const jump = document.getElementById("rcHwJump");
    if (jump) { const n = items.filter(hwPending).length; jump.textContent = n ? `📮 Bài nộp (${n} chưa chấm)` : `📮 Bài nộp (${items.length})`; }
    if (!items.length) { box.innerHTML = `<p class="tag">Chưa có học sinh nào nộp bài cho buổi này. Học sinh sẽ dán link Google Drive ở mục này.</p>`; return; }
    box.innerHTML = `<p class="tag">${items.length} bài đã nộp. Bấm <b>Mở bài</b> để xem và nhận xét trực tiếp trong file Drive. Chấm xong cô bấm <b>Lưu &amp; đánh dấu đã chấm</b> (có thể để trống ô nhận xét nếu đã nhận xét trong Drive). Nhận xét ghi ở đây học sinh sẽ thấy ngay trên trang.</p>
      <div class="rc-hw-list">${items.map(it => `<div class="rc-hw-item" data-id="${esc(it.id)}">
        <div class="rc-hw-head"><div><b>${esc(it.student_name || "Học sinh")}</b><small>Nộp lúc ${esc(when(it.submitted_at))} · ${hwPending(it) ? '<span class="rc-hw-st new">🆕 chưa chấm</span>' : '<span class="rc-hw-st ok">✅ đã chấm</span>'}</small></div>
        <a class="rc-btn rc-hw-open" href="${esc(driveLink(it.link) || "#")}" target="_blank" rel="noopener">Mở bài ↗</a></div>
        ${it.note ? `<p class="rc-hw-note">“${nl(it.note)}”</p>` : ""}
        <textarea rows="2" maxlength="5000" placeholder="Nhận xét ngắn cho học sinh (không bắt buộc)">${esc(it.feedback)}</textarea>
        <div class="rc-hw-bar"><button class="rc-ghost" data-save>✅ Lưu &amp; đánh dấu đã chấm</button><span class="rc-msg" hidden></span></div></div>`).join("")}</div>`;
    box.querySelectorAll("[data-save]").forEach(btn => (btn.onclick = async () => {
      const card = btn.closest(".rc-hw-item"), m = card.querySelector(".rc-msg");
      const say = (ok, t) => { m.hidden = false; m.className = "rc-msg " + (ok ? "ok" : "err"); m.textContent = t; };
      btn.disabled = true;
      try {
        await hwCall("POST", "", { action: "feedback", id: card.dataset.id, feedback: card.querySelector("textarea").value });
        say(true, "Đã lưu ✓");
        const st = card.querySelector(".rc-hw-st");
        if (st) { st.className = "rc-hw-st ok"; st.textContent = "✅ đã chấm"; }
      } catch (e) { say(false, e.message); }
      btn.disabled = false;
    }));
  }

  async function open(id) {
    sec.innerHTML = `<p class="tag">Đang tải…</p>`;
    try {
      const r = await call("GET", "?id=" + encodeURIComponent(id));
      const p = parts(r.lesson_date);
      sec.innerHTML = `<div class="rc-top"><button class="rc-ghost" id="rcBack">← Tất cả buổi học</button>${r.html ? '<button class="rc-ghost" id="rcPrint">🖨 In / Lưu PDF</button>' : ""}<button class="rc-ghost" id="rcHwJump">📮 Nộp bài tập</button>${AUTH.isAdmin() ? '<label class="rc-ghost rc-redo">📝 Thay file Word<input type="file" id="rcRedo" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden></label>' : ""}</div><p class="rc-msg" id="rcRedoMsg" hidden></p>
        <div class="rc-title"><div class="d">${esc(p.full)}</div><h2>${esc(r.title || "Recap buổi học")}</h2></div>${filesBox(r)}<article id="rcDoc"></article>
        <section class="rc-hw" id="rcHw"><h3>📮 Nộp bài tập về nhà</h3><div id="rcHwBody"><p class="tag">Đang tải…</p></div></section>
        <div style="margin-top:20px"><button class="rc-ghost" id="rcBack2">← Tất cả buổi học</button></div>`;
      if (r.html) render(document.getElementById("rcDoc"), r.html);
      document.getElementById("rcHwJump").onclick = () => document.getElementById("rcHw").scrollIntoView({ behavior: "smooth", block: "start" });
      hw(r.id);
      document.getElementById("rcBack").onclick = document.getElementById("rcBack2").onclick = () => { showList(); sec.scrollIntoView({ block: "start" }); };
      const pr = document.getElementById("rcPrint");
      if (pr) pr.onclick = () => print();
      const fb = sec.querySelector(".rc-files");
      if (fb) fb.onclick = async e => {
        const o = e.target.closest("[data-open]"), rm = e.target.closest("[data-rm]");
        if (o) return openFile(r.id, o.dataset.open);
        if (rm) {
          if (!confirm(`Xoá tài liệu "${rm.dataset.name}"?`)) return;
          try { await call("POST", "", { action: "detach", id: r.id, path: rm.dataset.rm }); open(r.id); } catch (err) { alert(err.message); }
        }
      };
      // Admin: thay nội dung bằng file Word mới (giữ ngày, tên, tài liệu đính kèm).
      const redo = document.getElementById("rcRedo");
      if (redo) redo.onchange = async () => {
        const m = document.getElementById("rcRedoMsg"), file = redo.files[0];
        const say = (ok, t) => { m.hidden = false; m.className = "rc-msg " + (ok ? "ok" : "err"); m.textContent = t; };
        if (!file) return;
        if (!/\.docx$/i.test(file.name)) return say(false, "Chỉ nhận file Word đuôi .docx.");
        try {
          say(true, "Đang đọc file…");
          const html = await docxToHtml(await file.arrayBuffer());
          if (!html.trim()) throw new Error("File không có nội dung.");
          say(true, "Đang lưu…");
          await call("POST", "", { action: "sethtml", id: r.id, html: clean(html) });
          open(r.id);
        } catch (err) { say(false, err.message || "Không thay được file."); }
        redo.value = "";
      };
      const att = document.getElementById("rcAtt");
      if (att) att.onchange = async () => {
        const m = document.getElementById("rcAttMsg"), fs = [...att.files];
        const say = (ok, t) => { m.hidden = false; m.className = "rc-msg " + (ok ? "ok" : "err"); m.textContent = t; };
        try {
          for (let i = 0; i < fs.length; i++) { say(true, `Đang tải lên ${i + 1}/${fs.length}: ${fs[i].name}…`); await attach(r.id, fs[i]); }
          open(r.id);
        } catch (err) { say(false, err.message); }
      };
      sec.scrollIntoView({ block: "start" });
    } catch (e) {
      sec.innerHTML = `<p class="rc-msg err">${esc(e.message)}</p><button class="rc-ghost" id="rcBack">← Tất cả buổi học</button>`;
      document.getElementById("rcBack").onclick = showList;
    }
  }

  function form() {
    const f = document.getElementById("rcForm");
    if (f.innerHTML) { f.innerHTML = ""; return; }
    f.innerHTML = `<form class="rc-form" id="rcF"><h3>Thêm buổi học</h3>
      <p class="tag" style="margin:0">Chọn ngày, đặt tên, rồi chọn file recap Word và/hoặc tài liệu đính kèm. Cần ít nhất một file.</p>
      <div class="row"><label>Ngày học<input type="date" name="d" required value="${today()}"></label>
      <label>Tên buổi học<input name="t" required maxlength="200" placeholder="ví dụ: Speaking Part 1 & 2 – Đông Nhi"></label></div>
      <label>File recap Word (.docx) <span class="tag">(không bắt buộc, sẽ hiện thành trang đẹp)</span><input type="file" name="f" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label>
      <label>Tài liệu đính kèm <span class="tag">(không bắt buộc: PDF, Word, hình…, tối đa 3 MB mỗi file)</span><input type="file" name="a" multiple></label>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="rc-btn" id="rcSave">Lưu buổi học</button><button type="button" class="rc-ghost" id="rcCancel">Huỷ</button></div>
      <p class="rc-msg" id="rcMsg" hidden></p><div id="rcPrevWrap" hidden><p class="rc-sub" style="margin-top:14px;font:700 13px "Be Vietnam Pro",sans-serif;color:var(--soft)">XEM TRƯỚC</p><div class="rc-prev" id="rcPrev"></div></div></form>`;
    const F = document.getElementById("rcF"), msg = document.getElementById("rcMsg"), save = document.getElementById("rcSave");
    const say = (ok, m) => { msg.hidden = false; msg.className = "rc-msg " + (ok ? "ok" : "err"); msg.textContent = m; };
    let html = "", reading = false;
    document.getElementById("rcCancel").onclick = () => (f.innerHTML = "");
    F.f.onchange = async () => {
      html = ""; document.getElementById("rcPrevWrap").hidden = true;
      const file = F.f.files[0];
      if (!file) return;
      if (!/\.docx$/i.test(file.name)) { F.f.value = ""; return say(false, "Ô này chỉ nhận file Word đuôi .docx. File PDF thì cô chọn ở ô Tài liệu đính kèm bên dưới."); }
      if (!F.t.value.trim()) F.t.value = file.name.replace(/\.docx$/i, "");
      reading = true; say(true, "Đang đọc file…");
      try {
        html = await docxToHtml(await file.arrayBuffer());
        if (!html.trim()) throw new Error("File không có nội dung.");
        render(document.getElementById("rcPrev"), html);
        document.getElementById("rcPrevWrap").hidden = false;
        say(true, "Đã đọc xong. Cô xem bản xem trước bên dưới rồi bấm Lưu buổi học.");
      } catch (e) { html = ""; say(false, e.message || "Không đọc được file này."); }
      reading = false;
    };
    F.a.onchange = () => { if (!F.t.value.trim() && F.a.files[0]) F.t.value = F.a.files[0].name.replace(/\.[^.]+$/, ""); };
    F.onsubmit = async e => {
      e.preventDefault();
      if (reading) return;
      const atts = [...F.a.files];
      if (!html && !atts.length) return say(false, "Cô chọn ít nhất một file: recap Word hoặc tài liệu đính kèm.");
      const big = atts.find(x => x.size > MAX_FILE);
      if (big) return say(false, `"${big.name}" lớn hơn 3 MB. Cô nén file rồi thử lại.`);
      save.disabled = true; say(true, "Đang lưu…");
      let id = null;
      try {
        id = (await call("POST", "", { action: "create", lesson_date: F.d.value, title: F.t.value.trim(), html: html ? clean(html) : "" })).id;
        for (let i = 0; i < atts.length; i++) { say(true, `Đang tải lên ${i + 1}/${atts.length}: ${atts[i].name}…`); await attach(id, atts[i]); }
        f.innerHTML = "";
        open(id);
      } catch (err) {
        say(false, err.message + (id ? " (Buổi học đã được tạo; cô mở buổi đó để đính kèm lại file.)" : ""));
        save.disabled = false;
      }
    };
    F.t.focus();
  }

  window.RECAP = { show: showList, _render: render, _docxToHtml: docxToHtml };
})();
