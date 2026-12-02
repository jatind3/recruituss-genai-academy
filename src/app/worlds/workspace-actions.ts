"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const initialTicket = {
  ticket_key: "NEX-001",
  title: "Resolve failed shipment ingestion pipeline",
  description: "The overnight shipment ingestion job stopped after the source system introduced a new delivery_zone field. Diagnose the schema change, preserve existing records, and restore the incremental pipeline without duplicating shipment events.",
  priority: "High" as const,
  status: "todo" as const,
  acceptance_criteria: [
    "Identify the source schema change and explain its impact.",
    "Propose a backward-compatible schema evolution strategy.",
    "Demonstrate an idempotent recovery plan for the failed load.",
    "Document validation checks for row counts and duplicate shipment events."
  ]
};

export type SimulationWorkspace = {
  id: string;
  company_name: string;
  department: string;
  role_title: string;
  manager_name: string;
  project_name: string;
};

export type SimulationTicket = {
  id: string;
  workspace_id: string;
  ticket_key: string;
  title: string;
  description: string;
  priority: string;
  status: "backlog" | "todo" | "in_progress" | "code_review" | "qa" | "done";
  acceptance_criteria: string[];
  updated_at: string;
};

export async function loadSimulationWorkspace(): Promise<{ workspace: SimulationWorkspace | null; ticket: SimulationTicket | null; authenticated: boolean; assessment: { id: string; status: string; feedback: string | null; score: number | null; max_score: number | null } | null }> {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { workspace: null, ticket: null, authenticated: false, assessment: null };

  let { data: workspace, error } = await supabase
    .from("simulation_workspaces")
    .select("id,company_name,department,role_title,manager_name,project_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw new Error("Could not load your company workspace: " + error.message);

  if (!workspace) {
    const created = await supabase.from("simulation_workspaces").insert({ user_id: user.id })
      .select("id,company_name,department,role_title,manager_name,project_name").single();
    if (created.error) {
      const retry = await supabase.from("simulation_workspaces")
        .select("id,company_name,department,role_title,manager_name,project_name")
        .eq("user_id", user.id).single();
      if (retry.error || !retry.data) throw new Error("Could not create your company workspace.");
      workspace = retry.data;
    } else {
      workspace = created.data;
    }
  }

  let { data: ticket, error: ticketError } = await supabase
    .from("simulation_tickets")
    .select("id,workspace_id,ticket_key,title,description,priority,status,acceptance_criteria,updated_at")
    .eq("workspace_id", workspace.id)
    .eq("ticket_key", initialTicket.ticket_key)
    .maybeSingle();

  if (ticketError) throw new Error("Could not load your starter assignment: " + ticketError.message);

  if (!ticket) {
    const created = await supabase.from("simulation_tickets")
      .insert({ ...initialTicket, workspace_id: workspace.id })
      .select("id,workspace_id,ticket_key,title,description,priority,status,acceptance_criteria,updated_at")
      .single();
    if (created.error) {
      const retry = await supabase.from("simulation_tickets")
        .select("id,workspace_id,ticket_key,title,description,priority,status,acceptance_criteria,updated_at")
        .eq("workspace_id", workspace.id).eq("ticket_key", initialTicket.ticket_key).single();
      if (retry.error || !retry.data) throw new Error("Could not create your starter assignment.");
      ticket = retry.data;
    } else {
      ticket = created.data;
    }
  }

  let assessment: { id: string; status: string; feedback: string | null; score: number | null; max_score: number | null } | null = null;
  if (ticket.status === "done") {
    const { data } = await supabase.from("learning_world_attempts")
      .select("id,status,feedback,score,max_score")
      .eq("user_id", user.id).eq("world_code", "job_simulator")
      .eq("activity_code", "nexora_ticket_" + ticket.id).order("submitted_at", { ascending: false }).limit(1).maybeSingle();
    assessment = data;
  }
  return { workspace, ticket: ticket as SimulationTicket, authenticated: true, assessment };
}

const allowedTransitions: Record<SimulationTicket["status"], SimulationTicket["status"][]> = {
  backlog: ["todo"],
  todo: ["in_progress"],
  in_progress: ["code_review"],
  code_review: ["in_progress", "qa"],
  qa: ["in_progress", "done"],
  done: []
};

export async function moveSimulationTicket(ticketId: string, nextStatus: SimulationTicket["status"]) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Sign in to update this assignment.");
  if (!ticketId || !Object.keys(allowedTransitions).includes(nextStatus)) throw new Error("Invalid ticket transition.");

  const { data: ticket, error } = await supabase.from("simulation_tickets")
    .select("id,workspace_id,status").eq("id", ticketId).single();
  if (error || !ticket) throw new Error("Assignment not found in your workspace.");

  if (!allowedTransitions[ticket.status as SimulationTicket["status"]]?.includes(nextStatus)) {
    throw new Error("That status transition is not allowed. Move through the workflow in order.");
  }

  if (nextStatus === "code_review") {
    const { data: evidence } = await supabase.from("simulation_ticket_activity").select("activity_type").eq("ticket_id", ticketId);
    const kinds = new Set((evidence ?? []).map((item) => item.activity_type));
    if (!kinds.has("investigation_note") || !kinds.has("code_submission")) throw new Error("Before code review, save an investigation note and a SQL/Python code submission.");
  }
  if (nextStatus === "qa") {
    const { data: reviews } = await supabase.from("simulation_ticket_activity").select("body").eq("ticket_id", ticketId).eq("activity_type", "code_review").order("created_at", { ascending: false }).limit(1);
    if (!reviews?.[0]?.body.includes("REVIEW APPROVED")) throw new Error("Complete and pass the simulated code review before moving to QA.");
  }
  if (nextStatus === "done") {
    const { data: qa } = await supabase.from("simulation_ticket_activity").select("body").eq("ticket_id", ticketId).eq("activity_type", "qa_result").order("created_at", { ascending: false }).limit(1);
    if (!qa?.[0]?.body.includes("QA PASSED")) throw new Error("Complete all QA checks and record a passing result before closing this ticket.");
  }

  if (nextStatus === "done") {
    const activityCode = "nexora_ticket_" + ticketId;
    const { data: existingAttempt, error: attemptLookupError } = await supabase.from("learning_world_attempts")
      .select("id").eq("user_id", user.id).eq("world_code", "job_simulator").eq("activity_code", activityCode).maybeSingle();
    if (attemptLookupError) throw new Error("Could not check the Learning World evidence record: " + attemptLookupError.message);
    if (!existingAttempt) {
      const { data: evidence, error: evidenceError } = await supabase.from("simulation_ticket_activity")
        .select("activity_type,body,language,code,created_at").eq("ticket_id", ticketId).order("created_at", { ascending: true });
      if (evidenceError) throw new Error("Could not gather ticket evidence for assessment.");
      const { error: attemptError } = await supabase.from("learning_world_attempts").insert({
        user_id: user.id,
        world_code: "job_simulator",
        activity_code: activityCode,
        mode: "assessment",
        difficulty: "foundation",
        response: {
          source: "nexora_enterprise_simulation",
          ticket_key: "NEX-001",
          ticket_id: ticketId,
          title: "Resolve failed shipment ingestion pipeline",
          evidence: evidence ?? [],
          qa_checks: ["source_schema_change", "backward_compatible_schema", "idempotent_recovery", "row_count_and_duplicate_validation"],
          submitted_for_admin_assessment: true
        },
        status: "submitted",
        feedback: "Submitted from Nexora. Awaiting academy assessment; no automatic Skill Passport credit has been awarded."
      });
      if (attemptError) throw new Error("Could not submit the completed ticket to Job Simulator assessment: " + attemptError.message);
    }
  }

  const { data: updated, error: updateError } = await supabase.from("simulation_tickets")
    .update({ status: nextStatus, updated_at: new Date().toISOString() })
    .eq("id", ticketId)
    .select("id,workspace_id,ticket_key,title,description,priority,status,acceptance_criteria,updated_at")
    .single();

  if (updateError || !updated) throw new Error("Could not update the assignment.");
  revalidatePath("/worlds");
  return updated as SimulationTicket;
}


export type TicketActivity = {
  id: string;
  activity_type: "comment" | "investigation_note" | "code_submission" | "code_review" | "qa_result";
  body: string;
  language: string | null;
  code: string | null;
  created_at: string;
};

export async function loadTicketActivity(ticketId: string): Promise<TicketActivity[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in to view ticket activity.");
  const { data, error } = await supabase.from("simulation_ticket_activity")
    .select("id,activity_type,body,language,code,created_at")
    .eq("ticket_id", ticketId).order("created_at", { ascending: false });
  if (error) throw new Error("Could not load ticket activity: " + error.message);
  return (data ?? []) as TicketActivity[];
}

export async function addTicketActivity(input: {
  ticketId: string;
  activityType: TicketActivity["activity_type"];
  body: string;
  language?: string;
  code?: string;
}) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Sign in to submit ticket evidence.");
  const body = input.body.trim();
  const code = (input.code ?? "").trim();
  if (!input.ticketId || (!body && !code)) throw new Error("Add a note or code before saving.");
  if (body.length > 12000 || code.length > 30000) throw new Error("Your submission is too large.");
  const allowed = ["comment", "investigation_note", "code_submission"].includes(input.activityType);
  if (!allowed) throw new Error("Invalid activity type.");
  const { data: ticket, error: ticketError } = await supabase.from("simulation_tickets")
    .select("id,workspace_id").eq("id", input.ticketId).single();
  if (ticketError || !ticket) throw new Error("Ticket not found in your workspace.");
  const { error } = await supabase.from("simulation_ticket_activity").insert({
    ticket_id: ticket.id, workspace_id: ticket.workspace_id, user_id: user.id,
    activity_type: input.activityType, body, language: input.language ?? null, code: code || null
  });
  if (error) throw new Error("Could not save ticket evidence: " + error.message);
  revalidatePath("/worlds/workspace");
  return { success: true };
}


export async function runTicketCodeReview(ticketId: string) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Sign in to run the code review.");
  const { data: ticket, error } = await supabase.from("simulation_tickets").select("id,workspace_id,status").eq("id", ticketId).single();
  if (error || !ticket || ticket.status !== "code_review") throw new Error("This ticket is not in Code Review.");
  const { data: items, error: evidenceError } = await supabase.from("simulation_ticket_activity")
    .select("activity_type,body,code,language").eq("ticket_id", ticketId)
    .in("activity_type", ["investigation_note", "code_submission"]).order("created_at", { ascending: false });
  if (evidenceError) throw new Error("Could not inspect submitted evidence.");
  const note = items?.find((item) => item.activity_type === "investigation_note");
  const submission = items?.find((item) => item.activity_type === "code_submission");
  if (!note || !submission?.code) throw new Error("Add an investigation note and code submission before review.");
  const code = submission.code.trim();
  const checks = [
    { label: "Submission is present and readable", passed: code.length >= 20 },
    { label: "Implementation is not an empty or placeholder snippet", passed: !/TODO|your code here|implement me|hello world/i.test(code) },
    { label: "Investigation rationale is documented", passed: note.body.trim().length >= 40 },
  ];
  const passed = checks.filter((item) => item.passed).length;
  const approved = passed === checks.length;
  const feedback = [
    approved ? "REVIEW APPROVED" : "CHANGES REQUESTED",
    "Simulated reviewer assessment (static checks only; code was not executed).",
    ...checks.map((item) => (item.passed ? "PASS" : "ACTION") + " · " + item.label),
    approved
      ? "Reviewer note: Evidence is complete enough to proceed to QA. Verify schema compatibility, idempotency and duplicate handling in the QA checklist."
      : "Reviewer note: Improve the investigation rationale and/or replace placeholder code, then submit an updated version for another review."
  ].join("\n");
  const { error: insertError } = await supabase.from("simulation_ticket_activity").insert({
    ticket_id: ticket.id, workspace_id: ticket.workspace_id, user_id: user.id,
    activity_type: "code_review", body: feedback
  });
  if (insertError) throw new Error("Could not save code review feedback: " + insertError.message);
  if (approved) {
    const { error: updateError } = await supabase.from("simulation_tickets").update({ status: "qa", updated_at: new Date().toISOString() }).eq("id", ticketId);
    if (updateError) throw new Error("Review saved, but ticket status could not be advanced.");
  }
  revalidatePath("/worlds/workspace");
  return { approved, feedback };
}

export async function recordTicketQaResult(ticketId: string, checks: boolean[]) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Sign in to record QA results.");
  if (checks.length !== 4) throw new Error("All four QA checks are required.");
  const { data: ticket, error } = await supabase.from("simulation_tickets").select("id,workspace_id,status").eq("id", ticketId).single();
  if (error || !ticket || ticket.status !== "qa") throw new Error("This ticket is not in QA.");
  const labels = [
    "Source schema change and delivery_zone are accounted for",
    "Schema evolution remains backward-compatible",
    "Recovery is idempotent and prevents duplicate shipment events",
    "Row counts and duplicate records are validated"
  ];
  const passed = checks.every(Boolean);
  const body = [
    passed ? "QA PASSED" : "QA FAILED",
    "Learner-recorded QA checklist (training simulation; no external pipeline was executed).",
    ...labels.map((label, index) => (checks[index] ? "PASS" : "NOT VERIFIED") + " · " + label)
  ].join("\n");
  const { error: insertError } = await supabase.from("simulation_ticket_activity").insert({
    ticket_id: ticket.id, workspace_id: ticket.workspace_id, user_id: user.id,
    activity_type: "qa_result", body
  });
  if (insertError) throw new Error("Could not save QA result: " + insertError.message);
  revalidatePath("/worlds/workspace");
  return { passed, body };
}
