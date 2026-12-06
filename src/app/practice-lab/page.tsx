import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import WorkspaceHero from "../workspace-hero";
import { PageHeader } from "@/components/ui";
export const dynamic="force-dynamic";
export default async function PracticalLabCatalogue(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:labs,error}=await supabase.from("academy_labs").select("id,slug,title,summary,category,difficulty,language,duration_minutes").eq("status","published").order("position").order("created_at",{ascending:false});
 const {data:attempts}=await supabase.from("academy_lab_attempts").select("lab_id,status,score,max_score,submitted_at").eq("user_id",user.id).order("submitted_at",{ascending:false});
 const {data:taskRows}=await supabase.from("academy_lab_tasks").select("lab_id");
 const done=new Map<string,any>();
 for(const attempt of attempts||[]){if(!done.has(attempt.lab_id))done.set(attempt.lab_id,attempt);}
 const taskCounts=new Map<string,number>();
 for(const task of taskRows||[]){taskCounts.set(task.lab_id,(taskCounts.get(task.lab_id)||0)+1);}
 return <main className="ambient zone-labs min-h-screen px-5 py-10 md:px-10"><div className="mx-auto max-w-6xl">
 <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/" className="text-xs text-violet-600">← Academy home</Link><Link href="/workbench" className="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white">Open Universal Workbench ↗</Link></div><PageHeader eyebrow="Engineering practice" title="Practice Lab" description="Solve realistic tasks, save attempts and build practical evidence across SQL, Python and GenAI." /><WorkspaceHero variant="labs" moduleCode="M03" eyebrow="PRACTICE LAB · ENGINEERING WORKBENCH" title="Experiment. Debug. Build." description="Move beyond reading with realistic engineering tasks, interactive exercises, saved attempts and reviewed evidence." tag="Choose a lab and start building" stats={[(labs||[]).length+" published labs",(attempts||[]).length+" saved attempts"]}/>
 <div className="mb-6 flex flex-wrap gap-2 text-xs text-slate-600"><span className="rounded-full bg-white px-3 py-2">Hands-on challenges</span><span className="rounded-full bg-white px-3 py-2">Saved attempts</span><span className="rounded-full bg-white px-3 py-2">Instructor feedback</span></div>
 {error?<p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error.message}</p>:<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{(labs||[]).map(lab=>{const attempt=done.get(lab.id);return <article key={lab.id} className="motion-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between gap-2"><span className="rounded-full bg-violet-50 px-3 py-1 text-[10px] font-semibold text-violet-700">{lab.category}</span><span className="text-[10px] capitalize text-slate-500">{lab.difficulty}</span></div><h2 className="mt-4 text-lg font-semibold text-slate-900">{lab.title}</h2><p className="mt-2 min-h-14 text-sm leading-6 text-slate-600">{lab.summary}</p><div className="mt-5 flex flex-wrap gap-2 text-[10px] text-slate-500"><span>{lab.language}</span><span>·</span><span>{taskCounts.get(lab.id)||0} problems</span><span>·</span><span>{lab.duration_minutes} min</span></div><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-[10px] font-medium text-emerald-700">{attempt?attempt.status==="graded"?"Attempt scored":"Submitted":"Not started"}</span><Link href={"/practice-lab/"+lab.slug} className="rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white">{attempt?"Continue":"Start lab"} →</Link></div></article>})}</div>}
 {(labs||[]).length===0&&!error&&<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><h2 className="font-semibold text-slate-800">New labs are being prepared</h2><p className="mt-2 text-sm text-slate-500">Published practical challenges will appear here.</p></div>}
 </div></main>;
}