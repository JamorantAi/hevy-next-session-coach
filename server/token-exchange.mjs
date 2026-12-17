// Cloudflare Worker (free tier) — Hevy OAuth token exchange + workout fetch.
// Secrets via `wrangler secret put HEVY_CLIENT_SECRET`; HEVY_CLIENT_ID as var.
// The client_secret lives ONLY here, never in the browser or repo.
import { mapWorkouts } from "../hevy-data.js";

const ALLOWED_ORIGIN = "https://jamorantai.github.io";
const cors = { "access-control-allow-origin": ALLOWED_ORIGIN,
  "access-control-allow-methods": "POST,OPTIONS", "access-control-allow-headers": "content-type" };
const json = (obj, status = 200) => new Response(JSON.stringify(obj),
  { status, headers: { "content-type": "application/json", ...cors } });

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return json({ error: "POST only" }, 405);
    const { code } = await req.json().catch(() => ({}));
    if (!code) return json({ error: "missing code" }, 400);
    const tok = await fetch("https://hevy.com/api/token", { method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "authorization_code", code,
        client_id: env.HEVY_CLIENT_ID, client_secret: env.HEVY_CLIENT_SECRET }) });
    const tokens = await tok.json().catch(() => ({}));
    if (!tok.ok || !tokens.access_token) return json({ error: "token exchange failed" }, 502);
    const res = await fetch("https://api.hevyapp.com/v1/workouts?page=1&pageSize=10",
      { headers: { Authorization: "Bearer " + tokens.access_token } });
    const data = await res.json().catch(() => ({}));
    // NOTE: refresh_token rotation/storage is intentionally out of scope for the
    // demo (access token lasts 1h); store tokens server-side before real launch.
    return json({ username: tokens.username || "", history: mapWorkouts(data.workouts || []) });
  }
};
