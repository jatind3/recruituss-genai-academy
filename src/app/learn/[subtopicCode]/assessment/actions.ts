"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function submitAssessment(subtopicCode: string, questionIds: string[], formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: topic } = await supabase.from("curriculum_subtopics")
    .select("id").eq("subtopic_code", subtopicCode).eq("content_status", "published").maybeSingle();
  if (!topic) throw new Error("This assessment is not available.");

  const ids = [...new Set(questionIds)].slice(0, 20);
  if (ids.length < 1 || ids.length !== questionIds.length) throw new Error("Invalid assessment question set.");

  const { data: questions, error: questionError } = await supabase.from("question_bank")
    .select("id,points").eq("subtopic_id", topic.id).eq("review_status", "published").in("id", ids);
  if (questionError || !questions || questions.length !== ids.length) throw new Error("One or more questions are no longer available.");

  const answers: Record<string, string> = {};
  for (const id of ids) {
    const value = String(formData.get(id) || "").trim().slice(0, 10000);
    if (!value) throw new Error("Please answer every question before submitting.");
    answers[id] = value;
  }

  const maxScore = questions.reduce((sum, question) => sum + Number(question.points || 0), 0);
  const { error } = await supabase.from("curriculum_assessment_attempts").insert({
    user_id: user.id,
    subtopic_id: topic.id,
    assessment_code: subtopicCode,
    question_ids: ids,
    answers,
    max_score: maxScore,
    status: "submitted"
  });
  if (error) throw new Error("Unable to submit your assessment. Please try again.");
  revalidatePath("/learn/" + subtopicCode + "/assessment");
  redirect("/learn/" + subtopicCode + "/assessment?submitted=1");
}
