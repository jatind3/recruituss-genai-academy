"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Building2, CheckCircle2, ChevronRight, CircleDot, Clock3, Code2, GitPullRequest, ListTodo, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { loadSimulationWorkspace, moveSimulationTicket, type SimulationTicket, type SimulationWorkspace } from "../workspace-actions";

const columns: { key: SimulationTicket["status"]; label: string; icon: typeof CircleDot }[] = [
  { key: "backlog", label: "Backlog", icon: ListTodo },
  { key: "todo", label: "To Do", icon: Clock3 },
  { key: "in_progress", label: "In Progress", icon: CircleDot },
  { key: "code_review", label: "Code Review", icon: GitPullRequest },
  { key: "qa", label: "QA", icon: ShieldCheck },
  { key: "done", label: "Done", icon: CheckCircle2 }
];

const nextAction: Partial<Record<SimulationTicket["status"], { status: SimulationTicket["status"]; label: string }>> = {
  backlog: { status: "todo", label: "Start assignment" },
  todo: { status: "in_progress", label: "Start working" },
  in_progress: { status: "code_review", label: "Submit for code review" },
  code_review: { status: "qa", label: "Approve review · Send to QA" },
  qa: { status: "done", label: "Pass QA · Complete ticket" }
};

export default function NexoraWorkspacePage() {
  const [workspace, setWorkspace] = useState<SimulationWorkspace | null>(null);
  const [ticket, setTicket] = useState<SimulationTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const result = await loadSimulationWorkspace();
      setWorkspace(result.workspace);
      setTicket(result.ticket);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the company workspace.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void refresh(); }, []);

  async function advance() {
    if (!ticket || !nextAction[ticket.status]) return;
    setMoving(true);
    setError("");
    try {
      const updated = await moveSimulationTicket(ticket.id, nextAction[ticket.status]!.status);
      setTicket(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update the ticket.");
    } finally {
      setMoving(false);
    }
  }

  const activeColumn = ticket ? columns.findIndex(c => c.key === ticket.status) : -1;

  return <main className="ambient min-h-screen text-[#F8F7FC]">
    <div className="pointer-events-none fixed inset-0 animated-grid opacity-50" />
    <div className="relative mx-auto max-w-[1500px] px-4 py-6 md:px-8 md:py-9">
      <a href="/worlds" className="mb-7 inline-flex items-center gap-2 text-xs text-[#a99fbb] hover:text-white"><ArrowLeft size={14}/> Back to Learning Worlds</a>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.22em] text-violet-300"><Building2 size={14}/> RecruitUSS · Enterprise work simulation</div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Welcome to <span className="gradient-text">Nexora.</span></h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#a99fbb]">Your first simulated engineering workplace. Own a ticket, investigate the system and move work through the delivery lifecycle.</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[.06] px-3 py-2 text-[10px] text-amber-100"><ShieldCheck size={14}/> Fictional company · Training environment</div>
      </div>

      {loading && <div className="glass flex items-center gap-3 rounded-2xl p-8 text-sm text-[#b6acc6]"><Loader2 className="animate-spin" size={18}/> Preparing your company workspace…</div>}
      {!loading && error && <div className="glass rounded-2xl p-6"><p className="text-sm text-rose-200">{error}</p><button onClick={() => void refresh()} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-500 px-4 py-2 text-xs font-semibold"><RefreshCw size={13}/> Try again</button></div>}

      {!loading && workspace && ticket && <>
        <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Company", workspace.company_name],
            ["Your role", workspace.role_title],
            ["Department", workspace.department],
            ["Reporting manager", workspace.manager_name]
          ].map(([label, value]) => <div key={label} className="glass rounded-2xl p-4"><div className="text-[9px] font-bold uppercase tracking-[.18em] text-[#857b98]">{label}</div><div className="mt-2 text-sm font-semibold">{value}</div></div>)}
        </div>

        <div className="glass mb-6 rounded-2xl p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><div className="text-[9px] font-bold uppercase tracking-[.18em] text-violet-300">Assigned project</div><h2 className="mt-2 text-lg font-semibold">{workspace.project_name}</h2><p className="mt-1 text-[11px] text-[#958ba5]">Data & AI · Sprint 01 · Shipment ingestion reliability</p></div>
            <div className="rounded-xl border border-emerald-300/15 bg-emerald-300/[.06] px-3 py-2 text-[10px] text-emerald-200">Workspace saved to your account</div>
          </div>
        </div>

        <section className="glass rounded-[26px] p-5 md:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-violet-300"><ListTodo size={14}/> Engineering delivery board</div><h2 className="mt-2 text-xl font-semibold">My Jira assignments</h2></div>
            <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-[#a99fbb]">Sprint 01 · 1 assigned ticket</span>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
            {columns.map((column, index) => { const Icon = column.icon; const current = ticket.status === column.key; return <div key={column.key} className={"rounded-xl border p-3 "+(current?"border-violet-300/35 bg-violet-500/10":"border-white/[.07] bg-white/[.02]")}><div className="flex items-center gap-2 text-[10px] text-[#a99fbb]"><Icon size={13}/>{column.label}</div><div className="mt-2 text-lg font-semibold">{current?"1":"0"}</div><div className="mt-1 text-[9px] text-[#746b83]">{index < activeColumn ? "Stage passed" : current ? "Current stage" : "No tickets"}</div></div>; })}
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
            <article className="rounded-2xl border border-violet-300/15 bg-[#151120]/80 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[10px] font-bold tracking-[.16em] text-violet-300">{ticket.ticket_key} · DATA ENGINEERING</span><span className="rounded-full bg-amber-400/10 px-3 py-1 text-[9px] text-amber-100">Priority · {ticket.priority}</span></div>
              <h3 className="mt-4 text-lg font-semibold">{ticket.title}</h3>
              <p className="mt-3 text-xs leading-6 text-[#b6acc6]">{ticket.description}</p>
              <div className="mt-5 border-t border-white/[.08] pt-4">
                <div className="text-[10px] font-bold uppercase tracking-[.16em] text-[#958ba5]">Acceptance criteria</div>
                <ul className="mt-3 space-y-3">{ticket.acceptance_criteria.map((item, i) => <li key={i} className="flex items-start gap-2 text-[11px] leading-5 text-[#c9bfd7]"><span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border border-violet-300/30 text-[9px] text-violet-200">{i+1}</span>{item}</li>)}</ul>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.08] pt-4">
                <span className="text-[10px] text-[#857b98]">Current status: <strong className="text-violet-200">{columns.find(c=>c.key===ticket.status)?.label}</strong></span>
                {nextAction[ticket.status] ? <button disabled={moving} onClick={() => void advance()} className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-[11px] font-semibold disabled:opacity-50">{moving?"Updating…":nextAction[ticket.status]!.label}<ChevronRight size={14}/></button> : <span className="inline-flex items-center gap-2 text-xs text-emerald-200"><CheckCircle2 size={15}/> Ticket completed</span>}
              </div>
            </article>
            <aside className="space-y-4">
              <div className="rounded-2xl border border-white/[.08] bg-white/[.025] p-4"><div className="flex items-center gap-2 text-xs font-semibold"><Building2 size={14} className="text-violet-300"/> Your manager</div><div className="mt-3 text-sm font-semibold">{workspace.manager_name}</div><p className="mt-1 text-[10px] leading-5 text-[#958ba5]">Engineering Manager · Data & AI</p><p className="mt-3 rounded-lg bg-violet-500/[.07] p-3 text-[11px] leading-5 text-[#c5b8d9]">“Welcome aboard. Start by understanding why the ingestion pipeline failed. Share the evidence behind your diagnosis before proposing a recovery.”</p><span className="mt-3 inline-block text-[9px] text-[#786f87]">Curated manager briefing · AI chat not connected yet</span></div>
              <div className="rounded-2xl border border-cyan-300/10 bg-cyan-500/[.035] p-4"><div className="flex items-center gap-2 text-xs font-semibold text-cyan-100"><Code2 size={14}/> Developer Studio</div><p className="mt-2 text-[10px] leading-5 text-[#9d92b0]">Use your existing Learning Worlds SQL and Python practice environments to investigate this assignment.</p><a href="/worlds" className="mt-3 inline-flex items-center gap-2 text-[10px] font-semibold text-cyan-200">Open Learning Worlds <ChevronRight size={12}/></a></div>
            </aside>
          </div>
        </section>
      </>}
      <div className="mt-8 flex items-center justify-between border-t border-white/[.07] pt-5 text-[9px] text-[#756b85]"><span>RecruitUSS · Nexora simulated engineering workplace</span><span>Learn · Investigate · Deliver</span></div>
    </div>
  </main>;
}
