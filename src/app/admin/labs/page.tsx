import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { saveAcademyLab, saveLabTasks, gradeAcademyLabAttempt } from "./actions";
export const dynamic = "force-dynamic";
export default async function AdminLabReviewPage() {
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).single();
 if(profile?.role!=="admin") redirect("/");
 const [{data:labs,error},{data:attempts}]=await Promise.all([
  supabase.from("academy_labs").select("*").order("created_at",{ascending:false}),
  supabase.from("academy_lab_attempts").select("*").order("submitted_at",{ascending:false}).limit(100)
 ]);
 const labIds=(labs||[]).map(x=>x.id);
 const taskRows=labIds.length?await supabase.from("academy_lab_tasks").select("id,lab_id,title,prompt,task_type,options,points,position").in("lab_id",labIds).order("position"):{data:[]};
 const taskIds=(taskRows.data||[]).map(x=>x.id);
 const keyRows=taskIds.length?await supabase.from("academy_lab_task_keys").select("task_id,expected_answer,explanation").in("task_id",taskIds):{data:[]};
 const keys=new Map((keyRows.data||[]).map(x=>[x.task_id,x]));
 const tasksByLab=new Map();
 for(const t of (taskRows.data||[])){const a=tasksByLab.get(t.lab_id)||[];const k=keys.get(t.id);a.push({title:t.title,prompt:t.prompt,task_type:t.task_type,options:t.options,points:t.points,...(k?{expected_answer:k.expected_answer,explanation:k.explanation}:{})});tasksByLab.set(t.lab_id,a);}
 const userIds=[...new Set((attempts||[]).map(a=>a.user_id))];
 const attemptLabIds=[...new Set((attempts||[]).map(a=>a.lab_id))];
 const [{data:profiles},{data:attemptLabs}]=await Promise.all([
  userIds.length?supabase.from("profiles").select("id,full_name").in("id",userIds):Promise.resolve({data:[]}),
  attemptLabIds.length?supabase.from("academy_labs").select("id,title").in("id",attemptLabIds):Promise.resolve({data:[]})
 ]);
 const names=new Map((profiles||[]).map(x=>[x.id,x.full_name||"Learner"]));
 const labNames=new Map((attemptLabs||[]).map(x=>[x.id,x.title]));
 return <main className="ambient zone-admin min-h-screen px-5 py-8 md:px-10"><div className="mx-auto max-w-7xl">
 <Link href="/admin" className="text-xs text-violet-300">← Admin console</Link>
 <header className="my-7"><div className="text-[10px] font-bold uppercase tracking-wider text-violet-300">Practice operations</div><h1 className="mt-2 text-3xl font-semibold">Practical Lab Studio</h1><p className="mt-2 text-sm text-slate-500">Author labs, publish learner activities and grade coding submissions. Answer keys are private.</p></header>
 <div className="mb-7 grid gap-3 sm:grid-cols-3"><div className="glass rounded-2xl p-5"><div className="text-xs text-slate-500">Lab catalogue</div><div className="mt-2 text-3xl font-semibold">{labs?.length||0}</div></div><div className="glass rounded-2xl p-5"><div className="text-xs text-slate-500">Pending review</div><div className="mt-2 text-3xl font-semibold">{(attempts||[]).filter(a=>a.status==="submitted").length}</div></div><div className="glass rounded-2xl p-5"><div className="text-xs text-slate-500">Learner attempts</div><div className="mt-2 text-3xl font-semibold">{attempts?.length||0}</div></div></div>
 {error&&<p className="mb-4 text-sm text-rose-500">{error.message}</p>}
 <section className="glass mb-8 rounded-2xl p-5 md:p-7"><h2 className="text-lg font-semibold">Create a lab</h2><form action={saveAcademyLab} className="mt-4 grid gap-3 md:grid-cols-2">
 <label className="text-xs">Title<input required name="title" className="mt-1 w-full rounded-lg border p-3 text-sm"/></label><label className="text-xs">URL slug<input required name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" className="mt-1 w-full rounded-lg border p-3 text-sm" placeholder="rag-retrieval-basics"/></label>
 <label className="text-xs md:col-span-2">Summary<textarea name="summary" rows={2} className="mt-1 w-full rounded-lg border p-3 text-sm"/></label>
 <label className="text-xs">Category<input name="category" defaultValue="GenAI Engineering" className="mt-1 w-full rounded-lg border p-3 text-sm"/></label><label className="text-xs">Language / tool<input name="language" defaultValue="agnostic" className="mt-1 w-full rounded-lg border p-3 text-sm"/></label>
 <label className="text-xs">Difficulty<select name="difficulty" className="mt-1 w-full rounded-lg border p-3 text-sm"><option value="foundation">Foundation</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label><label className="text-xs">Duration (minutes)<input name="duration_minutes" type="number" min="5" max="360" defaultValue="30" className="mt-1 w-full rounded-lg border p-3 text-sm"/></label>
 <label className="text-xs md:col-span-2">Instructions<textarea name="instructions" rows={4} className="mt-1 w-full rounded-lg border p-3 text-sm"/></label><label className="text-xs md:col-span-2">Starter code<textarea name="starter_code" rows={5} className="mt-1 w-full rounded-lg border p-3 font-mono text-xs"/></label>
 <input type="hidden" name="status" value="draft"/><div className="md:col-span-2"><button className="rounded-xl bg-violet-600 px-5 py-3 text-xs font-semibold text-white">Create draft lab</button></div></form></section>
 <section className="mb-9 space-y-4"><h2 className="text-xl font-semibold">Manage catalogue</h2>
 {(labs||[]).map(lab=><article key={lab.id} className="glass rounded-2xl p-5 md:p-7"><div className="mb-4 flex flex-wrap justify-between gap-2"><div><h3 className="font-semibold">{lab.title}</h3><p className="mt-1 text-xs text-slate-500">/practice-lab/{lab.slug} · {lab.language} · {lab.difficulty}</p></div><span className="rounded-full bg-violet-100 px-3 py-1 text-[10px] font-semibold text-violet-700">{lab.status}</span></div>
 <form action={saveAcademyLab} className="grid gap-3 md:grid-cols-2"><input type="hidden" name="id" value={lab.id}/>
 <label className="text-xs">Title<input required name="title" defaultValue={lab.title} className="mt-1 w-full rounded-lg border p-3 text-sm"/></label><label className="text-xs">Slug<input required name="slug" defaultValue={lab.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" className="mt-1 w-full rounded-lg border p-3 text-sm"/></label>
 <label className="text-xs md:col-span-2">Summary<textarea name="summary" defaultValue={lab.summary} rows={2} className="mt-1 w-full rounded-lg border p-3 text-sm"/></label>
 <label className="text-xs">Category<input name="category" defaultValue={lab.category} className="mt-1 w-full rounded-lg border p-3 text-sm"/></label><label className="text-xs">Language<input name="language" defaultValue={lab.language} className="mt-1 w-full rounded-lg border p-3 text-sm"/></label>
 <label className="text-xs">Difficulty<select name="difficulty" defaultValue={lab.difficulty} className="mt-1 w-full rounded-lg border p-3 text-sm"><option value="foundation">Foundation</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label><label className="text-xs">Duration<input name="duration_minutes" type="number" min="5" max="360" defaultValue={lab.duration_minutes} className="mt-1 w-full rounded-lg border p-3 text-sm"/></label>
 <label className="text-xs md:col-span-2">Instructions<textarea name="instructions" defaultValue={lab.instructions} rows={3} className="mt-1 w-full rounded-lg border p-3 text-sm"/></label><label className="text-xs md:col-span-2">Starter code<textarea name="starter_code" defaultValue={lab.starter_code} rows={4} className="mt-1 w-full rounded-lg border p-3 font-mono text-xs"/></label>
 <label className="text-xs">Publication status<select name="status" defaultValue={lab.status} className="mt-1 w-full rounded-lg border p-3 text-sm"><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label><div className="flex items-end"><button className="rounded-xl bg-violet-600 px-4 py-3 text-xs font-semibold text-white">Save lab details</button></div></form>
 <details className="mt-5 rounded-xl border border-violet-200 bg-violet-50/50 p-4"><summary className="cursor-pointer text-xs font-semibold text-violet-800">Edit tasks and private answer keys</summary><form action={saveLabTasks} className="mt-4"><input type="hidden" name="lab_id" value={lab.id}/><label className="text-xs">Tasks JSON<textarea required name="tasks_json" rows={14} defaultValue={JSON.stringify(tasksByLab.get(lab.id)||[],null,2)} className="mt-2 w-full rounded-lg border p-3 font-mono text-xs"/></label><p className="mt-2 text-[11px] text-slate-600">Quiz tasks require options, expected_answer and explanation. Code/reflection tasks are manually graded. Task editing is locked after the first learner attempt to preserve history.</p><button className="mt-3 rounded-xl border border-violet-300 bg-white px-4 py-2 text-xs font-semibold text-violet-800">Save tasks</button></form></details></article>)}
 {(labs||[]).length===0&&<p className="rounded-xl border border-dashed border-slate-300 p-7 text-center text-sm text-slate-500">No labs created yet. Add your first lab above.</p>}</section>
 <section className="space-y-4"><h2 className="text-xl font-semibold">Learner submissions</h2>
 {(attempts||[]).map(a=><article key={a.id} className="glass rounded-2xl p-5"><div className="flex flex-wrap justify-between gap-3"><div><h3 className="text-sm font-semibold">{labNames.get(a.lab_id)||"Academy lab"}</h3><p className="mt-1 text-xs text-slate-500">{names.get(a.user_id)||"Learner"} · {new Date(a.submitted_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</p></div><span className="text-xs font-semibold">{a.status==="graded"?(a.score+"/"+a.max_score):"Awaiting review"}</span></div>
 {a.code_submission&&<pre className="mt-4 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-100 p-4 text-xs text-slate-800">{a.code_submission}</pre>}
 {a.status==="submitted"&&<form action={gradeAcademyLabAttempt} className="mt-4 grid gap-3 md:grid-cols-3"><input type="hidden" name="attempt_id" value={a.id}/><label className="text-xs">Score<input name="score" type="number" min="0" step="0.5" required className="mt-1 w-full rounded-lg border p-3 text-sm"/></label><label className="text-xs">Maximum score<input name="max_score" type="number" min="1" step="0.5" required className="mt-1 w-full rounded-lg border p-3 text-sm"/></label><label className="text-xs md:col-span-3">Feedback<textarea name="feedback" required rows={2} className="mt-1 w-full rounded-lg border p-3 text-sm"/></label><button className="rounded-xl bg-violet-600 px-4 py-3 text-xs font-semibold text-white">Grade submission</button></form>}
 {a.feedback&&<p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{a.feedback}</p>}</article>)}
 {(attempts||[]).length===0&&<p className="rounded-xl border border-dashed border-slate-300 p-7 text-center text-sm text-slate-500">No academy lab attempts yet.</p>}</section>
 </div></main>;
}