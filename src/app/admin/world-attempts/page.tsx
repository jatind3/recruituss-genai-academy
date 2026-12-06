import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { gradeWorldAttempt } from "./actions";

export const dynamic = "force-dynamic";

const labels: Record<string,string> = {
  knowledge_universe: "Knowledge Universe",
  challenge_arena: "Challenge Arena",
  digital_twin_lab: "Digital Twin Laboratory",
  job_simulator: "Job Simulator"
};

export default async function WorldAttemptsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") redirect("/");

  const { data: attempts, error } = await supabase.from("learning_world_attempts")
    .select("id,user_id,world_code,activity_code,mode,difficulty,response,status,score,max_score,feedback,submitted_at")
    .order("submitted_at", { ascending: false }).limit(150);
  const ids = [...new Set((attempts || []).map(a => a.user_id))];
  const { data: learners } = ids.length
    ? await supabase.from("profiles").select("id,full_name").in("id", ids)
    : { data: [] };
  const names = new Map((learners || []).map(p => [p.id, p.full_name || "Learner"]));

  return <main className="ambient zone-admin min-h-screen px-5 py-8 md:px-10"><div className="mx-auto max-w-6xl">
    <Link href="/admin" className="text-xs text-violet-300">← Admin console</Link>
    <header className="my-7"><div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">Adaptive Learning Universe</div><h1 className="mt-2 text-3xl font-semibold">Learning-world evidence</h1><p className="mt-2 text-sm text-[#a99fbb]">Review learner submissions from concept challenges, digital twins and job simulations. Official mastery is recorded only after administrator grading.</p></header>
    {error ? <p className="text-sm text-rose-300">Unable to load attempts: {error.message}</p> : <div className="space-y-5">
      {(attempts || []).map(a => <article key={a.id} className="glass rounded-2xl p-5 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="text-[10px] font-bold text-violet-300">{labels[a.world_code] || a.world_code} · {a.activity_code}</div><h2 className="mt-1 text-base font-semibold">{names.get(a.user_id) || "Learner"}</h2><p className="mt-1 text-xs text-[#a99fbb]">{a.mode} · {a.difficulty} · {new Date(a.submitted_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</p></div><div className="text-right text-xs"><div className="font-semibold">{a.status === "graded" ? a.score + " / " + a.max_score : "Awaiting review"}</div><div className="mt-1 uppercase text-[9px] tracking-wider text-violet-200">{a.status}</div></div></div>
        <pre className="mt-5 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-white/[.07] bg-black/20 p-4 text-[11px] leading-5 text-[#cfc5dc]">{JSON.stringify(a.response, null, 2)}</pre>
        {a.status !== "graded" ? <form action={gradeWorldAttempt} className="mt-5 grid gap-3 md:grid-cols-[140px_1fr_auto]"><input type="hidden" name="attempt_id" value={a.id}/><label className="text-[10px] text-[#a99fbb]">Score / 100<input required name="score" type="number" min="0" max="100" step="1" className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-white"/></label><label className="text-[10px] text-[#a99fbb]">Feedback<textarea required name="feedback" rows={2} className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-white" placeholder="Explain what was correct, what needs improvement and the next step."/></label><button className="self-end rounded-xl bg-violet-500 px-4 py-3 text-xs font-semibold">Save grade</button></form> : <div className="mt-4 rounded-xl border border-emerald-300/15 bg-emerald-400/[.04] p-4"><div className="text-[10px] font-semibold text-emerald-200">Graded feedback</div><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-[#c8bdd8]">{a.feedback}</p></div>}
      </article>)}
      {(attempts || []).length === 0 && <div className="glass rounded-2xl p-8 text-center text-sm text-[#a99fbb]">No learning-world submissions yet. Learner evidence will appear here.</div>}
    </div>}
  </div></main>;
}
