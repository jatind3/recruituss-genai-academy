"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") throw new Error("Administrator access required.");
  return { supabase, user };
}

export async function saveAcademyLab(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = String(formData.get("id") || "").trim();
  const title = String(formData.get("title") || "").trim().slice(0, 140);
  const slug = String(formData.get("slug") || "").trim().toLowerCase();
  const summary = String(formData.get("summary") || "").trim().slice(0, 1000);
  const category = String(formData.get("category") || "GenAI Engineering").trim().slice(0, 80);
  const difficulty = String(formData.get("difficulty") || "foundation");
  const language = String(formData.get("language") || "agnostic").trim().slice(0, 40);
  const duration = Number(formData.get("duration_minutes") || 30);
  const instructions = String(formData.get("instructions") || "").trim().slice(0, 12000);
  const starterCode = String(formData.get("starter_code") || "").slice(0, 20000);
  const status = String(formData.get("status") || "draft");
  if (!title || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Enter a title and a valid URL slug.");
  if (!["foundation", "intermediate", "advanced"].includes(difficulty)) throw new Error("Invalid difficulty.");
  if (!["draft", "published", "archived"].includes(status)) throw new Error("Invalid publication status.");
  if (!Number.isInteger(duration) || duration < 5 || duration > 360) throw new Error("Duration must be 5–360 minutes.");

  if (status === "published") {
    if (!id) throw new Error("Save the draft and add tasks before publishing.");
    const { count, error: taskCountError } = await supabase.from("academy_lab_tasks").select("id", { count: "exact", head: true }).eq("lab_id", id);
    if (taskCountError || !count) throw new Error("A lab needs at least one saved task before it can be published.");
  }
  const payload = { title, slug, summary, category, difficulty, language, duration_minutes: duration, instructions, starter_code: starterCode, status, updated_at: new Date().toISOString(), ...(id ? {} : { created_by: user.id }) };
  const result = id
    ? await supabase.from("academy_labs").update(payload).eq("id", id).select("id").single()
    : await supabase.from("academy_labs").insert(payload).select("id").single();
  if (result.error || !result.data) throw new Error(result.error?.message || "Unable to save lab.");
  revalidatePath("/admin/labs");
  revalidatePath("/practice-lab");
  redirect("/admin/labs?saved=1");
}

export async function gradeAcademyLabAttempt(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = String(formData.get("attempt_id") || "");
  const score = Number(formData.get("score"));
  const maxScore = Number(formData.get("max_score"));
  const feedback = String(formData.get("feedback") || "").trim().slice(0, 5000);
  if (!id || !Number.isFinite(score) || !Number.isFinite(maxScore) || maxScore <= 0 || score < 0 || score > maxScore || !feedback) {
    throw new Error("Enter a valid score and written feedback.");
  }
  const { error } = await supabase.from("academy_lab_attempts").update({
    score, max_score: maxScore, feedback, status: "graded", graded_by: user.id,
    graded_at: new Date().toISOString()
  }).eq("id", id).eq("status", "submitted");
  if (error) throw new Error("Unable to grade lab submission: " + error.message);
  revalidatePath("/admin/labs");
  revalidatePath("/practice-lab");
}

export async function saveLabTasks(formData: FormData) {
  const { supabase } = await requireAdmin();
  const labId = String(formData.get("lab_id") || "");
  let parsed: unknown;
  try { parsed = JSON.parse(String(formData.get("tasks_json") || "[]")); }
  catch { throw new Error("Tasks must be valid JSON."); }
  if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 30) throw new Error("Provide between 1 and 30 tasks.");
  const tasks = parsed.map((item: any, index: number) => {
    const taskType = String(item?.task_type || "quiz");
    if (!["quiz", "code", "reflection"].includes(taskType)) throw new Error("Unsupported task type.");
    const title = String(item?.title || "").trim().slice(0, 140);
    const prompt = String(item?.prompt || "").trim().slice(0, 4000);
    const options = Array.isArray(item?.options) ? item.options.slice(0, 8) : [];
    const points = Number(item?.points || 1);
    if (!title || !prompt || !Number.isInteger(points) || points < 1 || points > 100) throw new Error("Each task needs a title, prompt and points between 1 and 100.");
    if (taskType === "quiz") {
      const optionIds = options.map((o: any) => String(o?.id || ""));
      if (options.length < 2 || optionIds.some((x: string) => !x) || new Set(optionIds).size !== optionIds.length ||
          options.some((o: any) => !String(o?.label || "").trim()) ||
          !optionIds.includes(String(item.expected_answer || ""))) {
        throw new Error("Each quiz needs unique option IDs, option labels and an expected_answer matching one option ID.");
      }
    }
    return { title, prompt, task_type: taskType, options, points, position: index, expected_answer: String(item?.expected_answer || ""), explanation: String(item?.explanation || "").slice(0, 2000) };
  });
  const { data: attempts } = await supabase.from("academy_lab_attempts").select("id").eq("lab_id", labId).limit(1);
  if ((attempts || []).length) throw new Error("This lab already has learner attempts. Create a new lab version instead of replacing its tasks.");
  const { error: delError } = await supabase.from("academy_lab_tasks").delete().eq("lab_id", labId);
  if (delError) throw new Error(delError.message);
  for (const task of tasks) {
    const { data, error } = await supabase.from("academy_lab_tasks").insert({
      lab_id: labId, title: task.title, prompt: task.prompt, task_type: task.task_type,
      options: task.options, points: task.points, position: task.position
    }).select("id").single();
    if (error || !data) throw new Error(error?.message || "Unable to save task.");
    if (task.task_type === "quiz") {
      const { error: keyError } = await supabase.from("academy_lab_task_keys").insert({
        task_id: data.id, expected_answer: task.expected_answer, explanation: task.explanation
      });
      if (keyError) throw new Error(keyError.message);
    }
  }
  revalidatePath("/admin/labs");
  revalidatePath("/practice-lab");
  redirect("/admin/labs?saved=1");
}
