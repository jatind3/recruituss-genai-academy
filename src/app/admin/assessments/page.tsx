import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { gradeAssessment } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminAssessmentsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") redirect("/");

  const { data: attempts, error } = await supabase.from("curriculum_assessment_attempts")
    .select("id,user_id,subtopic_id,assessment_code,question_ids,answers,status,score,max_score,feedback,submitted_at")
    .order("submitted_at", { ascending: false }).limit(100);
  const userIds = [...new Set((attempts || []).map(a => a.user_id))];
  const topicIds = [...new Set((attempts || []).map(a => a.subtopic_id))];
  const [{ data: learners }, { data: topics }] = await Promise.all([
    userIds.length ? supabase.from("profiles").select("id,full_name").in("id", userIds) : Promise.resolve({ data: [] }),
    topicIds.length ? supabase.from("curriculum_subtopics").select("id,title").in("id", topicIds) : Promise.resolve({ data: [] })
  ]);
  const learnerMap = new Map((learners || []).map(x => [x.id, x.full_name || "Learner"]));
  const topicMap = new Map((topics || []).map(x => [x.id, x.title]));
  const questionIds = [...new Set((attempts || []).flatMap(a => a.question_ids || []))];
  const { data: questions } = questionIds.length ? await supabase.from("question_bank").select("id,question_code,prompt,points").in("id", questionIds) : { data: [] };
  const questionMap = new Map((questions || []).map(q => [q.id, q]));

  return <main className="ambient zone-admin min-h-screen px-5 py-8 md:px-10"><div className="mx-auto max-w-6xl"><Link href="/admin" className="text-xs text-violet-300">← Admin console</Link><header className="my-7"><div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">Assessment operations</div><h1 className="mt-2 text-3xl font-semibold">Learner assessments</h1><p className="mt-2 text-sm text-[#a99fbb]">Review written answers, assign scores and return actionable feedback.</p></header>
    {error ? <p className="text-sm text-rose-300">Unable to load assessments: {error.message}</p> : <div className="space-y-5">{(attempts || []).map(a => <article key={a.id} className="glass rounded-2xl p-5 md:p-7"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="text-[10px] font-bold text-violet-300">{a.assessment_code}</div><h2 className="mt-1 text-base font-semibold">{topicMap.get(a.subtopic_id) || "Curriculum assessment"}</h2><p className="mt-1 text-xs text-[#a99fbb]">{learnerMap.get(a.user_id) || "Learner"} · {new Date(a.submitted_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</p></div><div className="text-right text-xs"><div className="font-semibold">{a.status === "graded" ? a.score + " / " + a.max_score : "Awaiting review"}</div><div className="mt-1 uppercase text-[9px] tracking-wider text-violet-200">{a.status}</div></div></div>
      <div className="mt-5 space-y-3">{(a.question_ids || []).map((qid:string,index:number) => { const q=questionMap.get(qid); const answer=String((a.answers as Record<string,string>)?.[qid] || ""); return <section key={qid} className="rounded-xl border border-white/[.08] bg-black/15 p-4"><div className="text-[9px] font-bold text-violet-300">QUESTION {index+1} · {q?.question_code || ""} · {q?.points || 0} points</div><p className="mt-2 text-xs font-semibold leading-5">{q?.prompt || "Question unavailable"}</p><p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-[#cfc5dc]">{answer}</p></section>; })}</div>
      {a.status !== "graded" ? <form action={gradeAssessment} className="mt-5 grid gap-3 md:grid-cols-[150px_1fr_auto]"><input type="hidden" name="attempt_id" value={a.id}/><input type="hidden" name="max_score" value={a.max_score}/><label className="text-[10px] text-[#a99fbb]">Score (max {a.max_score})<input required name="score" type="number" min="0" max={a.max_score} step="0.5" className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-white"/></label><label className="text-[10px] text-[#a99fbb]">Feedback<textarea required name="feedback" rows={2} className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-white" placeholder="What was strong? What should the learner improve?"/></label><button className="self-end rounded-xl bg-violet-500 px-4 py-3 text-xs font-semibold">Save grade</button></form> : <div className="mt-4 rounded-xl border border-emerald-300/15 bg-emerald-400/[.04] p-4"><div className="text-[10px] font-semibold text-emerald-200">Graded feedback</div><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-[#c8bdd8]">{a.feedback}</p></div>}
    </article>)}
    {(attempts || []).length === 0 && <div className="glass rounded-2xl p-8 text-center text-sm text-[#a99fbb]">No learner assessments submitted yet.</div>}</div>}
  </div></main>;
}
