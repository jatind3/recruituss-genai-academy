import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const allowedRoles = ["org_admin","instructor","evaluator","learner","billing_admin"];

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { data, error } = await supabase.from("organization_memberships")
    .select("id,user_id,role,status,joined_at,created_at")
    .eq("organization_id", id)
    .order("created_at", { ascending: true });

  if (error) return NextResponse.json({ error: "You do not have permission to view this workspace roster." }, { status: 403 });
  return NextResponse.json({ members: data ?? [] });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  let body: { membership_id?: string; role?: string; status?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  if (!body.membership_id) return NextResponse.json({ error: "Membership ID is required." }, { status: 400 });
  if (body.role && !allowedRoles.includes(body.role)) return NextResponse.json({ error: "Role is not assignable." }, { status: 400 });
  if (body.status && !["active","suspended","removed"].includes(body.status)) return NextResponse.json({ error: "Invalid membership status." }, { status: 400 });

  const { data: target, error: lookupError } = await supabase.from("organization_memberships")
    .select("id,role,user_id").eq("id", body.membership_id).eq("organization_id", id).maybeSingle();
  if (lookupError || !target) return NextResponse.json({ error: "Membership not found or access denied." }, { status: 404 });
  if (target.role === "owner") return NextResponse.json({ error: "The workspace owner role cannot be changed here." }, { status: 409 });
  if (target.user_id === auth.user.id) return NextResponse.json({ error: "You cannot change your own workspace role or status." }, { status: 409 });

  const patch: Record<string,string> = {};
  if (body.role) patch.role = body.role;
  if (body.status) patch.status = body.status;
  const { data, error } = await supabase.from("organization_memberships")
    .update(patch).eq("id", body.membership_id).eq("organization_id", id)
    .select("id,user_id,role,status,joined_at").single();

  if (error) return NextResponse.json({ error: "Membership update denied. Workspace owner or admin access is required." }, { status: 403 });
  return NextResponse.json({ member: data });
}
