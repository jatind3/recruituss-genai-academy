import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import LessonExperience from "../lesson-experience";
import PracticalLab from "../practical-lab";

export const dynamic = "force-dynamic";

export default async function LearningPage({params}:{params:Promise<{subtopicCode:string}>}) {
  const {subtopicCode}=await params;
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:topic}=await supabase.from("curriculum_subtopics").select("id,subtopic_code,title,learning_objective,coverage,lesson_content,video_url,estimated_minutes,module_lesson_id,content_status").eq("subtopic_code",subtopicCode).eq("content_status","published").maybeSingle();
  if(!topic) notFound();
  const {data:resources}=await supabase.from("learning_resources").select("id,resource_type,title,provider,url,description").eq("subtopic_id",topic.id).eq("status","published").order("position");
  const {data:progress}=await supabase.from("curriculum_progress").select("status").eq("subtopic_id",topic.id).eq("user_id",user.id).maybeSingle();
  const topicId=topic.id;
  async function markComplete() {
    "use server";
    const client=await createClient();
    const {data:{user:current}}=await client.auth.getUser();
    if(!current) redirect("/login");
    await client.from("curriculum_progress").upsert({user_id:current.id,subtopic_id:topicId,status:"completed",completed_at:new Date().toISOString(),updated_at:new Date().toISOString()},{onConflict:"user_id,subtopic_id"});
    redirect("/learn/"+subtopicCode);
  }
  async function saveLabAttempt(payload:{score:number;total:number;answers:Record<number,string>;reflection:string}) {
    "use server";
    const client=await createClient();
    const {data:{user:current}}=await client.auth.getUser();
    if(!current) redirect("/login");
    const safeScore=Math.max(0,Math.min(payload.total,Math.trunc(payload.score)));
    const safeTotal=Math.max(1,Math.min(50,Math.trunc(payload.total)));
    const {error}=await client.from("practical_lab_attempts").insert({
      user_id:current.id,
      subtopic_id:topicId,
      lab_code:subtopicCode,
      score:safeScore,
      total_questions:safeTotal,
      answers:payload.answers,
      reflection:(payload.reflection||"").slice(0,3000),
      passed:safeScore>=Math.ceil(safeTotal*0.75)
    });
    if(error) throw new Error("Unable to save practical lab attempt");
  }
  return <main className="min-h-screen bg-[#f4f6fb] text-[#26364d]">
    <div className="mx-auto max-w-6xl px-5 pt-6 md:px-9">
      <Link href="/learn" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-[#64748b] transition hover:bg-white hover:text-[#5264a8]">← Back to Learning Studio</Link>
      {topic.video_url&&<section className="mb-6 mt-4 overflow-hidden rounded-2xl border border-[#e2e8f1] bg-white p-2 shadow-[0_8px_24px_rgba(35,55,88,.05)]"><div className="aspect-video overflow-hidden rounded-xl bg-[#edf1f8]"><iframe src={topic.video_url} title={topic.title+" video lesson"} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div></section>}
      {topic.coverage&&<section aria-label="Topics covered" className="mb-7 mt-4 rounded-2xl border border-[#e3e6f4] bg-gradient-to-r from-[#f0f2ff] via-[#f7f8ff] to-[#edf7f6] p-5 md:p-6 shadow-[0_8px_24px_rgba(35,55,88,.045)]">
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#6575b6]"><span className="h-2 w-2 rounded-full bg-[#83aaa8]"/> Topics covered</div>
        <p className="mt-2 max-w-5xl text-sm leading-7 text-[#52647d]">{topic.coverage}</p>
      </section>}
    </div>
    <LessonExperience title={topic.title} code={topic.subtopic_code} objective={topic.learning_objective} content={topic.lesson_content} minutes={topic.estimated_minutes||18} completed={progress?.status==="completed"} onComplete={markComplete}/>
    {progress?.status==="completed" && <div className="mx-auto max-w-6xl px-5 pt-2 md:px-9"><Link href={"/learn/"+subtopicCode+"/assessment"} className="inline-flex items-center gap-2 rounded-xl border border-[#dfe4f2] bg-white px-4 py-3 text-xs font-semibold text-[#596da9] shadow-sm transition hover:-translate-y-0.5 hover:border-[#cbd4ee]">Take knowledge assessment →</Link></div>}
    <div className="mx-auto max-w-6xl px-5 pb-12 pt-4 md:px-9">
      {progress?.status==="completed"?<><PracticalLab code={topic.subtopic_code} onSave={saveLabAttempt}/>{(resources||[]).length>0&&<section className="mt-5 grid gap-3 md:grid-cols-2">{resources!.map(r=><a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="rounded-xl border border-[#e2e8f1] bg-white p-4 text-[#34445c] shadow-sm transition hover:-translate-y-1 hover:border-[#cbd4ee]"><div className="text-[10px] font-bold uppercase tracking-wider text-[#668b87]">{r.provider||r.resource_type}</div><div className="mt-2 text-sm font-semibold">{r.title}</div><p className="mt-1 text-xs leading-5 text-[#66768d]">{r.description||"Open this practical learning resource in a new tab."}</p><div className="mt-3 text-[11px] font-semibold text-[#668b87]">Open resource ↗</div></a>)}</section>}</>:<section className="mt-4 rounded-3xl border border-[#e2e8f1] bg-white p-6 shadow-[0_8px_24px_rgba(35,55,88,.045)] md:p-8"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#7582b7]"><LockKeyhole size={13}/> Practical lab locked</div><h2 className="mt-3 text-xl font-semibold text-[#26364d]">First, complete the learning path.</h2><p className="mt-2 max-w-2xl text-sm leading-7 text-[#64748b]">Read the lesson, answer the knowledge checkpoint correctly, then select “Finish learning and unlock lab”. Your practical resources will appear here afterwards.</p></section>}
    </div>
  </main>;
}
