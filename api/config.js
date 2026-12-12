// Gives the browser the PUBLIC Supabase address and public key (safe to share).
// The secret service key is never returned here.
const { env, STUDENT_DOMAIN } = require("./_lib");

module.exports = (req, res) => {
  const { url, anon } = env();
  res.setHeader("Cache-Control", "no-store");
  if (!url || !anon) {
    res.status(500).json({ error: "Thiếu biến môi trường Supabase trên Vercel." });
    return;
  }
  res.status(200).json({ url, key: anon, studentDomain: STUDENT_DOMAIN });
};
