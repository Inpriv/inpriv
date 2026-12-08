// Inpriv ID — account UI logic (login/register/2FA/panel).
/* global document, localStorage, fetch, location, sessionStorage, navigator */

const API = ""; // same origin

// Where the mailbox is created from (the Mail worker). Local dev uses the
// suite's fixed ports; production uses the public host.
const MAIL_ORIGIN = /(^|\.)inpriv\.xyz$/.test(location.hostname)
  ? "https://mail.inpriv.xyz"
  : `http://${location.hostname}:8799`;

// ── state ────────────────────────────────────────────────────────────────────
// The session lives only in the HttpOnly cookie, which page scripts can't
// read. Tokens kept by earlier versions of this page are removed.
try { localStorage.removeItem("inpriv_id_token"); } catch {}
let user = null;
let mfaToken = null;
let vault = { theme: null, privacy: { prompt: true, vault: true, log: true } };
let recoveryCodes = [];

// ── helpers ──────────────────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);

async function api(path, body, method = "POST") {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    credentials: "same-origin",
  });
  const data = await res.json().catch(() => ({}));
  // 401 always throws (auth failure = an error the caller must show)
  if (res.status === 401) throw new Error(data.error || "unauthorized");
  if (!res.ok) throw new Error(data.error || "request failed");
  return data;
}

function toast(msg, ok = true) {
  window.InprivUI.toast(msg, { error: !ok });
}

const icon = (name) => window.InprivUI.icon(name);

function err(msg) {
  const e = $("formErr");
  e.textContent = msg;
  e.classList.add("show");
}

function clearErr() {
  $("formErr").classList.remove("show");
}

// ── theme (the header button is wired by the shared UI core) ─────────────────
function setTheme(th, from) {
  window.InprivUI.setTheme(th, from);
}
window.addEventListener("inpriv:theme", (e) => {
  syncSeg("thDark", "thLight", e.detail === "dark");
  saveVault();
});
window.InprivUI.liquid("#seg, #tabs, .seg.small");

function syncSeg(a, b, aOn) {
  $(a).classList.toggle("on", aOn);
  $(b).classList.toggle("on", !aOn);
}

// ── view switching ───────────────────────────────────────────────────────────
function show(view) {
  $("authView").hidden = view !== "auth";
  $("panelView").hidden = view !== "panel";
}

// auth tabs
$("segLogin").addEventListener("click", () => switchAuth("login"));
$("segRegister").addEventListener("click", () => switchAuth("register"));
function switchAuth(mode) {
  clearErr();
  $("segLogin").classList.toggle("on", mode === "login");
  $("segRegister").classList.toggle("on", mode === "register");
  $("segLogin").setAttribute("aria-selected", mode === "login");
  $("segRegister").setAttribute("aria-selected", mode === "register");
  $("loginForm").hidden = mode !== "login";
  $("regForm").hidden = mode !== "register";
  $("mfaForm").hidden = true;
  $("mfaRecoveryForm").hidden = true;
  $("authTitle").textContent = mode === "login" ? "Welcome back" : "Create your account";
  $("authSub").textContent = mode === "login" ? "Sign in to manage your Inpriv account." : "Get your own @inpriv.xyz address. It's your sign-in for Inpriv Mail.";
}

// tabs
document.querySelectorAll("#tabs button").forEach((b) => {
  b.addEventListener("click", () => {
    document.querySelectorAll("#tabs button").forEach((x) => x.classList.remove("on"));
    b.classList.add("on");
    document.querySelectorAll(".tabview").forEach((v) => v.classList.remove("on"));
    $("tab-" + b.dataset.tab).classList.add("on");
  });
});

// ── auth flows ───────────────────────────────────────────────────────────────
$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearErr();
  const btn = $("loginBtn");
  btn.disabled = true;
  try {
    const out = await api("/api/login", {
      login: $("loginEmail").value.trim(),
      password: $("loginPass").value,
    });
    if (out.mfa_required) {
      mfaToken = out.mfa_token;
      $("loginForm").hidden = true;
      $("mfaForm").hidden = false;
      $("mfaCode").focus();
    } else {
      user = out.user;
      await enterPanel();
    }
  } catch (ex) {
    err(ex.message);
  } finally {
    btn.disabled = false;
  }
});

$("mfaForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearErr();
  try {
    const out = await api("/api/login/2fa", { mfa_token: mfaToken, code: $("mfaCode").value });
    user = out.user;
    await enterPanel();
  } catch (ex) {
    err(ex.message);
  }
});

$("mfaRecoverLink").addEventListener("click", (e) => {
  e.preventDefault();
  $("mfaForm").hidden = true;
  $("mfaRecoveryForm").hidden = false;
});

$("mfaRecoveryForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearErr();
  try {
    const out = await api("/api/login/2fa", { mfa_token: mfaToken, recovery: $("mfaRecovery").value });
    user = out.user;
    await enterPanel();
  } catch (ex) {
    err(ex.message);
  }
});

$("regForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearErr();
  const btn = $("regBtn");
  btn.disabled = true;
  try {
    const out = await api("/api/register", {
      username: $("regId").value.trim(),
      nick: $("regNick").value.trim(),
      password: $("regPass").value,
    });
    user = out.user;
    toast("Account created. Welcome to Inpriv.");
    // Create the Mail mailbox now, so mail to this address works from the
    // first minute instead of failing until the account visits Mail. The keys
    // are made and sealed here; only the public key and the sealed ring leave
    // the browser. Best-effort: a failure never blocks the account.
    if (out.mail_setup_ticket && window.InprivMailboxKeys) {
      try {
        $("regBtnTxt").textContent = "Preparing mailbox…";
        await window.InprivMailboxKeys.provision({
          username: out.user.username,
          passphrase: $("regPass").value,
          ticket: out.mail_setup_ticket,
          mailOrigin: MAIL_ORIGIN,
        });
        const st = await api("/api/mailbox/status", null, "GET");
        if (st.ready) toast("Your @inpriv.xyz mailbox is ready.");
      } catch (_) { /* the panel offers Mail setup again */ }
    }
    await enterPanel();
  } catch (ex) {
    err(ex.message);
  } finally {
    btn.disabled = false;
  }
});

$("logoutBtn").addEventListener("click", async () => {
  try { await api("/api/logout", {}); } catch {}
  location.reload();
});

// "Show my address": server-side, because Inpriv Mail acts on it when it stores
// a message. Off by default → people you write to see "Anonymous Inpriv user".
(function () {
  const el = $("swAddress");
  if (!el) return;
  let saving = false;
  const flip = async () => {
    if (saving) return;
    saving = true;
    const on = !el.classList.contains("on");
    setSwitch("swAddress", on);
    try {
      const out = await api("/api/privacy", { show_address: on });
      user.show_address = !!out.show_address;
      renderSuggestSwitch();
      toast(on ? "People you write to will see your address" : "People you write to see “Anonymous Inpriv user”");
    } catch (e) {
      setSwitch("swAddress", !on);
      toast(e.message, false);
    } finally { saving = false; }
  };
  el.addEventListener("click", flip);
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
  });
})();

// "Suggest my address to others": opt-in twice over. It only loosens what
// "Show my address" already allows, so it stays unavailable while that is off.
function renderSuggestSwitch() {
  const el = $("swSuggest");
  if (!el) return;
  setSwitch("swSuggest", !!user.suggest_address);
  const allowed = !!user.show_address;
  el.setAttribute("aria-disabled", allowed ? "false" : "true");
  el.title = allowed ? "" : "Turn on “Show my address” first";
  const row = el.closest(".row");
  if (row) row.style.opacity = allowed ? "" : "0.55";
}

(function () {
  const el = $("swSuggest");
  if (!el) return;
  let saving = false;
  const flip = async () => {
    if (saving) return;
    if (!user.show_address) { toast("Turn on “Show my address” first", false); return; }
    saving = true;
    const on = !el.classList.contains("on");
    setSwitch("swSuggest", on);
    try {
      const out = await api("/api/privacy", { suggest_address: on });
      user.suggest_address = !!out.suggest_address;
      toast(on ? "Your address can be suggested to others" : "Your address is no longer suggested");
    } catch (e) {
      setSwitch("swSuggest", !on);
      toast(e.message, false);
    } finally { saving = false; }
  };
  el.addEventListener("click", flip);
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
  });
})();

// ── panel ────────────────────────────────────────────────────────────────────
// ?next=<url>: after signing in, go back to the Inpriv site that sent you here
// (dice's "Sign in with Inpriv ID"). Only https pages on an inpriv.xyz
// subdomain; anything else is ignored and the panel opens as usual.
function nextUrl() {
  const raw = new URLSearchParams(location.search).get("next");
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" || u.username || u.password) return null;
    if (u.hostname === location.hostname || !/^[a-z0-9-]+\.inpriv\.xyz$/.test(u.hostname)) return null;
    return u.href;
  } catch { return null; }
}

async function enterPanel() {
  const next = nextUrl();
  if (next) {
    history.replaceState(null, "", location.pathname); // Back never loops into the redirect
    location.replace(next);
    return;
  }
  show("panel");
  await refreshMe();
  // An account created before sign-up made a mailbox has no address yet.
  try {
    const st = await api("/api/mailbox/status", null, "GET");
    if (!st.ready) toast("Your mailbox isn't set up yet — open Mail to finish", false);
  } catch { /* the panel works without Mail */ }
  await loadVault();
  renderProfile();
  loadSessions();
  loadEvents();
  loadSettings();
  loadServices();
}

// Quick Unlock ("Skip mailbox passphrase") — stored server-side per account
// so it governs every device, not just this browser. Turning it off also
// wipes the wrapped device keys, so every device needs the passphrase again.
let quickUnlock = true;
async function loadSettings() {
  let devices = 0;
  try {
    const out = await api("/api/settings", null, "GET");
    quickUnlock = !!(out.settings && out.settings.quick_unlock);
    devices = (out.settings && out.settings.devices) || 0;
  } catch {
    quickUnlock = true; // endpoint unavailable → keep the historical default
  }
  setSwitch("swQuickUnlock", quickUnlock);
  const el = $("quDevices");
  if (el) el.textContent = quickUnlock && devices ? `On ${devices} device${devices === 1 ? "" : "s"}.` : "";
}
// the same switch can be flipped in Mail: re-read it when this tab returns
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && $("swQuickUnlock") && $("swQuickUnlock").offsetParent) loadSettings();
});
function bindQuickUnlock() {
  const el = $("swQuickUnlock");
  if (!el) return;
  const flip = async () => {
    const on = !el.classList.contains("on");
    setSwitch("swQuickUnlock", on);
    try {
      await api("/api/settings", { quick_unlock: on });
      quickUnlock = on;
      if (!on) {
        // remove wrapped device keys on every service + the ID-side blob
        try { await api("/api/quick-unlock/clear", {}); } catch {}
        toast("Skip mailbox passphrase: off. Every device asks for it again.");
      } else {
        toast("Skip mailbox passphrase: on. Unlock Mail once on each device.");
      }
      loadSettings();
    } catch (ex) {
      setSwitch("swQuickUnlock", quickUnlock); // revert
      toast(ex.message, false);
    }
  };
  el.addEventListener("click", flip);
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
  });
}
bindQuickUnlock();

async function refreshMe() {
  try {
    const out = await api("/api/me", null, "GET");
    user = out.user;
  } catch {
    show("auth");
    throw new Error("signed out");
  }
}

function initials(nick) {
  return String(nick || "?").split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
}

function renderProfile() {
  const displayName = user.nick || user.username || "user";
  // the avatar is always the initials; any "avatar" left in an old vault is
  // simply ignored (no migration, nothing deleted)
  $("avatar").textContent = initials(displayName);
  $("pNick").textContent = displayName;
  $("pEmail").textContent = user.inpriv_email || user.email || (user.username + "@inpriv.xyz");
  
  const hasRecovery = !!user.recovery_email;
  $("badgeVerified").hidden = !user.email_verified;
  $("badgeUnverified").hidden = !hasRecovery || !!user.email_verified;
  $("badge2fa").hidden = !user.totp_enabled;
  
  $("nickInput").value = user.nick || "";
  if (document.activeElement !== $("recoveryInput")) $("recoveryInput").value = user.recovery_email || "";
  // the recovery address's own flag (email_verified also counts other checks)
  const pending = hasRecovery && !user.recovery_email_verified;
  setVerifyOpen(pending);
  $("recoveryDesc").textContent = !hasRecovery
    ? "Optional. An outside address we confirm with a code. It can't reset your password or open your mailbox, and we don't send it anything else."
    : pending
      ? "Not confirmed yet. Enter the code from the email we sent."
      : "Confirmed. It can't reset your password or open your mailbox.";
  syncRecoveryButton();

  $("twoFAOffUI").hidden = user.totp_enabled;
  $("twoFAOnUI").hidden = !user.totp_enabled;
  if (user.totp_enabled && !recoveryCodes.length) loadRecoveryInfo();

  // privacy switches
  // server-side: Mail acts on it, so it is not part of the vault
  setSwitch("swAddress", !!user.show_address);
  renderSuggestSwitch();
  setSwitch("swPrompt", vault.privacy.prompt);
  setSwitch("swVault", vault.privacy.vault);
  setSwitch("swLog", vault.privacy.log);
  syncSeg("thDark", "thLight", window.InprivUI.theme() === "dark");
}

// vault (server-sealed)
async function loadVault() {
  try {
    const out = await api("/api/vault/get", null, "GET");
    if (out.vault) {
      const parsed = JSON.parse(out.vault);
      vault = { ...vault, ...parsed, privacy: { ...vault.privacy, ...(parsed.privacy || {}) } };
    }
  } catch {}
}

async function saveVault() {
  if (!vault.privacy.vault) return;
  try {
    vault.theme = window.InprivUI.theme();
    await api("/api/vault/set", { vault });
  } catch {}
}

// profile: nick
$("nickSave").addEventListener("click", async () => {
  try {
    const out = await api("/api/profile", { nick: $("nickInput").value.trim() });
    user = out.user;
    renderProfile();
    toast("Nickname saved");
  } catch (ex) {
    toast(ex.message, false);
  }
});

// profile: recovery email
// ── recovery email: Verify → code panel → Confirm ──
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var resendTimer = 0;
function setVerifyOpen(open, focus = false) {
  const sec = $("verifySection");
  if (sec.classList.contains("open") !== open) {
    sec.classList.toggle("open", open);
    sec.setAttribute("aria-hidden", String(!open));
    if (!open) $("verifyCode").value = "";
  }
  sec.inert = !open;
  if (open && focus) setTimeout(() => $("verifyCode").focus({ preventScroll: true }), 220);
}
// the button says what it will do: Verify, Remove, or Verified (nothing to do)
function syncRecoveryButton() {
  const btn = $("recoverySaveBtn");
  if (btn.dataset.busy) return;
  const v = $("recoveryInput").value.trim().toLowerCase();
  const saved = (user && user.recovery_email || "").toLowerCase();
  let label = "Verify", off = false;
  if (!v) { if (saved) label = "Remove"; else off = true; }
  else if (v === saved && user.recovery_email_verified) { label = "Verified"; off = true; }
  else if (!EMAIL_RE.test(v)) off = true;
  btn.textContent = label;
  btn.disabled = off;
}
function startResendCooldown(sec = 60) {
  clearInterval(resendTimer);
  const btn = $("verifySendBtn"), txt = $("verifySendTxt");
  let left = sec;
  const tick = () => {
    if (left <= 0) { clearInterval(resendTimer); btn.disabled = false; txt.textContent = "Resend"; return; }
    btn.disabled = true;
    txt.textContent = `Resend in ${left}s`;
    left--;
  };
  tick();
  resendTimer = setInterval(tick, 1000);
}
function codeSent() {
  toast("Code sent");
  $("verifyCode").value = "";
  setVerifyOpen(true, true);
  startResendCooldown();
}

$("recoveryInput").addEventListener("input", syncRecoveryButton);
$("recoveryInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !$("recoverySaveBtn").disabled) { e.preventDefault(); $("recoverySaveBtn").click(); }
});
$("recoverySaveBtn").addEventListener("click", async () => {
  const btn = $("recoverySaveBtn");
  const value = $("recoveryInput").value.trim();
  btn.dataset.busy = "1";
  btn.disabled = true;
  btn.textContent = value ? "Sending…" : "Removing…";
  try {
    const out = await api("/api/recovery-email/set", { recovery_email: value });
    user = out.user;
    if (!value) { toast("Recovery email removed"); return; }
    if (out.code_sent) codeSent();
    else if (out.error) toast(out.error, false);
  } catch (ex) {
    toast(ex.message, false);
  } finally {
    delete btn.dataset.busy;
    renderProfile();
  }
});

// theme seg in panel
$("thDark").addEventListener("click", (e) => setTheme("dark", e.currentTarget));
$("thLight").addEventListener("click", (e) => setTheme("light", e.currentTarget));

// switches
function setSwitch(id, on) {
  const sw = $(id);
  sw.classList.toggle("on", !!on);
  sw.setAttribute("aria-checked", String(!!on));
}
["swPrompt", "swVault", "swLog"].forEach((id) => {
  const el = $(id);
  const flip = () => {
    const on = !el.classList.contains("on");
    vault.privacy[id.slice(2).toLowerCase()] = on;
    setSwitch(id, on);
    saveVault();
  };
  el.addEventListener("click", flip);
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
  });
});

// verification
$("verifySendBtn").addEventListener("click", async () => {
  try {
    const out = await api("/api/verify/send", {});
    if (out.already) { toast("Already confirmed"); return; }
    codeSent();
  } catch (ex) {
    toast(ex.message, false);
  }
});
var confirming = false;
async function confirmCode() {
  const code = $("verifyCode").value.trim();
  if (!/^\d{6}$/.test(code) || confirming) { if (!confirming) toast("Enter the 6-digit code", false); return; }
  confirming = true;
  $("verifyConfirmBtn").disabled = true;
  try {
    const out = await api("/api/verify/confirm", { code });
    user = out.user;
    clearInterval(resendTimer);
    renderProfile();
    toast("Recovery email confirmed");
  } catch (ex) {
    toast(ex.message, false);
    $("verifyCode").select();
  } finally {
    confirming = false;
    $("verifyConfirmBtn").disabled = false;
  }
}
$("verifyConfirmBtn").addEventListener("click", confirmCode);
// digits only; the 6th digit confirms on its own
$("verifyCode").addEventListener("input", (e) => {
  const v = e.target.value.replace(/\D/g, "").slice(0, 6);
  if (v !== e.target.value) e.target.value = v;
  if (v.length === 6) confirmCode();
});
$("verifyCode").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); confirmCode(); } });

// password change
$("pwChangeBtn").addEventListener("click", async () => {
  if (!$("pwCurrent").value || !$("pwNext").value) return toast("Fill in both password fields", false);
  try {
    await api("/api/password/change", { current: $("pwCurrent").value, next: $("pwNext").value, ...actionFactor("pwActionFactor") });
    $("pwCurrent").value = $("pwNext").value = "";
    toast("Password changed. Other sessions, Inpriv Mail included, were signed out. Your mailbox passphrase stays the same.");
  } catch (ex) {
    toast(ex.message, false);
  }
});

// ── 2FA ──────────────────────────────────────────────────────────────────────
$("twoFASetupBtn").addEventListener("click", async () => {
  try {
    const out = await api("/api/2fa/setup", {});
    $("twoFAOffUI").hidden = true;
    $("twoFASetupUI").hidden = false;
    $("totpSecret").textContent = out.secret;
    // drawn here, so the secret never leaves the page
    $("qrBox").innerHTML = window.InprivQR.svg(out.otpauth);
    $("totpConfirm").focus();
  } catch (ex) {
    toast(ex.message, false);
  }
});

$("twoFAConfirmBtn").addEventListener("click", async () => {
  try {
    const out = await api("/api/2fa/confirm", { code: $("totpConfirm").value.trim() });
    recoveryCodes = out.recovery_codes || [];
    user.totp_enabled = true;
    renderProfile();
    renderCodes();
    $("twoFASetupUI").hidden = true;
    $("codesBox").hidden = false;
    loadRecoveryInfo();
    toast("2FA enabled — save your recovery codes");
  } catch (ex) {
    toast(ex.message, false);
  }
});

function renderCodes() {
  const grid = $("codeGrid");
  grid.innerHTML = "";
  recoveryCodes.forEach((c) => {
    const d = document.createElement("div");
    d.className = "code-chip";
    d.textContent = c;
    grid.appendChild(d);
  });
}

// Codes are stored hashed: they can only be shown right after they're made.
async function loadRecoveryInfo() {
  try {
    const r = await api("/api/2fa/recovery", null, "GET");
    $("recoveryInfo").textContent = `${r.remaining} of 10 left · shown only once`;
  } catch { /* keep the default text */ }
}
$("showCodesBtn").addEventListener("click", () => {
  $("newCodesUI").hidden = !$("newCodesUI").hidden;
  if (!$("newCodesUI").hidden) $("newCodesPw").focus();
});
$("newCodesConfirm").addEventListener("click", async () => {
  try {
    const out = await api("/api/2fa/recovery/new", { password: $("newCodesPw").value, ...actionFactor("codesActionFactor") });
    recoveryCodes = out.recovery_codes || [];
    $("newCodesPw").value = "";
    $("newCodesUI").hidden = true;
    renderCodes();
    $("codesBox").hidden = false;
    loadRecoveryInfo();
    toast("New recovery codes — save them now");
  } catch (ex) {
    toast(ex.message, false);
  }
});

$("copyCodesBtn").addEventListener("click", () => {
  if (!recoveryCodes.length) return;
  navigator.clipboard.writeText(recoveryCodes.join("\n")).then(() => toast("Codes copied"));
});

$("twoFADisableBtn").addEventListener("click", () => {
  $("twoFADisableUI").hidden = !$("twoFADisableUI").hidden;
});

$("twoFADisableConfirm").addEventListener("click", async () => {
  try {
    await api("/api/2fa/disable", { password: $("twoFAPw").value, ...actionFactor("disableActionFactor") });
    user.totp_enabled = false;
    recoveryCodes = [];
    $("codesBox").hidden = true;
    renderProfile();
    toast("2FA disabled");
  } catch (ex) {
    toast(ex.message, false);
  }
});

// ── sessions ─────────────────────────────────────────────────────────────────
async function loadSessions() {
  try {
    const out = await api("/api/sessions", null, "GET");
    const box = $("sessionsList");
    box.innerHTML = "";
    if (!out.sessions.length) {
      box.innerHTML = '<p class="empty">No active sessions</p>';
      return;
    }
    out.sessions.forEach((s) => {
      const row = document.createElement("div");
      row.className = "sess";
      row.innerHTML = `
        ${icon("devices")}
        <div class="sess-body">
          <div class="sess-label">${esc(s.label || "Session")} ${s.current ? '<span class="sess-current">· this device</span>' : ""}</div>
          <div class="sess-meta">${esc(s.ip_prefix || "")} · last active ${timeAgo(s.last_used)}</div>
        </div>
        ${s.current ? "" : '<button class="mini-btn danger">Revoke</button>'}`;
      if (!s.current) {
        row.querySelector("button").addEventListener("click", async () => {
          try {
            await api("/api/sessions/revoke", { id: s.id });
            loadSessions();
            toast("Session revoked");
          } catch (ex) {
            toast(ex.message, false);
          }
        });
      }
      box.appendChild(row);
    });
  } catch {}
}

$("revokeAllBtn").addEventListener("click", async () => {
  try {
    await api("/api/sessions/revoke-all", {});
    loadSessions();
    toast("All other sessions signed out");
  } catch (ex) {
    toast(ex.message, false);
  }
});

// ── events ───────────────────────────────────────────────────────────────────
async function loadEvents() {
  try {
    const out = await api("/api/events", null, "GET");
    const box = $("eventsList");
    box.innerHTML = "";
    if (!out.events.length) {
      box.innerHTML = '<p class="empty">No events yet</p>';
      return;
    }
    out.events.forEach((ev) => {
      const row = document.createElement("div");
      row.className = "sess";
      row.innerHTML = `
        ${icon(eventIcon(ev.kind))}
        <div class="sess-body">
          <div class="sess-label">${eventLabel(ev.kind)}</div>
          <div class="sess-meta">${esc(ev.ip_prefix || "")} · ${timeAgo(ev.at)}</div>
        </div>`;
      box.appendChild(row);
    });
  } catch {}
}

function eventIcon(kind) {
  return { login: "login", login_fail: "gpp_bad", logout: "logout", register: "person_add",
    totp_on: "add_moderator", totp_off: "remove_moderator", pass_change: "lock_reset",
    recovery_used: "vpn_key", recovery_new: "vpn_key", sso: "login", recovery_set: "mail",
    recovery_removed: "mail" }[kind] || "info";
}

function eventLabel(kind) {
  return { login: "Signed in", login_fail: "Failed sign-in", logout: "Signed out", register: "Account created",
    totp_on: "2FA enabled", totp_off: "2FA disabled", pass_change: "Password changed",
    recovery_used: "Recovery code used", recovery_new: "New recovery codes", sso: "Signed in with Inpriv ID",
    recovery_set: "Recovery email changed", recovery_removed: "Recovery email removed" }[kind] || "Account activity";
}

function timeAgo(ts) {
  if (!ts) return "—";
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + " min ago";
  if (s < 86400) return Math.floor(s / 3600) + " h ago";
  return Math.floor(s / 86400) + " d ago";
}

// ── delete ───────────────────────────────────────────────────────────────────
$("deleteBtn").addEventListener("click", () => {
  $("deleteUI").hidden = !$("deleteUI").hidden;
});
$("deleteConfirmBtn").addEventListener("click", async () => {
  try {
    await api("/api/account/delete", { password: $("deletePw").value, ...actionFactor("deleteActionFactor") });
    toast("Account deleted");
    setTimeout(() => location.reload(), 900);
  } catch (ex) {
    toast(ex.message, false);
  }
});

// ── connected services (Quick Sign-In via Inpriv ID) ────────────────────────
// The list comes from the backend (/api/services): every service that redeems
// Quick Sign-In grants, with this account's consent state. Unconnected
// services still show up (with a "Connect" link) so users can discover them.
async function loadServices() {
  const box = $("servicesList");
  if (!box) return;
  box.innerHTML = '<p class="empty">Loading…</p>';
  let services = null;
  try {
    const out = await api("/api/services", null, "GET");
    services = out.services || [];
  } catch {
    services = null;
  }
  if (!services) {
    box.innerHTML = '<p class="empty">Could not load connected apps</p>';
    return;
  }
  box.innerHTML = "";
  if (!services.length) {
    box.innerHTML = '<p class="empty">No connected apps yet</p>';
    return;
  }
  services
    .slice()
    .sort((a, b) => (b.connected - a.connected) || a.name.localeCompare(b.name))
    .forEach((s) => {
      const row = document.createElement("div");
      row.className = "row";
      const badge = s.connected
        ? `<span class="sess-meta">Connected · last used ${timeAgo(s.last_used)}</span>`
        : "";
      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;min-width:0">
          ${icon(s.icon)}
          <div>
            <div class="row-label">${esc(s.name)}</div>
            ${badge}
          </div>
        </div>
        <a class="mini-btn" href="${esc(s.url)}" target="_blank" rel="noopener">${s.connected ? "Open" : "Connect"}</a>`;
      box.appendChild(row);
    });
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ── boot ─────────────────────────────────────────────────────────────────────
(async function boot() {
  const params = new URLSearchParams(location.search);
  if (params.get("login") === "1" || params.get("signin") === "1") {
    switchAuth("login");
  } else {
    switchAuth("register");
  }
  // signed in when the session cookie is still valid
  try {
    user = (await api("/api/me", null, "GET")).user;
  } catch {
    show("auth");
    return;
  }
  try {
    await enterPanel();
  } catch {
    show("auth");
  }
})();

function actionFactor(id) {
  const value = $(id).value.trim();
  return /^\d{6}$/.test(value) ? { code: value } : { recovery: value };
}
