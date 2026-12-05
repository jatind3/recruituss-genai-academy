import Link from "next/link";
import { redirect } from "next/navigation";
import { Award, BadgeCheck, ShieldCheck, Sparkles, Target } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import WorkspaceHero from "../workspace-hero";

export const dynamic = "force-dynamic";

const worldNames: Record<string,string> = {
  knowledge_universe: "Knowledge Universe",
  challenge_arena: "Challenge Arena",
  digital_twin_lab: "Digital Twin Laboratory",
  job_simulator: "Job Simulator"
};

export default async function SkillPassportPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: profile }, { data: skills }, { data: attempts }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).single(),
    supabase.from("learner_skill_mastery").select("skill_code,skill_name,mastery_score,mastery_level,evidence_count,next_recommendation,last_assessed_at").eq("user_id", user.id).order("mastery_score", { ascending: false }),
    supabase.from("learning_world_attempts").select("id,world_code,activity_code,status,score,max_score,feedback,submitted_at").eq("user_id", user.id).eq("status", "graded").order("submitted_at", { ascending: false }).limit(30)
  ]);
  const verified = (skills || []).filter(s => ["proficient","expert"].includes(s.mastery_level));
  const totalEvidence = (skills || []).reduce((sum,s) => sum + Number(s.evidence_count || 0), 0);
  const average = skills?.length ? Math.round(skills.reduce((sum,s) => sum + Number(s.mastery_score || 0), 0) / skills.length) : 0;
  return <main className="ambient zone-passport min-h-screen px-5 py-8 md:px-10"><div className="mx-auto max-w-6xl">
    <Link href="/" className="text-xs text-violet-300">← Back to Academy</Link>
    <h1 className="sr-only">Skill Passport</h1><WorkspaceHero variant="passport" moduleCode="M13" eyebrow="SKILL PASSPORT · VERIFIED CAPABILITIES" title="Show what you can actually do." description="A professional record of engineering capability backed by reviewed work, measurable mastery and evidence—not attendance or lesson clicks." tag="Your evidence, your capability record" stats={[verified.length+" verified skills",totalEvidence+" graded evidence",average+"% average mastery"]}/>
    <section className="relative overflow-hidden rounded-[26px] border border-violet-300/15 bg-gradient-to-br from-[#25183d] via-[#191329] to-[#151120] p-6 md:p-8"><div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-violet-300/10"/><div className="relative flex flex-wrap items-center justify-between gap-5"><div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-200">Learner profile</div><h2 className="mt-2 text-2xl font-semibold">{profile?.full_name || user.email}</h2><p className="mt-2 text-xs text-[#a99fbb]">SQL Engineer · Adaptive Learning Universe</p></div><div className="grid grid-cols-3 gap-5"><div><div className="text-2xl font-semibold">{verified.length}</div><div className="mt-1 text-[9px] text-[#a99fbb]">Verified skills</div></div><div><div className="text-2xl font-semibold">{totalEvidence}</div><div className="mt-1 text-[9px] text-[#a99fbb]">Graded evidence</div></div><div><div className="text-2xl font-semibold">{average}%</div><div className="mt-1 text-[9px] text-[#a99fbb]">Average mastery</div></div></div></div></section>
    <div className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
      <section className="glass rounded-2xl p-5 md:p-6"><div className="mb-4 flex items-center gap-2 text-sm font-semibold"><BadgeCheck size={17} className="text-violet-300"/> Skill evidence map</div>{(skills || []).length ? <div className="space-y-4">{(skills || []).map(s=><div key={s.skill_code} className="border-t border-white/[.06] pt-4"><div className="flex flex-wrap items-center justify-between gap-2"><div className="text-xs font-semibold">{s.skill_name}</div><span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-[9px] uppercase text-violet-200">{s.mastery_level}</span></div><div className="mt-2 flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[.06]"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400" style={{width:Number(s.mastery_score)+"%"}}/></div><span className="w-12 text-right text-[10px] tabular-nums text-violet-200">{Number(s.mastery_score)}%</span></div><p className="mt-2 text-[10px] leading-5 text-[#857b98]">{s.evidence_count} graded submission(s) · {s.next_recommendation || "Continue practicing unfamiliar scenarios."}</p></div>)}</div> : <div className="rounded-xl border border-dashed border-white/10 p-8 text-center"><Award size={24} className="mx-auto text-violet-300"/><p className="mt-3 text-xs text-[#a99fbb]">No verified skills yet. Submit work in the four learning worlds; an administrator will review it and update your passport.</p><Link href="/worlds" className="mt-4 inline-flex rounded-lg bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white">Enter Learning Worlds →</Link></div>}</section>
      <section className="glass rounded-2xl p-5 md:p-6"><div className="mb-4 flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={17} className="text-emerald-300"/> Verified skill badges</div>{verified.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">{verified.map(s=><div key={s.skill_code} className="flex items-center gap-3 rounded-xl border border-emerald-300/15 bg-emerald-400/[.04] p-4"><BadgeCheck size={22} className="text-emerald-200"/><div><div className="text-xs font-semibold">{s.skill_name}</div><div className="mt-1 text-[9px] uppercase tracking-wider text-emerald-200">{s.mastery_level} · {Number(s.mastery_score)}%</div></div></div>)}</div> : <p className="text-xs leading-6 text-[#948aa5]">A skill badge appears when reviewed evidence reaches the proficient threshold (80%) or expert threshold (90%). No badge is awarded from self-reported progress.</p>}<div className="mt-6 rounded-xl border border-white/[.07] bg-white/[.02] p-4"><div className="text-xs font-semibold">Evidence standard</div><p className="mt-2 text-[10px] leading-5 text-[#857b98]">Every skill score is derived from administrator-graded submissions. Learner-side attempts cannot write scores or grant badges.</p></div></section>
    </div>
    <section className="glass mt-5 rounded-2xl p-5 md:p-6"><div className="mb-4 flex items-center gap-2 text-sm font-semibold"><Target size={17} className="text-violet-300"/> Recent reviewed evidence</div>{(attempts || []).length ? <div className="divide-y divide-white/[.06]">{(attempts || []).map(a=><div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><div className="text-xs font-semibold">{worldNames[a.world_code] || a.world_code} · {a.activity_code}</div><div className="mt-1 text-[10px] text-[#857b98]">{new Date(a.submitted_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</div>{a.feedback&&<p className="mt-2 max-w-3xl text-[10px] leading-5 text-[#a99fbb]">{a.feedback}</p>}</div><div className="text-right"><div className="text-sm font-semibold text-emerald-200">{a.score} / {a.max_score}</div><div className="mt-1 text-[9px] uppercase text-[#857b98]">Graded</div></div></div>)}</div> : <p className="text-xs text-[#948aa5]">Reviewed submissions will appear here after an administrator grades them.</p>}</section>
    <div className="mt-6 flex flex-wrap gap-3"><Link href="/worlds" className="rounded-xl bg-violet-500 px-4 py-3 text-xs font-semibold text-white">Continue SQL journey →</Link><Link href="/" className="rounded-xl border border-white/10 px-4 py-3 text-xs text-[#c4b5d5]">Academy dashboard</Link></div>
  </div></main>;
}
