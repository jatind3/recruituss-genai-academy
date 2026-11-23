"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function submitAcademyLab(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const labId = String(formData.get("lab_id") || "");
  const slug = String(formData.get("slug") || "");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Invalid lab route.");

  const { data: tasks, error } = await supabase
    .from("academy_lab_tasks")
    .select("id,title,task_type")
    .eq("lab_id", labId)
    .order("position");
  if (error || !tasks?.length) throw new Error("This lab has no published tasks.");

  const answers: Record<string, string> = {};
  const codeSolutions: Record<string, { title: string; code: string }> = {};
  for (const task of tasks) {
    if (task.task_type === "quiz") {
      answers[task.id] = String(formData.get("answer_" + task.id) || "").slice(0, 500);
    } else if (task.task_type === "code") {
      codeSolutions[task.id] = {
        title: task.title,
        code: String(formData.get("code_" + task.id) || "").slice(0, 30000),
      };
    }
  }

  const notes = String(formData.get("code_submission") || "").slice(0, 50000);
  const codeSubmission = JSON.stringify({ solutions: codeSolutions, engineering_notes: notes });
  const { error: resultError } = await supabase.rpc("submit_academy_lab_attempt", {
    p_lab_id: labId,
    p_answers: answers,
    p_code_submission: codeSubmission,
  });
  if (resultError) throw new Error(resultError.message);

  revalidatePath("/practice-lab");
  revalidatePath("/practice-lab/" + slug);
  redirect("/practice-lab/" + slug + "?submitted=1");
}
