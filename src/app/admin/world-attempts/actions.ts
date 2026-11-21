"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const skillMap: Record<string, { code: string; name: string }> = {
  knowledge_universe: { code: "sql_foundations", name: "SQL Foundations" },
  challenge_arena: { code: "sql_relationships", name: "SQL Relationships" },
  digital_twin_lab: { code: "sql_data_analysis", name: "SQL Data Analysis" },
  job_simulator: { code: "sql_reconciliation", name: "SQL Reconciliation & Debugging" }
};

export async function gradeWorldAttempt(formData: FormData) {
  const supabase = await createClient();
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

  const { data: attempt, error: readError } = await supabase.from("learning_world_attempts")
    .select("id,user_id,world_code,status").eq("id", id).single();
  if (readError || !attempt || attempt.status !== "submitted") {
    throw new Error("This submission is unavailable or has already been graded.");
  }

  const { error: gradeError } = await supabase.from("learning_world_attempts").update({
    score, max_score: 100, feedback, status: "graded", graded_at: new Date().toISOString(), graded_by: user.id
  }).eq("id", id).eq("status", "submitted");
  if (gradeError) throw new Error("Unable to save learning-world grade.");

  const skill = skillMap[attempt.world_code];
  if (skill) {
    const { data: previous } = await supabase.from("learner_skill_mastery")
      .select("mastery_score,evidence_count").eq("user_id", attempt.user_id).eq("skill_code", skill.code).maybeSingle();
    const count = Number(previous?.evidence_count || 0);
    const prior = Number(previous?.mastery_score || 0);
    const average = Math.round(((prior * count + score) / (count + 1)) * 100) / 100;
    const level = average >= 90 ? "expert" : average >= 80 ? "proficient" : average >= 60 ? "developing" : "foundation";
    const recommendation = average >= 90
      ? "Move to an unfamiliar expert-level SQL scenario and explain the trade-offs."
      : average >= 80
        ? "Apply this skill to a larger dataset and validate edge cases."
        : average >= 60
          ? "Complete another guided practice task, then retry without hints."
          : "Revisit the core concept and complete a foundation challenge independently.";
    const { error: masteryError } = await supabase.from("learner_skill_mastery").upsert({
      user_id: attempt.user_id, skill_code: skill.code, skill_name: skill.name,
      mastery_score: average, mastery_level: level, evidence_count: count + 1,
      next_recommendation: recommendation, last_assessed_at: new Date().toISOString(), updated_at: new Date().toISOString()
    }, { onConflict: "user_id,skill_code" });
    if (masteryError) throw new Error("Grade saved, but skill mastery could not be updated: " + masteryError.message);
  }

  revalidatePath("/admin/world-attempts");
  revalidatePath("/");
}
