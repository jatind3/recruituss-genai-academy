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

export async function loadSimulationWorkspace(): Promise<{ workspace: SimulationWorkspace | null; ticket: SimulationTicket | null; authenticated: boolean }> {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { workspace: null, ticket: null, authenticated: false };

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

  return { workspace, ticket: ticket as SimulationTicket, authenticated: true };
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
