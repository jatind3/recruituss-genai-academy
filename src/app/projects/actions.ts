"use server";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {createClient} from "@/lib/supabase/server";
export async function submitProjectMilestone(formData:FormData){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const projectId=String(formData.get("project_id")||"");
 const projectCode=String(formData.get("project_code")||"");
 const milestoneCode=String(formData.get("milestone_code")||"");
 const milestoneTitle=String(formData.get("milestone_title")||"");
 const answer=String(formData.get("answer")||"").trim();
 const submissionUrl=String(formData.get("submission_url")||"").trim();
 if(submissionUrl){let parsed:URL;try{parsed=new URL(submissionUrl);}catch{throw new Error("Enter a valid evidence URL.");}if(!["http:","https:"].includes(parsed.protocol))throw new Error("Evidence links must use http or https.");}
 const {error}=await supabase.rpc("submit_project_milestone",{p_project_id:projectId,p_milestone_code:milestoneCode,p_milestone_title:milestoneTitle,p_answer:answer,p_submission_url:submissionUrl,p_evidence:{}});
 if(error)throw new Error(error.message);
 revalidatePath("/projects");revalidatePath("/projects/"+projectCode);
 redirect("/projects/"+projectCode+"?submitted=1");
}
