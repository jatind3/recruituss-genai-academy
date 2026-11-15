import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LearningPage({params}:{params:{subtopicCode:string}}) {
  const supabase=createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:topic}=await supabase.from("curriculum_subtopics").select("id,subtopic_code,title,learning_objective,coverage,lesson_content,video_url,estimated_minutes,module_lesson_id,content_status").eq("subtopic_code",params.subtopicCode).eq("content_status","published").maybeSingle();
  if(!topic) notFound();
  const {data:resources}=await supabase.from("learning_resources").select("id,resource_type,title,provider,url,description").eq("subtopic_id",topic.id).eq("status","published").order("position");
  const {data:progress}=await supabase.from("curriculum_progress").select("status").eq("subtopic_id",topic.id).eq("user_id",user.id).maybeSingle();
  const topicId = topic.id;\n  async function markComplete() {
    "use server";
    const client=createClient();
    const {data:{user:current}}=await client.auth.getUser();
    if(!current) redirect("/login");
    await client.from("curriculum_progress").upsert({user_id:current.id,subtopic_id:topicId,status:"completed",completed_at:new Date().toISOString(),updated_at:new Date().toISOString()},{onConflict:"user_id,subtopic_id"});
    redirect("/learn/"+params.subtopicCode);
  }
  return <main className="ambient min-h-screen px-5 py-8 md:px-10"><div className="mx-auto max-w-5xl">
    <Link href="/" className="text-xs text-violet-300">← Back to academy</Link>
    <div className="mt-6 text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">{topic.subtopic_code} · {topic.estimated_minutes} min</div>
    <h1 className="mt-2 text-3xl font-semibold">{topic.title}</h1>
    <p className="mt-3 text-sm text-[#a99fbb]">{topic.learning_objective}</p>
    {topic.video_url&&<div className="mt-7 overflow-hidden rounded-2xl border border-white/[.08] bg-black"><div className="aspect-video"><iframe src={topic.video_url} title={topic.title+" video lesson"} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/></div></div>}
    <article className="glass mt-7 rounded-2xl p-6 md:p-9"><div className="mb-4 text-xs font-semibold uppercase tracking-wider text-violet-300">RecruitUSS lesson</div><div className="whitespace-pre-wrap text-sm leading-7 text-[#e6e0ef]">{topic.lesson_content}</div>{topic.coverage&&<div className="mt-7 rounded-xl bg-violet-500/[.07] p-4"><div className="text-xs font-semibold text-violet-200">Topics covered</div><p className="mt-2 text-xs leading-6 text-[#b7adc7]">{topic.coverage}</p></div>}</article>
    <section className="glass mt-6 rounded-2xl p-6"><h2 className="text-lg font-semibold">Further learning and practical labs</h2><p className="mt-1 text-xs text-[#9d92b0]">Curated external courses, documentation, notebooks and datasets.</p><div className="mt-4 grid gap-3 md:grid-cols-2">{(resources||[]).map(r=><a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="rounded-xl border border-white/[.08] p-4 transition hover:border-violet-300/30 hover:bg-white/[.03]"><div className="text-[9px] font-bold uppercase tracking-wider text-violet-300">{r.provider||r.resource_type}</div><div className="mt-2 text-sm font-semibold">{r.title}</div><p className="mt-1 text-xs leading-5 text-[#9d92b0]">{r.description||"Open this learning resource in a new tab."}</p><div className="mt-3 text-[10px] text-violet-200">Open resource ↗</div></a>)}</div>{(!resources||resources.length===0)&&<p className="mt-3 text-xs text-[#8f849f]">No supplementary resources have been published for this lesson yet.</p>}</section>
    <form action={markComplete} className="mt-6"><button className="rounded-xl bg-violet-500 px-5 py-3 text-xs font-semibold text-white">{progress?.status==="completed"?"Completed · Save progress":"Mark lesson complete"}</button></form>
  </div></main>;
}
