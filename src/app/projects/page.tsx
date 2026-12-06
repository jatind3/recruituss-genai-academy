import {redirect} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
import WorkspaceHero from "../workspace-hero";
import { PageHeader } from "@/components/ui";
export const dynamic="force-dynamic";
export default async function ProjectsPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const [{data:projects,error},{data:submissions}]=await Promise.all([
  supabase.from("projects").select("id,project_code,title,description,business_goal,difficulty,modules,stack,milestones,acceptance").eq("published",true).order("project_code"),
  supabase.from("submissions").select("project_id,milestone_code,status,score").eq("user_id",user.id)
 ]);
 const counts=new Map<string,{done:number;total:number}>();
 for(const p of (projects||[])){const mine=(submissions||[]).filter(s=>s.project_id===p.id);counts.set(p.id,{done:mine.filter(s=>s.status==="reviewed").length,total:Array.isArray(p.milestones)?p.milestones.length:0});}
 return <main className="ambient zone-projects min-h-screen px-5 py-10 md:px-10"><div className="mx-auto max-w-6xl">
 <Link href="/" className="text-xs text-violet-600">← Academy home</Link><PageHeader eyebrow="Build · Submit · Demonstrate" title="Projects" description="Turn your learning into reviewed, portfolio-ready engineering evidence." /><WorkspaceHero variant="projects" moduleCode="M12" eyebrow="INDUSTRY PROJECTS · BUILD AND PROVE" title="Turn AI knowledge into production evidence." description="Build five connected portfolio projects from document Q&A to secure enterprise GenAI systems. Submit milestones, track versions and receive instructor feedback." tag="Open a project to begin" stats={[(projects||[]).length+" published projects",(submissions?.length||0)+" submissions"]}/>
 {error&&<p className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error.message}</p>}
 <div className="grid gap-4 lg:grid-cols-2">{(projects||[]).map((p,index)=>{const progress=counts.get(p.id)||{done:0,total:0};return <article key={p.id} className="motion-card rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center justify-between"><span className="rounded-full bg-violet-50 px-3 py-1 text-[10px] font-bold text-violet-700">{p.project_code}</span><span className="text-xs text-slate-500">{p.difficulty}</span></div><h2 className="mt-4 text-xl font-semibold text-slate-900">{p.title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{p.description}</p><div className="mt-4 flex flex-wrap gap-2">{(p.stack||[]).slice(0,5).map((s:string)=><span key={s} className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] text-slate-600">{s}</span>)}</div><div className="mt-5"><div className="flex justify-between text-[11px] text-slate-500"><span>Reviewed milestones</span><span>{progress.done} / {progress.total}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" style={{width:(progress.total?Math.min(100,progress.done/progress.total*100):0)+"%"}}/></div></div><Link href={"/projects/"+p.project_code} className="mt-5 inline-flex rounded-xl bg-violet-600 px-4 py-3 text-xs font-semibold text-white">Open project workspace →</Link></article>})}</div>
 {(projects||[]).length===0&&!error&&<p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">No published projects are available yet.</p>}
 </div></main>;
}