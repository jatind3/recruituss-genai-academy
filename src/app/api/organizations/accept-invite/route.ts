import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const userClient = await createClient();
  const { data: auth } = await userClient.auth.getUser();
  if (!auth.user?.email) return NextResponse.json({ error: "Sign in with the invited email address to accept this invitation." }, { status: 401 });

  let body: { token?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const token = body.token ?? "";
  if (token.length < 32 || token.length > 256) return NextResponse.json({ error: "Invitation token is invalid." }, { status: 400 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: "Invitation acceptance is not configured on the server." }, { status: 503 });

  const admin = createSupabaseClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const { data: invitation, error } = await admin.from("organization_invitations")
    .select("id,organization_id,email,role,expires_at,accepted_at")
    .eq("token_hash", tokenHash).maybeSingle();

  if (error || !invitation || invitation.accepted_at || new Date(invitation.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "This invitation is invalid, expired or already used." }, { status: 410 });
  }
  if (invitation.email.toLowerCase() !== auth.user.email.toLowerCase()) {
    return NextResponse.json({ error: "Sign in using the email address this invitation was sent to." }, { status: 403 });
  }

  const { error: membershipError } = await admin.from("organization_memberships").upsert({
    organization_id: invitation.organization_id,
    user_id: auth.user.id,
    role: invitation.role,
    status: "active",
    joined_at: new Date().toISOString()
  }, { onConflict: "organization_id,user_id" });
  if (membershipError) return NextResponse.json({ error: "Could not add you to this workspace." }, { status: 500 });

  const { error: updateError } = await admin.from("organization_invitations").update({ accepted_at: new Date().toISOString() }).eq("id", invitation.id).is("accepted_at", null);
  if (updateError) return NextResponse.json({ error: "Membership created, but invitation status could not be updated. Contact your workspace administrator." }, { status: 500 });

  return NextResponse.json({ accepted: true, organization_id: invitation.organization_id });
}
