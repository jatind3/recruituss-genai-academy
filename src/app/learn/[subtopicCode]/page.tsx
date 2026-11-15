import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import LessonExperience from "../lesson-experience";

export const dynamic = "force-dynamic";

export default async function LearningPage({params}:{params:{subtopicCode:string}}) {
  const supabase=createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:topic}=await supabase.from("curriculum_subtopics").select("id,subtopic_code,title,learning_objective,coverage,lesson_content,video_url,estimated_minutes,module_lesson_id,content_status").eq("subtopic_code",params.subtopicCode).eq("content_status","published").maybeSingle();
  if(!topic) notFound();
  const {data:resources}=await supabase.from("learning_resources").select("id,resource_type,title,provider,url,description").eq("subtopic_id",topic.id).eq("status","published").order("position");
  const {data:progress}=await supabase.from("curriculum_progress").select("status").eq("subtopic_id",topic.id).eq("user_id",user.id).maybeSingle();
  const topicId=topic.id;
  async function markComplete() {
    "use server";
    const client=createClient();
    const {data:{user:current}}=await client.auth.getUser();
    if(!current) redirect("/login");
    await client.from("curriculum_progress").upsert({user_id:current.id,subtopic_id:topicId,status:"completed",completed_at:new Date().toISOString(),updated_at:new Date().toISOString()},{onConflict:"user_id,subtopic_id"});
    redirect("/learn/"+params.subtopicCode);
  }
  return <main className="min-h-screen bg-[#090711]">
    <div className="mx-auto max-w-6xl px-5 pt-5 md:px-9"><Link href="/learn" className="text-xs text-violet-300 hover:text-violet-200">← Back to Learning Studio</Link></div>
      {topic.video_url&&<section className="mb-6 overflow-hidden rounded-2xl border border-white/[.08] bg-black"><div className="aspect-video"><iframe src={topic.video_url} title={topic.title+" video lesson"} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div></section>}
      {topic.coverage&&<div className="mb-6 rounded-2xl border border-violet-300/10 bg-violet-500/[.06] p-5"><div className="text-xs font-semibold text-violet-200">Topics covered</div><p className="mt-2 text-xs leading-6 text-[#b7adc7]">{topic.coverage}</p></div>}
    <LessonExperience title={topic.title} code={topic.subtopic_code} objective={topic.learning_objective} content={topic.lesson_content} minutes={topic.estimated_minutes||18} completed={progress?.status==="completed"} onComplete={markComplete}/>
    <div className="mx-auto max-w-6xl px-5 pb-12 md:px-9">
      {progress?.status==="completed"?<section className="mt-8 overflow-hidden rounded-3xl border border-emerald-300/20 bg-gradient-to-br from-[#17251f] via-[#15111f] to-[#15111f] p-6 md:p-8"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-emerald-200"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300"/> Practical lab unlocked</div><h2 className="mt-3 text-2xl font-semibold">Now apply what you learned.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#b9c8bf]">Move from concepts to hands-on practice. Use the curated notebooks, datasets, documentation and exercises below.</p><div className="mt-5 grid gap-3 md:grid-cols-2">{(resources||[]).map(r=><a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="rounded-xl border border-white/[.08] bg-black/10 p-4 transition hover:-translate-y-1 hover:border-emerald-200/30 hover:bg-white/[.03]"><div className="text-[9px] font-bold uppercase tracking-wider text-emerald-200">{r.provider||r.resource_type}</div><div className="mt-2 text-sm font-semibold">{r.title}</div><p className="mt-1 text-xs leading-5 text-[#9d92b0]">{r.description||"Open this practical learning resource in a new tab."}</p><div className="mt-3 text-[10px] text-emerald-200">Open lab resource ↗</div></a>)}</div>{(!resources||resources.length===0)&&<p className="mt-4 rounded-xl border border-white/10 bg-black/10 p-4 text-xs leading-6 text-[#9d92b0]">The practical lab for this lesson is being prepared. Your learning checkpoint is saved; the hands-on exercise will appear here when published.</p>}</section>:<section className="mt-8 rounded-3xl border border-white/10 bg-[#15111f]/80 p-6"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#94899f]"><LockKeyhole size={13}/> Practical lab locked</div><h2 className="mt-3 text-xl font-semibold">First, complete the learning path.</h2><p className="mt-2 text-xs leading-6 text-[#9d92b0]">Read the lesson, answer the knowledge checkpoint correctly, then select “Finish learning and unlock lab”. Your practical resources will appear here afterwards.</p></section>}
    </div>
  </main>;
}
