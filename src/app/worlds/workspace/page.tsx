"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Building2, CheckCircle2, ChevronRight, CircleDot, Clock3, Code2, GitPullRequest, ListTodo, Loader2, RefreshCw, ShieldCheck, MessageSquare, FileText } from "lucide-react";
import { loadSimulationWorkspace, moveSimulationTicket, loadTicketActivity, addTicketActivity, runTicketCodeReview, recordTicketQaResult, type TicketActivity, type SimulationTicket, type SimulationWorkspace } from "../workspace-actions";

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
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [ticket, setTicket] = useState<SimulationTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState("");
  const [activities, setActivities] = useState<TicketActivity[]>([]);
  const [activityType, setActivityType] = useState<"comment" | "investigation_note" | "code_submission">("investigation_note");
  const [activityBody, setActivityBody] = useState("");
  const [activityCode, setActivityCode] = useState("");
  const [language, setLanguage] = useState("sql");
  const [savingActivity, setSavingActivity] = useState(false);
  const [qaChecks, setQaChecks] = useState([false, false, false, false]);
  const [assessment, setAssessment] = useState<{ id: string; status: string; feedback: string | null; score: number | null; max_score: number | null } | null>(null);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const result = await loadSimulationWorkspace();
      setAuthenticated(result.authenticated);
      setWorkspace(result.workspace);
      setTicket(result.ticket);
      setAssessment(result.assessment);
      if (result.authenticated && result.ticket) setActivities(await loadTicketActivity(result.ticket.id));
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
      if (ticket.status === "code_review") {
        const review = await runTicketCodeReview(ticket.id);
        setActivities(await loadTicketActivity(ticket.id));
        if (!review.approved) {
          setError("Code review requested changes. Read reviewer feedback in Work history, update your submission, and try again.");
          return;
        }
        const refreshed = await loadSimulationWorkspace();
        setTicket(refreshed.ticket);
        return;
      }
      if (ticket.status === "qa") {
        if (!qaChecks.every(Boolean)) throw new Error("Complete all four QA checks before closing the ticket.");
        await recordTicketQaResult(ticket.id, qaChecks);
        const updated = await moveSimulationTicket(ticket.id, "done");
        setTicket(updated);
        setActivities(await loadTicketActivity(ticket.id));
        const refreshed = await loadSimulationWorkspace();
        setAssessment(refreshed.assessment);
        return;
      }
      const updated = await moveSimulationTicket(ticket.id, nextAction[ticket.status]!.status);
      setTicket(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update the ticket.");
    } finally {
      setMoving(false);
    }
  }

  const activeColumn = ticket ? columns.findIndex(c => c.key === ticket.status) : -1;

  async function saveActivity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ticket) return;
    setSavingActivity(true); setError("");
    try {
      await addTicketActivity({ ticketId: ticket.id, activityType, body: activityBody, language: activityType === "code_submission" ? language : undefined, code: activityType === "code_submission" ? activityCode : undefined });
      setActivityBody(""); setActivityCode("");
      setActivities(await loadTicketActivity(ticket.id));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save your evidence."); }
    finally { setSavingActivity(false); }
  }

  return <main className="zone-nexora min-h-screen">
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

      {!loading && authenticated === false && <section className="glass rounded-2xl p-7 md:p-9">
        <div className="grid h-12 w-12 place-items-center rounded-xl border border-violet-300/20 bg-violet-500/10 text-violet-200"><ShieldCheck size={22}/></div>
        <h2 className="mt-5 text-xl font-semibold">Sign in to enter Nexora</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#a99fbb]">Your company workspace, assigned tickets and engineering evidence are private to your learner account. Sign in or create your RecruitUSS account to continue.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/login?next=%2Fworlds%2Fworkspace" className="rounded-xl bg-violet-500 px-5 py-3 text-xs font-semibold text-white">Sign in</a>
          <a href="/login?next=%2Fworlds%2Fworkspace" className="rounded-xl border border-white/10 px-5 py-3 text-xs font-semibold text-[#c9bfd7]">Create account</a>
        </div>
      </section>}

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
            <article className="nexora-ticket rounded-2xl border p-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[10px] font-bold tracking-[.16em] text-violet-300">{ticket.ticket_key} · DATA ENGINEERING</span><span className="rounded-full bg-amber-400/10 px-3 py-1 text-[9px] text-amber-100">Priority · {ticket.priority}</span></div>
              <h3 className="mt-4 text-lg font-semibold">{ticket.title}</h3>
              <p className="mt-3 text-xs leading-6 text-[#b6acc6]">{ticket.description}</p>
              <div className="mt-5 border-t border-white/[.08] pt-4">
                <div className="text-[10px] font-bold uppercase tracking-[.16em] text-[#958ba5]">Acceptance criteria</div>
                <ul className="mt-3 space-y-3">{(Array.isArray(ticket.acceptance_criteria) ? ticket.acceptance_criteria : []).map((item, i) => <li key={i} className="flex items-start gap-2 text-[11px] leading-5 text-[#c9bfd7]"><span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border border-violet-300/30 text-[9px] text-violet-200">{i+1}</span>{item}</li>)}</ul>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.08] pt-4">
                <span className="text-[10px] text-[#857b98]">Current status: <strong className="text-violet-200">{columns.find(c=>c.key===ticket.status)?.label}</strong></span>
                {nextAction[ticket.status] ? <button disabled={moving} onClick={() => void advance()} className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-[11px] font-semibold disabled:opacity-50">{moving?"Updating…":nextAction[ticket.status]!.label}<ChevronRight size={14}/></button> : <span className="inline-flex items-center gap-2 text-xs text-emerald-200"><CheckCircle2 size={15}/> Ticket completed</span>}
              </div>
            </article>
            <aside className="space-y-4">
              <div className="nexora-side-card rounded-2xl border p-4"><div className="flex items-center gap-2 text-xs font-semibold"><Building2 size={14} className="text-violet-300"/> Your manager</div><div className="mt-3 text-sm font-semibold">{workspace.manager_name}</div><p className="mt-1 text-[10px] leading-5 text-[#958ba5]">Engineering Manager · Data & AI</p><p className="mt-3 rounded-lg bg-violet-500/[.07] p-3 text-[11px] leading-5 text-[#c5b8d9]">“Welcome aboard. Start by understanding why the ingestion pipeline failed. Share the evidence behind your diagnosis before proposing a recovery.”</p><a href="/worlds/workspace/incident-room" className="mt-3 inline-flex items-center gap-2 text-[10px] font-semibold text-blue-700">Talk to Sarah and the engineering team <ChevronRight size={12}/></a></div>
              <div className="nexora-side-card nexora-studio rounded-2xl border p-4"><div className="flex items-center gap-2 text-xs font-semibold text-cyan-100"><Code2 size={14}/> Developer Studio</div><p className="mt-2 text-[10px] leading-5 text-[#9d92b0]">Use your existing Learning Worlds SQL and Python practice environments to investigate this assignment.</p><a href="/worlds/workspace/incident-room" className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-[10px] font-semibold text-white">Open Production Incident Room <ChevronRight size={12}/></a><a href="/worlds/workspace/career" className="mt-3 ml-3 inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-[10px] font-semibold text-blue-700">Career &amp; Work Passport <ChevronRight size={12}/></a><a href="/worlds" className="mt-3 ml-3 inline-flex items-center gap-2 text-[10px] font-semibold text-cyan-200">Open Learning Worlds <ChevronRight size={12}/></a></div>
            </aside>
          </div>
        </section>

        {ticket.status === "done" && <section className="glass mt-6 rounded-[26px] border border-emerald-200 p-5 md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-emerald-700"><CheckCircle2 size={14}/> Work submitted to Learning Worlds</div><h2 className="mt-2 text-lg font-semibold">Job Simulator assessment</h2><p className="mt-1 text-xs leading-5 text-[#627692]">Your ticket evidence has been packaged as a Job Simulator assessment submission.</p></div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] font-semibold text-amber-800">{assessment?.status === "graded" ? "Graded" : "Awaiting academy review"}</span>
          </div>
          {assessment?.status === "graded" && assessment.score !== null && assessment.max_score !== null && <p className="mt-4 text-sm font-semibold text-emerald-700">Assessment score: {assessment.score} / {assessment.max_score}</p>}
          {assessment?.feedback && <p className="mt-3 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-600">{assessment.feedback}</p>}
          <p className="mt-3 text-[10px] text-[#627692]">Skill Passport credit is granted only after an authorized academy assessment. Simulated review and QA do not automatically award mastery.</p>
        </section>}

        {ticket.status === "qa" && <section className="glass mt-6 rounded-[26px] p-5 md:p-7">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-violet-300"><ShieldCheck size={14}/> Quality assurance gate</div>
          <h2 className="mt-3 text-lg font-semibold">Validate the shipment recovery</h2>
          <p className="mt-1 text-xs leading-5 text-[#627692]">Learner-recorded QA checklist. No external pipeline or production data is executed.</p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {[
              "Source schema change and delivery_zone are accounted for",
              "Schema evolution remains backward-compatible",
              "Recovery is idempotent and prevents duplicate shipment events",
              "Row counts and duplicate records are validated"
            ].map((label,index)=><label key={label} className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[.025] p-4 text-xs leading-5 text-[#526783]">
              <input type="checkbox" checked={qaChecks[index]} onChange={e=>setQaChecks(current=>current.map((value,i)=>i===index?e.target.checked:value))} className="mt-1 h-4 w-4 accent-teal-500"/>
              <span>{label}</span>
            </label>)}
          </div>
          <p className="mt-4 text-[10px] text-[#627692]">{qaChecks.filter(Boolean).length} of 4 checks verified. All checks are required to close the ticket.</p>
        </section>}

        <section className="glass mt-6 rounded-[26px] p-5 md:p-7">
          <div className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-violet-300"><MessageSquare size={14}/> Ticket activity &amp; evidence</div>
          <div className="grid gap-6 xl:grid-cols-2">
            <form onSubmit={saveActivity} className="nexora-activity-form space-y-4">
              <div><h2 className="text-lg font-semibold">Add to your work log</h2><p className="mt-1 text-[11px] leading-5 text-[#958ba5]">Record your diagnosis, discuss the ticket, or attach a SQL/Python solution. Submissions are saved to your account.</p></div>
              <div className="nexora-activity-tabs flex flex-wrap gap-2">
                {([["investigation_note","Investigation note"],["comment","Comment"],["code_submission","Code submission"]] as const).map(([value,label]) => <button key={value} type="button" onClick={() => setActivityType(value)} className={"rounded-lg border px-3 py-2 text-[10px] "+(activityType===value?"border-violet-300/40 bg-violet-500/15 text-violet-100":"border-white/10 text-[#a99fbb]")}>{label}</button>)}
              </div>
              <textarea value={activityBody} onChange={e=>setActivityBody(e.target.value)} rows={4} placeholder={activityType==="comment"?"Write a ticket comment…":"Describe what you investigated, what you found, and why…"} className="nexora-note-input w-full rounded-xl border border-white/10 p-3 text-xs leading-5 outline-none focus:border-violet-400/50" />
              {activityType==="code_submission" && <>
                <div className="flex items-center justify-between gap-3"><label className="text-[10px] text-[#a99fbb]">Language</label><select value={language} onChange={e=>setLanguage(e.target.value)} className="rounded-lg border border-white/10 bg-[#171323] px-3 py-2 text-xs text-white"><option value="sql">SQL</option><option value="python">Python</option></select></div>
                <textarea value={activityCode} onChange={e=>setActivityCode(e.target.value)} rows={10} placeholder={language==="sql"?"-- Add your SQL solution here":"# Add your Python solution here"} spellCheck={false} className="nexora-code-input w-full rounded-xl border border-white/10 p-3 font-mono text-[11px] leading-5 outline-none focus:border-violet-400/50" />
              </>}
              <button disabled={savingActivity || (!activityBody.trim() && !activityCode.trim())} className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-50"><FileText size={14}/>{savingActivity?"Saving…":"Save to ticket"}</button>
            </form>
            <div>
              <h3 className="text-sm font-semibold">Work history <span className="ml-1 text-[10px] font-normal text-[#857b98]">({activities.length})</span></h3>
              {activities.length===0 ? <div className="mt-4 rounded-xl border border-dashed border-white/10 p-6 text-center text-[11px] leading-5 text-[#857b98]">No activity yet. Add your first investigation note or code submission.</div> :
                <div className="mt-4 max-h-[620px] space-y-3 overflow-y-auto pr-1">{activities.map(item=><article key={item.id} className="rounded-xl border border-white/[.08] bg-white/[.025] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[10px] font-semibold capitalize text-violet-200">{item.activity_type.replaceAll("_"," ")}</span><time className="text-[9px] text-[#786f87]">{new Date(item.created_at).toLocaleString()}</time></div>
                  {item.body && <p className="mt-3 whitespace-pre-wrap text-[11px] leading-5 text-[#c9bfd7]">{item.body}</p>}
                  {item.code && <><div className="mt-3 text-[9px] uppercase tracking-wider text-cyan-200">{item.language} evidence</div><pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-[#100d18] p-3 text-[10px] leading-5 text-cyan-100"><code>{item.code}</code></pre></>}
                </article>)}</div>}
            </div>
          </div>
        </section>
      </>}
      <div className="mt-8 flex items-center justify-between border-t border-white/[.07] pt-5 text-[9px] text-[#756b85]"><span>RecruitUSS · Nexora simulated engineering workplace</span><span>Learn · Investigate · Deliver</span></div>
    </div>
  </main>;
}
