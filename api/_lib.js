// Shared helpers for the serverless functions (files starting with "_" are not routes on Vercel).
// Reads the Supabase settings that the Vercel ↔ Supabase integration adds automatically.

function env() {
  const e = process.env;
  return {
    url: (e.SUPABASE_URL || e.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, ""),
    anon:
      e.SUPABASE_ANON_KEY ||
      e.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      e.SUPABASE_PUBLISHABLE_KEY ||
      e.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      "",
    service: e.SUPABASE_SERVICE_ROLE_KEY || e.SUPABASE_SECRET_KEY || "",
  };
}

// Headers for calls made with the server-only key (never sent to the browser).
function serviceHeaders() {
  const { service } = env();
  const h = { apikey: service, "Content-Type": "application/json" };
  // Legacy service_role keys are JWTs and go in Authorization too; new sb_secret_ keys only in apikey.
  if (!service.startsWith("sb_")) h.Authorization = "Bearer " + service;
  return h;
}

// Who is calling? Checks the login token with Supabase and reads the caller's role.
// Returns { id, email, role } or null when not logged in / no profile.
async function getCaller(req) {
  const m = String(req.headers.authorization || "").match(/^Bearer\s+(.+)$/i);
  if (!m) return null;
  const { url, anon } = env();
  if (!url || !anon) return null;
  const headers = { apikey: anon, Authorization: "Bearer " + m[1], Accept: "application/json" };
  const u = await fetch(url + "/auth/v1/user", { headers });
  if (!u.ok) return null;
  const user = await u.json();
  if (!user || !user.id) return null;
  const p = await fetch(
    url + "/rest/v1/profiles?select=role&id=eq." + encodeURIComponent(user.id),
    { headers }
  );
  if (!p.ok) return null;
  const rows = await p.json();
  const role = rows && rows[0] && rows[0].role;
  if (role !== "admin" && role !== "student") return null;
  // The Supabase project is shared with the Lớp 9 site: only students created for THIS site may enter.
  if (role === "student" && !isOurStudent(user.email)) return null;
  return { id: user.id, email: user.email, role };
}

function noStore(res) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
}

// Students log in with a short username + PIN. Behind the scenes the username becomes
// "<username>@" + STUDENT_DOMAIN (no email is ever sent to this address).
const STUDENT_DOMAIN = "hs.ieltsintensivejan27.vercel.app";
const isOurStudent = email => String(email || "").toLowerCase().endsWith("@" + STUDENT_DOMAIN);

module.exports = { env, serviceHeaders, getCaller, noStore, STUDENT_DOMAIN, isOurStudent };
