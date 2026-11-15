import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AdminTeamPanel from "./team-panel";
export const dynamic = "force-dynamic";
export default async function AdminPage() {
 const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:profile,error}=await supabase.from("profiles").select("role,full_name").eq("id",user.id).single();if(error||profile?.role!=="admin")redirect("/");
 return <main className="ambient min-h-screen px-5 py-10 md:px-10"><div className="mx-auto max-w-6xl"><div className="mb-8"><div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">RecruitUSS GenAI Academy</div><h1 className="mt-2 text-3xl font-semibold">Admin console</h1><p className="mt-2 text-sm text-[#a99fbb]">Manage academy access, course content and team membership. Signed in as {profile.full_name||user.email}.</p></div><div className="mb-6 flex flex-wrap gap-3"><Link href="/admin/curriculum" className="rounded-xl bg-violet-500 px-4 py-3 text-xs font-semibold text-white">Open Curriculum Studio →</Link><Link href="/admin/questions" className="rounded-xl border border-violet-300/20 bg-violet-500/10 px-4 py-3 text-xs font-semibold text-violet-200">Question Bank Studio →</Link><Link href="/admin/labs" className="rounded-xl border border-emerald-300/20 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-100">Review Lab Submissions →</Link><Link href="/" className="rounded-xl border border-white/[.1] px-4 py-3 text-xs text-[#c4b5d5]">Back to academy</Link></div><AdminTeamPanel /></div></main>;
}