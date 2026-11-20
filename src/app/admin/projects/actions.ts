"use server";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {createClient} from "@/lib/supabase/server";
async function adminClient(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).single();if(profile?.role!=="admin")throw new Error("Administrator access required.");return {supabase,user};}
export async function saveProjectMilestones(formData:FormData){
 const {supabase}=await adminClient();const id=String(formData.get("project_id")||"");let items:any[];
 try{items=JSON.parse(String(formData.get("milestones_json")||"[]"));}catch{throw new Error("Milestones must be valid JSON.");}
 if(!Array.isArray(items)||items.length<1||items.length>12)throw new Error("A project needs between 1 and 12 milestones.");
 const milestones=items.map((m:any,i:number)=>{const code=String(m?.id||"").trim();const title=String(m?.title||"").trim();const deliverable=String(m?.deliverable||"").trim();if(!code||!title||!deliverable)throw new Error("Every milestone requires id, title and deliverable.");return {id:code,title,deliverable};});
 if(new Set(milestones.map(m=>m.id)).size!==milestones.length)throw new Error("Milestone IDs must be unique.");
 const {error}=await supabase.from("projects").update({milestones,updated_at:new Date().toISOString()}).eq("id",id);if(error)throw new Error(error.message);
 revalidatePath("/admin/projects");revalidatePath("/projects");redirect("/admin/projects?saved=1");
}
export async function gradeProjectSubmission(formData:FormData){
 const {supabase,user}=await adminClient();const id=String(formData.get("submission_id")||"");const score=Number(formData.get("score"));const feedback=String(formData.get("feedback")||"").trim().slice(0,5000);
 if(!id||!Number.isFinite(score)||score<0||score>100||!feedback)throw new Error("Enter a score from 0 to 100 and written feedback.");
 const {error}=await supabase.from("submissions").update({score,feedback,status:"reviewed",updated_at:new Date().toISOString()}).eq("id",id).eq("status","submitted");
 if(error)throw new Error(error.message);revalidatePath("/admin/projects");revalidatePath("/projects");
}
