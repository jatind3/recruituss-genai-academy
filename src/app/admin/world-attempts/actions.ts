"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function gradeWorldAttempt(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") throw new Error("Administrator access required.");

  const id = String(formData.get("attempt_id") || "");
  const score = Number(formData.get("score"));
  const feedback = String(formData.get("feedback") || "").trim().slice(0, 5000);
  if (!id || !Number.isFinite(score) || score < 0 || score > 100 || !feedback) {
    throw new Error("Enter a score from 0 to 100 and feedback.");
  }
  const { error } = await supabase.from("learning_world_attempts").update({
    score, max_score: 100, feedback, status: "graded", graded_at: new Date().toISOString(), graded_by: user.id
  }).eq("id", id).eq("status", "submitted");
  if (error) throw new Error("Unable to save learning-world grade.");
  revalidatePath("/admin/world-attempts");
}
