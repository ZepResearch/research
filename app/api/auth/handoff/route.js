/*
 * POST /api/auth/handoff — single sign-on from www.zepresearch.com.
 *
 * The main site posts a hidden form here with the visitor's PocketBase login
 * token ("token") and the page to open ("next"). The token travels in the
 * request body only, never in a URL, so it stays out of history, logs and
 * analytics. This route:
 *   1. accepts posts only from the main site's own pages (Origin check), so
 *      no other site can log a visitor into an account that is not theirs;
 *   2. checks the token with PocketBase (auth-refresh), which also issues a
 *      fresh token and the current user record;
 *   3. answers with a tiny page that stores that login exactly where the
 *      PocketBase SDK keeps it (localStorage "pocketbase_auth"), then opens
 *      `next`. lib/pocketbase.js picks it up and syncs the cookie as usual.
 * Anything wrong sends the visitor to /login instead.
 *
 * Allowed origins: AUTH_HANDOFF_ORIGINS (comma separated), default
 * https://zepresearch.com,https://www.zepresearch.com. Add
 * http://localhost:3000 locally to test with the main site's dev server.
 */
const PB_URL = (process.env.NEXT_PUBLIC_POCKETBASE_URL || "https://admin.zepresearch.com").replace(/\/+$/, "")
const ALLOWED = (process.env.AUTH_HANDOFF_ORIGINS || "https://zepresearch.com,https://www.zepresearch.com")
  .split(",")
  .map((s) => s.trim().replace(/\/+$/, ""))
  .filter(Boolean)

const toLogin = () => new Response(null, { status: 303, headers: { Location: "/login", "Cache-Control": "no-store" } })

/** Only a path on this site: "/dashboard" yes; "//evil.com" or "https://…" no. */
const safeNext = (v) => (typeof v === "string" && /^\/(?![/\\])/.test(v) && v.length < 300 ? v : "/dashboard")

export async function POST(request) {
  const origin = (request.headers.get("origin") || "").replace(/\/+$/, "")
  if (!ALLOWED.includes(origin)) {
    console.warn("[auth/handoff] refused origin:", origin || "(none)")
    return toLogin()
  }

  let token = "", next = "/dashboard"
  try {
    const form = await request.formData()
    token = String(form.get("token") || "")
    next = safeNext(form.get("next"))
  } catch {
    return toLogin()
  }
  if (!token || token.length > 4096) return toLogin()

  let auth
  try {
    const res = await fetch(`${PB_URL}/api/collections/users/auth-refresh`, {
      method: "POST",
      headers: { Authorization: token },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return toLogin()
    auth = await res.json()
  } catch (err) {
    console.error("[auth/handoff] PocketBase check failed:", err.message)
    return toLogin()
  }
  if (!auth?.token || auth?.record?.collectionName !== "users") return toLogin()

  // JSON inside <script>: escape "<" so no value can close the tag
  const stored = JSON.stringify({ token: auth.token, record: auth.record }).replace(/</g, "\\u003c")
  const target = JSON.stringify(next).replace(/</g, "\\u003c")
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Signing you in…</title></head>
<body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;color:#334155">
<p>Signing you in…</p>
<script>try{localStorage.setItem("pocketbase_auth",JSON.stringify(${stored}))}catch(e){}location.replace(${target})</script>
</body></html>`

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex",
    },
  })
}
