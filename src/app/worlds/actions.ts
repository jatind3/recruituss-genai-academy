"use server";

import { createClient } from "@/lib/supabase/server";

type ChallengeMode = "independent" | "mentor" | "assessment";
type Challenge = { title: string; correct: string; explanation: string };

const challengeKey: Record<string, Challenge> = {
  "SQL-CH-001": {
    title: "Connect orders to customers",
    correct: "a",
    explanation: "orders.customer_id is the foreign key that references the unique customers.id."
  },
  "SQL-CH-002": {
    title: "Find the revenue inflation bug",
    correct: "b",
    explanation: "Aggregate at a consistent grain before summing order-level values, or calculate revenue from line-level amounts."
  },
  "SQL-CH-003": {
    title: "Predict the filtered result",
    correct: "a",
    explanation: "The filter returns the 45 matching shipped orders; it does not group or multiply rows."
  },
  "SQL-CH-004": {
    title: "Choose the correct revenue grain",
    correct: "b",
    explanation: "Summing line_total after joining preserves the line-level revenue grain and avoids repeating order-level totals."
  },
  "SQL-CH-005": {
    title: "Rank customers by spend",
    correct: "a",
    explanation: "Aggregate to customer grain, then apply ROW_NUMBER over the ordered customer totals."
  },
  "SQL-CH-006": {
    title: "Handle missing values safely",
    correct: "b",
    explanation: "Use IS NULL to test missing values. Equality comparisons with NULL evaluate to UNKNOWN."
  }
};

export async function submitWorldChallenge(input: {
  activityCode: string;
  selectedOption: string;
  mode: ChallengeMode;
  difficulty: "foundation" | "expert";
}) {
  const challenge = challengeKey[input.activityCode];
  if (!challenge || !["a", "b", "c"].includes(input.selectedOption)) {
    throw new Error("This challenge response is invalid.");
  }
  if (!["independent", "mentor", "assessment"].includes(input.mode)) {
    throw new Error("Unknown challenge mode.");
  }
  if (!["foundation", "expert"].includes(input.difficulty)) {
    throw new Error("Unknown challenge difficulty.");
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Please sign in before submitting a challenge.");

  const { data: attempt, error } = await supabase
    .from("learning_world_attempts")
    .insert({
      user_id: user.id,
      world_code: "challenge_arena",
      activity_code: input.activityCode,
      mode: input.mode,
      difficulty: input.difficulty,
      response: {
        challenge_code: input.activityCode,
        challenge_title: challenge.title,
        selected_option: input.selectedOption
      },
      status: "submitted"
    })
    .select("id,world_code,activity_code,mode,difficulty,status,score,max_score,feedback,submitted_at")
    .single();

  if (error || !attempt) throw new Error(error?.message || "Unable to save your challenge submission.");

  return {
    attempt,
    feedback: input.mode === "assessment"
      ? null
      : {
          correct: input.selectedOption === challenge.correct,
          explanation: challenge.explanation
        }
  };
}
