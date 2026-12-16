// RPI IELTS platform: AI grading for Writing and Speaking.
// Supabase Edge Function "grade". It needs one secret: ANTHROPIC_API_KEY.
// Optional secret: ANTHROPIC_MODEL (defaults to claude-sonnet-5-5).
// Only signed-in users with an allowed email can call it, up to a daily limit each.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

function firstJson(text: string): unknown {
  const s = text.indexOf("{"), e = text.lastIndexOf("}");
  if (s < 0 || e <= s) throw new Error("The examiner's answer was not in the expected format.");
  return JSON.parse(text.slice(s, e + 1));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);

  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return json({ error: "AI grading is not set up yet: the ANTHROPIC_API_KEY secret is missing." }, 500);

  // Who is asking? Use the caller's own sign-in, so database rules apply to them.
  const auth = req.headers.get("Authorization") ?? "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: u, error: ue } = await sb.auth.getUser();
  if (ue || !u?.user) return json({ error: "Please sign in again." }, 401);
  const email = (u.user.email ?? "").toLowerCase();
  const { data: allowed } = await sb.rpc("email_allowed", { p_email: email });
  if (allowed !== true) return json({ error: "Only RPI accounts can use AI grading." }, 403);

  // Daily limit per person
  const { data: lim } = await sb.from("settings").select("value").eq("key", "daily_grading_limit").maybeSingle();
  const limit = Number(lim?.value ?? 30);
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await sb.from("grading_log").select("id", { count: "exact", head: true }).eq("user_id", u.user.id).gte("at", since);
  if ((count ?? 0) >= limit) return json({ error: `Daily AI grading limit reached (${limit}). Your answers are saved; a teacher can still mark them.` }, 429);

  let body: { prompt?: string; tier?: string };
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const prompt = String(body.prompt ?? "");
  if (!prompt || prompt.length > 60000) return json({ error: "The answer is empty or too long to grade." }, 400);

  const model = Deno.env.get("ANTHROPIC_MODEL") || "claude-sonnet-5-5";
  let lastErr = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({
          model,
          max_tokens: 4000,
          system: "You are a certified IELTS examiner. Reply with exactly one JSON object and nothing else.",
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (r.status === 429 || r.status >= 500) { lastErr = `AI service busy (${r.status})`; await new Promise((x) => setTimeout(x, 1500 * (attempt + 1))); continue; }
      const out = await r.json();
      if (!r.ok) return json({ error: out?.error?.message || `AI service error ${r.status}` }, 502);
      const text = (out.content || []).filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join("");
      const result = firstJson(text);
      await sb.from("grading_log").insert({ user_id: u.user.id, ok: true });
      return json({ json: result });
    } catch (e) {
      lastErr = String((e as Error)?.message || e);
    }
  }
  return json({ error: lastErr || "AI grading failed" }, 502);
});
