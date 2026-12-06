import {redirect} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
import {saveProjectMilestones,gradeProjectSubmission} from "./actions";
export const dynamic="force-dynamic";
export default async function AdminProjectsPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).single();if(profile?.role!=="admin")redirect("/");
 const [{data:projects,error},{data:submissions}]=await Promise.all([
  supabase.from("projects").select("*").order("project_code"),
  supabase.from("submissions").select("*").order("submitted_at",{ascending:false}).limit(150)
 ]);
 const userIds=[...new Set((submissions||[]).map(s=>s.user_id))];const projectIds=[...new Set((submissions||[]).map(s=>s.project_id))];
 const [{data:people},{data:submissionProjects}]=await Promise.all([
  userIds.length?supabase.from("profiles").select("id,full_name").in("id",userIds):Promise.resolve({data:[]}),
  projectIds.length?supabase.from("projects").select("id,project_code,title").in("id",projectIds):Promise.resolve({data:[]})
 ]);
 const peopleMap=new Map((people||[]).map(p=>[p.id,p.full_name||"Learner"]));const projectMap=new Map((submissionProjects||[]).map(p=>[p.id,p]));
 return <main className="ambient zone-admin min-h-screen px-5 py-8 md:px-10"><div className="mx-auto max-w-7xl">
 <Link href="/admin" className="text-xs text-violet-600">← Admin console</Link><header className="my-7"><div className="text-xs font-bold uppercase tracking-wider text-violet-600">Project operations</div><h1 className="mt-2 text-3xl font-bold">Project Studio</h1><p className="mt-2 text-sm text-slate-600">Manage the five academy project milestone plans and review versioned learner evidence.</p></header>
 {error&&<p className="mb-4 text-sm text-rose-600">{error.message}</p>}
 <section className="mb-8 space-y-4"><h2 className="text-xl font-semibold">Project milestone plans</h2>{(projects||[]).map(p=><article key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 md:p-7"><div className="flex flex-wrap justify-between gap-2"><div><div className="text-xs font-bold text-violet-700">{p.project_code}</div><h3 className="mt-1 text-lg font-semibold text-slate-900">{p.title}</h3><p className="mt-1 text-xs text-slate-500">{p.published?"Published to learners":"Draft"}</p></div><span className="text-xs text-slate-500">{Array.isArray(p.milestones)?p.milestones.length:0} milestones</span></div>
 <form action={saveProjectMilestones} className="mt-4"><input type="hidden" name="project_id" value={p.id}/><label className="text-xs font-semibold text-slate-700">Milestones JSON<textarea name="milestones_json" required rows={12} defaultValue={JSON.stringify(p.milestones||[],null,2)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-xs leading-5"/></label><p className="mt-2 text-[11px] text-slate-500">Keep stable IDs such as P01-MS01. Each milestone requires id, title and deliverable. Existing learner submissions retain their milestone ID and history.</p><button className="mt-3 rounded-xl bg-violet-600 px-4 py-3 text-xs font-semibold text-white">Save milestone plan</button></form></article>)}</section>
 <section className="space-y-4"><h2 className="text-xl font-semibold">Learner project submissions</h2>{(submissions||[]).map(s=>{const p=projectMap.get(s.project_id);return <article key={s.id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="text-[10px] font-bold text-violet-700">{p?.project_code||"Project"} · {s.milestone_code||"General submission"}</div><h3 className="mt-1 font-semibold text-slate-900">{p?.title||"Project submission"}</h3><p className="mt-1 text-xs text-slate-500">{peopleMap.get(s.user_id)||"Learner"} · v{s.version||1} · {s.submitted_at?new Date(s.submitted_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}):"Draft"}</p></div><span className="text-xs font-semibold text-slate-600">{s.status}{s.score!==null?" · "+s.score+"/100":""}</span></div>
 <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{s.answer}</p>{s.submission_url&&<a href={s.submission_url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-violet-700 underline">Open submitted repository / demo ↗</a>}
 {s.status==="submitted"&&<form action={gradeProjectSubmission} className="mt-4 grid gap-3 md:grid-cols-[130px_1fr_auto]"><input type="hidden" name="submission_id" value={s.id}/><label className="text-xs">Score / 100<input name="score" type="number" min="0" max="100" required className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"/></label><label className="text-xs">Feedback<textarea name="feedback" rows={2} required className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"/></label><button className="self-end rounded-xl bg-violet-600 px-4 py-3 text-xs font-semibold text-white">Save review</button></form>}
 {s.feedback&&<p className="mt-3 rounded-lg bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">{s.feedback}</p>}</article>})}
 {(submissions||[]).length===0&&<p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No project submissions have arrived yet.</p>}</section>
 </div></main>;
}