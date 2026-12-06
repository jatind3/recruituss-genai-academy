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
  const normalizedTicket = ticket
    ? {
        ...ticket,
        acceptance_criteria: Array.isArray(ticket.acceptance_criteria) ? ticket.acceptance_criteria : [],
      } as SimulationTicket
    : null;
  return { workspace, ticket: normalizedTicket, authenticated: true, assessment };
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


export type IncidentActivity = {
  id: string; activity_type: "incident_log" | "recovery_action" | "colleague_message";
  actor_role: string | null; body: string; payload: Record<string, unknown>; created_at: string;
};
const shipmentDataset = [
 {shipment_id:"SHP-804921",event_id:"EVT-9001841",source_version:"v2",status:"IN_TRANSIT",origin:"DFW",destination:"ATL",delivery_zone:"SOUTH-EAST",event_time:"2026-12-01T22:14:08Z",ingest_batch:"B-20261201-2200"},
 {shipment_id:"SHP-804922",event_id:"EVT-9001842",source_version:"v2",status:"OUT_FOR_DELIVERY",origin:"ORD",destination:"MKE",delivery_zone:"GREAT-LAKES",event_time:"2026-12-01T22:16:41Z",ingest_batch:"B-20261201-2200"},
 {shipment_id:"SHP-804923",event_id:"EVT-9001843",source_version:"v2",status:"DELIVERED",origin:"LAX",destination:"PHX",delivery_zone:"SOUTH-WEST",event_time:"2026-12-01T22:18:12Z",ingest_batch:"B-20261201-2200"},
 {shipment_id:"SHP-804924",event_id:"EVT-9001844",source_version:"v1",status:"IN_TRANSIT",origin:"JFK",destination:"BOS",delivery_zone:null,event_time:"2026-12-01T22:19:03Z",ingest_batch:"B-20261201-2200"},
 {shipment_id:"SHP-804925",event_id:"EVT-9001845",source_version:"v2",status:"PICKED_UP",origin:"SEA",destination:"PDX",delivery_zone:"PACIFIC-NORTHWEST",event_time:"2026-12-01T22:20:55Z",ingest_batch:"B-20261201-2200"},
 {shipment_id:"SHP-804926",event_id:"EVT-9001846",source_version:"v2",status:"IN_TRANSIT",origin:"DEN",destination:"SLC",delivery_zone:"MOUNTAIN",event_time:"2026-12-01T22:23:19Z",ingest_batch:"B-20261201-2200"}
];
const incidentLogSeed = [
 ["ERROR","ADF","Pipeline PL-SHIPMENT-INGEST failed: sink write rejected because incoming schema contains unmapped column delivery_zone."],
 ["WARN","AUTOLOADER","Auto Loader detected schema drift in /landing/shipments/batch_date=2026-12-01; rescuedData contains delivery_zone for 1,842 records."],
 ["ERROR","DATABRICKS","AnalysisException: DELTA_SCHEMA_MISMATCH. Target bronze.shipment_events does not contain source column delivery_zone."],
 ["INFO","CHECKPOINT","Last committed source offset: kafka.shipment.events partition 0 offset 918240; partition 1 offset 774120."],
 ["WARN","DATABRICKS","Micro-batch 20261201-2200 was retried twice. No successful Delta commit recorded for this batch."],
 ["INFO","DELTA","Target table version 418 is the last known good commit. Preserve checkpoint and batch identity during recovery."],
 ["ERROR","ADF","Downstream silver shipment merge skipped because Bronze ingestion dependency failed."],
 ["INFO","MONITOR","Expected batch rows: 1,842 | committed rows: 0 | duplicate event IDs in source sample: 2."],
 ["WARN","SOURCE","Source contract v2 adds nullable delivery_zone STRING; v1 producers may omit the field during rollout."],
 ["INFO","INCIDENT","Incident INC-2026-1201 opened. Severity SEV-2. On-call data platform team notified."]
] as const;

async function getNexoraIncidentContext(ticketId?: string) {
 const supabase=await createClient();
 const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user) throw new Error("Sign in to enter the incident room.");
 const {data:workspace,error:workspaceError}=await supabase.from("simulation_workspaces").select("id,company_name,manager_name,role_title").eq("user_id",user.id).single();
 if(workspaceError||!workspace) throw new Error("Your Nexora workspace could not be found.");
 let query=supabase.from("simulation_tickets").select("id,workspace_id,ticket_key,title,description,status,acceptance_criteria").eq("workspace_id",workspace.id);
 query=ticketId?query.eq("id",ticketId):query.eq("ticket_key","NEX-001");
 const {data:ticket,error:ticketError}=await query.single();
 if(ticketError||!ticket) throw new Error("The incident's linked ticket could not be found.");
 return {supabase,user,workspace,ticket};
}

export async function loadNexoraIncidentRoom(ticketId?: string) {
 const {supabase,user,workspace,ticket}=await getNexoraIncidentContext(ticketId);
 const {data:existing,error}=await supabase.from("simulation_incident_activity").select("id,activity_type,actor_role,body,payload,created_at").eq("ticket_id",ticket.id).order("created_at",{ascending:true});
 if(error) throw new Error("Could not load incident timeline: "+error.message);
 let activities=(existing??[]) as IncidentActivity[];
 if(!activities.some(item=>item.activity_type==="incident_log")){
  const now=Date.now();
  const seedRows=incidentLogSeed.map((entry,index)=>({workspace_id:workspace.id,ticket_id:ticket.id,user_id:user.id,activity_type:"incident_log",actor_role:"system",body:entry[2],payload:{severity:entry[0],source:entry[1],simulated:true},created_at:new Date(now-(incidentLogSeed.length-index)*60000).toISOString()}));
  const {error:seedError}=await supabase.from("simulation_incident_activity").insert(seedRows);
  if(seedError) throw new Error("Could not initialize the incident log: "+seedError.message);
  const {data:seeded}=await supabase.from("simulation_incident_activity").select("id,activity_type,actor_role,body,payload,created_at").eq("ticket_id",ticket.id).order("created_at",{ascending:true});
  activities=(seeded??[]) as IncidentActivity[];
 }
 const actions=activities.filter(item=>item.activity_type==="recovery_action");
 const completed=new Set(actions.map(item=>String(item.payload.action??"")));
 return {workspace,ticket,activities,dataset:shipmentDataset,recovery:{inspected:completed.has("inspect_schema"),schema_evolved:completed.has("enable_schema_evolution"),replayed:completed.has("replay_incremental_batch"),validated:completed.has("deduplicate_and_validate")}};
}

export async function runNexoraRecoveryExercise(ticketId:string,action:string) {
 const allowed=["inspect_schema","enable_schema_evolution","replay_incremental_batch","deduplicate_and_validate"];
 if(!allowed.includes(action)) throw new Error("Unknown recovery exercise.");
 const {supabase,user,workspace,ticket}=await getNexoraIncidentContext(ticketId);
 const {data:previous,error}=await supabase.from("simulation_incident_activity").select("payload").eq("ticket_id",ticket.id).eq("activity_type","recovery_action");
 if(error) throw new Error("Could not check recovery progress.");
 const done=new Set((previous??[]).map(item=>String(item.payload?.action??"")));
 const prerequisites:Record<string,string[]>={inspect_schema:[],enable_schema_evolution:["inspect_schema"],replay_incremental_batch:["inspect_schema","enable_schema_evolution"],deduplicate_and_validate:["inspect_schema","enable_schema_evolution","replay_incremental_batch"]};
 if(done.has(action)) return {success:true,message:"This recovery step is already recorded. The exercise is idempotent."};
 if(!prerequisites[action].every(required=>done.has(required))) throw new Error("Complete the previous recovery step first.");
 const steps:Record<string,{title:string;detail:string;output:Record<string,unknown>}> = {
  inspect_schema:{title:"Source-to-target schema inspection completed",detail:"Detected source contract v2 adds nullable delivery_zone STRING. Bronze Delta target is still on schema version 418 and has no delivery_zone column. v1 producers may omit it, so the target contract must remain nullable.",output:{source_version:"v2",added_column:"delivery_zone STRING NULLABLE",target_version:418,compatibility:"backward-compatible nullable column"}},
  enable_schema_evolution:{title:"Backward-compatible schema evolution configured",detail:"Configured the simulated Bronze write to merge the nullable delivery_zone column while retaining rescued data and the existing checkpoint. Silver consumers must tolerate null for v1 events.",output:{merge_schema:true,rescued_data_preserved:true,checkpoint_reset:false,silver_null_handling:true}},
  replay_incremental_batch:{title:"Failed incremental batch replayed",detail:"Replayed batch B-20261201-2200 from the last committed source offsets using event_id as the idempotency key. The simulation produced 1,842 accepted rows and retained the prior checkpoint boundary.",output:{batch_id:"B-20261201-2200",input_rows:1842,accepted_rows:1842,checkpoint_reset:false,idempotency_key:"event_id"}},
  deduplicate_and_validate:{title:"Deduplication and reconciliation checks passed",detail:"Removed 2 repeated event_id values from the replay set. Final unique event rows: 1,840. Bronze count reconciles to the deduplicated batch and no duplicate event IDs remain in the simulated output.",output:{input_rows:1842,duplicate_event_ids:2,deduplicated_rows:2,final_unique_rows:1840,duplicate_count_after:0,validation:"PASS"}}
 };
 const step=steps[action];
 const {error:insertError}=await supabase.from("simulation_incident_activity").insert({workspace_id:workspace.id,ticket_id:ticket.id,user_id:user.id,activity_type:"recovery_action",actor_role:"learner",body:step.title+"\n"+step.detail,payload:{action,...step.output,simulated:true}});
 if(insertError) throw new Error("Could not save recovery evidence: "+insertError.message);
 revalidatePath("/worlds/workspace/incident-room");
 return {success:true,message:step.title,detail:step.detail,output:step.output};
}

export async function askNexoraColleague(ticketId:string,role:string,prompt:string) {
 const roles=["manager","senior_engineer","code_reviewer","qa_engineer"];
 const question=prompt.trim();
 if(!roles.includes(role)) throw new Error("Choose a valid Nexora colleague.");
 if(!question||question.length>2000) throw new Error("Enter a question up to 2,000 characters.");
 const {supabase,user,workspace,ticket}=await getNexoraIncidentContext(ticketId);
 const {data:rows,error}=await supabase.from("simulation_incident_activity").select("activity_type,actor_role,body,payload").eq("ticket_id",ticket.id).order("created_at",{ascending:true});
 if(error) throw new Error("Could not load shared incident context.");
 const activities=rows??[];
 const actions=activities.filter(item=>item.activity_type==="recovery_action");
 const completed=new Set(actions.map(item=>String(item.payload?.action??"")));
 const notes=await supabase.from("simulation_ticket_activity").select("activity_type,body,code,language").eq("ticket_id",ticket.id).order("created_at",{ascending:false}).limit(8);
 const latestNote=notes.data?.find(item=>item.activity_type==="investigation_note");
 const latestCode=notes.data?.find(item=>item.activity_type==="code_submission");
 const state="Ticket "+ticket.ticket_key+" is "+ticket.status+". Incident INC-2026-1201: delivery_zone was added in source v2, causing a Delta schema mismatch. The last good Delta commit is v418; checkpoint must not be reset. Batch B-20261201-2200 has 1,842 input rows and 2 duplicate event IDs. Recovery steps completed: "+([...completed].join(", ")||"none")+". Learner investigation: "+(latestNote?.body??"not submitted")+". Latest code language: "+(latestCode?.language??"not submitted")+".";
 const lower=question.toLowerCase();
 const responses:Record<string,string>={
  manager:"Hi, I'm Sarah Johnson, Engineering Manager.\n\nMy direction: keep this incident evidence-led. First confirm the source contract change, then propose a backward-compatible nullable column. Do not reset the checkpoint or overwrite the last good Delta version.\n\nCurrent context: "+state+"\n\nYour next deliverable should be a short root-cause summary, the recovery sequence, and row-count/duplicate validation evidence. Bring me the evidence before declaring recovery complete.",
  senior_engineer:"I'm your Senior Data Engineer.\n\nTechnical diagnosis: this is source/target schema contract drift, not evidence of corrupt historical data. Add delivery_zone as nullable STRING, enable controlled schema evolution for the Bronze write, preserve rescued data, and keep the existing streaming checkpoint. Replay the failed batch with event_id as the idempotency key.\n\nCurrent context: "+state+"\n\nAvoid a checkpoint reset: it can reprocess already committed offsets and create duplicates. Reconcile source count, accepted count, unique event_id count and Delta commit version after replay.",
  code_reviewer:"I'm the Code Reviewer.\n\nReview focus: deterministic event_id deduplication, explicit nullable delivery_zone handling for v1/v2 producers, schema evolution at the Bronze boundary, and no destructive checkpoint reset. Your current evidence: "+(latestCode?.code?"a code submission exists ("+latestCode.language+")":"no code submission yet")+".\n\nCurrent context: "+state+"\n\nInclude a repeatable merge/upsert condition and tests for duplicate event IDs, null delivery_zone, and replaying the same batch twice. This is guidance; no submitted code has been executed.",
  qa_engineer:"I'm the QA Engineer.\n\nI need four proofs: (1) v1 records without delivery_zone still load, (2) v2 records with delivery_zone load, (3) replaying batch B-20261201-2200 twice does not increase unique event counts, and (4) 1,842 input rows reconcile to 1,840 unique events after removing 2 duplicates.\n\nCurrent context: "+state+"\n\n"+(completed.has("deduplicate_and_validate")?"The simulated recovery checklist records a passing deduplication result. Attach query output or test evidence before final sign-off.":"The recovery exercise has not yet recorded final deduplication validation.")
 };
 let response=responses[role];
 if(lower.includes("schema")) response+="\n\nSchema guidance: delivery_zone STRING (nullable). Preserve unknown fields in rescued data during rollout; do not make the new field NOT NULL until all producers have migrated.";
 if(lower.includes("duplicate")||lower.includes("idempot")) response+="\n\nIdempotency pattern: deduplicate by stable event_id, then MERGE on target.event_id = source.event_id. Replaying the same batch should update or ignore the same event key, not insert a second row.";
 const {error:insertError}=await supabase.from("simulation_incident_activity").insert({workspace_id:workspace.id,ticket_id:ticket.id,user_id:user.id,activity_type:"colleague_message",actor_role:role,body:response,payload:{prompt:question,response,ticket_status:ticket.status,context_source:"NEX-001 + incident timeline + learner evidence",simulated_colleague:true}});
 if(insertError) throw new Error("Could not save colleague conversation: "+insertError.message);
 revalidatePath("/worlds/workspace/incident-room");
 return {role,prompt:question,response};
}


export async function loadNexoraCareerPassport() {
 const supabase=await createClient();
 const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user) throw new Error("Sign in to view your Work Passport.");
 const {data:workspace,error:workspaceError}=await supabase.from("simulation_workspaces").select("id,company_name,role_title,manager_name").eq("user_id",user.id).single();
 if(workspaceError||!workspace) throw new Error("Your Nexora workspace could not be found.");
 const {data:ticket,error:ticketError}=await supabase.from("simulation_tickets").select("id,ticket_key,title,status,updated_at").eq("workspace_id",workspace.id).eq("ticket_key","NEX-001").single();
 if(ticketError||!ticket) throw new Error("Your linked Nexora ticket could not be found.");
 const [attempts,mastery,activities,reviews]=await Promise.all([
  supabase.from("learning_world_attempts").select("id,world_code,activity_code,status,score,max_score,feedback,submitted_at,graded_at").eq("user_id",user.id).order("submitted_at",{ascending:false}).limit(30),
  supabase.from("learner_skill_mastery").select("skill_code,skill_name,mastery_score,mastery_level,evidence_count,next_recommendation,last_assessed_at").eq("user_id",user.id).order("updated_at",{ascending:false}).limit(50),
  supabase.from("simulation_ticket_activity").select("id,activity_type,body,created_at").eq("ticket_id",ticket.id).order("created_at",{ascending:false}),
  supabase.from("simulation_performance_reviews").select("id,period_code,self_reflection,manager_feedback,strengths,focus_areas,status,created_at").eq("ticket_id",ticket.id).order("created_at",{ascending:false})
 ]);
 for(const result of [attempts,mastery,activities,reviews]) if(result.error) throw new Error("Could not load Work Passport evidence: "+result.error.message);
 const incident=await supabase.from("simulation_incident_activity").select("id,activity_type,actor_role,body,payload,created_at").eq("ticket_id",ticket.id).order("created_at",{ascending:false});
 if(incident.error) throw new Error("Could not load incident evidence: "+incident.error.message);
 return {workspace,ticket,attempts:attempts.data??[],mastery:mastery.data??[],activities:activities.data??[],incident:incident.data??[],reviews:reviews.data??[]};
}

export async function submitNexoraPerformanceReview(period:string,reflection:string) {
 const allowed=["30_day","60_day","90_day"];
 const text=reflection.trim();
 if(!allowed.includes(period)) throw new Error("Choose a valid review period.");
 if(text.length<20||text.length>5000) throw new Error("Write a reflection between 20 and 5,000 characters.");
 const {supabase,user,workspace,ticket}=await getNexoraIncidentContext();
 const [ticketEvidence,incidentEvidence,assessment]=await Promise.all([
  supabase.from("simulation_ticket_activity").select("activity_type").eq("ticket_id",ticket.id),
  supabase.from("simulation_incident_activity").select("activity_type,payload").eq("ticket_id",ticket.id),
  supabase.from("learning_world_attempts").select("id,status").eq("user_id",user.id).eq("world_code","job_simulator").eq("activity_code","nexora_ticket_"+ticket.id).order("submitted_at",{ascending:false}).limit(1).maybeSingle()
 ]);
 if(ticketEvidence.error||incidentEvidence.error||assessment.error) throw new Error("Could not assemble your review evidence.");
 const kinds=new Set((ticketEvidence.data??[]).map(x=>x.activity_type));
 const recovery=new Set((incidentEvidence.data??[]).filter(x=>x.activity_type==="recovery_action").map(x=>String(x.payload?.action??"")));
 const strengths:string[]=[];
 const focus:string[]=[];
 if(kinds.has("investigation_note")) strengths.push("Documented an investigation and root-cause rationale");
 else focus.push("Add a structured investigation note with supporting evidence");
 if(kinds.has("code_submission")) strengths.push("Submitted a technical SQL/Python implementation");
 else focus.push("Submit a reproducible SQL/Python implementation");
 if(recovery.has("inspect_schema")&&recovery.has("enable_schema_evolution")) strengths.push("Identified schema drift and applied a backward-compatible evolution plan");
 else focus.push("Complete source-to-target schema analysis and compatibility planning");
 if(recovery.has("replay_incremental_batch")&&recovery.has("deduplicate_and_validate")) strengths.push("Completed simulated incremental replay and duplicate reconciliation");
 else focus.push("Complete replay, idempotency and row-count reconciliation exercises");
 if(assessment.data?.status==="graded") strengths.push("Has a graded Job Simulator assessment on record");
 else focus.push("Obtain an authorized academy assessment before claiming verified mastery");
 if(ticket.status!=="done") focus.push("Move NEX-001 through code review, QA and completion");
 const feedback="Simulated manager review by "+workspace.manager_name+". This is formative training feedback, not an employment performance rating. Evidence reviewed: "+kinds.size+" ticket activity types, "+recovery.size+" recovery exercise steps, ticket status "+ticket.status+", assessment "+(assessment.data?.status??"not submitted")+". "+(strengths.length?"Strengths: "+strengths.join("; ")+". ":"")+(focus.length?"Development priorities: "+focus.join("; ")+".":"All configured evidence checkpoints are present; continue gathering independently verified assessment results.");
 const {data,error}=await supabase.from("simulation_performance_reviews").insert({workspace_id:workspace.id,ticket_id:ticket.id,user_id:user.id,period_code:period,self_reflection:text,manager_feedback:feedback,strengths,focus_areas:focus,status:"manager_reviewed"}).select("id,period_code,self_reflection,manager_feedback,strengths,focus_areas,status,created_at").single();
 if(error) throw new Error(error.code==="23505"?"A review for this period has already been submitted.":"Could not save performance review: "+error.message);
 revalidatePath("/worlds/workspace/career");
 return data;
}
