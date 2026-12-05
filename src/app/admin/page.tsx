import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AdminTeamPanel from "./team-panel";
export const dynamic = "force-dynamic";

export default async function AdminPage() {
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login");
 const {data:profile,error}=await supabase.from("profiles").select("role,full_name").eq("id",user.id).single();
 if(error||profile?.role!=="admin")redirect("/");
 const [
  {count:modules},{count:publishedTopics},{count:allTopics},
  {count:publishedQuestions},{count:allQuestions},
  {count:publishedLabs},{count:publishedProjects},{count:templateLike}
 ]=await Promise.all([
  supabase.from("modules").select("id",{count:"exact",head:true}).eq("published",true),
  supabase.from("curriculum_subtopics").select("id",{count:"exact",head:true}).eq("content_status","published"),
  supabase.from("curriculum_subtopics").select("id",{count:"exact",head:true}),
  supabase.from("question_bank").select("id",{count:"exact",head:true}).eq("review_status","published"),
  supabase.from("question_bank").select("id",{count:"exact",head:true}),
  supabase.from("academy_labs").select("id",{count:"exact",head:true}).eq("status","published"),
  supabase.from("projects").select("id",{count:"exact",head:true}).eq("published",true),
  supabase.from("question_bank").select("id",{count:"exact",head:true}).or("prompt.ilike.%Explain the key concepts%,prompt.ilike.%describe your approach, assumptions, implementation steps, trade-offs%")
 ]);
 const readiness=[
  {label:"Published modules",value:modules??0,detail:"Curriculum structure",href:"/admin/curriculum",tone:"blue"},
  {label:"Published subtopics",value:`${publishedTopics??0} / ${allTopics??0}`,detail:"Learner-visible lessons",href:"/admin/curriculum",tone:"teal"},
  {label:"Published questions",value:`${publishedQuestions??0} / ${allQuestions??0}`,detail:"Reviewed question bank",href:"/admin/questions",tone:"amber"},
  {label:"Published labs",value:publishedLabs??0,detail:"Practice catalogue",href:"/admin/labs",tone:"violet"},
  {label:"Published projects",value:publishedProjects??0,detail:"Portfolio projects",href:"/admin/projects",tone:"blue"},
  {label:"Template-like prompts",value:templateLike??0,detail:"Require substantive rewrite",href:"/admin/questions",tone:"amber"}
 ];
 const blockers=[
  (allTopics??0)-(publishedTopics??0)>0?`${(allTopics??0)-(publishedTopics??0)} curriculum subtopics are still unpublished.`:null,
  (allQuestions??0)-(publishedQuestions??0)>0?`${(allQuestions??0)-(publishedQuestions??0)} question-bank records are not published. Review quality before release.`:null,
  (templateLike??0)>0?`${templateLike??0} question prompts match generic authoring templates and need individual review.`:null
 ].filter(Boolean);
 return <main className="ambient zone-admin min-h-screen px-5 py-10 md:px-10"><div className="mx-auto max-w-6xl">
  <div className="mb-8"><div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">RecruitUSS GenAI Academy</div><h1 className="mt-2 text-3xl font-semibold">Admin console</h1><p className="mt-2 text-sm text-[#a99fbb]">Manage academy access, course content and team membership. Signed in as {profile.full_name||user.email}.</p></div>
  <div className="mb-6 flex flex-wrap gap-3"><Link href="/admin/curriculum" className="rounded-xl bg-violet-500 px-4 py-3 text-xs font-semibold text-white">Open Curriculum Studio →</Link><Link href="/admin/projects" className="rounded-xl border border-amber-300/20 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-800">Project Studio →</Link><Link href="/admin/questions" className="rounded-xl border border-violet-300/20 bg-violet-500/10 px-4 py-3 text-xs font-semibold text-violet-200">Question Bank Studio →</Link><Link href="/admin/labs" className="rounded-xl border border-emerald-300/20 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-100">Practical Lab Studio →</Link><Link href="/admin/assessments" className="rounded-xl border border-sky-300/20 bg-sky-500/10 px-4 py-3 text-xs text-sky-100">Grade Assessments →</Link><Link href="/admin/world-attempts" className="rounded-xl border border-fuchsia-300/20 bg-fuchsia-500/10 px-4 py-3 text-xs text-fuchsia-100">Review Learning Worlds →</Link><Link href="/" className="rounded-xl border border-white/[.1] px-4 py-3 text-xs text-[#c4b5d5]">Back to academy</Link></div>
  <section className="mb-7"><div className="mb-3 flex items-end justify-between gap-3"><div><h2 className="text-lg font-semibold">Content readiness</h2><p className="mt-1 text-xs text-slate-500">Live counts from the academy database. Draft content is not treated as learner-visible.</p></div><span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-semibold text-slate-500">Live data</span></div>
   <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{readiness.map(item=><Link key={item.label} href={item.href} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{item.label}</div><div className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{item.value}</div><div className="mt-1 text-[11px] text-slate-500">{item.detail}</div></Link>)}</div>
  </section>
  {blockers.length>0&&<section className="mb-7 rounded-2xl border border-amber-200 bg-amber-50 p-5"><div className="flex items-center gap-2 text-sm font-semibold text-amber-950"><span aria-hidden="true">!</span> Release readiness needs attention</div><ul className="mt-3 space-y-2">{blockers.map(item=><li key={item} className="text-xs leading-5 text-amber-900">{item}</li>)}</ul><p className="mt-3 text-[10px] leading-5 text-amber-800">Do not bulk-publish drafts to improve these numbers. Review learning objectives, explanations, answer keys, examples and assessment rubrics first.</p></section>}
  <AdminTeamPanel />
 </div></main>;
}
