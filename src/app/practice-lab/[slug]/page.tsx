import { notFound,redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { submitAcademyLab } from "../actions";
import WorkspaceHero from "../../workspace-hero";
export const dynamic="force-dynamic";
export default async function PracticalLabDetail({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{submitted?:string}>}){
 const [{slug},resolvedSearchParams]=await Promise.all([params,searchParams]);
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:lab}=await supabase.from("academy_labs").select("*").eq("slug",slug).eq("status","published").maybeSingle();if(!lab)notFound();
 const {data:tasks,error}=await supabase.from("academy_lab_tasks").select("id,title,prompt,task_type,options,points,position").eq("lab_id",lab.id).order("position");
 const {data:attempts}=await supabase.from("academy_lab_attempts").select("id,status,score,max_score,feedback,submitted_at").eq("lab_id",lab.id).eq("user_id",user.id).order("submitted_at",{ascending:false}).limit(5);
 const latest=attempts?.[0];const hasManual=(tasks||[]).some(t=>t.task_type!=="quiz");
 return <main className="ambient min-h-screen px-5 py-9 md:px-10"><div className="mx-auto max-w-4xl">
 <Link href="/practice-lab" className="text-xs text-violet-600">← All practical labs</Link><WorkspaceHero variant="labs" moduleCode="M03" eyebrow={lab.category+" · "+lab.difficulty} title={lab.title} description={lab.summary} tag="Run the challenge, inspect feedback and submit evidence" stats={[lab.language,lab.duration_minutes+" minutes",(tasks||[]).length+" tasks"]}/>
 {resolvedSearchParams.submitted==="1"&&<div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">Your lab attempt has been saved. Quiz-only labs are scored automatically; coding and reflection tasks are queued for instructor review.</div>}
 {latest&&<div className="mb-5 rounded-xl border border-indigo-100 bg-indigo-50 p-4"><div className="text-xs font-semibold text-indigo-900">Latest attempt · {latest.status}</div><p className="mt-1 text-sm text-indigo-800">{latest.score!==null?"Score: "+latest.score+" / "+latest.max_score: "Your work is awaiting instructor review."}</p>{latest.feedback&&<p className="mt-2 text-xs leading-5 text-indigo-800">{latest.feedback}</p>}</div>}
 {error&&<p className="mb-4 text-sm text-rose-600">{error.message}</p>}
 <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-7"><h2 className="text-lg font-semibold text-slate-900">Challenge brief</h2><div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">{lab.instructions||"Read each task carefully and submit your response."}</div>
 {lab.starter_code&&<div className="mt-5"><div className="mb-2 text-xs font-semibold text-slate-700">Starter code</div><pre className="overflow-auto rounded-xl bg-slate-950 p-4 text-xs leading-6 text-slate-100">{lab.starter_code}</pre></div>}
 <form action={submitAcademyLab} className="mt-7 space-y-5"><input type="hidden" name="lab_id" value={lab.id}/><input type="hidden" name="slug" value={lab.slug}/>
 {(tasks||[]).map((task,index)=><article key={task.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="text-[10px] font-bold uppercase tracking-wider text-violet-700">Task {index+1} · {task.task_type} · {task.points} points</div><h3 className="mt-2 font-semibold text-slate-900">{task.title}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{task.prompt}</p>{task.task_type==="quiz"&&<div className="mt-4 space-y-2">{(Array.isArray(task.options)?task.options:[]).map((option:any)=><label key={option.id} className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700"><input required type="radio" name={"answer_"+task.id} value={option.id} className="mt-1 accent-violet-600"/><span>{option.label}</span></label>)}</div>}</article>)}
 {hasManual&&<label className="block text-sm font-semibold text-slate-800">Code / written submission<textarea required name="code_submission" rows={12} maxLength={50000} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-xs leading-6" placeholder="Paste your implementation, explanation and test evidence here."/></label>}
 {(tasks||[]).length===0&&<p className="text-sm text-slate-500">This lab is published but has no tasks configured yet.</p>}
 <button disabled={!tasks?.length} className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">Submit lab attempt →</button>
 </form></section>
 <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-slate-900">Attempt history</h2><div className="mt-3 space-y-2">{(attempts||[]).map(a=><div key={a.id} className="flex flex-wrap justify-between gap-2 border-b border-slate-100 py-2 text-xs"><span className="text-slate-600">{new Date(a.submitted_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</span><span className="font-semibold text-slate-800">{a.score!==null?a.score+"/"+a.max_score:a.status}</span></div>)}</div></section>
 </div></main>;
}