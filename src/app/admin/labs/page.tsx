import {redirect} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export default async function AdminLabReviewPage(){
 const supabase=createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).single();
 if(profile?.role!=="admin")redirect("/");
 const {data:attempts,error}=await supabase.from("practical_lab_attempts").select("id,user_id,subtopic_id,lab_code,score,total_questions,reflection,passed,attempted_at").order("attempted_at",{ascending:false}).limit(100);
 const userIds=[...new Set((attempts||[]).map(a=>a.user_id))];
 const topicIds=[...new Set((attempts||[]).map(a=>a.subtopic_id))];
 const [{data:learners},{data:topics}]=await Promise.all([
  userIds.length?supabase.from("profiles").select("id,full_name").in("id",userIds):Promise.resolve({data:[]}),
  topicIds.length?supabase.from("curriculum_subtopics").select("id,title,subtopic_code").in("id",topicIds):Promise.resolve({data:[]})
 ]);
 const learnerMap=new Map((learners||[]).map(x=>[x.id,x.full_name||"Learner"]));
 const topicMap=new Map((topics||[]).map(x=>[x.id,x]));
 return <main className="ambient min-h-screen px-5 py-9 md:px-10"><div className="mx-auto max-w-6xl"><Link href="/admin" className="text-xs text-violet-300">← Admin console</Link><div className="mt-6"><div className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-300">Assessment operations</div><h1 className="mt-2 text-3xl font-semibold">Practical lab submissions</h1><p className="mt-2 text-sm text-[#a99fbb]">Review learner attempts, scores and engineering reflections.</p></div><div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="glass rounded-2xl p-5"><div className="text-xs text-[#a99fbb]">Attempts reviewed</div><div className="mt-2 text-3xl font-semibold">{attempts?.length||0}</div></div><div className="glass rounded-2xl p-5"><div className="text-xs text-[#a99fbb]">Passed attempts</div><div className="mt-2 text-3xl font-semibold text-emerald-200">{(attempts||[]).filter(a=>a.passed).length}</div></div><div className="glass rounded-2xl p-5"><div className="text-xs text-[#a99fbb]">Learners active</div><div className="mt-2 text-3xl font-semibold">{userIds.length}</div></div></div>{error?<p className="mt-6 text-sm text-rose-300">Unable to load submissions: {error.message}</p>:<div className="mt-6 space-y-3">{(attempts||[]).map(a=>{const topic=topicMap.get(a.subtopic_id);return <article key={a.id} className="glass rounded-2xl p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="text-[10px] font-bold tracking-wider text-violet-300">{a.lab_code}</div><h2 className="mt-1 text-base font-semibold">{topic?.title||"Curriculum topic"}</h2><p className="mt-1 text-xs text-[#a99fbb]">{learnerMap.get(a.user_id)||"Learner"} · {new Date(a.attempted_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</p></div><div className="text-right"><div className="text-xl font-semibold">{a.score}/{a.total_questions}</div><span className={a.passed?"text-[10px] text-emerald-200":"text-[10px] text-amber-200"}>{a.passed?"Passed":"Needs practice"}</span></div></div>{a.reflection&&<div className="mt-4 rounded-xl border border-white/10 bg-black/10 p-4"><div className="text-[9px] font-bold uppercase tracking-wider text-[#a99fbb]">Engineering reflection</div><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-[#d2c9dc]">{a.reflection}</p></div>}</article>})}{(attempts||[]).length===0&&<div className="glass rounded-2xl p-8 text-center text-sm text-[#a99fbb]">No practical lab attempts submitted yet.</div>}</div>}</div></main>;
}