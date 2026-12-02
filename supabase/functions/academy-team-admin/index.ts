import { createClient } from "https://esm.sh/@supabase/supabase-js@2.119.0";

const defaultSiteUrl = "https://recruituss-genai-academy.vercel.app";

function allowedOrigins() {
  const configured = Deno.env.get("ACADEMY_ALLOWED_ORIGINS") ?? defaultSiteUrl;
  return new Set(configured.split(",").map((value) => value.trim()).filter(Boolean));
}

function corsHeaders(origin: string | null) {
  const allowed = allowedOrigins();
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && allowed.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(body: unknown, status = 200, origin: string | null = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  const allowed = allowedOrigins();
  if (origin && !allowed.has(origin)) return json({ error: "Origin not allowed." }, 403, null);
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders(origin) });
  }
  if (![ "GET", "POST", "PATCH" ].includes(request.method)) {
    return json({ error: "Method not allowed." }, 405, origin);
  }

  const authorization = request.headers.get("Authorization");
  const token = authorization?.replace(/^Bearer\\s+/i, "");
  if (!token) return json({ error: "Authentication required." }, 401, origin);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Function environment is incomplete." }, 500, origin);

  const userClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: { user }, error: userError } = await userClient.auth.getUser(token);
  if (userError || !user) return json({ error: "Invalid or expired session." }, 401, origin);

  const { data: profile, error: profileError } = await userClient
    .from("profiles").select("role").eq("id", user.id).single();
  if (profileError || profile?.role !== "admin") return json({ error: "Administrator access required." }, 403, origin);

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  if (request.method === "GET") {
    const { data: authData, error: authError } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (authError) return json({ error: authError.message }, 502, origin);
    const { data: profiles, error: profilesError } = await admin.from("profiles").select("id, full_name, role");
    if (profilesError) return json({ error: profilesError.message }, 502, origin);
    const profileById = new Map((profiles ?? []).map((item) => [item.id, item]));
    const members = (authData.users ?? []).map((item) => {
      const p = profileById.get(item.id);
      return {
        id: item.id,
        email: item.email ?? null,
        created_at: item.created_at,
        banned_until: item.banned_until ?? null,
        full_name: p?.full_name ?? item.user_metadata?.full_name ?? null,
        role: p?.role ?? "learner",
      };
    });
    return json({ members }, 200, origin);
  }

  const body = await request.json().catch(() => null);
  if (request.method === "POST") {
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      return json({ error: "Enter a valid email address." }, 400, origin);
    }
    const siteUrl = Deno.env.get("ACADEMY_SITE_URL") ?? defaultSiteUrl;
    let redirectTo: string;
    try {
      const parsed = new URL(siteUrl);
      if (parsed.protocol !== "https:" || !allowed.has(parsed.origin)) throw new Error("Invalid site URL");
      redirectTo = new URL("/auth/callback", parsed.origin).toString();
    } catch {
      return json({ error: "Academy site URL is not configured as an allowed HTTPS origin." }, 500, origin);
    }
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo });
    if (error) return json({ error: error.message }, 400, origin);
    return json({ invited: true, userId: data.user.id }, 200, origin);
  }

  const userId = typeof body?.userId === "string" ? body.userId : "";
  const action = body?.action;
  if (!userId || !["suspend", "restore"].includes(action)) {
    return json({ error: "A valid user ID and action are required." }, 400, origin);
  }
  if (userId === user.id) return json({ error: "You cannot suspend your own administrator account." }, 400, origin);

  const { data: targetProfile } = await admin.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (targetProfile?.role === "admin") {
    return json({ error: "Administrator accounts cannot be suspended from this console." }, 403, origin);
  }

  const { error } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: action === "suspend" ? "876000h" : "none",
  });
  if (error) return json({ error: error.message }, 400, origin);
  return json({
    message: action === "suspend"
      ? "Member access suspended. Learning records were retained."
      : "Member access restored.",
  }, 200, origin);
});
