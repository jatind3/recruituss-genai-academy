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

export async function loadSimulationWorkspace(): Promise<{ workspace: SimulationWorkspace; ticket: SimulationTicket }> {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Sign in to enter your company workspace.");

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

  return { workspace, ticket: ticket as SimulationTicket };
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
