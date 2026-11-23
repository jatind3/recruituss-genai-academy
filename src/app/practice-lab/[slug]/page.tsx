import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LabWorkspaceClient from "../lab-workspace-client";

export const dynamic = "force-dynamic";

export default async function PracticalLabDetail({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ submitted?: string }>;
}) {
  const [{ slug }, resolvedSearchParams] = await Promise.all([params, searchParams]);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: lab } = await supabase.from("academy_labs")
    .select("*").eq("slug", slug).eq("status", "published").maybeSingle();
  if (!lab) notFound();

  const { data: tasks, error } = await supabase.from("academy_lab_tasks")
    .select("id,title,prompt,task_type,options,points,position,difficulty,code_language,function_signature,constraints_text,examples,test_cases,hints")
    .eq("lab_id", lab.id).order("position");

  const { data: attempts } = await supabase.from("academy_lab_attempts")
    .select("id,status,score,max_score,feedback,submitted_at")
    .eq("lab_id", lab.id).eq("user_id", user.id)
    .order("submitted_at", { ascending: false }).limit(5);

  if (error) console.error("Unable to load lab tasks:", error.message);

  return <LabWorkspaceClient
    lab={lab}
    tasks={tasks || []}
    attempts={attempts || []}
    submitted={resolvedSearchParams.submitted === "1"}
  />;
}
