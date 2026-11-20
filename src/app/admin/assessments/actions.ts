"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function gradeAssessment(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") throw new Error("Administrator access required.");

  const id = String(formData.get("attempt_id") || "");
  const score = Number(formData.get("score"));
  const maxScore = Number(formData.get("max_score"));
  const feedback = String(formData.get("feedback") || "").trim().slice(0, 5000);
  if (!id || !Number.isFinite(score) || !Number.isFinite(maxScore) || score < 0 || score > maxScore || !feedback) {
    throw new Error("Enter a valid score and feedback.");
  }
  const { error } = await supabase.from("curriculum_assessment_attempts").update({
    score, feedback, status: "graded", graded_at: new Date().toISOString(), graded_by: user.id, updated_at: new Date().toISOString()
  }).eq("id", id);
  if (error) throw new Error("Unable to save assessment grade.");
  revalidatePath("/admin/assessments");
}
