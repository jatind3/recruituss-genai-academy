import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function getAdminContext() {
  const userClient = createClient();
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return { response: NextResponse.json({ error: "Authentication required." }, { status: 401 }) };

  const { data: profile } = await userClient.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return { response: NextResponse.json({ error: "Administrator access required." }, { status: 403 }) };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) return { response: NextResponse.json({ error: "Server admin key is not configured." }, { status: 503 }) };

  const adminClient = createSupabaseClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } });
  return { adminClient, user };
}

export async function GET() {
  const context = await getAdminContext();
  if ("response" in context) return context.response;

  const { data: authData, error: authError } = await context.adminClient.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (authError) return NextResponse.json({ error: authError.message }, { status: 502 });

  const { data: profiles, error: profileError } = await context.adminClient
    .from("profiles").select("id, full_name, role");
  if (profileError) return NextResponse.json({ error: profileError.message }, { status: 502 });

  const profileById = new Map((profiles || []).map(profile => [profile.id, profile]));
  const members = (authData.users || []).map(user => {
    const profile = profileById.get(user.id);
    return {
      id: user.id,
      email: user.email ?? null,
      created_at: user.created_at,
      banned_until: user.banned_until ?? null,
      full_name: profile?.full_name ?? user.user_metadata?.full_name ?? null,
      role: profile?.role ?? "learner",
    };
  });
  return NextResponse.json({ members }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const context = await getAdminContext();
  if ("response" in context) return context.response;

  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const { data, error } = await context.adminClient.auth.admin.inviteUserByEmail(email, {
    redirectTo: new URL("/auth/callback", request.url).toString(),
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ invited: true, userId: data.user.id });
}

export async function PATCH(request: Request) {
  const context = await getAdminContext();
  if ("response" in context) return context.response;

  const body = await request.json().catch(() => null);
  const userId = typeof body?.userId === "string" ? body.userId : "";
  const action = body?.action;
  if (!userId || !["suspend", "restore"].includes(action)) {
    return NextResponse.json({ error: "A valid user ID and action are required." }, { status: 400 });
  }
  if (userId === context.user.id) {
    return NextResponse.json({ error: "You cannot suspend your own administrator account." }, { status: 400 });
  }

  const { data: targetProfile } = await context.adminClient.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (targetProfile?.role === "admin") {
    return NextResponse.json({ error: "Administrator accounts cannot be suspended from this console." }, { status: 403 });
  }

  const { error } = await context.adminClient.auth.admin.updateUserById(
    userId,
    { ban_duration: action === "suspend" ? "876000h" : "none" }
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ message: action === "suspend" ? "Member access suspended. Learning records were retained." : "Member access restored." });
}
