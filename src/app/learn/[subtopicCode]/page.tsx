import { notFound, redirect } from "next/navigation";
import Link from "next/link";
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
    <LessonExperience title={topic.title} code={topic.subtopic_code} objective={topic.learning_objective} content={topic.lesson_content} minutes={topic.estimated_minutes||18} completed={progress?.status==="completed"}/>
    <div className="mx-auto max-w-6xl px-5 pb-12 md:px-9">
      {topic.video_url&&<section className="mb-6 overflow-hidden rounded-2xl border border-white/[.08] bg-black"><div className="aspect-video"><iframe src={topic.video_url} title={topic.title+" video lesson"} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div></section>}
      {topic.coverage&&<div className="mb-6 rounded-2xl border border-violet-300/10 bg-violet-500/[.06] p-5"><div className="text-xs font-semibold text-violet-200">Topics covered</div><p className="mt-2 text-xs leading-6 text-[#b7adc7]">{topic.coverage}</p></div>}
      <section className="rounded-2xl border border-white/[.08] bg-[#15111f] p-6"><h2 className="text-lg font-semibold">Further learning and practical labs</h2><p className="mt-1 text-xs text-[#9d92b0]">Curated external courses, documentation, notebooks and datasets.</p><div className="mt-4 grid gap-3 md:grid-cols-2">{(resources||[]).map(r=><a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="rounded-xl border border-white/[.08] p-4 transition hover:border-violet-300/30 hover:bg-white/[.03]"><div className="text-[9px] font-bold uppercase tracking-wider text-violet-300">{r.provider||r.resource_type}</div><div className="mt-2 text-sm font-semibold">{r.title}</div><p className="mt-1 text-xs leading-5 text-[#9d92b0]">{r.description||"Open this learning resource in a new tab."}</p><div className="mt-3 text-[10px] text-violet-200">Open resource ↗</div></a>)}</div>{(!resources||resources.length===0)&&<p className="mt-3 text-xs text-[#8f849f]">Supplementary resources will be added after review.</p>}</section>
      <form action={markComplete} className="mt-6"><button className="rounded-xl bg-violet-500 px-5 py-3 text-xs font-semibold text-white transition hover:bg-violet-400">{progress?.status==="completed"?"Completed · Save progress":"Complete mission and save progress"}</button></form>
    </div>
  </main>;
}
