import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@/lib/supabase/server";

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
}

export async function GET() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { data, error } = await supabase
    .from("organization_memberships")
    .select("id, role, status, joined_at, organization:organizations(id,name,slug,organization_type,status,created_at)")
    .eq("user_id", auth.user.id)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load workspaces." }, { status: 500 });
  return NextResponse.json({ workspaces: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  let body: { name?: string; organization_type?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  const name = body.name?.trim() ?? "";
  const type = body.organization_type ?? "team";
  if (name.length < 2 || name.length > 120) return NextResponse.json({ error: "Workspace name must be between 2 and 120 characters." }, { status: 400 });
  if (!["college", "bootcamp", "enterprise", "team", "academy"].includes(type)) return NextResponse.json({ error: "Invalid workspace type." }, { status: 400 });

  const base = slugify(name) || "workspace";
  const slug = `${base}-${randomBytes(3).toString("hex")}`;
  const { data, error } = await supabase
    .from("organizations")
    .insert({ name, slug, organization_type: type, created_by: auth.user.id })
    .select("id,name,slug,organization_type,status,created_at")
    .single();

  if (error) {
    const status = error.code === "42501" ? 403 : 500;
    return NextResponse.json({ error: "Workspace could not be created. Verify the SaaS foundation migration is installed." }, { status });
  }

  return NextResponse.json({ workspace: data, role: "owner" }, { status: 201 });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  let body: { organization_id?: string; email?: string; role?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const organizationId = body.organization_id;
  const email = body.email?.trim().toLowerCase() ?? "";
  const role = body.role ?? "learner";
  if (!organizationId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "A valid organization and email are required." }, { status: 400 });
  if (!["org_admin", "instructor", "evaluator", "learner", "billing_admin"].includes(role)) return NextResponse.json({ error: "Invalid invitation role." }, { status: 400 });

  const { data: org } = await supabase.from("organizations").select("id,name").eq("id", organizationId).maybeSingle();
  if (!org) return NextResponse.json({ error: "Workspace not found or access denied." }, { status: 404 });

  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const { data: invitation, error } = await supabase.from("organization_invitations").insert({
    organization_id: organizationId,
    email,
    role,
    token_hash: tokenHash,
    invited_by: auth.user.id,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  }).select("id,email,role,expires_at").single();

  if (error) return NextResponse.json({ error: "Invitation could not be created. Confirm that you are a workspace owner or administrator." }, { status: 403 });
  const origin = new URL(request.url).origin;
  return NextResponse.json({
    invitation,
    invite_url: `${origin}/invite/accept?token=${encodeURIComponent(token)}`,
    delivery: "manual",
    notice: "Copy this one-time invitation link and send it to the recipient. Email delivery is not configured."
  }, { status: 201 });
}
