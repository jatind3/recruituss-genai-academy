import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LearningStudioView from "./learning-studio-view";
export const dynamic="force-dynamic";
export default async function LearningStudioPage(){
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)redirect("/login");
 const {data:topics,error}=await supabase.from("curriculum_subtopics").select("id,subtopic_code,title,learning_objective,estimated_minutes,module_lessons!inner(title,modules!inner(module_code,title))").eq("content_status","published").order("position");
 const {data:progress}=await supabase.from("curriculum_progress").select("subtopic_id,status").eq("user_id",user.id);
 if(error)return <main className="ambient min-h-screen px-5 py-10"><div className="glass mx-auto max-w-3xl rounded-2xl p-8"><h1 className="text-xl font-semibold">Learning Studio</h1><p className="mt-3 text-sm text-rose-300">Unable to load lessons: {error.message}</p></div></main>;
 return <LearningStudioView topics={(topics||[]) as any} completedIds={(progress||[]).filter(p=>p.status==="completed").map(p=>p.subtopic_id)}/>;
}
