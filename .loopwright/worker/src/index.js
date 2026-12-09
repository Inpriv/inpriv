// ─────────────────────────────────────────────────────────────────────────────
// loopwright — retirement page for lw.inpriv.xyz
//
// The app container has been stopped. This Worker keeps the hostname alive as
// a static farewell page and answers the health probe that status.inpriv.xyz
// used to read, so monitoring can still see the site.
//
// Routes:
//   GET /            the retirement page (Worker assets)
//   GET /healthz     {"ok":true,"state":"discontinued",...}
// ─────────────────────────────────────────────────────────────────────────────

const SUCCESSOR = "https://dice.inpriv.xyz/";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/healthz" || url.pathname === "/api/health") {
      const body = JSON.stringify({
        ok: true,
        service: "loopwright",
        state: "discontinued",
        successor: SUCCESSOR,
        time: new Date().toISOString(),
      });
      return new Response(body, {
        status: 200,
        headers: {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
        },
      });
    }

    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    headers.set("x-content-type-options", "nosniff");
    headers.set("referrer-policy", "no-referrer");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  },
};
