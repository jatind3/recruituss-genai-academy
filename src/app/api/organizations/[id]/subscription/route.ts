import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { data, error } = await supabase.from("organization_subscriptions")
    .select("id,status,current_period_start,current_period_end,cancel_at_period_end,trial_ends_at,plan:subscription_plans(code,name,audience,billing_interval,amount_minor,currency,seat_limit,entitlements)")
    .eq("organization_id", id)
    .in("status", ["trialing","active","past_due","paused"])
    .order("created_at", { ascending: false }).limit(1).maybeSingle();

  if (error) return NextResponse.json({ error: "Subscription information is unavailable or access is denied." }, { status: 403 });
  return NextResponse.json({ subscription: data });
}
