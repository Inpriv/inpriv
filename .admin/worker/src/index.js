import { json as sharedJson } from "../../../common/http.js";
import { hotp, base32Decode, verifyTOTP as matchTOTP } from "../../../common/crypto.js";
// ── Inpriv Admin — private control plane ────────────────────────────────────
// admin.inpriv.xyz — TOTP login (one admin, username in the ADMIN_USER
// secret), service kill-switches,
// global info banner, rate limiting, audit log. All state in the inpriv-id
// D1 database (ID_DB), table admin_kv (k → JSON v, optional expiry):
//   state                → { global, info, services, audit }  (one read/write)
//   sess:<sha256(sid)>   → { user, exp, remember }            sessions (24 h,
//                           or 30 days on a remembered device, rolling)
//   rl:<ip>              → { a, f, reset, block }             login rate limit
// It used to live in Google Drive files, which cost several slow Drive
// round-trips per login; state.json is imported from Drive once if D1 is
// still empty.
// Public read-only (used by tool workers, cached 2s on the edge):
//   GET /public/state → { global, info, services, ts }

import { kvGet as driveGet } from "../../../common/drive.js";
import { canonicalRedirect } from "../../../common/canonical.js";
import { originAllowed, isUnsafeMethod, pageResponse, apiHeaders, clientNet } from "../../../common/security.js";
import { ensureClaims } from "../../../common/addresses.js";

// ── config ───────────────────────────────────────────────────────────────────
// The services that check this panel's kill-switches (common/gate.js ids).
const SERVICES = ["landing", "mail", "temp", "account", "dice"];
const SERVICES_META = {
  landing: { name: "Landing (inpriv.xyz)", url: "https://inpriv.xyz", icon: "home" },
  mail:    { name: "Mail", url: "https://mail.inpriv.xyz", icon: "mail_lock" },
  temp:    { name: "Temp Mail", url: "https://temp.inpriv.xyz", icon: "mark_email_unread" },
  account: { name: "Inpriv ID (accounts)", url: "https://id.inpriv.xyz", icon: "badge" },
  // dice runs on its own server, not as a Worker: it reads /public/state itself every 5 s
  dice:    { name: "dice (AI chat)", url: "https://dice.inpriv.xyz", icon: "casino" },
};
const SESSION_TTL = 24 * 3600; // seconds — browser not remembered
// "Keep me signed in": a remembered device stays signed in for 30 days and
// the expiry rolls forward on use, so a panel used at least once a month
// never asks again. Signing in still needs the username and a TOTP code.
const SESSION_TTL_REMEMBER = 30 * 24 * 3600;
const SESSION_RENEW_AFTER = 24 * 3600; // roll a remembered session once a day
const COOKIE = "__Host-inpriv_admin";
// failed sign-ins from all networks together before the login pauses: a
// six-digit code can't be guessed by spreading tries over many addresses
const GLOBAL_FAIL_LIMIT = 20;
const MAX_AUDIT = 50;
const PUB_CACHE_S = 2;

// ── router ───────────────────────────────────────────────────────────────────
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    // the panel calls its own API from its own origin; nothing is shared
    // cross-origin except the public kill-switch state
    const cors = {};
    const moved = canonicalRedirect(request);
    if (moved) return moved;
    if (method === "OPTIONS") return new Response(null, { status: 204 });
    // private panel: keep every crawler out
    if (path === "/robots.txt") {
      return new Response("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" } });
    }

    // keep background promises alive past the response (a bare floating
    // promise is cancelled once fetch returns — that is what dropped the
    // session write and logged the user out right after login)
    const waitUntil = (p) => {
      try { ctx.waitUntil(Promise.resolve(p).catch(() => {})); } catch { Promise.resolve(p).catch(() => {}); }
    };

    // the page itself (assets are served through the Worker so it always
    // gets HTTPS, the security headers and a hash-based script policy)
    if (path !== "/public/state" && !path.startsWith("/api/")) {
      const res = await env.ASSETS.fetch(request);
      const page = await pageResponse(request, res, { "=frame-src": ["'self'"], "=form-action": ["'self'"] });
      page.headers.set("X-Robots-Tag", "noindex, nofollow");
      page.headers.set("Cache-Control", "no-store");
      return page;
    }
    if (path.startsWith("/api/") && isUnsafeMethod(request) && !originAllowed(request)) {
      return apiHeaders(json({ error: "unknown origin" }, 403, cors));
    }

    try {
      if (path === "/public/state") {
        const origin = request.headers.get("Origin");
        const allowed = Object.values(SERVICES_META).some((service) => service.url === origin);
        const res = await publicState(env, {}, request);
        const headers = new Headers(res.headers);
        headers.set("Vary", "Origin");
        if (allowed) headers.set("Access-Control-Allow-Origin", origin);
        return new Response(res.body, { status: res.status, headers });
      }
      if (path === "/api/login" && method === "POST") return apiHeaders(await login(request, env, cors, waitUntil));

      // expired-row sweep trigger (shared secret, for scripts)
      if (path === "/api/sweep" && method === "POST") {
        const h = request.headers.get("X-Sweep-Secret") || "";
        if (!env.SWEEP_SECRET || h !== env.SWEEP_SECRET) return json({ error: "unauthorized" }, 401, cors);
        return json({ ok: true, admin: { removed: await sweepOwn(env) } }, 200, cors);
      }

      const auth = await authed(request, env);
      if (!auth) return apiHeaders(json({ error: "unauthorized" }, 401, cors));
      const res = apiHeaders(await route(request, env, url, path, method, cors, auth.rec, waitUntil));
      // a remembered device gets its cookie pushed forward on use (unless
      // the endpoint set one itself, e.g. logout)
      if (auth.refresh && !res.headers.has("Set-Cookie")) res.headers.set("Set-Cookie", auth.refresh);
      return res;
    } catch (err) {
      console.error("admin error", path, err && err.message);
      return apiHeaders(json({ error: "internal error" }, 500, cors));
    }
  },

  // No cron slot on the Free plan — the sweep runs lazily on authed requests.
  // The scheduled handler stays for when a slot frees up.
  async scheduled(controller, env, ctx) {
    await sweepOwn(env);
  },
};

async function route(request, env, url, path, method, cors, sess, waitUntil) {
  // lazy own-state sweep (5% of authed requests)
  if (Math.random() < 0.05) waitUntil(sweepOwn(env));

  if (path === "/api/logout" && method === "POST") return await logout(request, env, cors);
  if (path === "/api/me") return json({ user: sess.user }, 200, cors);
  if (path === "/api/state") return await apiState(env, cors, sess);
  if (path === "/api/global" && method === "POST") return await setGlobal(request, env, cors);
  if (path === "/api/info" && method === "POST") return await setInfo(request, env, cors);
  if (path === "/api/service" && method === "POST") return await setService(request, env, cors);
  if (path === "/api/settings" && method === "POST") return await setSettings(request, env, cors);
  if (path === "/api/audit") return await getAudit(env, cors);
  if (path === "/api/records" && method === "GET") return await records(url, env, cors);
  if (path.startsWith("/api/team")) return await team(request, url, env, cors);
  if (path === "/api/temp" || path.startsWith("/api/temp/")) return await temp(request, url, env, cors);

  return json({ error: "not found" }, 404, cors);
}

// Removes expired sessions and rate-limit rows. Module-level so fetch()
// can call it (it used to be a method that fetch referenced by bare name).
async function sweepOwn(env) {
  try {
    await ensureKv(env);
    const r = await env.ID_DB.prepare("DELETE FROM admin_kv WHERE exp IS NOT NULL AND exp < ?")
      .bind(Math.floor(Date.now() / 1000)).run();
    const removed = (r.meta && r.meta.changes) || 0;
    console.log(`admin sweep: removed ${removed} stale rows`);
    return removed;
  } catch (e) {
    console.log("admin sweep failed:", String(e?.message || e));
    return 0;
  }
}

// ── storage: admin_kv in D1 ──────────────────────────────────────────────────
async function ensureKv(env) { /* Schema is managed by D1 migrations. */ }

async function kvGet(env, k) {
  await ensureKv(env);
  const row = await env.ID_DB.prepare("SELECT v, exp FROM admin_kv WHERE k = ?").bind(k).first();
  if (!row || (row.exp && row.exp < Date.now() / 1000)) return null;
  return row.v;
}
async function kvPut(env, k, v, exp = null) {
  await ensureKv(env);
  await env.ID_DB.prepare(
    "INSERT INTO admin_kv (k, v, exp) VALUES (?,?,?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, exp = excluded.exp"
  ).bind(k, v, exp == null ? null : Math.ceil(exp)).run();
}
async function kvDelete(env, k) {
  await ensureKv(env);
  await env.ID_DB.prepare("DELETE FROM admin_kv WHERE k = ?").bind(k).run();
}
async function sidKey(sid) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sid));
  return "sess:" + [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ── kill-switch state (one row) ──────────────────────────────────────────────
// Cached in isolate memory for a few seconds — /public/state is hit by every
// tool worker; writes from this isolate update the cache at once.
const STATE_CACHE_TTL = 3_000;
let _stateCache = { data: null, until: 0 };

function defaultState() {
  return {
    global: { locked: false, message: "", ts: 0 },
    info: { active: false, message: "", ts: 0 },
    services: {},
    // Account policies the services read from /public/state. `readState` merges
    // this default in, so a state row written before a flag existed picks it up.
    settings: { allowExternalWithoutRecovery: true },
    audit: [],
  };
}

async function readState(env) {
  const now = Date.now();
  if (_stateCache.data && _stateCache.until > now) return _stateCache.data;
  let raw = await kvGet(env, "state");
  if (raw == null) {
    // first run on D1: bring the Drive state over once (kill-switches,
    // notice, audit) so nothing that is switched on gets lost
    // A Drive error leaves D1 empty so the import is retried; "no file"
    // stores the default so Drive isn't asked again.
    let imported = false;
    try {
      raw = env.DRIVE_OAUTH ? await driveGet(env, "state.json") : null;
      imported = true;
    } catch { raw = null; }
    if (raw || imported) await kvPut(env, "state", raw || JSON.stringify(defaultState()));
  }
  let st;
  if (raw) {
    try { st = JSON.parse(raw); } catch { st = defaultState(); }
  } else st = defaultState();
  st = { ...defaultState(), ...st };
  _stateCache = { data: st, until: now + STATE_CACHE_TTL };
  return st;
}

async function writeState(env, st) {
  await kvPut(env, "state", JSON.stringify(st));
  _stateCache = { data: st, until: Date.now() + STATE_CACHE_TTL };
}

// ── auth: TOTP + sessions ────────────────────────────────────────────────────
// Session cache (per isolate, 60 s) — the dashboard polls authed endpoints.
const _sessCache = new Map(); // sid -> rec | null
const SESS_CACHE_TTL = 60_000;

async function authed(request, env) {
  const raw = request.headers.get("Cookie") || "";
  const m = raw.match(/(?:^|;\s*)__Host-inpriv_admin=([A-Za-z0-9_-]{20,})/);
  if (!m) return null;
  const sid = m[1];
  const now = Date.now();
  const hit = _sessCache.get(sid);
  if (hit && hit.until > now) {
    if (!hit.rec) return null;
    return { rec: hit.rec, refresh: await renewRemembered(env, sid, hit.rec) };
  }
  const recRaw = await kvGet(env, await sidKey(sid));
  if (!recRaw) return null; // misses aren't cached: a login on another isolate
                            // must work straight away
  let rec;
  try { rec = JSON.parse(recRaw); } catch { return null; }
  if (rec.exp < now / 1000) {
    _sessCache.set(sid, { rec: null, until: now + SESS_CACHE_TTL }); // expired: safe to cache
    sidKey(sid).then((k) => kvDelete(env, k)).catch(() => {});
    return null;
  }
  _sessCache.set(sid, { rec, until: now + SESS_CACHE_TTL });
  return { rec, refresh: await renewRemembered(env, sid, rec) };
}

// Push a remembered session's expiry (and its cookie) forward, at most once
// a day. Ordinary 24 h sessions keep their fixed expiry.
async function renewRemembered(env, sid, rec) {
  if (!rec.remember) return null;
  const now = Date.now() / 1000;
  if (rec.exp - now > SESSION_TTL_REMEMBER - SESSION_RENEW_AFTER) return null;
  const exp = now + SESSION_TTL_REMEMBER;
  try {
    await kvPut(env, await sidKey(sid), JSON.stringify({ ...rec, exp }), exp);
  } catch { return null; }
  rec.exp = exp; // the cached record follows along
  return sessionCookie(sid, SESSION_TTL_REMEMBER);
}

function sessionCookie(sid, ttl) {
  return `${COOKIE}=${sid}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${ttl}`;
}

async function login(request, env, cors, waitUntil) {
  const ip = request.headers.get("CF-Connecting-IP") || "0.0.0.0";

  // rate limit: 10 attempts / 5 min / IP; 30 fails / 5 min → 15 min block
  const rlName = `rl:${ip}`;
  const rlRaw = await kvGet(env, rlName);
  let rl = null;
  try { rl = rlRaw ? JSON.parse(rlRaw) : null; } catch { rl = null; }
  if (!rl) rl = { a: 0, f: 0, reset: 0, block: 0 };
  const now = Date.now() / 1000;
  if (rl.block > now) {
    return json({ error: "too_many_attempts", retry_after: Math.ceil(rl.block - now) }, 429, cors, {
      "Retry-After": String(Math.ceil(rl.block - now)),
    });
  }
  if (rl.reset < now) {
    rl.a = 0;
    rl.f = 0;
    rl.reset = now + 300;
  }
  rl.a += 1;
  if (rl.a > 10) {
    rl.block = now + 900;
    await kvPut(env, rlName, JSON.stringify(rl), rl.block + 3600);
    return json({ error: "too_many_attempts", retry_after: 900 }, 429, cors, { "Retry-After": "900" });
  }

  // every network together: GLOBAL_FAIL_LIMIT failures per 15 minutes
  const gRaw = await kvGet(env, "rl:global");
  let g = null;
  try { g = gRaw ? JSON.parse(gRaw) : null; } catch { g = null; }
  if (!g || g.reset < now) g = { f: 0, reset: now + 900 };
  if (g.f >= GLOBAL_FAIL_LIMIT) {
    return json({ error: "too_many_attempts", retry_after: Math.ceil(g.reset - now) }, 429, cors, {
      "Retry-After": String(Math.ceil(g.reset - now)),
    });
  }

  const body = await request.json().catch(() => ({}));
  const user = String(body.user || "").trim();
  const code = String(body.code || "").replace(/\s/g, "");
  // "Keep me signed in on this device" — the checkbox is on by default
  const remember = body.remember === true;

  let failReason = null, step = null;
  if (!env.ADMIN_USER || user !== env.ADMIN_USER || !/^\d{6}$/.test(code)) failReason = "invalid_credentials";
  else {
    step = await verifyTOTP(code, env.TOTP_SECRET, now, true);
    // a code works once: a code seen on the wire or over a shoulder can't
    // be replayed within its 90-second window
    const last = Number(await kvGet(env, "totp:last")) || 0;
    if (step === false) failReason = "invalid_code";
    else if (step <= last) failReason = "code_used";
  }

  if (failReason) {
    rl.f += 1;
    if (rl.f >= 30) rl.block = now + 900;
    g.f += 1;
    // persist the failure counters — queued so the response stays fast
    waitUntil(kvPut(env, rlName, JSON.stringify(rl), Math.max(rl.reset, rl.block) + 3600));
    waitUntil(kvPut(env, "rl:global", JSON.stringify(g), g.reset + 3600));
    return json({ error: failReason }, 401, cors);
  }

  await kvPut(env, "totp:last", String(step), now + 3600);
  waitUntil(kvDelete(env, rlName)); // clear the counter on success
  const sid = crypto.randomUUID().replace(/-/g, "");
  const ttl = remember ? SESSION_TTL_REMEMBER : SESSION_TTL;
  const rec = { user, exp: now + ttl, remember };
  // The session must exist before the cookie reaches the browser: the client
  // calls /api/state right away.
  try {
    await kvPut(env, await sidKey(sid), JSON.stringify(rec), rec.exp);
  } catch (e) {
    return json({ error: "session_write_failed" }, 503, cors);
  }
  // one audit record → one state read+write; queued so the login response
  // doesn't wait for it
  waitUntil(audit(env, "login", { ip: clientNet(request), remember }));
  return json({ ok: true, user }, 200, cors, {
    "Set-Cookie": sessionCookie(sid, ttl),
  });
}

async function logout(request, env, cors) {
  const raw = request.headers.get("Cookie") || "";
  const m = raw.match(/(?:^|;\s*)__Host-inpriv_admin=([A-Za-z0-9_-]{20,})/);
  if (m) {
    await kvDelete(env, await sidKey(m[1]));
    _sessCache.delete(m[1]);
  }
  return json({ ok: true }, 200, cors, {
    "Set-Cookie": `${COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`,
  });
}

// ── TOTP (RFC 6238, SHA-1, 6 digits, ±1 step) ────────────────────────────────
async function verifyTOTP(code, secret, nowS, withStep = false) {
  if (!secret) return false;
  const step = await matchTOTP(code, base32Decode(secret), nowS * 1000);
  return withStep ? step : step !== false;
}

function timingSafeEq(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// ── kill-switch state ────────────────────────────────────────────────────────
async function getState(env) {
  const st = await readState(env);
  const services = {};
  for (const s of SERVICES) {
    services[s] = st.services[s] || { locked: false, message: "" };
  }
  return { global: st.global, info: st.info, services, settings: st.settings || { allowExternalWithoutRecovery: true } };
}

async function publicState(env, cors, request) {
  // Edge-cache the public state briefly: gate checks from every tool worker
  // hit this endpoint.
  const cache = caches.default;
  // v3: the payload carries the operator's own text (see `flags` below).
  const cacheKey = new Request("https://cache.local/public/state-v3");
  let res = await cache.match(cacheKey);
  if (!res) {
    const st = await getState(env);
    // `message` is published: it is operator-authored text shown on a public
    // page (the maintenance page) or in a public notice, so stripping it only
    // made the operator's words silently disappear.
    const flags = (value) => ({
      locked: !!value?.locked,
      message: String(value?.message || "").slice(0, 500),
      ts: value?.ts || 0,
    });
    // A notice that isn't switched on publishes no text: the message field of
    // an inactive notice is a draft, not something to hand out.
    const info = {
      active: !!st.info?.active,
      message: st.info?.active ? String(st.info.message || "").slice(0, 500) : "",
      ts: st.info?.ts || 0,
    };
    const body = JSON.stringify({ global: flags(st.global), info, services: Object.fromEntries(Object.entries(st.services).map(([key, value]) => [key, flags(value)])), settings: { allowExternalWithoutRecovery: !!st.settings?.allowExternalWithoutRecovery }, ts: Date.now() });
    res = new Response(body, {
      status: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": `public, max-age=${PUB_CACHE_S}, stale-while-revalidate=30`,
        ...cors,
      },
    });
    res = res.clone();
    await cache.put(cacheKey, res);
    // rebuild from the cached representation so the returned object is independent
    res = await cache.match(cacheKey);
  }
  return res;
}

async function apiState(env, cors, sess = null) {
  const st = await getState(env);
  const list = await getAuditRecords(env);
  const payload = { ...st, audit: list, meta: SERVICES_META };
  if (sess) payload.user = sess.user;
  return json(payload, 200, cors);
}

async function setGlobal(request, env, cors) {
  const b = await request.json().catch(() => ({}));
  const locked = !!b.locked;
  const message = String(b.message || "").slice(0, 500);
  const st = await readState(env);
  st.global = { locked, message, ts: Date.now() };
  await writeState(env, st);
  await audit(env, locked ? "global_lock" : "global_unlock", { message });
  return json({ ok: true }, 200, cors);
}

async function setInfo(request, env, cors) {
  const b = await request.json().catch(() => ({}));
  const active = !!b.active;
  const message = String(b.message || "").slice(0, 500);
  const st = await readState(env);
  st.info = { active, message, ts: Date.now() };
  await writeState(env, st);
  await audit(env, active ? "info_on" : "info_off", { message });
  return json({ ok: true }, 200, cors);
}

// Account policies. Stored in the same row as the kill switches so a service
// sees them through the /public/state call it already makes.
async function setSettings(request, env, cors) {
  const b = await request.json().catch(() => ({}));
  const st = await readState(env);
  const settings = { ...(st.settings || {}) };
  if (typeof b.allowExternalWithoutRecovery === "boolean") {
    settings.allowExternalWithoutRecovery = b.allowExternalWithoutRecovery;
  }
  st.settings = settings;
  await writeState(env, st);
  await audit(env, settings.allowExternalWithoutRecovery ? "allow_external_on" : "allow_external_off", {});
  return json({ ok: true, settings }, 200, cors);
}

async function setService(request, env, cors) {
  const b = await request.json().catch(() => ({}));
  const svc = String(b.service || "");
  if (!SERVICES.includes(svc)) return json({ error: "unknown_service" }, 400, cors);
  const locked = !!b.locked;
  const message = String(b.message || "").slice(0, 500);
  const st = await readState(env);
  st.services[svc] = { locked, message, ts: Date.now() };
  await writeState(env, st);
  await audit(env, locked ? `lock_${svc}` : `unlock_${svc}`, { message });
  return json({ ok: true }, 200, cors);
}

async function audit(env, action, extra = {}) {
  const st = await readState(env);
  st.audit = st.audit || [];
  st.audit.unshift({ ts: Date.now(), action, ...extra });
  st.audit = st.audit.slice(0, MAX_AUDIT);
  await writeState(env, st);
}

async function getAuditRecords(env) {
  const st = await readState(env);
  return st.audit || [];
}

async function getAudit(env, cors) {
  return json({ audit: await getAuditRecords(env) }, 200, cors);
}

// ── helpers ──────────────────────────────────────────────────────────────────
const json = (body, status = 200, cors = {}, extra = {}) => sharedJson(body, status, { ...cors, ...extra });

// exported for tests
export { verifyTOTP, hotp, base32Decode, timingSafeEq };

// ── records: what Inpriv holds about an account, address or IP ───────────────
// For abuse reports and valid legal requests. Read-only, and every lookup
// is written to the audit log. Message bodies in Mail are end-to-end
// encrypted and are never returned (the server can't read them); Temp
// inboxes are listed by metadata only.
const RECORD_LIMIT = 500;
const NEVER_HELD = [
  "Stored Mail message bodies (encrypted to the user's key; mail from or to other providers was readable while it passed through)",
  "Mailbox passphrases, private keys and passphrase keys (only the encrypted key ring)",
  "Passwords (only salted hashes)",
  "Full IP addresses in access-log rows written since October 2026 (only the network: IPv4 /24, IPv6 /48)",
  "Which network created a Temp inbox (not logged)",
  "Access-log rows older than 30 days (rows from before October 2026: 90 days)",
];

async function rows(db, sql, ...args) {
  if (!db) return [];
  try { return (await db.prepare(sql).bind(...args).all()).results || []; } catch { return []; }
}
async function row(db, sql, ...args) {
  if (!db) return null;
  try { return await db.prepare(sql).bind(...args).first(); } catch { return null; }
}

async function records(url, env, cors) {
  let q = String(url.searchParams.get("q") || "").trim().toLowerCase();
  if (!q || q.length > 320) return json({ error: "enter a username, an address or an IP" }, 400, cors);
  const isIp = /^[0-9.]+(\/\d+)?$/.test(q) || (q.includes(":") && /^[0-9a-f:]+(\/\d+)?$/.test(q));
  const local = q.endsWith("@inpriv.xyz") ? q.slice(0, -"@inpriv.xyz".length) : (q.includes("@") ? null : q);
  const address = local ? `${local}@inpriv.xyz` : q;
  const out = { query: q, generated_at: new Date().toISOString(), never_held: NEVER_HELD };

  if (isIp) {
    // rows store the network (v2) or, before October 2026, the full address
    const ip = q.split("/")[0];
    const net = clientNet(new Request("https://x/", { headers: { "CF-Connecting-IP": ip } })) || q;
    out.network = net;
    out.access_log = await rows(env.ID_DB,
      "SELECT at, service, event, account, detail, ip, country, asn, ua FROM access_log WHERE ip = ? OR ip = ? ORDER BY at DESC LIMIT ?", ip, net, RECORD_LIMIT * 2);
    out.accounts_seen = [...new Set(out.access_log.map((r) => r.account).filter(Boolean))];
  } else {
    const acc = local && await row(env.ID_DB,
      "SELECT id, username, email, recovery_email, recovery_email_verified, nick, totp_enabled, created_at, last_login FROM users WHERE username = ?", local);
    if (acc) {
      out.account = acc;
      out.id_sessions = await rows(env.ID_DB,
        "SELECT label, ip_prefix, created_at, last_used, expires_at FROM sessions WHERE user_id = ? ORDER BY last_used DESC LIMIT 50", acc.id);
      out.id_events = await rows(env.ID_DB,
        "SELECT kind, ip_prefix, ula, at FROM auth_events WHERE user_id = ? ORDER BY at DESC LIMIT ?", acc.id, RECORD_LIMIT);
    }
    if (local) {
      await ensureClaims(env.ID_DB).catch(() => {});
      out.address_claim = await row(env.ID_DB, "SELECT local, owner, claimed_on FROM address_claims WHERE local = ?", local);
    }
    const mb = local && await row(env.MAIL_DB,
      "SELECT id, username, address, created_at, last_login, key_format, keys_updated_at FROM users WHERE username = ?", local);
    if (mb) {
      out.mailbox = mb;
      out.mailbox.quick_unlock_devices = (await row(env.MAIL_DB, "SELECT COUNT(*) AS n FROM device_keys WHERE user_id = ?", mb.id) || {}).n || 0;
      out.mail_sessions = await rows(env.MAIL_DB,
        "SELECT created_at, expires_at, ua FROM sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 50", mb.id);
      // metadata only: the bodies are ciphertext the server can't open
      out.mail_messages = await rows(env.MAIL_DB,
        "SELECT direction, peer_address, subject, created_at, length(ciphertext) AS encrypted_size FROM messages WHERE owner_id = ? ORDER BY created_at DESC LIMIT ?", mb.id, RECORD_LIMIT);
    }
    out.temp_inboxes = await rows(env.TEMP_DB,
      "SELECT address, created_at, expires_at FROM mailboxes WHERE address = ?", address);
    out.temp_messages = await rows(env.TEMP_DB,
      "SELECT from_addr, to_addr, subject, size, received_at FROM messages WHERE mailbox = ? ORDER BY received_at DESC LIMIT ?", address, RECORD_LIMIT);
    out.access_log = await rows(env.ID_DB,
      "SELECT at, service, event, account, detail, ip, country, asn, ua FROM access_log WHERE account = ? OR account = ? ORDER BY at DESC LIMIT ?",
      local || q, address, RECORD_LIMIT * 2);
  }
  await audit(env, "records_lookup", { message: q });
  return json(out, 200, cors);
}

// ── team mailboxes (support@, abuse@, dmca@ …) ───────────────────────────────
// Stored and sent by Mail (TeamMail entrypoint); admin only relays, behind
// its own session check. Sends and deletions go to the audit log.
async function team(request, url, env, cors) {
  if (!env.TEAM) return json({ error: "team mailboxes aren't connected" }, 503, cors);
  const path = url.pathname, method = request.method;
  try {
    if (path === "/api/team" && method === "GET") return json({ mailboxes: await env.TEAM.summary() }, 200, cors);
    if (path === "/api/team/list" && method === "GET") {
      return json({ messages: await env.TEAM.list(String(url.searchParams.get("box") || ""), 200) }, 200, cors);
    }
    if (path === "/api/team/msg" && method === "GET") {
      const m = await env.TEAM.get(Number(url.searchParams.get("id")));
      return m ? json({ message: m }, 200, cors) : json({ error: "not found" }, 404, cors);
    }
    const b = method === "POST" ? await request.json().catch(() => ({})) : {};
    if (path === "/api/team/send" && method === "POST") {
      const r = await env.TEAM.send({ mailbox: b.mailbox, to: b.to, subject: b.subject, text: b.text });
      await audit(env, "team_send", { message: `${b.mailbox}@ → ${String(b.to || "").slice(0, 120)}` });
      return json(r, 200, cors);
    }
    if (path === "/api/team/read" && method === "POST") return json({ ok: await env.TEAM.setRead(Number(b.id), !!b.read) }, 200, cors);
    if (path === "/api/team/delete" && method === "POST") {
      await env.TEAM.remove(Number(b.id));
      await audit(env, "team_delete", { message: `message ${Number(b.id)}` });
      return json({ ok: true }, 200, cors);
    }
    return json({ error: "not found" }, 404, cors);
  } catch (e) {
    return json({ error: String(e?.message || e) }, 400, cors);
  }
}

// ── Temp inboxes ─────────────────────────────────────────────────────────────
// Live overview of temp.inpriv.xyz: active inboxes and message metadata (no
// bodies, same as Records). Deleting an inbox removes it and its messages
// right away; the Temp page then gets a 401 and starts a new inbox. Opening
// and deleting an inbox go to the audit log.
const TEMP_LIST_LIMIT = 200;
const likeEsc = (v) => v.replace(/[\\%_]/g, (c) => "\\" + c);

async function temp(request, url, env, cors) {
  if (!env.TEMP_DB) return json({ error: "Temp isn't connected" }, 503, cors);
  const path = url.pathname, method = request.method, now = Date.now(), day = now - 86400000;

  if (path === "/api/temp" && method === "GET") {
    const q = String(url.searchParams.get("q") || "").trim().toLowerCase().slice(0, 120);
    const n = async (db, sql, ...a) => ((await row(db, sql, ...a)) || {}).n || 0;
    const [active, messages, received, created] = await Promise.all([
      n(env.TEMP_DB, "SELECT COUNT(*) AS n FROM mailboxes WHERE expires_at > ?", now),
      n(env.TEMP_DB, "SELECT COUNT(*) AS n FROM messages"),
      n(env.TEMP_DB, "SELECT COUNT(*) AS n FROM messages WHERE received_at > ?", day),
      n(env.TEMP_DB, "SELECT COUNT(*) AS n FROM mailboxes WHERE created_at > ?", day),
    ]);
    const inboxes = await rows(env.TEMP_DB,
      `SELECT m.address, m.created_at, m.expires_at, COUNT(x.id) AS messages, MAX(x.received_at) AS last_at
         FROM mailboxes m LEFT JOIN messages x ON x.mailbox = m.address
        WHERE m.expires_at > ? AND m.address LIKE ? ESCAPE '\\'
        GROUP BY m.address ORDER BY m.created_at DESC LIMIT ?`,
      now, `%${likeEsc(q)}%`, TEMP_LIST_LIMIT);
    return json({ stats: { active, messages, received_24h: received, created_24h: created }, inboxes, limit: TEMP_LIST_LIMIT }, 200, cors);
  }

  if (path === "/api/temp/inbox" && method === "GET") {
    const address = String(url.searchParams.get("address") || "").trim().toLowerCase();
    const inbox = await row(env.TEMP_DB, "SELECT address, created_at, expires_at FROM mailboxes WHERE address = ?", address);
    if (!inbox) return json({ error: "This inbox is gone (expired or deleted)" }, 404, cors);
    const messages = await rows(env.TEMP_DB,
      "SELECT received_at, from_addr, from_name, subject, att_count, size FROM messages WHERE mailbox = ? ORDER BY received_at DESC LIMIT ?",
      address, RECORD_LIMIT);
    await audit(env, "temp_view", { message: address });
    return json({ inbox, messages }, 200, cors);
  }

  if (path === "/api/temp/delete" && method === "POST") {
    const b = await request.json().catch(() => ({}));
    const address = String(b.address || "").trim().toLowerCase();
    if (!/^[a-z0-9._-]+@inpriv\.xyz$/.test(address)) return json({ error: "not a Temp address" }, 400, cors);
    const out = await env.TEMP_DB.batch([
      env.TEMP_DB.prepare("DELETE FROM messages WHERE mailbox = ?").bind(address),
      env.TEMP_DB.prepare("DELETE FROM sends WHERE mailbox = ?").bind(address),
      env.TEMP_DB.prepare("DELETE FROM mailboxes WHERE address = ?").bind(address),
    ]);
    const removed = out[2]?.meta?.changes || 0;
    if (!removed) return json({ error: "This inbox is gone (expired or deleted)" }, 404, cors);
    await audit(env, "temp_delete", { message: `${address} (${out[0]?.meta?.changes || 0} messages)` });
    return json({ ok: true }, 200, cors);
  }
  return json({ error: "not found" }, 404, cors);
}
