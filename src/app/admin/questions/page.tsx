import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import QuestionBankStudio from "./studio";
export const dynamic="force-dynamic";
export default async function QuestionsAdminPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).single();if(profile?.role!=="admin")redirect("/");
 return <main className="ambient zone-admin min-h-screen px-5 py-8 md:px-10"><div className="mx-auto max-w-7xl"><Link href="/admin" className="text-xs text-violet-300">← Admin console</Link><PageHeader className="mt-5 mb-7" eyebrow="Content operations" title="Question Bank Studio" description="Author questions, keep answer keys private, and review before publication." /><QuestionBankStudio/></div></main>;
}