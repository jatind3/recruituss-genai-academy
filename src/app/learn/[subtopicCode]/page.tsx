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
  return <main className="min-h-screen bg-[#090711]">
    <div className="mx-auto max-w-6xl px-5 pt-5 md:px-9"><Link href="/learn" className="text-xs text-violet-300 hover:text-violet-200">← Back to Learning Studio</Link></div>
      {topic.video_url&&<section className="mb-6 overflow-hidden rounded-2xl border border-white/[.08] bg-black"><div className="aspect-video"><iframe src={topic.video_url} title={topic.title+" video lesson"} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div></section>}
      {topic.coverage&&<div className="mb-6 rounded-2xl border border-violet-300/10 bg-violet-500/[.06] p-5"><div className="text-xs font-semibold text-violet-200">Topics covered</div><p className="mt-2 text-xs leading-6 text-[#b7adc7]">{topic.coverage}</p></div>}
    <h1 className="sr-only">{topic.title}</h1><LessonExperience title={topic.title} code={topic.subtopic_code} objective={topic.learning_objective} content={topic.lesson_content} minutes={topic.estimated_minutes||18} completed={progress?.status==="completed"} onComplete={markComplete}/>
    {progress?.status==="completed" && <div className="mx-auto max-w-6xl px-5 pt-2 md:px-9"><Link href={"/learn/"+subtopicCode+"/assessment"} className="inline-flex items-center gap-2 rounded-xl border border-violet-300/20 bg-violet-500/10 px-4 py-3 text-xs font-semibold text-violet-100 hover:bg-violet-500/20">Take knowledge assessment →</Link></div>}
    <div className="mx-auto max-w-6xl px-5 pb-12 md:px-9">
      {progress?.status==="completed"?<><PracticalLab code={topic.subtopic_code} onSave={saveLabAttempt}/>{(resources||[]).length>0&&<section className="mt-5 grid gap-3 md:grid-cols-2">{resources!.map(r=><a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="rounded-xl border border-white/[.08] bg-[#15111f] p-4 transition hover:-translate-y-1 hover:border-emerald-200/30"><div className="text-[9px] font-bold uppercase tracking-wider text-emerald-200">{r.provider||r.resource_type}</div><div className="mt-2 text-sm font-semibold">{r.title}</div><p className="mt-1 text-xs leading-5 text-[#9d92b0]">{r.description||"Open this practical learning resource in a new tab."}</p><div className="mt-3 text-[10px] text-emerald-200">Open resource ↗</div></a>)}</section>}</>:<section className="mt-8 rounded-3xl border border-white/10 bg-[#15111f]/80 p-6"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#94899f]"><LockKeyhole size={13}/> Practical lab locked</div><h2 className="mt-3 text-xl font-semibold">First, complete the learning path.</h2><p className="mt-2 text-xs leading-6 text-[#9d92b0]">Read the lesson, answer the knowledge checkpoint correctly, then select “Finish learning and unlock lab”. Your practical resources will appear here afterwards.</p></section>}
    </div>
  </main>;
}
