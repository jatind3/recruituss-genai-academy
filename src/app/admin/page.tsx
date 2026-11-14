import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminTeamPanel from "./team-panel";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  if (error || profile?.role !== "admin") redirect("/");

  return (
    <main className="ambient min-h-screen px-5 py-10 md:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">RecruitUSS GenAI Academy</div>
          <h1 className="mt-2 text-3xl font-semibold">Admin console</h1>
          <p className="mt-2 text-sm text-[#a99fbb]">Manage academy access and team membership. Signed in as {profile.full_name || user.email}.</p>
        </div>
        <AdminTeamPanel />
      </div>
    </main>
  );
}
