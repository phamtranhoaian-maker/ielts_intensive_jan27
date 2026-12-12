// Serves the lesson files (writing-forecast.json, speaking.json) only to logged-in accounts.
// The files themselves are blocked from direct download by vercel.json.
const fs = require("fs");
const path = require("path");
const { getCaller, noStore } = require("./_lib");

const ALLOWED = /^(writing-forecast\.json|speaking\.json)$/;

module.exports = async (req, res) => {
  noStore(res);
  const f = String((req.query && req.query.f) || "");
  if (!ALLOWED.test(f)) {
    res.status(400).json({ error: "Tệp không hợp lệ." });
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
  try {
    const data = fs.readFileSync(path.join(process.cwd(), f), "utf8");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.status(200).send(data);
  } catch (e) {
    res.status(404).json({ error: "Không tìm thấy tệp." });
  }
};
